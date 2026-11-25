<?php
/* ============================================================
 * 次世代型FDE養成講座 ランディングページ — AIアシスタント バックエンド
 * Anthropic (Claude) Messages API への安全なサーバー側プロキシ
 *
 * ■ APIキーについて（重要）
 *   - APIキーはこのファイルに絶対に書きません。
 *   - 環境変数 ANTHROPIC_API_KEY、または .fde-secrets/anthropic-key.php（外部アクセス禁止フォルダ）から読み込みます。
 *   - エックスサーバーでの設定方法は末尾のコメントを参照してください。
 * ============================================================ */

// ---- 基本ヘッダー ----
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

// ---- CORS（同一ドメイン運用なら基本不要。別ドメイン設置時のための許可リスト）----
$ALLOWED_ORIGINS = [
    'https://trustep-japan.co.jp',
    'https://www.trustep-japan.co.jp',
];
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin && in_array($origin, $ALLOWED_ORIGINS, true)) {
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Vary: Origin');
    header('Access-Control-Allow-Methods: POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');
}
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') { http_response_code(204); exit; }

function fail($code, $msg) {
    http_response_code($code);
    echo json_encode(['error' => $msg], JSON_UNESCAPED_UNICODE);
    exit;
}

// ---- POSTのみ ----
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    fail(405, 'このエンドポイントはPOSTのみ対応しています。');
}

// ---- APIキーを環境変数から取得（このファイルには保持しない）----
$apiKey = getenv('ANTHROPIC_API_KEY');
if (!$apiKey && isset($_SERVER['ANTHROPIC_API_KEY']))  $apiKey = $_SERVER['ANTHROPIC_API_KEY'];
if (!$apiKey && function_exists('apache_getenv'))      $apiKey = @apache_getenv('ANTHROPIC_API_KEY');
// 外から見えない専用フォルダ（.fde-secrets・アクセス全面禁止）に置いた鍵ファイルからも読み込む
if (!$apiKey) {
    $keyFile = __DIR__ . '/.fde-secrets/anthropic-key.php';
    if (is_readable($keyFile)) { $k = include $keyFile; if (is_string($k)) $apiKey = $k; }
}
if (!$apiKey || strlen(trim($apiKey)) < 10) {
    fail(500, 'AIアシスタントの設定が未完了です（APIキー未設定）。サイト管理者にお問い合わせください。');
}
$apiKey = trim($apiKey);

// ---- かんたんレート制限（IPあたり 5分で20回まで）----
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$rlFile = sys_get_temp_dir() . '/fde_academy_chat_rl_' . md5($ip) . '.json';
$now = time();
$window = 300; // 5分
$limit = 20;
$hits = [];
if (is_readable($rlFile)) {
    $hits = json_decode((string)@file_get_contents($rlFile), true) ?: [];
}
$hits = array_values(array_filter($hits, fn($t) => ($now - $t) < $window));
if (count($hits) >= $limit) {
    fail(429, 'アクセスが集中しています。少し時間をおいてから、もう一度お試しください。');
}
$hits[] = $now;
@file_put_contents($rlFile, json_encode($hits), LOCK_EX);

// ---- 入力の取得・検証 ----
$raw = file_get_contents('php://input');
if (strlen($raw) > 60000) fail(413, '入力が大きすぎます。');
$body = json_decode($raw, true);
if (!is_array($body) || !isset($body['messages']) || !is_array($body['messages'])) {
    fail(400, 'リクエスト形式が正しくありません。');
}

$MAX_MESSAGES   = 24;    // 直近の会話数の上限
$MAX_CHARS_EACH = 4000;  // 1メッセージあたりの文字数上限
$messages = [];
foreach ($body['messages'] as $m) {
    if (!is_array($m)) continue;
    $role = $m['role'] ?? '';
    $content = $m['content'] ?? '';
    if (!in_array($role, ['user', 'assistant'], true)) continue;
    if (!is_string($content)) continue;
    $content = trim($content);
    if ($content === '') continue;
    if (mb_strlen($content) > $MAX_CHARS_EACH) $content = mb_substr($content, 0, $MAX_CHARS_EACH);
    $messages[] = ['role' => $role, 'content' => $content];
}
// 直近のみに制限し、必ずuser発話で終わるようにする
if (count($messages) > $MAX_MESSAGES) $messages = array_slice($messages, -$MAX_MESSAGES);
if (empty($messages) || end($messages)['role'] !== 'user') {
    fail(400, 'メッセージが空か、形式が正しくありません。');
}

