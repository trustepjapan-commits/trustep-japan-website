/**
 * dup-scan.mjs — 隠れた「共食い」を洗い出す
 *
 * なぜ要るか（2026-12-04）：
 *   綴り違いのファイル名（hojin/houjin）で、ほぼ同じ題名の記事が別々の作業で
 *   2本でき、同じ検索語で共倒れしていた（表示157回なのに44位）。同じ落とし穴の
 *   隠れ重複が他にもある可能性が高いので、総当たりで洗い出す。
 *
 * やること：
 *   ①題名の「かぶりの手がかりになる語」で、2〜6本が競合している語を、
 *     実際の検索表示回数（Search Console）の多い順に並べる。
 *   ②綴り違い・日付違いで中身がほぼ同じになりうる slug の組を出す。
 *
 * 使い方： node tools/dup-scan.mjs
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { collectTitles, termsOf } from './title-dup.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SC_DIR = join(ROOT, 'sales-tools/search-console-log');

// ── Search Console の最新データ（語→表示回数）────────────────
function loadSC() {
  if (!existsSync(SC_DIR)) return null;
  const files = readdirSync(SC_DIR).filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort();
  if (!files.length) return null;
  const latest = files[files.length - 1];
  const data = JSON.parse(readFileSync(join(SC_DIR, latest), 'utf-8'));
  return { date: latest.replace('.json', ''), rows: data.rows || [] };
}

// ある語について、その語を含む検索語の表示回数の合計を返す
function impsForTerm(term, rows) {
  let imps = 0, clicks = 0;
  for (const r of rows) {
    if (String(r.query).includes(term)) { imps += r.imps || 0; clicks += r.clicks || 0; }
  }
  return { imps, clicks };
}

// slug を綴り違い・日付違いに強い形へ正規化
function normSlug(file) {
  let s = file.replace(/^blog\//, '').replace(/\.html$/, '').replace(/^\d{4}-\d{2}-\d{2}-/, '');
  s = s.toLowerCase().replace(/-/g, '');
  s = s.replace(/ou/g, 'o').replace(/oo/g, 'o').replace(/uu/g, 'u'); // houjin→hojin 等
  return s;
}

const sc = loadSC();
const pages = collectTitles();

// ── ① 題名の共食い（2〜6本が同じ語を持つ）────────────────
const termMap = new Map(); // term -> [page,...]
for (const p of pages) {
  for (const t of termsOf(p.title)) {
    if (!termMap.has(t)) termMap.set(t, []);
    termMap.get(t).push(p);
  }
}
let clusters = [];
for (const [term, ps] of termMap) {
  if (ps.length < 2 || ps.length > 6) continue;
  const sig = sc ? impsForTerm(term, sc.rows) : { imps: 0, clicks: 0 };
  clusters.push({ term, pages: ps, imps: sig.imps, clicks: sig.clicks });
}
// 短い語が長い語に含まれ、相手集合も同じなら長いほうだけ残す
clusters = clusters.filter(
  (h) => !clusters.some((o) => o !== h && o.term.includes(h.term) && o.term !== h.term && o.pages.length >= h.pages.length)
);
// 表示回数の多い順 → 競合本数の多い順
clusters.sort((a, b) => b.imps - a.imps || b.pages.length - a.pages.length);

// ── ② 綴り違い・日付違いで中身が近いおそれのある slug 組 ────
const byNorm = new Map();
for (const p of pages.filter((p) => p.file.startsWith('blog/'))) {
  const k = normSlug(p.file);
  if (!byNorm.has(k)) byNorm.set(k, []);
  byNorm.get(k).push(p);
}
const slugDups = [...byNorm.values()].filter((g) => g.length >= 2);

// ── 出力 ───────────────────────────────────────────────
const L = (s = '') => console.log(s);
L();
L('━'.repeat(60));
L(`  隠れた共食いの洗い出し　${sc ? '（検索データ ' + sc.date + '）' : '（検索データなし）'}`);
L('━'.repeat(60));

L();
L('  ① 綴り違い・日付違いで、ほぼ同じ記事になっている組');
L('  ' + '─'.repeat(56));
if (!slugDups.length) L('    見つかりませんでした。');
for (const g of slugDups) {
  L(`    ⚠ ${g.map((p) => p.file.replace('blog/', '')).join('  と  ')}`);
  for (const p of g) L(`        ${p.title}`);
}

L();
L('  ② 同じ語で competing（2本以上）している題名　表示回数の多い順');
L('  ' + '─'.repeat(56));
const top = clusters.filter((c) => c.imps > 0).slice(0, 15);
if (!top.length) L('    検索表示のある競合語は見つかりませんでした。');
for (const c of top) {
  L(`    「${c.term}」  表示${c.imps} クリック${c.clicks}  ${c.pages.length}本が競合`);
  for (const p of c.pages) L(`        ・${p.file.replace('blog/', '')}  ${p.title}`);
}
L();
L('  ※「表示」はその語を含む検索語の合計。競合が多く表示も多い語ほど、');
L('     本命を1つに絞ると損の回収が大きい。');
L();
