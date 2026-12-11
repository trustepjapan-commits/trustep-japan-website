<?php
/* ★2026-11-17 追加：日本時間で記録・通知する。
   これまで時間帯の指定が無く、サーバーの既定（世界標準時）のまま
   date() が動いていたため、通知メールにも記録にも
   日本時間より9時間前の時刻が入っていた。
   （例：11/16 18:12 に届いたお問い合わせが「09:12」と表示されていた）
   いつ届いたのか分からず、返信の優先順位を誤る原因になる。 */
date_default_timezone_set('Asia/Tokyo');
// TRUSTEP JAPAN - Lightweight Lead Capture Handler
// 診断レポート / 補助金シミュレーター等の軽量リード（業種＋メール中心）を受信
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'POST only']); exit;
}

// Honeypot
if (!empty($_POST['_honey'])) { echo json_encode(['success' => true]); exit; }

// 収集フィールド
$email    = isset($_POST['email'])    ? trim($_POST['email'])    : '';
$industry = isset($_POST['industry']) ? trim($_POST['industry']) : '';
$size     = isset($_POST['size'])     ? trim($_POST['size'])     : '';
$invest   = isset($_POST['invest'])   ? trim($_POST['invest'])   : '';
$source   = isset($_POST['source'])   ? trim($_POST['source'])   : 'lead';

// メール必須・形式チェック
if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['success' => false, 'message' => 'Invalid email']); exit;
}

// === 軽量スパムフィルター ===
$allText = '';
foreach ($_POST as $v) { if (is_string($v)) $allText .= $v . ' '; }
$isSpam = false;
// キリル・アラビア・特殊外国語
if (preg_match('/[\x{0400}-\x{04FF}\x{0600}-\x{06FF}\x{1E00}-\x{1EFF}]/u', $allText)) { $isSpam = true; }
// IPブラックリスト
$clientIP = $_SERVER['REMOTE_ADDR'] ?? '';
if (in_array($clientIP, ['80.94.95.202'])) { $isSpam = true; }
// 同一IPから30秒以内の連続送信
$rlFile = sys_get_temp_dir() . '/tj_lead_rl_' . md5($clientIP) . '.txt';
if (file_exists($rlFile) && (time() - (int)file_get_contents($rlFile)) < 30) { $isSpam = true; }
file_put_contents($rlFile, time());

/* ★2026-12-02 追加：自動送信（フォーム営業の下見）を弾く。
   2026-12-02 15:31 に届いた「AI活用診断レポート希望」は、
   送信元IP(133.18.124.68) が、申込に使われたメールのドメイン
   shobai-hanjo.com のサーバーのIPと一致していた。
   人がブラウザから申し込んだのではなく、そのドメインのサーバーが
   直接このフォームを叩いている。ランダムな使い捨てアドレスで
   自動返信を受け取り、当社の署名・電話番号・PDFのリンクを
   集めるのが狙いとみられる。
   既存のハニーポットと簡易判定は、どれも通過してしまっていた。 */

// 申込メールのドメインを取り出す（この時点で形式は検証済み）
$atPos = strrpos($email, '@');
$emailDomain = ($atPos === false) ? '' : strtolower(substr($email, $atPos + 1));

// 拒否ドメイン（自動送信・使い捨てに使われたもの。増えたらここへ足す）
$blockedDomains = ['shobai-hanjo.com'];
if ($emailDomain !== '' && in_array($emailDomain, $blockedDomains, true)) {
    $isSpam = true;
}

// 自作自演の判定：申込メールのドメインのサーバーIPと、送信元IPが一致したら自動送信
// （人は自社のWebサーバーからブラウザで申し込まない。正規のお客様には当たらない）
if (!$isSpam && $emailDomain !== '' && filter_var($clientIP, FILTER_VALIDATE_IP)) {
    $dnsRecords = @dns_get_record($emailDomain, DNS_A);
    if (is_array($dnsRecords)) {
        foreach ($dnsRecords as $rec) {
            if (isset($rec['ip']) && $rec['ip'] === $clientIP) {
                error_log("[LEAD-SPAM] self-host match domain={$emailDomain} ip={$clientIP}");
                $isSpam = true;
                break;
            }
        }
    }
}

