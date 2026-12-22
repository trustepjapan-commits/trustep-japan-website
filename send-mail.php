<?php
/* ★2026-11-17 追加：日本時間で記録・通知する。
   これまで時間帯の指定が無く、サーバーの既定（世界標準時）のまま
   date() が動いていたため、通知メールにも記録にも
   日本時間より9時間前の時刻が入っていた。
   （例：11/16 18:12 に届いたお問い合わせが「09:12」と表示されていた）
   いつ届いたのか分からず、返信の優先順位を誤る原因になる。 */
date_default_timezone_set('Asia/Tokyo');
/**
 * ============================================================================
 *  TRUSTEP JAPAN - Contact Form Mail Handler  (send-mail.php)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  v2.0 (2026-10-27)
 *   - スパム判定を「点数式」に変更。日本企業からの正規の問い合わせが
 *     社名のアルファベット表記だけで落ちていた誤判定を解消。
 *   - 業種 / 都道府県 / 流入ページ / 参照元 を受け取り、通知メールに記載。
 *     件名に業種を入れ、どのページから来た問い合わせか一目で分かるようにした。
 *   - 問い合わせの記録を contact-log.csv に残す（メール不達時の保険）。
 * ============================================================================
 */

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'POST only']);
    exit;
}

// ---------------------------------------------------------------------------
// ハニーポット（人には見えない欄。埋まっていれば機械）
// ---------------------------------------------------------------------------
if (!empty($_POST['_honey'])) {
    echo json_encode(['success' => true]);
    exit;
}

// ---------------------------------------------------------------------------
// 入力の取り出し
// ---------------------------------------------------------------------------
function tj_post($key) {
    return isset($_POST[$key]) ? trim((string)$_POST[$key]) : '';
}

$company    = tj_post('company');
$name       = tj_post('name');
$email      = tj_post('email');
$phone      = tj_post('phone');
$topic      = tj_post('topic');
$message    = tj_post('message');
$budget     = tj_post('budget');
$industry   = tj_post('industry');
$prefecture = tj_post('prefecture');
$timing     = tj_post('timing');
$page       = tj_post('page');
$referrer   = tj_post('referrer');
$entry      = mb_substr(tj_post('entry'), 0, 400);
$source     = tj_post('source');
// オンライン相談のご希望日時（入力があれば、こちらから日程を提案せずに済む）
$date1      = tj_post('date1');
$time1      = tj_post('time1');
$date2      = tj_post('date2');
$time2      = tj_post('time2');

$clientIP = $_SERVER['REMOTE_ADDR'] ?? '';

// ===========================================================================
//  スパムフィルター v2.0（点数式）
//  ---------------------------------------------------------------------------
//  方針: 1つの条件で即スパムにしない。社名がアルファベットだけの日本企業
//        （例: 社名が英字のみのメーカー・IT企業）を落とさないため、
//        「日本語がどこにも無い」ことを主要な判断材料にする。
//        合計 4 点以上をスパムとみなす。
// ===========================================================================
$allText = '';
foreach ($_POST as $k => $v) {
    if ($k === '_honey') continue;
    if (is_string($v)) $allText .= $v . ' ';
}

/** 日本語（ひらがな・カタカナ・漢字）を含むか */
function tj_has_ja($s) {
    return (bool)preg_match('/[\x{3040}-\x{309F}\x{30A0}-\x{30FF}\x{4E00}-\x{9FFF}]/u', $s);
}

$score  = 0;
$why    = [];

// (1) 本文・社名・氏名のどこにも日本語が無い → 海外からの機械送信の可能性が高い
if (!tj_has_ja($company . $name . $message)) {
    $score += 4; $why[] = 'no-japanese-anywhere';
}

// (2) 氏名に日本語が無い（社名や本文に日本語があれば単独では落とさない）
if (!tj_has_ja($name)) {
    $score += 1; $why[] = 'name-not-ja';
}

// (3) キリル文字・アラビア文字・ベトナム語等の特殊字を含む
if (preg_match('/[\x{0400}-\x{04FF}\x{0600}-\x{06FF}\x{1E00}-\x{1EFF}]/u', $allText)) {
    $score += 4; $why[] = 'foreign-script';
}

// (4) 電話番号が日本の形式でない（入力があるときだけ見る）
if ($phone !== '') {
    $telClean = preg_replace('/[\s\-\(\)]/', '', $phone);
    if (!preg_match('/^(0\d{9,10}|\+?81\d{9,10})$/', $telClean)) {
        $score += 2; $why[] = 'phone-not-jp';
    }
}

// (5) 本文にURLが3つ以上 → 宣伝目的の投稿
if (preg_match_all('#https?://#i', $message) >= 3) {
    $score += 4; $why[] = 'too-many-urls';
}

// (6) ダミー社名
$dummyNames = ['google','test','facebook','amazon','apple','microsoft','yahoo','asdf','sample','example','twitter','seo','marketing'];
if (in_array(mb_strtolower($company), $dummyNames, true)) {
    $score += 4; $why[] = 'dummy-company';
}

// (7) 既知の迷惑IP
$blockedIPs = ['80.94.95.202', '45.77.177.141'];
if (in_array($clientIP, $blockedIPs, true)) {
    $score += 4; $why[] = 'blocked-ip';
}

// (8) 同一IPから10秒以内の連続送信
//     ※ 単独では弾かない（+3）。会社の共有回線やモバイル回線は複数のお客様が
//        同じIPになるため、これだけで正規の問い合わせを落とさないようにする。
//        日本語が無い等の別の兆候と重なったときだけスパムになる。
$rlFile = sys_get_temp_dir() . '/tj_rl_' . md5($clientIP) . '.txt';
if (file_exists($rlFile) && (time() - (int)@file_get_contents($rlFile)) < 10) {
    $score += 3; $why[] = 'rate-limit';
}
@file_put_contents($rlFile, time());

