<?php
/**
 * ============================================================================
 *  TRUSTEP JAPAN - アクセス計測の受け口  (track.php)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 * ----------------------------------------------------------------------------
 *  何をするか:
 *    ページが開かれた回数と、フォームが送信された回数を、ページごとに記録する。
 *    外部のサービスには一切送らない。記録は自社サーバー内だけに残る。
 *
 *  記録しないもの（個人を特定できる情報は保存しない）:
 *    ・IPアドレスそのもの … 日替わりの合言葉を混ぜて符号に変換し、元に戻せない形で保存
 *    ・氏名・メール・入力内容 … 一切受け取らない
 *    ・Cookie … 使わない（同意バナーが不要な形にしている）
 *
 *  記録するもの:
 *    日時 / ページのパス / 種別(view または lead) / 参照元のドメイン
 *    / 端末種別(スマホ・タブレット・PC) / 画面幅 / 訪問者の符号
 * ============================================================================
 */

/* ★2026-12-02 追加：日本時間で記録する。
   これまで時間帯の指定が無く、サーバーの既定（世界標準時）のまま
   date() が動いていたため、閲覧記録の日時が日本時間より9時間前で
   保存されていた。（例：日本時間 15:31 の閲覧が「06:31」と記録）
   お問い合わせが届いた時刻と閲覧記録を突き合わせられず、
   どんな動きだったのかを追えない原因になっていた。
   送信用の send-mail.php と lead-mail.php は先に直してあり、
   こちらだけが取り残されていた。

   【記録を読むときの注意】
   この修正より前の行は世界標準時。日本時間にするには9時間を足す。
   この修正より後の行は日本時間。境目は 2026-12-02 の夕方。 */
date_default_timezone_set('Asia/Tokyo');

header('Content-Type: application/json; charset=utf-8');
header('X-Robots-Tag: noindex, nofollow');

// 画像の点などで誤って叩かれても何も返さない
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false]);
    exit;
}

// ---------------------------------------------------------------------------
// 自社サイトからの送信だけを受け取る（他所からの書き込みで記録を汚されないため）
// ---------------------------------------------------------------------------
$ref  = $_SERVER['HTTP_REFERER'] ?? '';
$host = $_SERVER['HTTP_HOST'] ?? '';
$refHost = $ref !== '' ? (parse_url($ref, PHP_URL_HOST) ?: '') : '';
if ($refHost === '' || stripos($refHost, 'trustep-japan.co.jp') === false) {
    // ローカルでの確認は通す
    if (stripos($host, 'localhost') === false && strpos($host, '127.0.0.1') !== 0) {
        http_response_code(403);
        echo json_encode(['ok' => false]);
        exit;
    }
}

// ---------------------------------------------------------------------------
// 受け取る値（長さを切って、記録が壊れないようにする）
// ---------------------------------------------------------------------------
function tk($key, $max = 200) {
    $v = isset($_POST[$key]) ? (string)$_POST[$key] : '';
    $v = preg_replace('/[\r\n\t]+/', ' ', $v);
    return mb_substr(trim($v), 0, $max);
}

// 種別。view（表示）と lead（送信）に加えて、
// 2026-11-17 から「どこまで読まれたか」と「申込ボタンが押されたか」も受け取る。
// 離脱している位置が分からないと、ページの直しどころが当てずっぽうになるため。
$TYPE_LABELS = [
    'view' => '表示',
    'lead' => '問い合わせ',
    'd25'  => '25%まで読了',
    'd50'  => '50%まで読了',
    'd75'  => '75%まで読了',
    'd100' => '最後まで読了',
    'cta'  => '申込ボタン押下',
    'start'=> 'フォーム入力開始',
];
$type = tk('type', 10);
if (!isset($TYPE_LABELS[$type])) { $type = 'view'; }

$path = tk('path', 200);
if ($path === '' || $path[0] !== '/') { $path = '/' . ltrim($path, '/'); }

$from  = tk('from', 120);            // 参照元（どこから来たか）
$width = (int)tk('w', 6);
$ua    = $_SERVER['HTTP_USER_AGENT'] ?? '';

// 端末の種別（細かい機種は見ない）
$device = 'PC';
if (preg_match('/iPad|Tablet/i', $ua)) { $device = 'タブレット'; }
elseif (preg_match('/Mobile|iPhone|Android/i', $ua)) { $device = 'スマホ'; }

// 機械（検索エンジン等）は数えない
if (preg_match('/bot|crawl|spider|slurp|preview|monitor/i', $ua)) {
    echo json_encode(['ok' => true]);
    exit;
}

// ---------------------------------------------------------------------------
// 訪問者の符号（同じ日の重複を数えないためだけに使う。元のIPには戻せない）
// ---------------------------------------------------------------------------
$saltFile = __DIR__ . '/access-log/.salt';
$ip = $_SERVER['REMOTE_ADDR'] ?? '';
$logDir = __DIR__ . '/access-log';
if (!is_dir($logDir)) { @mkdir($logDir, 0700, true); }

$salt = @file_get_contents($saltFile);
if ($salt === false || strlen($salt) < 16) {
    $salt = bin2hex(random_bytes(16));
    @file_put_contents($saltFile, $salt);
    @chmod($saltFile, 0600);
}
// 日付を混ぜるので、日をまたぐと同じ人でも別の符号になる（追跡にならない）
$visitor = substr(hash('sha256', $salt . date('Y-m-d') . $ip . $ua), 0, 12);

// ---------------------------------------------------------------------------
// 記録（月ごとのファイルに追記）
// ---------------------------------------------------------------------------
$file = $logDir . '/' . date('Y-m') . '.csv';
$isNew = !file_exists($file);

// 記録が膨らみすぎないよう上限を設ける（1ファイル20MBまで）
if (!$isNew && filesize($file) > 20 * 1024 * 1024) {
    echo json_encode(['ok' => true]);
    exit;
}

if ($fh = @fopen($file, 'a')) {
    if (flock($fh, LOCK_EX)) {
        if ($isNew) {
            fwrite($fh, "\xEF\xBB\xBF");
            fputcsv($fh, ['日時', '種別', 'ページ', '参照元', '端末', '画面幅', '訪問者符号'], ',', '"', '\\');
        }
        fputcsv($fh, [
            date('Y-m-d H:i:s'),
            $TYPE_LABELS[$type],
            $path,
            $from !== '' ? $from : '直接',
            $device,
            $width > 0 ? $width : '',
            $visitor
        ], ',', '"', '\\');
        flock($fh, LOCK_UN);
    }
    fclose($fh);
    @chmod($file, 0600);
}

echo json_encode(['ok' => true]);
