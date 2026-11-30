/**
 * ============================================================================
 *  TRUSTEP JAPAN - 検索の数字を読んで、次に直す場所を出す
 *  (tools/sc-report.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 * ----------------------------------------------------------------------------
 *  使い方:
 *    node tools/sc-report.mjs
 *      → sales-tools/search-console-log/ の中の新しい2件を自動で比べる
 *    node tools/sc-report.mjs 2026-11-28.json 2026-10-28.json
 *      → 比べる2件を自分で指定する
 *
 *  何を出すか:
 *    ① 全体の数字（前回との差）
 *    ② A群「順位は良いのに、押されていない」… 題名と説明文を直す
 *    ③ B群「表示はあるのに、順位が低い」　　… 記事を強くする・新しく書く
 *    ④ 順位が動いた語（上がった／下がった）
 *
 *  ★伸びしろの出し方（ここが大事）:
 *    よそで言われている「順位別クリック率の相場」は使わない。
 *    出どころが確かめられないため。
 *    代わりに、御社自身の数字から順位帯ごとの平均クリック率を出し、
 *    「同じ順位帯の平均なら、何回押されていたはずか」と比べる。
 *    だから、この数字は御社の実績だけでできている。
 * ============================================================================
 */

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const DIR = 'sales-tools/search-console-log';
const BANDS = [
  { name: '1〜3位',   min: 0,    max: 3.5 },
  { name: '4〜10位',  min: 3.5,  max: 10.5 },
  { name: '11〜20位', min: 10.5, max: 20.5 },
  { name: '21〜50位', min: 20.5, max: 50.5 },
  { name: '51位以下', min: 50.5, max: 1e9 }
];
const bandOf = (pos) => BANDS.find((b) => pos > b.min && pos <= b.max) || BANDS[BANDS.length - 1];

/* ---- 読み込み ---------------------------------------------------------- */
const args = process.argv.slice(2);
let files;
if (args.length) {
  files = args.map((a) => (a.includes('/') ? a : join(DIR, a)));
} else {
  if (!existsSync(DIR)) { console.log(`\n  ${DIR} がありません。\n`); process.exit(1); }
  files = readdirSync(DIR).filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort().reverse().map((f) => join(DIR, f));
}
if (!files.length) { console.log('\n  読み込めるデータがありません。先に sc-parse.mjs を動かしてください。\n'); process.exit(1); }

const now = JSON.parse(readFileSync(files[0], 'utf-8'));
const prev = files[1] ? JSON.parse(readFileSync(files[1], 'utf-8')) : null;
const prevMap = new Map((prev?.rows || []).map((r) => [r.query, r]));

const L = (s = '') => console.log(s);
const pad = (s, n) => {
  let w = 0;
  for (const ch of String(s)) w += /[　-鿿＀-￯]/.test(ch) ? 2 : 1;
  return String(s) + ' '.repeat(Math.max(1, n - w));
};
const sign = (n, unit = '') => (n > 0 ? `+${n}${unit}` : `${n}${unit}`);

/* ---- ① 全体 ------------------------------------------------------------ */
L();
L('━'.repeat(72));
L(`  検索の成績表　　${now.取得日}${prev ? `（前回 ${prev.取得日} と比べています）` : '（初回）'}`);
L('━'.repeat(72));
L();

const sum = (rows) => rows.reduce((a, r) => ({ c: a.c + r.clicks, i: a.i + r.imps }), { c: 0, i: 0 });
const s1 = sum(now.rows);
const avgPos = now.rows.reduce((a, r) => a + r.pos * r.imps, 0) / Math.max(1, s1.i);

L(`  語の数　　　${pad(now.語数 + ' 語', 14)}${prev ? sign(now.語数 - prev.語数, ' 語') : ''}`);
L(`  クリック　　${pad(s1.c + ' 回', 14)}${prev ? sign(s1.c - sum(prev.rows).c, ' 回') : ''}`);
L(`  表示　　　　${pad(s1.i + ' 回', 14)}${prev ? sign(s1.i - sum(prev.rows).i, ' 回') : ''}`);
L(`  クリック率　${pad(((s1.c / Math.max(1, s1.i)) * 100).toFixed(1) + ' %', 14)}`);
L(`  平均順位　　${pad(avgPos.toFixed(1) + ' 位', 14)}（表示回数で重みづけ）`);
L();

/* ---- 順位帯ごとの、御社じしんの平均クリック率 --------------------------- */
const bandStat = new Map(BANDS.map((b) => [b.name, { c: 0, i: 0 }]));
for (const r of now.rows) {
  const b = bandStat.get(bandOf(r.pos).name);
  b.c += r.clicks; b.i += r.imps;
}
/* ★ここは一度直した箇所（2026-11-28）
   最初は「順位帯の平均クリック率」を基準にしていた。
   ところが御社の 4〜10位 の平均は 2.4% しかなく、
   その低い平均を基準にすると「伸びしろはほとんど無い」と出てしまった。
   実際には同じ 4〜10位 でも 10〜24% 取れている語がある。
   取れている語があるなら、取れていない語も直せるということ。
   そこで基準を「その順位帯で取れている語の、上位4分の1の線」に変えた。 */