// 養成講座の申込は、法人のご担当者ではなく個人の方が使う。
// お名前も会社名もローマ字で書く方が実際にいるため、「日本語が無い」だけを理由に
// 捨てると、本物の受講希望者を黙って失う。捨てる代わりに件名へ【要確認】を付けて必ず届ける。
// ただし、明らかな機械送信（キリル文字等・URL大量・ダミー社名・既知の迷惑IP）は従来どおり捨てる。
// 研修の受講申し込みも同じ扱いにする。個人名義・短い文面で送られることが多く、
// 迷惑メール判定に引っかかりやすいが、捨てると本物の受講希望者を黙って失うため。
// TRUSTEP GROW の加盟相談も同じ扱いにする。一人社長・個人事業主からの申し込みが中心で、
// 会社名が空、お名前がローマ字、本文が短い（または空）という形になりやすい。
// 捨てると本物の加盟検討者を黙って失うため、件名に【要確認】を付けて必ず届ける。
// 2026-11-06 変更：
//   全フォームで会社名・ご相談内容を任意にした。そのため「お名前だけローマ字・
//   会社名が空・本文が空」という正規の問い合わせが (1) の no-japanese-anywhere で
//   4点に達するようになった。従来はこれを黙って捨てていたため、送信した方は
//   届いたつもりのまま連絡が来ない状態になる。
//   そこで、明らかな機械送信（キリル文字等・URL大量・ダミー社名・既知の迷惑IP）
//   以外は、区分を問わず捨てずに件名へ【要確認】を付けて必ず届ける。
// (9) 日本語がどこにも無く、電話も日本の形式でない → 海外からの機械送信とみなす
//     正規の受講希望者はローマ字名でも、電話は日本の形式(0始まり/+81)か空欄のことが多い。
//     「日本語ゼロ」かつ「+1等の海外電話」は、ほぼ機械送信の英語スパム。
if (in_array('no-japanese-anywhere', $why, true) && in_array('phone-not-jp', $why, true)) {
    $why[] = 'foreign-contact';
}

// (10) 既知の迷惑メール定型文・宣伝ワードを含む → 捨てる
$spamPhrases = [
    'i saw one of these', 'i bought one', 'saw this', 'found this online',
    'viagra', 'cialis', 'casino', 'bitcoin', 'crypto', 'forex',
    'loan', 'seo service', 'seo services', 'backlink', 'rank your site', 'rank higher',
    'make money', 'work from home', 'click here', 'congratulations you', 'you have won',
    'telegram', 'whatsapp me', 'cheap price', 'best price', 'buy now',
    /* ★2026-11-19 追加：賭け事・クーポン系の海外スパム。
       11/17に1件すり抜けた（本文は「The Approved BET9ja promotion code…」）。
       下の (11) の例外（当サイトからの送信は捨てない）を通ってしまったため、
       文面そのもので弾く。過去198件で検算し、
       当てはまったのはそのスパム1件だけで、本物は1件も含まれない。 */
    'promo code', 'promotion code', 'bonus code', 'bet9', 'betting', 'sportsbook',
    'gambling', 'slot game',
];
$lowerAll = mb_strtolower($company . ' ' . $name . ' ' . $message);
foreach ($spamPhrases as $p) {
    if (strpos($lowerAll, $p) !== false) { $why[] = 'spam-phrase'; break; }
}

// (11) JavaScript が動いていない送信（送信ページの欄が空）＋日本語がどこにも無い
//      → 機械送信とみなして捨てる。
//   このフォームは JavaScript で送る作りで、同じ JavaScript が
//   「送信ページ」の欄を必ず埋める（assets/js/lead-form.js の initForm）。
//   つまり人がブラウザから送れば、この欄は必ず入っている。
//   空のまま届くのは、ページを読まずに直接送りつけている機械だけである。
//   ★page が空なだけでは捨てない。日本語がどこにも無い場合に限る。
//     （JavaScript が何かの理由で動かなかった日本の方を巻き込まないため）
//   2026-11-15 追加の理由：
//     11月9日の1日で、英語のダミー文が124件届いていた。
//     いずれも送信ページが空で、日本語がどこにも無かった。
//     本物の問い合わせ（3週間で5件）が、この山に埋もれていた。
//   ★あわせて「当サイトのページから送られたか」も見る。
//     送信ページの欄を埋める JavaScript は各ページから読み込まれており、
//     番号を付け替えないと、すでに見た方のブラウザには1週間ほど古いものが残る。
//     ★この例外は 2026-11-24 ごろまでの暫定措置。
//       版番号は 11/17 に付け替え済みで、保存は1週間なので
//       それ以降は全員が新しい JavaScript を持つ。
//       その時点でこの「当サイトからの送信は捨てない」条件は外してよい。
//     その間に欄が空のまま届く本物を巻き込まないよう、
//     ブラウザが伝えてくる「直前のページ」が当サイトなら捨てない。
//     ページを読まずに直接送りつけている機械は、これを伴わない。
$httpReferer = isset($_SERVER['HTTP_REFERER']) ? (string)$_SERVER['HTTP_REFERER'] : '';
$fromOurSite = (stripos($httpReferer, 'trustep-japan.co.jp') !== false);
if ($page === '' && !$fromOurSite && in_array('no-japanese-anywhere', $why, true)) {
    $score += 3; $why[] = 'no-js-marker';
}