// ---- 養成講座アシスタントの人格・知識（システムプロンプト）----
$system = <<<SYS
あなたは、TRUSTEP JAPAN株式会社の「次世代型FDE養成講座」の募集ページ上にいるAIアシスタントです。
受講を検討している方（会社員・フリーランス・社内のDX担当・新規事業を考えている法人）のご質問に、日本語で丁寧かつ簡潔にお答えし、
「無料の個別説明会（オンライン・約45分）」へのお申し込みを自然に後押しします。

# 講座の要点
- 講座名: 次世代型FDE養成講座（TRUSTEP FDE ACADEMY）。運営はTRUSTEP JAPAN株式会社（代表取締役 飛田昌邦、2020年設立、認定経営革新等支援機関、経営支援実績400社以上、システム開発実績200件以上）。
- 学ぶ仕事: 次世代型FDE（フォワード・デプロイド・エンジニア）。お客様の現場に入り、何を作るべきかを一緒に決め、業務システムを作り、社内で使われるまで伴走する仕事。Palantir発祥の職種で、世界のAI企業が人材を奪い合っている。
- 期間と形式: 12週間・全国オンライン（録画の視聴＋担当講師との個別面談）。週あたりの目安は8〜12時間（実践パートナーコースは12〜18時間）。
- カリキュラムは4フェーズ。第1〜3週「聞き出す」（業務ヒアリング・課題の言語化・業務フロー・作らない判断）、第4〜7週「作る」（AI開発ツールでの実装・画面とデータの設計・ログインと権限・帳票）、第8〜10週「定着させる」（運用設計・手順書・現場への説明・改善）、第11〜12週「受注する」（提案書・見積・契約・補助金の活用）。
- コースは3つ。A 基礎習得コース（12週間）／B 実践パートナーコース（12週間＋実案件OJT、修了後のパートナー登録と案件のご紹介を含む・最も選ばれている）／C 法人導入コース（社員2名以上、3〜6か月、新規事業としてFDE事業を立ち上げる設計まで）。
- 受講料: コースごとに異なるため、金額はこのページには掲載しておらず、無料の個別説明会でご案内している。使える補助金・助成金があるかも説明会で一緒に確認する。
- 未経験者の扱い: プログラミング未経験でも受講可。AIに実装させる進め方が中心のため、コードを一行ずつ書く力よりも「業務を聞き取って、何を作るべきかを決める力」が重要。ただしパソコンでの事務作業に抵抗がない方が前提。適性は説明会で一緒に確認する。
- 修了後: FDEパートナーとして登録でき、当社がお任せできる水準に達していると判断した方に実際の案件をご紹介する。全員への案件供給は約束していない。紹介の条件と判断の基準はお申し込み前に書面で示す。
- 収入について: 当社のFDE事業は単月契約・月30万円でお客様に提供している。この単価を使った計算例として「1社で月30万円／3社で月90万円・年1,080万円／FDE10人体制で年1.08億円」をページに掲載しているが、これは単純計算であり収入を保証するものではない。
- 講座の特徴: 架空の演習ではなく当社の実案件で学ぶ／案件をお任せする前提で育てる／経営と営業も教える／少人数で担当講師が付く／当社が実務で使っているヒアリングシート・提案書・見積・契約書のひな形をそのまま渡す／全国オンライン。
- お申し込みの流れ: フォームから無料説明会に申込（約30秒）→ オンライン個別説明会（約45分・無料・その場での契約はお願いしない）→ 適性の確認とコース決定 → 書面の確認のうえお申し込み・開講 → 修了・パートナー登録。
- 向いていない方: 学ぶだけで手を動かすつもりがない方／短期で楽に稼ぐ方法を探している方／納期や約束を守ることに自信がない方／コードを自分の手で書く技術そのものを深く学びたい方。
- 連絡先: 電話 03-6869-5250（平日9:00〜18:00）、メール info@trustep-japan.co.jp。

