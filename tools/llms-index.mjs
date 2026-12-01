/**
 * ============================================================================
 *  TRUSTEP JAPAN - 会社の説明書（llms.txt）に、全ページの索引を保つ
 *  (tools/llms-index.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  ★なぜ要るか
 *    llms.txt は、ChatGPT などのAIがこのサイトを読むときの地図です。
 *    ここに載っていないページは、AIから見て「無い」のと同じ扱いになりがちです。
 *    2026-11-28 時点で、173ページのうち124ページが載っていませんでした。
 *
 *  ★何をするか
 *    サイトマップに載っている全ページの題名と説明文を読み、
 *    llms.txt の決まった場所（下の2つの目印の間）を丸ごと書き換えます。
 *    目印の外（手で書いた事実の説明）には、一切触りません。
 *
 *  ★使い方
 *      node tools/llms-index.mjs --dry   … 下見（書き換えない）
 *      node tools/llms-index.mjs         … 書き換える
 * ==========================================================================*/

import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DRY = process.argv.includes('--dry');
const BEGIN = '<!-- ここから下は tools/llms-index.mjs が自動で書き換えます。手で直さないでください -->';
const END = '<!-- 自動で書き換えるのはここまで -->';

const sm = readFileSync(join(ROOT, 'sitemap.xml'), 'utf8');
const pages = [];
for (const m of sm.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
  const loc = (m[1].match(/<loc>(.*?)<\/loc>/) || [])[1];
  if (!loc) continue;
  let rel = loc.replace(/^https?:\/\/[^/]+\//, '');
  if (rel === '' || rel.endsWith('/')) rel += 'index.html';
  pages.push({ url: loc, file: rel });
}

const clean = (s) =>
  String(s)
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

/* 題名から、サイト共通の後ろの部分を落として読みやすくする */
const shortTitle = (t) =>
  clean(t).replace(/\s*[｜|]\s*TRUSTEP JAPAN.*$/, '').replace(/\s*[｜|]\s*TRUSTEP GROW.*$/, '').trim();

/* ページを種類ごとに分ける */
const bucketOf = (file) => {
  if (file.startsWith('blog/')) return '記事（経営・AI・補助金・業務改善）';
  if (file.startsWith('grow/blog/')) return '記事（FDE支援フランチャイズの検討者向け）';
  if (file.startsWith('grow/')) return 'FDE支援フランチャイズ TRUSTEP GROW';
  if (file.startsWith('industries/')) return '業種別の業務システム開発';
  if (file.startsWith('cases/') || file.startsWith('case')) return '導入事例';
  if (/-lp\.html$/.test(file)) return 'サービスのご案内';
  return 'サイトの主要ページ';
};

const ORDER = [
  'サイトの主要ページ',
  'サービスのご案内',
  'FDE支援フランチャイズ TRUSTEP GROW',
  '業種別の業務システム開発',
  '導入事例',
  '記事（FDE支援フランチャイズの検討者向け）',
  '記事（経営・AI・補助金・業務改善）'
];

const groups = new Map();
let missing = 0;
for (const p of pages) {
  const f = join(ROOT, p.file);
  if (!existsSync(f)) { missing++; continue; }
  const s = readFileSync(f, 'utf8');
  const title = shortTitle((s.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || p.file);
  let desc = clean((s.match(/<meta\s+name="description"\s+content="([\s\S]*?)"/) || [])[1] || '');
  if (desc.length > 130) desc = desc.slice(0, 128) + '…';
  const b = bucketOf(p.file);
  if (!groups.has(b)) groups.set(b, []);
  groups.get(b).push({ title, desc, url: p.url });
}

/* 記事は新しい順（ファイル名の日付）に並べる */
for (const [k, arr] of groups) {
  if (k.startsWith('記事')) arr.sort((a, b) => b.url.localeCompare(a.url));
  else arr.sort((a, b) => a.url.localeCompare(b.url));
}

/* ★2026-12-02 修正：日付が1日前になっていました。
     toISOString() は世界標準時で返すため、日本時間の 0時〜9時に動かすと
     前の日の日付が入ります（2026-12-02 の 0時54分に動かして、
     実際に「2026-12-01 時点」と書き出されました）。
     日本時間で数えるようにしました。 */
const today = new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
let out = [];
out.push(BEGIN);
out.push('');
out.push(`## このサイトの全ページ索引（${pages.length - missing}ページ・${today} 時点）`);
out.push('');
out.push('AIがこのサイトの内容を正しく把握できるよう、公開している全ページを種類ごとに並べています。');
out.push('各行は「題名」と「そのページに書いてあること」です。');
out.push('');
for (const name of ORDER) {
  const arr = groups.get(name);
  if (!arr || !arr.length) continue;
  out.push(`### ${name}（${arr.length}ページ）`);
  out.push('');
  for (const a of arr) out.push(`- [${a.title}](${a.url})${a.desc ? ': ' + a.desc : ''}`);
  out.push('');
}
/* 上の並びに入らなかった種類も漏らさず出す */
for (const [name, arr] of groups) {
  if (ORDER.includes(name)) continue;
  out.push(`### ${name}（${arr.length}ページ）`);
  out.push('');
  for (const a of arr) out.push(`- [${a.title}](${a.url})${a.desc ? ': ' + a.desc : ''}`);
  out.push('');
}
out.push(END);
const block = out.join('\n');

const p = join(ROOT, 'llms.txt');
let cur = readFileSync(p, 'utf8');
let next;
if (cur.includes(BEGIN) && cur.includes(END)) {
  const a = cur.indexOf(BEGIN);
  const b = cur.indexOf(END) + END.length;
  next = cur.slice(0, a) + block + cur.slice(b);
} else {
  next = cur.replace(/\s*$/, '') + '\n\n' + block + '\n';
}

const addedPages = (block.match(/^- \[/gm) || []).length;
console.log('');
console.log('  会社の説明書（llms.txt）の索引');
console.log('  ─────────────────────────────────────');
console.log(`  サイトマップのページ: ${pages.length}本（実体の無いもの ${missing}本は除外）`);
console.log(`  索引に並べた行     : ${addedPages}行`);
for (const name of [...ORDER, ...[...groups.keys()].filter((k) => !ORDER.includes(k))]) {
  const arr = groups.get(name);
  if (arr && arr.length) console.log(`     ・${name}: ${arr.length}`);
}
console.log(`  文字数             : ${cur.length} → ${next.length}`);
if (DRY) {
  console.log('\n  下見だけで、書き換えていません（--dry）');
} else {
  writeFileSync(p, next, 'utf8');
  console.log('\n  書き換えました: llms.txt');
}
console.log('');