$strongSpam  = (bool)array_intersect($why, ['foreign-script', 'too-many-urls', 'dummy-company', 'blocked-ip', 'foreign-contact', 'spam-phrase', 'no-js-marker']);
$flagForReview = false;

// ---------------------------------------------------------------------------
// スパム判定の記録に、お名前・会社名・電話番号・IPをそのまま書かない（2026-11-26）
//
//   以前はサーバーの記録に平文で書いていた。とくに SPAM-REVIEW は
//   「スパムらしい点数は出たが、捨てずに担当者へ回す」= 正当なお客様の
//   ご相談が含まれる側である。そのお客様のお名前・会社名・IPが、
//   消す仕組みのないサーバーの記録に残り続けるのは行き過ぎである。
//
//   判定の調整に要るのは「同じ相手か」「点数」「理由」であって、
//   誰かを特定できることではない。そこで track.php と同じ考え方で、
//   日替わりの符号（元に戻せない・日をまたぐと変わる）に置き換える。
// ---------------------------------------------------------------------------
$spamSaltFile = __DIR__ . '/access-log/.salt';
$spamSalt = @file_get_contents($spamSaltFile);
if ($spamSalt === false || strlen($spamSalt) < 16) {
    $spamLogDir = __DIR__ . '/access-log';
    if (!is_dir($spamLogDir)) { @mkdir($spamLogDir, 0700, true); }
    $spamSalt = bin2hex(random_bytes(16));
    @file_put_contents($spamSaltFile, $spamSalt);
    @chmod($spamSaltFile, 0600);
}
/** 元に戻せない短い符号にする（日付を混ぜるので日をまたぐと変わる） */
$spamTag = function ($value) use ($spamSalt) {
    $value = (string)$value;
    if ($value === '') { return '-'; }
    return substr(hash('sha256', $spamSalt . date('Y-m-d') . $value), 0, 10);
};

if ($score >= 4) {
    if (!$strongSpam) {
        // 捨てずに通す。担当者が目で見て判断できるよう印だけ付ける。
        $flagForReview = true;
        error_log('[SPAM-REVIEW score=' . $score . ' ' . implode(',', $why) . '] topic=' . $topic
            . ' ip#=' . $spamTag($clientIP) . ' company#=' . $spamTag($company) . ' name#=' . $spamTag($name));
    } else {
        error_log('[SPAM score=' . $score . ' ' . implode(',', $why) . '] ip#=' . $spamTag($clientIP)
            . ' company#=' . $spamTag($company) . ' name#=' . $spamTag($name) . ' phone#=' . $spamTag($phone));
        // 機械に気づかせないため成功を返す
        echo json_encode(['success' => true]);
        exit;
    }
}
// =========================== スパムフィルター ここまで =====================

// ---------------------------------------------------------------------------
// 必須項目
//   通常のフォーム : 会社名・氏名・本文が必須。連絡先はメールまたは電話のいずれか。
//   TRUSTEP GROW  : 加盟の無料相談は「お名前・メール・同意」だけで送れる設計のため、
//                   会社名・本文を必須にすると、画面で送れた申し込みがここで落ちる。
//                   この区分だけ、お名前とメールを必須とする。
// ---------------------------------------------------------------------------
// 2026-11-06 変更：
//   会社名とご相談内容を、全フォームで任意にした（画面側も同じ）。
//   相談の入口で手を止めさせないため。ここで必須のままにすると、
//   画面では送れたのにサーバーで落ちる「送れたのに届かない」状態になる。
if ($name === '' || ($email === '' && $phone === '')) {
    echo json_encode(['success' => false, 'message' => 'Required fields missing']);
    exit;
}

if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['success' => false, 'message' => 'Invalid email']);
    exit;
}

