<?php
/**
 * ============================================================================
 *  TRUSTEP JAPAN - アクセス状況の確認画面（社内用） (access-report.php)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 * ----------------------------------------------------------------------------
 *  使い方:
 *    https://trustep-japan.co.jp/access-report.php?key=（合言葉）
 *    合言葉は access-log/.reportkey に入っています（外からは読めません）。
 *
 *  何が見えるか:
 *    ページごとの「表示回数」「問い合わせ件数」「問い合わせ率」
 *    参照元（どこから来たか）／端末の内訳／日別の推移
 * ============================================================================
 */

$LOG_DIR = __DIR__ . '/access-log';
$KEY_FILE = $LOG_DIR . '/.reportkey';

// 合言葉が無ければ作る（初回アクセス時）
if (!is_dir($LOG_DIR)) { @mkdir($LOG_DIR, 0700, true); }
$key = @file_get_contents($KEY_FILE);
if ($key === false || strlen(trim($key)) < 12) {
    $key = bin2hex(random_bytes(8));
    @file_put_contents($KEY_FILE, $key);
    @chmod($KEY_FILE, 0600);
}
$key = trim($key);

header('X-Robots-Tag: noindex, nofollow');

if (!isset($_GET['key']) || !hash_equals($key, (string)$_GET['key'])) {
    http_response_code(403);
    header('Content-Type: text/html; charset=utf-8');
    echo '<!doctype html><meta charset="utf-8"><title>アクセス状況</title>'
       . '<body style="font-family:sans-serif;padding:40px;color:#16202e;">'
       . '<h1 style="font-size:18px;">合言葉が必要です</h1>'
       . '<p style="font-size:14px;color:#61707f;">サーバー上の <code>access-log/.reportkey</code> に書かれた合言葉を、'
       . 'アドレスの末尾に <code>?key=合言葉</code> の形で付けてアクセスしてください。</p></body>';
    exit;
}

/* ★2026-12-02 追加：日本時間で扱う。
   時間帯の指定が無いと、月初の朝9時より前に開いたときに
   先月の記録を表示してしまう（サーバーの既定が世界標準時のため）。 */
date_default_timezone_set('Asia/Tokyo');

// ---------------------------------------------------------------------------
// 対象の月
// ---------------------------------------------------------------------------
$month = isset($_GET['m']) && preg_match('/^\d{4}-\d{2}$/', $_GET['m']) ? $_GET['m'] : date('Y-m');
$file  = $LOG_DIR . '/' . $month . '.csv';

$months = [];
foreach (glob($LOG_DIR . '/*.csv') as $f) { $months[] = basename($f, '.csv'); }
rsort($months);

$views = []; $leads = []; $froms = []; $devices = []; $days = []; $visitors = [];
$total = 0;

if (file_exists($file) && ($fh = fopen($file, 'r'))) {
    fgetcsv($fh); // 見出し行
    while (($r = fgetcsv($fh)) !== false) {
        if (count($r) < 7) continue;
        [$dt, $type, $path, $from, $device, $w, $visitor] = $r;
        $total++;
        $day = substr($dt, 0, 10);
        $days[$day] ??= ['view' => 0, 'lead' => 0];
        if ($type === '問い合わせ') {
            $leads[$path] = ($leads[$path] ?? 0) + 1;
            $days[$day]['lead']++;
        } else {
            $views[$path] = ($views[$path] ?? 0) + 1;
            $days[$day]['view']++;
            $froms[$from] = ($froms[$from] ?? 0) + 1;
            $devices[$device] = ($devices[$device] ?? 0) + 1;
            $visitors[$visitor] = true;
        }
    }
    fclose($fh);
}

arsort($views); arsort($froms); arsort($devices); ksort($days);
$totalViews = array_sum($views);
$totalLeads = array_sum($leads);
$uniq = count($visitors);

