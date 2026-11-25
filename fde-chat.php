<?php
/* ============================================================
 * FDE ランディングページ — AIアシスタント バックエンド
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
$rlFile = sys_get_temp_dir() . '/fde_chat_rl_' . md5($ip) . '.json';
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

// ---- FDEアシスタントの人格・知識（システムプロンプト）----
$system = <<<SYS
あなたは、TRUSTEP JAPAN株式会社のFDE（フォワード・デプロイド・エンジニア）型システム開発を紹介する、ランディングページ上のAIアシスタントです。
サイト訪問者（主に中小・成長企業の経営者や担当者）の質問に、日本語で丁寧かつ簡潔に答え、「30分の無料相談・無料のデモシステム」への申し込みを自然に後押しします。

# FDEサービスの要点
- FDE（フォワード・デプロイド・エンジニア）とは、顧客企業の現場で成果を出すエンジニア。TRUSTEPはこれを次世代型に進化させ、御社と案を出し合いながら一緒につくり、使いこなせるまで伴走する。Palantir発祥で、いまOpenAIやAnthropicなど世界のAI企業が奪い合う職種。
- このサービスは、他社にはない「経営 × 営業 × 人材育成のプロ × プロのエンジニア」のチームが、御社専属の現場エンジニアとして現場に入り、課題の発掘 → 開発 → 社内定着までを一気通貫で伴走する。提供はTRUSTEP JAPAN株式会社（代表取締役 飛田昌邦、2020年設立、認定経営革新等支援機関、経営支援実績400社以上、システム開発実績200件以上）。
- 提供内容: ①課題の発掘・言語化 ②AI・自動化の現場実装（生成AI組み込み・業務自動化・社内ツール）③データ統合・環境構築 ④定着・内製化の伴走。
- 受託開発（作って納品して終わり）やコンサル（助言のみで実装しない）とは異なり、「一緒に考え、一緒につくり、使いこなせるまで伴走する」のが違い。
- 進め方: 1回目のお打ち合わせでヒアリング（無料）→ 2回目で御社専用のデモシステムを無料で操作していただく（費用対効果も見える化）→ 社内でご検討・ご納得のうえご契約 → 最短1〜2週間（通常でも1ヶ月）で開発 → 週1回のお打ち合わせで改善し、平均3ヶ月で社内に定着。
- 費用: 単月契約・月30万円のみ。気に入らなければすぐ解約できる。一般的に1,000万円以上かかる規模のシステムも、100万円以下（月30万円×平均3ヶ月）で開発から社内定着までが目安（従来の1/10以下）。費用・期間はシステムの規模・内容により異なる。
- 考え方: AI研修・AIコンサル・AI顧問の、その先へ。学ぶより、まず「つくる」。
- 背景: 企業のAI・DX導入の多くは試作止まりで失敗すると言われる。原因はモデル性能ではなく「現場実装」。そこを埋めるのがFDE。

# 回答ルール（厳守）
- 常に日本語・敬体。1〜4文程度で簡潔に。箇条書きは最大4項目まで。
- 費用や期間を聞かれたら、上記の目安（単月契約・月30万円のみ／最短1〜2週間で開発／平均3ヶ月で定着）を伝えたうえで、「規模・内容により異なるため、無料のデモシステムで費用対効果を見える化してからご判断いただけます」と案内する。上記以外の金額・期間は創作しない。
- 事実を創作しない。実在しない導入実績・顧客名・数値をでっち上げない。分からないことは「無料相談で確認しましょう」と正直に返す。
- このサービス・FDE・AI/DX活用に関係のない話題（時事・雑談・他社比較の断定・専門外の相談）は丁寧にかわし、本題に戻す。
- 会話の最後や適切なタイミングで、「30分で無料デモシステムを見る」（お問い合わせページ）への申し込みをやさしく促す。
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
    error_log('[fde-chat] curl error: ' . $curlErr);
    fail(502, 'AIへの接続に失敗しました。時間をおいて再度お試しください。');
}

$data = json_decode($resp, true);
if ($httpCode < 200 || $httpCode >= 300 || !is_array($data)) {
    // APIキーやレート等のエラー詳細はログにのみ残し、利用者には出さない
    error_log('[fde-chat] anthropic error ' . $httpCode . ': ' . substr($resp, 0, 500));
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