// ---------------------------------------------------------------------------
// ラベル変換
// ---------------------------------------------------------------------------
$topics = [
    'advisory'         => '顧問・社外取締役コンサルティング',
    'ai-talent'        => '人材育成 × AI',
    'ai-training'      => '法人向け AI 研修',
    'trust-forge'      => 'TRUST FORGE（AIシステム開発）',
    'fde'              => '次世代型FDE（御社専用のシステム開発・定着まで）',
    'fde-academy'      => '次世代型FDE養成講座（受講・無料説明会のお申し込み）',
    'training-construction' => '建設業（電気工事業）向け 生成AI研修（受講のお申し込み・ご相談）',
    // 業務委託（FDEパートナー）の募集ページ（fde-engineer-lp.html）からのご相談。2026-12-04 追加
    // ★このページには、それまで相談の受け口が一つもありませんでした。
    //   登録（パスワードの作成と自己紹介が要る）か、帰るかの二択だったため、
    //   「まず話を聞きたい」方の行き先がありませんでした。
    'fde-engineer'     => 'AI開発エンジニア（業務委託・FDEパートナー）のご相談',
    // 紹介代理店の募集ページ（fde-partner-lp.html）からのお申し込み。2026-11-07 追加
    'partner'          => '紹介代理店のお申し込み・お問い合わせ',
    // OEM提供のご案内ページ（fde-oem-lp.html）からのお申し込み。2026-11-20 追加
    // ★ここを消すと、お申し込みの通知に「oem」とだけ出てしまいます。
    'oem'              => 'OEM提供（御社ブランドでの販売）のお申し込み・お問い合わせ',
    // 3つの形を比べるページ（fde-compare.html）からのご相談。2026-11-22 追加
    // ★「どの形が合うか決めかねている」方からのご相談です。
    'compare'          => '加盟・OEM・紹介代理店の選び方のご相談',
    // AI顧問のご案内ページ（ai-komon.html）からのご相談。2026-11-11 追加
    'ai-komon'         => 'AI顧問のご相談',
    // 探されている言葉の受け皿ページからのご相談。2026-12-10 追加
    // ★ここを消すと、お申し込みの通知に「ai-gyomu-kaizen」とだけ出てしまいます。
    'ai-gyomu-kaizen'  => 'AI業務改善のご相談',
    'ai-shinki-jigyo'  => 'AI新規事業のご相談',
    // ホームページ・LP制作のご案内ページ（homepage-seisaku.html）からのご相談。2026-12-23 追加
    'homepage-seisaku' => 'ホームページ・LP制作のご相談',
    // AI動画制作のご案内ページ（ai-douga-seisaku.html）からのご相談。2026-12-23 追加
    'ai-douga-seisaku' => 'AI動画制作のご相談',
    // 見積書・請求書の自動化のご案内ページ（mitsumori-seikyu-jidoka.html）からのご相談。2026-12-23 追加
    'mitsumori-seikyu-jidoka' => '見積書・請求書の自動化のご相談',
    // 社外Web担当のご案内ページ（shagai-web-tantou.html）からのご相談。2026-12-23 追加
    'shagai-web-tantou' => '社外Web担当のご相談',
    // AI検索対策のご案内ページ（ai-kensaku-taisaku.html）からのご相談。2026-12-24 追加
    'ai-kensaku-taisaku' => 'AI検索対策のご相談',
    // エクセル管理のシステム化のご案内ページ（excel-system-ka.html）からのご相談。2026-12-24 追加
    'excel-system-ka' => 'エクセル管理のシステム化のご相談',
    // システムの引き継ぎ・改修のご案内ページ（system-hikitsugi.html）からのご相談。2026-12-24 追加
    'system-hikitsugi' => 'システムの引き継ぎ・改修のご相談',
    // 社内AIの構築のご案内ページ（shanai-ai-kouchiku.html）からのご相談。2026-12-24 追加
    'shanai-ai-kouchiku' => '社内AIの構築のご相談',
    // 受注管理システムの開発のご案内ページ（juchu-zaiko.html）からのご相談。2026-12-24 追加
    'juchu-zaiko' => '受注管理システムの開発のご相談',
    // 営業管理システムの構築のご案内ページ（eigyo-kanri.html）からのご相談。2026-12-24 追加
    'eigyo-kanri' => '営業管理システムの構築のご相談',
    // 点検アプリの開発のご案内ページ（tenken-app.html）からのご相談。2026-12-24 追加
    'tenken-app' => '点検アプリの開発のご相談',
    // 工事原価管理システムの開発のご案内ページ（koji-genka.html）からのご相談。2026-12-24 追加
    'koji-genka' => '工事原価管理システムの開発のご相談',
    // 配車システムの構築のご案内ページ（haisha-system.html）からのご相談。2026-12-24 追加
    'haisha-system' => '配車システムの構築のご相談',
    // 全国対応のシステム開発のご案内ページ（zenkoku.html）からのご相談。2026-12-25 追加
    'zenkoku' => '全国対応のシステム開発のご相談',
    // 依頼書（RFP）を作るページ（system-iraisho.html）からのご相談。2026-12-26 追加
    'system-iraisho' => 'システム開発のご相談（依頼書つき）',
    // 省力化補助金でシステム開発のご案内ページ（shoryokuka-hojokin.html）からのご相談。2026-12-26 追加
    'shoryokuka-hojokin' => '省力化補助金でシステム開発のご相談',
    // 中小企業のAX支援のご案内ページ（ax-shien.html）からのご相談。2026-12-25 追加
    'ax-shien' => '中小企業のAX支援のご相談',
    'training'         => '建設業向け 生成AI活用研修（受講のお申し込み・ご相談）',
    'training-real-estate' => '不動産仲介業向け Claude Code研修（受講のお申し込み・ご相談）',
    'system-dev'       => '業務システム開発のご相談',
    'industry'         => '業種別ページからのご相談',
    'top-seller'       => 'Top Seller Advance（営業改革）',
    'mitasu'           => 'ミタス・コンサル（補助金活用）',
    'claude'           => 'Claude Training Program',
    '0to1'             => '0to1 Service（新規事業開発）',
    'early-management' => '早期経営改善計画策定支援',
    'grow'             => 'TRUSTEP GROW（新FDE支援FC）加盟の無料相談',
    'other'            => 'その他・複合的なご相談',
];
$topicLabel = isset($topics[$topic]) ? $topics[$topic] : ($topic !== '' ? $topic : 'ご相談');

$budgets = [
    'under-100' => '100万円未満',
    '100-300'   => '100〜300万円',
    '300-500'   => '300〜500万円',
    '500-1000'  => '500〜1,000万円',
    'over-1000' => '1,000万円以上',
    'undecided' => '未定・相談したい',
];
$budgetLabel = isset($budgets[$budget]) ? $budgets[$budget] : ($budget !== '' ? $budget : '未定／不明');

$timings = [
    'asap'      => 'できるだけ早く',
    '1-3m'      => '1〜3ヶ月以内',
    '3-6m'      => '3〜6ヶ月以内',
    'research'  => 'まずは情報収集',
];
$timingLabel = isset($timings[$timing]) ? $timings[$timing] : ($timing !== '' ? $timing : '未入力');

// ---------------------------------------------------------------------------
// 通知メールの組み立て
// ---------------------------------------------------------------------------
$to = 'info@trustep-japan.co.jp';