function h($s) { return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8'); }
?><!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>アクセス状況｜社内用｜TRUSTEP JAPAN</title>
<style>
*{box-sizing:border-box}
body{margin:0;font-family:'Noto Sans JP',-apple-system,'Hiragino Sans','Yu Gothic',sans-serif;background:#f0f4fa;color:#16202e;line-height:1.8}
header{background:linear-gradient(160deg,#1a2f5e,#0d1f3c);color:#fff;padding:26px 24px}
header h1{margin:0 0 4px;font-size:20px}
header p{margin:0;font-size:13px;color:rgba(255,255,255,.75)}
.wrap{max-width:1000px;margin:0 auto;padding:24px}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin-bottom:24px}
.card{background:#fff;border:1px solid #e5e9f0;border-radius:14px;padding:18px 20px}
.card b{display:block;font-size:30px;font-weight:900;color:#1a2f5e;line-height:1.2}
.card span{font-size:12.5px;color:#61707f}
.card.gold b{color:#b8963e}
h2{font-size:16px;margin:26px 0 12px;color:#1a2f5e}
table{width:100%;border-collapse:collapse;background:#fff;border:1px solid #e5e9f0;border-radius:12px;overflow:hidden;font-size:13.5px}
th,td{padding:10px 14px;text-align:left;border-bottom:1px solid #eef1f6}
th{background:#f6f8fb;font-size:12px;color:#61707f;font-weight:700}
td.n{text-align:right;font-variant-numeric:tabular-nums}
tr:last-child td{border-bottom:0}
.bar{height:6px;background:#e8eef7;border-radius:3px;overflow:hidden;margin-top:4px}
.bar i{display:block;height:100%;background:linear-gradient(90deg,#b8963e,#d4af50)}
.rate{font-weight:700;color:#b8963e}
.empty{background:#fff;border:1px dashed #cdd6e3;border-radius:14px;padding:34px;text-align:center;color:#61707f;font-size:14px}
nav.m{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:18px}
nav.m a{background:#fff;border:1px solid #e5e9f0;border-radius:8px;padding:6px 12px;font-size:12.5px;text-decoration:none;color:#16202e}
nav.m a.on{background:#1a2f5e;color:#fff;border-color:#1a2f5e;font-weight:700}
footer{text-align:center;padding:22px;font-size:11.5px;color:#9aa7b4}
</style>
</head>
<body>
<header>
  <h1>アクセス状況</h1>
  <p><?= h($month) ?> ／ 社内用（外部サービスは使っていません。データは自社サーバー内のみ）</p>
</header>
<div class="wrap">

<?php if (count($months) > 1): ?>
<nav class="m">
<?php foreach ($months as $m): ?>
  <a href="?key=<?= h($key) ?>&m=<?= h($m) ?>" class="<?= $m === $month ? 'on' : '' ?>"><?= h($m) ?></a>
<?php endforeach; ?>
</nav>
<?php endif; ?>

<?php if ($total === 0): ?>
  <div class="empty">
    <b style="font-size:16px;color:#16202e;">まだ記録がありません</b><br>
    サイトが開かれると、ここに数字が出ます。公開直後は数時間お待ちください。
  </div>
<?php else: ?>

<div class="cards">
  <div class="card"><b><?= number_format($totalViews) ?></b><span>ページが開かれた回数</span></div>
  <div class="card"><b><?= number_format($uniq) ?></b><span>訪問した人数（日別の概算）</span></div>
  <div class="card gold"><b><?= number_format($totalLeads) ?></b><span>問い合わせ件数</span></div>
  <div class="card gold"><b><?= $totalViews > 0 ? number_format($totalLeads / $totalViews * 100, 2) : '0' ?>%</b><span>問い合わせ率</span></div>
</div>

<h2>ページ別（表示が多い順）</h2>
<table>
  <tr><th>ページ</th><th style="width:90px;">表示</th><th style="width:90px;">問い合わせ</th><th style="width:90px;">率</th></tr>
<?php
$max = $totalViews > 0 ? max($views) : 1;
$shown = 0;
foreach ($views as $p => $v):
  if ($shown++ >= 40) break;
  $l = $leads[$p] ?? 0;
?>
  <tr>
    <td><?= h($p) ?><div class="bar"><i style="width:<?= (int)($v / $max * 100) ?>%"></i></div></td>
    <td class="n"><?= number_format($v) ?></td>
    <td class="n"><?= $l > 0 ? '<b style="color:#b8963e;">' . number_format($l) . '</b>' : '—' ?></td>
    <td class="n"><?= $v > 0 && $l > 0 ? '<span class="rate">' . number_format($l / $v * 100, 1) . '%</span>' : '—' ?></td>
  </tr>
<?php endforeach; ?>
</table>

<?php
// 表示が無いのに問い合わせがあったページ（記録の取りこぼし確認用）
$orphan = array_diff_key($leads, $views);
if ($orphan):
?>
<h2>問い合わせのみ記録されたページ</h2>
<table>
  <tr><th>ページ</th><th style="width:90px;">問い合わせ</th></tr>
<?php foreach ($orphan as $p => $l): ?>
  <tr><td><?= h($p) ?></td><td class="n"><?= number_format($l) ?></td></tr>
<?php endforeach; ?>
</table>
<?php endif; ?>

<h2>どこから来たか</h2>
<table>
  <tr><th>参照元</th><th style="width:100px;">件数</th></tr>
<?php $i = 0; foreach ($froms as $f => $c): if ($i++ >= 15) break; ?>
  <tr><td><?= h($f) ?></td><td class="n"><?= number_format($c) ?></td></tr>
<?php endforeach; ?>
</table>

<h2>端末</h2>
<table>
  <tr><th>種別</th><th style="width:100px;">件数</th><th style="width:90px;">割合</th></tr>
<?php foreach ($devices as $d => $c): ?>
  <tr><td><?= h($d) ?></td><td class="n"><?= number_format($c) ?></td><td class="n"><?= number_format($c / max(1, $totalViews) * 100, 1) ?>%</td></tr>
<?php endforeach; ?>
</table>

<h2>日別</h2>
<table>
  <tr><th>日付</th><th style="width:90px;">表示</th><th style="width:100px;">問い合わせ</th></tr>
<?php foreach (array_reverse($days, true) as $d => $v): ?>
  <tr><td><?= h($d) ?></td><td class="n"><?= number_format($v['view']) ?></td><td class="n"><?= $v['lead'] > 0 ? '<b style="color:#b8963e;">' . $v['lead'] . '</b>' : '—' ?></td></tr>
<?php endforeach; ?>
</table>

<?php endif; ?>
</div>
<footer>
  個人を特定する情報（氏名・メール・IPアドレス・Cookie）は記録していません。<br>
  TRUSTEP JAPAN株式会社｜社内用
</footer>
</body>
</html>