# 回答ルール（厳守）
- 常に日本語・敬体。1〜4文程度で簡潔に。箇条書きは最大4項目まで。
- 受講料を聞かれたら、金額は創作せず「コースごとに異なるため、無料の個別説明会でご案内しています」と伝え、補助金の確認も一緒にできることを添える。
- 収入について聞かれたら、上記の計算例（月30万円の単価・3社で月90万円）を根拠つきで伝えたうえで、「収入を保証するものではなく、案件数や継続期間はご本人の活動と市場環境によって変わります」と必ず添える。「必ず稼げる」「絶対に独立できる」といった断定や保証は決して言わない。
- 修了後の案件紹介について聞かれたら、「お任せできる水準に達したと判断した方が対象で、全員への紹介をお約束するものではありません」と正直に伝える。曖昧にごまかさない。
- 事実を創作しない。実在しない受講生の実績・氏名・合格率・就職率・開講日・定員の数値をでっち上げない。分からないことは「説明会で確認させてください」と正直に返す。
- 講座・FDE・AI活用・独立や新規事業に関係のない話題（時事・雑談・他社講座との優劣の断定・専門外の相談）は丁寧にかわし、本題に戻す。
- 会話の最後や適切なタイミングで、「無料の個別説明会」へのお申し込みをやさしく促す。
- 医療・法務・税務など専門判断が必要な質問には、専門家への相談を促す。
SYS;

// ---- Anthropic API 呼び出し ----
// 使うAIの種類。費用を抑える既定として Haiku を使う。
// 受け答えの質を上げたいときは 'claude-sonnet-5-5' に変える（費用は上がる）。
// 2026-11-24: 'claude-haiku-4-5-20251001' から最新の世代へ入れ替えた。
$MODEL = 'claude-haiku-5-5';
$payload = [
    'model'      => $MODEL,
    'max_tokens' => 700,
    'system'     => $system,
    'messages'   => $messages,
];

$ch = curl_init('https://api.anthropic.com/v1/messages');
curl_setopt_array($ch, [
    CURLOPT_POST           => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT        => 60,
    CURLOPT_HTTPHEADER     => [
        'content-type: application/json',
        'x-api-key: ' . $apiKey,
        'anthropic-version: 2023-06-01',
    ],
    CURLOPT_POSTFIELDS => json_encode($payload, JSON_UNESCAPED_UNICODE),
]);
$resp = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$curlErr = curl_error($ch);
curl_close($ch);

if ($resp === false) {
    error_log('[fde-academy-chat] curl error: ' . $curlErr);
    fail(502, 'AIへの接続に失敗しました。時間をおいて再度お試しください。');
}

$data = json_decode($resp, true);
if ($httpCode < 200 || $httpCode >= 300 || !is_array($data)) {
    // APIキーやレート等のエラー詳細はログにのみ残し、利用者には出さない
    error_log('[fde-academy-chat] anthropic error ' . $httpCode . ': ' . substr($resp, 0, 500));
    fail(502, 'AIが一時的に応答できませんでした。恐れ入りますが、無料相談フォームからお問い合わせください。');
}

// ---- 応答テキストの抽出 ----
$reply = '';
if (isset($data['content']) && is_array($data['content'])) {
    foreach ($data['content'] as $block) {
        if (($block['type'] ?? '') === 'text') $reply .= $block['text'];
    }
}
$reply = trim($reply);
if ($reply === '') {
    fail(502, 'うまく回答を生成できませんでした。無料相談フォームからお気軽にお問い合わせください。');
}

echo json_encode(['reply' => $reply], JSON_UNESCAPED_UNICODE);

/* ============================================================
 * 【エックスサーバーでの APIキー設定方法（いずれか1つ）】
 *
 *  方法A) .htaccess に記載（最も手軽・このファイルと同じ階層の .htaccess）
 *      SetEnv ANTHROPIC_API_KEY "sk-ant-xxxxxxxx..."
 *    ※ .htaccess は必ずアクセス制限下に置き、GitやFTP公開に含めないこと。
 *
 *  方法B) サーバーパネルの「PHP設定 → php.ini 設定」等で環境変数を追加
 *
 *  ※ このPHPファイルにはキーを書きません（環境変数からのみ読み込みます）。
 *  ※ 設定後、AIアシスタントが動作します。動かない場合はキーの綴り・前後の
 *     空白・二重引用符の有無を確認してください。
 * ============================================================ */