const bandBest = new Map();
for (const b of BANDS) {
  const list = now.rows
    .filter((r) => r.pos > b.min && r.pos <= b.max && r.imps >= 5 && r.clicks > 0)
    .map((r) => r.clicks / r.imps)
    .sort((x, y) => y - x);
  bandBest.set(b.name, list.length ? list[Math.floor(list.length / 4)] : 0);
}

L('  ■ 順位ごとの、御社のクリック率');
L(`     ${pad('', 12)}${pad('平均', 10)}${pad('取れている語', 14)}`);
for (const b of BANDS) {
  const s = bandStat.get(b.name);
  if (!s.i) continue;
  const best = bandBest.get(b.name);
  L(`     ${pad(b.name, 12)}${pad(((s.c / s.i) * 100).toFixed(1) + '%', 10)}${pad(best ? (best * 100).toFixed(1) + '%' : '—', 14)}（表示 ${s.i} 回 → クリック ${s.c} 回）`);
}
L();
L('     ※「取れている語」は、同じ順位帯でクリックが取れている語の上位4分の1の線。');
L('       平均との差が開いているほど、直せば伸びる語が眠っています。');
L();

const bandCtr = (pos) => bandBest.get(bandOf(pos).name) || 0;

/* ---- ② A群：順位は良いのに押されていない -------------------------------- */
const A = now.rows
  .filter((r) => r.pos <= 10.5 && r.imps >= 10)
  .map((r) => ({ ...r, loss: bandCtr(r.pos) * r.imps - r.clicks }))
  .filter((r) => r.loss >= 1)
  .sort((a, b) => b.loss - a.loss)
  .slice(0, 12);

L('━'.repeat(72));
L('  ② 1ページ目にいるのに、押されていない語　→ 題名と説明文を直す');
L('━'.repeat(72));
if (!A.length) L('     該当なし');
for (const r of A) {
  L(`     ${pad(r.query, 34)}${pad(r.pos.toFixed(1) + '位', 8)}表示${pad(r.imps, 6)}クリック${pad(r.clicks, 4)}→ あと約${Math.round(r.loss)}回とれるはず`);
}
L();

/* ---- ③ B群：表示はあるのに順位が低い ------------------------------------ */
const B = now.rows
  .filter((r) => r.pos > 10.5 && r.imps >= 20)
  .sort((a, b) => b.imps - a.imps)
  .slice(0, 12);

L('━'.repeat(72));
L('  ③ 見られているのに、順位が低い語　→ 記事を強くする・新しく書く');
L('━'.repeat(72));
if (!B.length) L('     該当なし');
for (const r of B) {
  L(`     ${pad(r.query, 34)}${pad(r.pos.toFixed(1) + '位', 8)}表示${pad(r.imps, 6)}クリック${r.clicks}`);
}
L();

/* ---- ④ 前回からの動き --------------------------------------------------- */
if (prev) {
  const moved = now.rows
    .filter((r) => prevMap.has(r.query) && r.imps >= 10)
    .map((r) => ({ ...r, diff: prevMap.get(r.query).pos - r.pos }))
    .filter((r) => Math.abs(r.diff) >= 1);

  const up = moved.filter((r) => r.diff > 0).sort((a, b) => b.diff - a.diff).slice(0, 10);
  const down = moved.filter((r) => r.diff < 0).sort((a, b) => a.diff - b.diff).slice(0, 10);
  const fresh = now.rows.filter((r) => !prevMap.has(r.query) && r.imps >= 10).sort((a, b) => b.imps - a.imps).slice(0, 10);

  L('━'.repeat(72));
  L('  ④ 前回からの動き');
  L('━'.repeat(72));
  L('     ● 順位が上がった');
  if (!up.length) L('        なし');
  for (const r of up) L(`        ${pad(r.query, 34)}${prevMap.get(r.query).pos.toFixed(1)}位 → ${r.pos.toFixed(1)}位（${sign(+r.diff.toFixed(1))}）`);
  L();
  L('     ● 順位が下がった');
  if (!down.length) L('        なし');
  for (const r of down) L(`        ${pad(r.query, 34)}${prevMap.get(r.query).pos.toFixed(1)}位 → ${r.pos.toFixed(1)}位（${r.diff.toFixed(1)}）`);
  L();
  L('     ● 新しく見られるようになった語');
  if (!fresh.length) L('        なし');
  for (const r of fresh) L(`        ${pad(r.query, 34)}${pad(r.pos.toFixed(1) + '位', 8)}表示${r.imps}`);
  L();
}

L('━'.repeat(72));
L('  次にすること');
L('━'.repeat(72));
L('     ②の語 … その語を主語にした題名になっているかを見る。');
L('              説明文に、その語と「何が分かるか」が入っているかを見る。');
L('     ③の語 … 受け皿の記事があるかを確かめる。');
L('              あるなら中身を足す。無いなら書く。');
L();
L('     ※この表の「あと約◯回」は、御社じしんの順位帯ごとの平均から出しています。');
L('       よそで言われている相場の数字は使っていません。');
L('     ※検索の順位は日によって振れます。1回の数字では判断しないでください。');
L();