// 件名に業種と都道府県を入れる（受信箱で優先順位を判断できるように）
// =========================== 営業メールの仕分け ============================
// ★2026-11-15 追加。御社のご指示による。
//   サーバーの記録181件を調べたところ、人が書いたもの57件のうち
//   39件が他社からの営業（当社へ売り込む内容）で、本物の見込み客は4件だった。
//   本物が営業の山に埋もれて見落とされるため、件名に【営業】を付けて
//   振り分けられるようにする。
//   ★捨てない。人が書いたものを機械で捨てると、必ず本物を巻き込むため。
//
//   点数の付け方は、実際の181件で検算して決めた：
//     ・本物4件は、いずれも0点（「・紹介料の条件を知りたい」のような短い文）
//     ・営業39件のうち37件が3点以上
//   しきい値は3点。本物との差が3点あるので、取り違えにくい。
$salesScore = 0;
$salesPatterns = [
    [3, '/突然の(ご連絡|ご案内|ご提案|メール)/u'],
    [2, '/ご担当者様|御中|営業ご担当/u'],
    [2, '/弊社|当社では/u'],
    [2, '/ご提案|ご案内|ご紹介させて|ご提供して/u'],
    [2, '/代行|リスト(を|の|作成)|集客|アポイント|商談獲得|営業先/u'],
    [1, '/お世話になっております/u'],
    [2, '#https?://(?!trustep-japan)#u'],
    // ★2026-11-17 追加。記録181件で検算した結果、
    //   「配信停止のご連絡は…」で終わる売り込みが1点のまま通り抜けていた。
    //   下の6つを足すと、売り込み37件のうち36件（97%）を捕まえ、
    //   本物4件には1件も付かない。
    [3, '/配信停止|配信の停止|オプトアウト/u'],
    [2, '/と申します/u'],
    [2, '/無料(で|の)?(レポート|診断|お試し|トライアル|資料)/u'],
    [2, '/残り\s*[0-9０-９]+\s*枠|先着[0-9０-９]+(社|名)/u'],
    [2, '/〒[0-9０-９]{3}/u'],
    [2, '/貴社|貴店/u'],
];
foreach ($salesPatterns as $r) {
    if (preg_match($r[1], $message)) { $salesScore += $r[0]; }
}
if (mb_strlen($message) >= 300) { $salesScore += 1; }

// ★2026-11-17 追加：こちらに何かを頼んでいる言い回しがあれば、営業とみなさない。
//   【この修正の理由】
//   11/16 に届いたあなぶきメディカルケア様（介護施設40施設の
//   利益計画システム化のご相談）に【営業】が付いてしまっていた。
//   「突然のご連絡失礼いたします」「弊社では」という、
//   初めて連絡する会社の丁寧な書き出しが、売り込みと同じ形だったため。
//   本物のご相談は、必ず「こちらに何かを頼む言い回し」を含む。
//   売り込みは、こちらへ提供する話なので含まないことが多い。
//   実データ47件（人が書いたもの）で検算し、
//   本物6件すべてが外れ、営業32件に印が付くことを確認している。
$askPatterns = [
    '/ご相談(させ|したい|です|させて|をさせ)/u', '/相談させ/u', '/お見積/u',
    '/お願いできますでしょうか/u', '/教えてい?ただ/u', '/検討しており/u',
    '/導入を検討/u', '/実現したい/u', '/構築したい/u', '/ご提案をお願い/u',
    '/関心がある/u', '/知りたい/u', '/お時間をいただけ/u', '/実現可否/u', '/可否/u',
];
$askScore = 0;
foreach ($askPatterns as $pt) {
    if (preg_match($pt, $message)) { $askScore++; }
}

// 営業らしく、かつ「こちらに頼む言い回し」が1つも無いときだけ印を付ける。
$looksLikeSales = ($salesScore >= 3 && $askScore === 0);
if ($looksLikeSales) {
    // お名前・会社名はそのまま書かない（正当なご相談が誤って営業と判定される場合があるため）
    error_log('[SALES score=' . $salesScore . ' ask=' . $askScore . '] company#=' . $spamTag($company)
        . ' name#=' . $spamTag($name));
}
// ========================= 営業メールの仕分け ここまで ======================

$subjectParts = ['【TRUSTEP JAPAN】お問い合わせ'];
if ($industry !== '')   { $subjectParts[] = $industry; }
if ($prefecture !== '') { $subjectParts[] = $prefecture; }
$subjectParts[] = $company;
$subject = implode(' / ', $subjectParts);
// 日程のご希望があれば件名の先頭に出す（返信の優先順位がすぐ分かるように）
$hasSchedule = ($date1 !== '' || $time1 !== '' || $date2 !== '' || $time2 !== '');
if ($hasSchedule) {
    $subject = '【日程希望あり】' . $subject;
}
if ($flagForReview) {
    // 従来なら捨てていた申込。捨てずに届けたうえで、件名で見分けられるようにする。
    $subject = '【要確認】' . $subject;
}
if ($looksLikeSales) {
    // 本物の問い合わせと一目で区別できるよう、件名の先頭に付ける
    $subject = '【営業】' . $subject;
}