if ($isSpam) {
    error_log("[LEAD-SPAM] ip={$clientIP} email={$email} source={$source}");
    echo json_encode(['success' => true]); exit; // ボットには成功を返す
}
// === スパムフィルター ここまで ===

// ソース別ラベル
$sources = [
    'diagnosis'  => 'AI活用診断レポート希望',
    'simulator'  => '補助金シミュレーター詳細レポート希望',
    'lead'       => 'サイトからのリード',
];
$sourceLabel = isset($sources[$source]) ? $sources[$source] : $source;

$to = 'info@trustep-japan.co.jp';
$subject = '【TRUSTEP JAPAN】リード獲得 - ' . $sourceLabel;

$body  = "━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n";
$body .= "  TRUSTEP JAPAN リード獲得通知\n";
$body .= "━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n";
$body .= "【種別】 " . $sourceLabel . "\n";
$body .= "【メール】 " . $email . "\n";
if ($industry !== '') $body .= "【業種】 " . $industry . "\n";
if ($size !== '')     $body .= "【従業員規模】 " . $size . "\n";
if ($invest !== '')   $body .= "【想定投資額】 " . $invest . " 万円\n";
$body .= "\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n";
$body .= "送信日時: " . date('Y-m-d H:i:s') . "\n";
$body .= "送信元IP: " . $clientIP . "\n";
$body .= "参照元: " . ($_SERVER['HTTP_REFERER'] ?? 'unknown') . "\n";

$headers  = "From: TRUSTEP JAPAN <noreply@trustep-japan.co.jp>\r\n";
$headers .= "Reply-To: " . $email . "\r\n";
$headers .= "Content-Type: text/plain; charset=UTF-8\r\n";
$headers .= "X-Mailer: TRUSTEP-JAPAN-LeadForm\r\n";

$result = mb_send_mail($to, $subject, $body, $headers);

if ($result) {
    // 申込者への自動返信
    $replySubject = '【TRUSTEP JAPAN】資料お申し込みありがとうございます';
    $replyBody  = "この度は TRUSTEP JAPAN へお申し込みいただき、誠にありがとうございます。\n\n";
    $replyBody .= "「" . $sourceLabel . "」を受け付けました。\n\n";
    $replyBody .= "▼ さっそくお役立て（無料）\n";
    $replyBody .= "『使える補助金 かんたん診断チェックリスト（2026年版）』を無料配布中です。\n";
    $replyBody .= "下記からすぐにダウンロードいただけます。\n";
    $replyBody .= "https://trustep-japan.co.jp/assets/downloads/hojokin-checklist.pdf\n\n";
    $replyBody .= "担当者からも、原則1営業日以内にご連絡・ご提案いたします。\n\n";
    $replyBody .= "お急ぎの場合は下記までお問い合わせください。\n";
    $replyBody .= "TEL: 03-6869-5250\n";
    $replyBody .= "https://trustep-japan.co.jp/contact.html\n\n";
    $replyBody .= "━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n";
    $replyBody .= "TRUSTEP JAPAN株式会社\n";
    $replyBody .= "〒102-0074 東京都千代田区九段南 1-5-6 りそな九段ビル 5F\n";
    $replyBody .= "https://trustep-japan.co.jp/\n";

    $replyHeaders  = "From: TRUSTEP JAPAN <noreply@trustep-japan.co.jp>\r\n";
    $replyHeaders .= "Content-Type: text/plain; charset=UTF-8\r\n";
    mb_send_mail($email, $replySubject, $replyBody, $replyHeaders);

    echo json_encode(['success' => true]);
} else {
    echo json_encode(['success' => false, 'message' => 'Mail send failed']);
}