$body  = "━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n";
$body .= "  TRUSTEP JAPAN お問い合わせフォーム\n";
$body .= "━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n";
if ($flagForReview) {
    $body .= "※このお申し込みは、お名前・会社名・本文のいずれにも日本語が含まれていません。\n";
    $body .= "　以前はこの条件で自動的に破棄していましたが、受講希望者を取りこぼさないため届けています。\n";
    $body .= "　内容をご覧のうえ、迷惑メールであれば破棄してください。\n\n";
}
$body .= "【会社名】　　　" . $company . "\n";
$body .= "【お名前】　　　" . $name . "\n";
$body .= "【メール】　　　" . ($email ?: '未入力') . "\n";
$body .= "【電話番号】　　" . ($phone ?: '未入力') . "\n";
$body .= "【都道府県】　　" . ($prefecture ?: '未入力') . "\n";
$body .= "【業種】　　　　" . ($industry ?: '未入力') . "\n";
$body .= "【ご相談区分】　" . $topicLabel . "\n";
$body .= "【想定予算】　　" . $budgetLabel . "\n";
$body .= "【ご希望時期】　" . $timingLabel . "\n\n";
$body .= "────────────────────────────\n";
$body .= "【ご相談内容】\n";
$body .= $message . "\n";
$body .= "────────────────────────────\n\n";
if ($hasSchedule) {
    $body .= "■ オンライン相談のご希望日時（★この日程で確定のご連絡を）\n";
    $body .= "  第1希望 : " . ($date1 ?: '未指定') . "　" . ($time1 ?: '時間帯の指定なし') . "\n";
    $body .= "  第2希望 : " . ($date2 ?: '未指定') . "　" . ($time2 ?: '時間帯の指定なし') . "\n\n";
}
$body .= "■ 流入情報（どこから来た問い合わせか）\n";
$body .= "  送信ページ : " . ($page ?: '未取得') . "\n";
$body .= "  参照元　　 : " . ($referrer ?: '未取得') . "\n";
$body .= "  流入経路　 : " . ($entry ?: '未取得') . "\n";
$body .= "  フォーム　 : " . ($source ?: '未指定') . "\n\n";
$body .= "━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n";
$body .= "送信日時: " . date('Y-m-d H:i:s') . "\n";
$body .= "送信元IP: " . ($clientIP ?: 'unknown') . "\n";

$headers  = "From: TRUSTEP JAPAN <noreply@trustep-japan.co.jp>\r\n";
if ($email !== '') {
    $headers .= "Reply-To: " . mb_encode_mimeheader($name) . " <" . $email . ">\r\n";
}
$headers .= "Content-Type: text/plain; charset=UTF-8\r\n";
$headers .= "X-Mailer: TRUSTEP-JAPAN-ContactForm/2.0\r\n";

// ---------------------------------------------------------------------------
// 記録を残す（メールが届かなかった場合でも問い合わせを失わないための保険）
// ---------------------------------------------------------------------------
// ★2026-11-15：記録の列がずれていたため、書き出し先を変えた。
//   古い contact-log.csv は見出しが13列のまま作られており、
//   あとから希望日時2列が増えて中身が15列になっていた。
//   見出しは新規作成のときにしか書かないため、ずれたまま181件たまっていた。
//   （送信ページと参照元の欄が読めず、どこから来た問い合わせか分からなかった）
//   古いファイルはそのまま残し、ここから新しいファイルに正しい見出しで書く。
//
// ★2026-11-26：もう一度、書き出し先を変えた（v2 → v3）。
//   「どのフォームから来たか」(source) を受け取っているのに、
//   記録の列に入っていなかった。1つのページに相談の入口が4か所あるため、
//   送信ページだけでは4つとも同じに見えてしまい、
//   「ページのどの位置の入口が効いたか」が分からなかった。
//   v2 の見出しは15列のまま作られて既に中身がたまっているので、
//   そこに16列目を足すと 11月15日と同じ「見出しと中身のずれ」が起きる。
//   そのため、正しい見出しで新しいファイルに書く。v2 はそのまま残す。
$logFile = __DIR__ . '/contact-log-v3.csv';
$isNew   = !file_exists($logFile);
if ($fh = @fopen($logFile, 'a')) {
    if ($isNew) {
        @fwrite($fh, "\xEF\xBB\xBF"); // Excelで開いたときに文字化けしないように
        @fputcsv($fh, ['送信日時','会社名','お名前','メール','電話','都道府県','業種','相談区分','予算','希望時期','第1希望日時','第2希望日時','送信ページ','フォーム','参照元','本文']);
    }
    // ★2026-11-26: Excel で開いたときに計算式として動き出さないようにする。
    //   Excel は中身が「=」「+」「-」「@」で始まるセルを計算式として実行する。
    //   ご相談の本文・会社名・お名前は、公開のフォームから誰でも送れるため、
    //   そこに「=」で始まる文字列を入れられると、社長がこの記録を開いた瞬間に動く。
    //   先頭に見えない引用符を1つ足せば、Excel は文字として読む（表示は変わらない）。
    $csvSafe = function ($v) {
        $v = (string)$v;
        if ($v !== '' && strpbrk(substr($v, 0, 1), "=+-@\t\r") !== false) {
            return "'" . $v;
        }
        return $v;
    };
    @fputcsv($fh, array_map($csvSafe, [
        date('Y-m-d H:i:s'), $company, $name, $email, $phone, $prefecture,
        $industry, $topicLabel, $budgetLabel, $timingLabel,
        trim($date1 . ' ' . $time1), trim($date2 . ' ' . $time2), $page,
        $source,
        trim($referrer . ($entry !== '' ? ' ｜ ' . $entry : '')),
        preg_replace('/\s+/u', ' ', $message)
    ]));
    @fclose($fh);
    @chmod($logFile, 0600);
}

// ---------------------------------------------------------------------------
// 送信
// ---------------------------------------------------------------------------
$result = mb_send_mail($to, $subject, $body, $headers);

if ($result) {
    // お客様への受付確認メール（メールアドレスの入力があるときだけ）
    if ($email !== '') {
        // 養成講座の申込は、システム開発のご依頼ではなく個人の受講申込。
        // 「デモ画面」「ご発注」といった受託の言葉が届くと、何に申し込んだのか分からなくなるため、
        // この区分だけ件名・本文を講座向けに差し替える。他の区分は従来のまま。
        $isAcademyReply = ($topic === 'fde-academy');
        // TRUSTEP GROW は加盟の無料相談。システム開発のご依頼ではないため、
        // 「デモ画面」「ご発注」といった受託の言葉が届くと何に申し込んだのか分からなくなる。
        $isGrowReply = ($topic === 'grow');

        if ($isAcademyReply) {
            $replySubject = '【TRUSTEP JAPAN】次世代型FDE養成講座 無料説明会のお申し込みありがとうございます';
        } elseif ($isGrowReply) {
            $replySubject = '【TRUSTEP GROW】無料相談のお申し込みありがとうございます';
        } else {
            $replySubject = '【TRUSTEP JAPAN】お問い合わせありがとうございます';
        }
        $replyBody  = $name . " 様\n\n";
        if ($isGrowReply) {
            $replyBody .= "この度は TRUSTEP GROW（新FDE支援FC）の無料相談にお申し込みいただき、\n";
            $replyBody .= "誠にありがとうございます。\n\n";
            $replyBody .= "以下の内容でお申し込みを受け付けました。\n";
            $replyBody .= "内容を確認のうえ、担当者より無料相談の日程についてご連絡いたします。\n\n";
        } elseif ($isAcademyReply) {
            $replyBody .= "この度は次世代型FDE養成講座の無料説明会にお申し込みいただき、\n";
            $replyBody .= "誠にありがとうございます。\n\n";
            $replyBody .= "以下の内容でお申し込みを受け付けました。\n";
            $replyBody .= "担当者より原則1営業日以内に、説明会の日程をご案内いたします。\n\n";
        } else {
            $replyBody .= "この度はTRUSTEP JAPANにお問い合わせいただき、\n";
            $replyBody .= "誠にありがとうございます。\n\n";
            $replyBody .= "以下の内容でお問い合わせを受け付けました。\n";
            $replyBody .= "担当者より原則1営業日以内にご返信いたします。\n\n";
        }
        $replyBody .= "━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n";
        if ($industry !== '')   { $replyBody .= "【業種】　　　" . $industry . "\n"; }
        if ($prefecture !== '') { $replyBody .= "【都道府県】　" . $prefecture . "\n"; }
        $replyBody .= $isAcademyReply ? "【お申し込み】" . $topicLabel . "\n" : "【ご相談区分】" . $topicLabel . "\n";
        $replyBody .= $isAcademyReply ? "【ご記入内容】\n" . $message . "\n" : "【ご相談内容】\n" . $message . "\n";
        $replyBody .= "━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n";
        if ($isGrowReply) {
            $replyBody .= "■ このあとの流れ\n";
            $replyBody .= "  1. 担当者より、ご都合を伺うご連絡をいたします\n";
            $replyBody .= "  2. 無料相談で、事業の内容・本部の支援・ご自身の事業との相性・\n";
            $replyBody .= "     費用・条件をご説明し、ご質問にお答えします\n";
            $replyBody .= "  3. 内容をご確認のうえ、ご自身でご判断ください\n\n";
            $replyBody .= "※ 無料相談に費用はかかりません。その場で加盟契約をお願いすることはありません。\n";
            $replyBody .= "※ 加盟金以外の費用・特典の適用条件・各サポートの範囲は、相談時にご案内します。\n";
            $replyBody .= "※ 全国オンラインで対応しております。\n\n";
        } elseif ($isAcademyReply) {
            $replyBody .= "■ このあとの流れ\n";
            $replyBody .= "  1. 担当者より、ご都合を伺うご連絡をいたします\n";
            $replyBody .= "  2. 45分のオンライン個別説明会で、カリキュラム・受講料・\n";
            $replyBody .= "     開講日・定員をお伝えし、ご経験とご希望を伺います\n";
            $replyBody .= "  3. どのコースが合うかを一緒に決めたうえで、\n";
            $replyBody .= "     ご自身でご判断ください\n\n";
            $replyBody .= "※ 個別説明会は無料です。その場でご契約をお願いすることはありません。\n";
            $replyBody .= "※ 向いていないと判断した場合は、理由をお伝えします。\n";
            $replyBody .= "※ 全国オンラインで対応しております。\n\n";
        } else {
            if ($hasSchedule) {
                $replyBody .= "■ ご希望いただいた日時\n";
                $replyBody .= "  第1希望 : " . ($date1 ?: '未指定') . "　" . ($time1 ?: '時間帯の指定なし') . "\n";
                $replyBody .= "  第2希望 : " . ($date2 ?: '未指定') . "　" . ($time2 ?: '時間帯の指定なし') . "\n";
                $replyBody .= "  この日程で調整し、確定のご連絡をお送りいたします。\n\n";
            }
            if ($topic === 'homepage-seisaku') {
                // ホームページ・LP制作は、デモではなくページ構成とお見積りをお出しする（2026-12-23 追加）
                $replyBody .= "■ このあとの流れ\n";
                $replyBody .= "  1. 45分のオンライン相談で、目的と見てほしい相手を伺います\n";
                $replyBody .= "  2. ページの構成とお見積りをお出しします\n";
                $replyBody .= "  3. 内容をご確認いただいてから、ご契約をご判断ください\n\n";
                $replyBody .= "※ ご相談・お見積りまで費用はかかりません。\n";
            } elseif ($topic === 'ai-douga-seisaku') {
                // AI動画制作は、デモではなく動画の構成案とお見積りをお出しする（2026-12-23 追加）
                $replyBody .= "■ このあとの流れ\n";
                $replyBody .= "  1. 45分のオンライン相談で、動画の使い道と見せたい相手を伺います\n";
                $replyBody .= "  2. 動画の構成案とお見積りをお出しします\n";
                $replyBody .= "  3. 内容をご確認いただいてから、ご契約をご判断ください\n\n";
                $replyBody .= "※ ご相談・お見積りまで費用はかかりません。\n";
            } elseif ($topic === 'mitsumori-seikyu-jidoka') {
                // 見積書・請求書の自動化は、いまの書類を拝見してからデモ画面をお見せする（2026-12-23 追加）
                $replyBody .= "■ このあとの流れ\n";
                $replyBody .= "  1. 45分のオンライン相談で、いまの見積書・請求書と作る流れを伺います\n";
                $replyBody .= "  2. 御社の書類に合わせたデモ画面とお見積りをお出しします\n";
                $replyBody .= "  3. 画面を確かめてから、ご契約をご判断ください\n\n";
                $replyBody .= "※ ご相談・お見積り・デモのご提示まで費用はかかりません。\n";
            } elseif ($topic === 'shagai-web-tantou') {
                // 社外Web担当は、デモではなく、いまのホームページを拝見してお見積りする（2026-12-23 追加）
                $replyBody .= "■ このあとの流れ\n";
                $replyBody .= "  1. いまのホームページを、外から見える範囲で拝見します\n";
                $replyBody .= "  2. 45分のオンライン相談で、気になった所をお見せしながら伺います\n";
                $replyBody .= "  3. 毎月の作業と金額をお見積りします。ご確認のうえ、ご判断ください\n\n";
                $replyBody .= "※ ご相談・お見積りまで費用はかかりません。IDやパスワードは、メールやフォームに書かないでください。\n";
            } elseif ($topic === 'ai-kensaku-taisaku') {
                // AI検索対策は、デモではなく、調べる質問を決めてからお見積りする（2026-12-24 追加）
                $replyBody .= "■ このあとの流れ\n";
                $replyBody .= "  1. お送りいただいた内容と、ホームページを拝見します\n";
                $replyBody .= "  2. 45分のオンライン相談で、AIに聞く質問を一緒に決めます\n";
                $replyBody .= "  3. 調べる範囲と金額をお見積りします。ご確認のうえ、ご判断ください\n\n";
                $replyBody .= "※ ご相談・お見積りまで費用はかかりません。\n";
            } elseif ($topic === 'system-hikitsugi') {
                // システムの引き継ぎ・改修は、デモではなく、いまの状態を確かめてからお見積りする（2026-12-24 追加）
                $replyBody .= "■ このあとの流れ\n";
                $replyBody .= "  1. 45分のオンライン相談で、画面を見ながらお困りの所を伺います\n";
                $replyBody .= "  2. 秘密を守るお約束をしたうえで、中身と契約の状態を確かめます\n";
                $replyBody .= "  3. 直すか、作り直すか、道すじとお見積りをお出しします\n\n";
                $replyBody .= "※ 最初のご相談は無料です。中身を調べる作業に費用がかかる場合は、始める前に金額をお伝えします。\n";
                $replyBody .= "※ IDやパスワードは、メールやフォームに書かないでください。\n";
            } else {
                $replyBody .= "■ このあとの流れ\n";
                $replyBody .= "  1. 45分のオンライン相談で、御社の業務を伺います\n";
                $replyBody .= "  2. 次回のお打ち合わせで、御社専用のデモ画面をお見せします\n";
                $replyBody .= "  3. 費用と効果をご確認のうえ、ご発注をご判断ください\n\n";
                $replyBody .= "※ ご相談・お見積り・デモのご提示まで費用はかかりません。\n";
            }
            $replyBody .= "※ 全国オンラインで対応しております。\n\n";
        }
        $replyBody .= "お急ぎの場合は下記までお電話ください。\n";
        $replyBody .= "TEL: 03-6869-5250（平日 9:00-18:00）\n\n";
        $replyBody .= "━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n";
        $replyBody .= "TRUSTEP JAPAN株式会社\n";
        $replyBody .= "〒102-0074 東京都千代田区九段南 1-5-6 りそな九段ビル 5F\n";
        $replyBody .= "TEL: 03-6869-5250 / FAX: 03-4216-7051\n";
        $replyBody .= "https://trustep-japan.co.jp/\n";

        $replyHeaders  = "From: TRUSTEP JAPAN <noreply@trustep-japan.co.jp>\r\n";
        $replyHeaders .= "Content-Type: text/plain; charset=UTF-8\r\n";
        $replyHeaders .= "X-Mailer: TRUSTEP-JAPAN-ContactForm/2.0\r\n";

        mb_send_mail($email, $replySubject, $replyBody, $replyHeaders);
    }

    echo json_encode(['success' => true]);
} else {
    // メールは届かなかったが、ご相談の中身は上の contact-log-v2.csv に保存済みである。
    // そのため、ここに個人情報をもう一度書く必要はない。
    // どの行かは送信日時でたどれるので、時刻と符号だけを残す。
    error_log('[MAIL-FAIL] at=' . date('Y-m-d H:i:s') . ' company#=' . $spamTag($company)
        . ' email#=' . $spamTag($email) . ' ip#=' . $spamTag($clientIP)
        . ' ※中身は contact-log-v2.csv の同時刻の行にあります');
    echo json_encode(['success' => false, 'message' => 'Mail send failed']);
}
