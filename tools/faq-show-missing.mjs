/**
 * ============================================================================
 *  TRUSTEP JAPAN - 記しだけあって画面に無い一問一答を、画面に出す
 *  (tools/faq-show-missing.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 * ----------------------------------------------------------------------------
 *  ★なぜ要るか（2026-12-14 に実測）
 *    9ページに FAQPage の記し（構造化データ）があるのに、
 *    その問いと答えが画面のどこにも出ていませんでした（合計24問）。
 *    これは Google の決まりに反します。
 *    「記しに書いた内容は、利用者が画面で読めること」が条件だからです。
 *    放っておくと、手動の対策（ペナルティ）を受けることがあります。
 *
 *    記しを消すのではなく、画面に出すほうを選びました。
 *    答えの中身はすでに書かれていて、読む方の役に立つからです。
 *
 *  ★どうやって見つけたか（道具を信じないこと）
 *    check-site.mjs は「41件おかしい」と出しましたが、
 *    実際に目で見たら faq.html の20問はちゃんと画面にありました。
 *    点検の道具が accordion という書き方を知らなかっただけです。
 *    そこで、書き方に頼らず
 *    「scriptとstyleを除いてタグを外した文字の中に、問いの文が出てくるか」
 *    だけで照合しました。これならどんな書き方でも数えられます。
 *
 *  ★使い方
 *      node tools/faq-show-missing.mjs --check   … 足りない問いを数えるだけ
 *      node tools/faq-show-missing.mjs --dry     … 何を足すか下見する
 *      node tools/faq-show-missing.mjs           … 実際に足す
 *
 *  ★二重に入れません
 *    足した節には <!-- tjq-faq-v1 --> という印を付けます。
 *    すでに画面にある問いは足しません。
 * ==========================================================================*/

import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CHECK = process.argv.includes('--check');
const DRY = process.argv.includes('--dry');

const C = { g: '\x1b[0;32m', y: '\x1b[1;33m', r: '\x1b[0;31m', d: '\x1b[2m', b: '\x1b[1m', x: '\x1b[0m' };

/* 点検から外すページ（社内用・転送用・所有確認用） */
const SKIP =
  /404\.html|TRUSTEP_GROW_|_reference-|admin\.html|fde-entry|googled|suguruma|セキュリティ診断|品質証明書|段階別|top-seller-unlock-lp/;

/* 既に「faq-list（ボタン式）」の節を持つページは、そこへ足す */
const INTO_FAQ_LIST = /<div class="faq-list">/;

/** 公開するHTMLを集める */
function collect(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    const rel = p.slice(ROOT.length + 1);
    if (e.isDirectory()) {
      if (/^(node_modules|\.git|\.claude|backups|tools|assets|access-log|sales-tools|server-only)/.test(rel)) continue;
      collect(p, out);
    } else if (e.name.endsWith('.html') && !SKIP.test(rel)) {
      out.push(rel);
    }
  }
  return out;
}

const norm = (x) => x.replace(/[\s　。、,.？?！!「」（）()・]/g, '').toLowerCase();

/** 記しの中の問いと答えを取り出す */
function markedQA(s) {
  return [
    ...s.matchAll(
      /"@type"\s*:\s*"Question"[\s\S]{0,80}?"name"\s*:\s*"((?:[^"\\]|\\.)*)"[\s\S]{0,400}?"text"\s*:\s*"((?:[^"\\]|\\.)*)"/g
    ),
  ].map((m) => ({ q: unesc(m[1]), a: unesc(m[2]) }));
}
const unesc = (x) => x.replace(/\\"/g, '"').replace(/\\n/g, ' ').replace(/\\\//g, '/');
const esc = (x) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** 画面に出ている文字（scriptとstyleを除き、タグを外したもの） */
const visibleText = (s) =>
  norm(
    s
      .replace(/<script[\s\S]*?<\/script>/g, ' ')
      .replace(/<style[\s\S]*?<\/style>/g, ' ')
      .replace(/<[^>]+>/g, ' ')
  );

/** 既存の faq-list に足す1件ぶん */
const faqItem = (q, a) => `
          <div class="faq-item reveal-up">
            <button class="faq-q" aria-expanded="false">
              <span class="q-mark">Q</span>
              <span class="q-text">${esc(q)}</span>
              <span class="q-toggle" aria-hidden="true"></span>
            </button>
            <div class="faq-a"><div class="faq-a-inner">${esc(a)}</div></div>
          </div>`;

/** 新しく作る節（どの背景色のページでも読めるように、色は親から受け継ぐ） */
const newSection = (list) => `
<!-- tjq-faq-v1 ここから（記しと対で画面にも出す。消すと決まりに反します） -->
<section class="tjq-faq" aria-labelledby="tjq-faq-h">
<style>
.tjq-faq{max-width:900px;margin:56px auto;padding:0 20px}
.tjq-faq>h2{font-size:clamp(21px,3vw,29px);margin:0 0 20px;text-align:center;letter-spacing:.02em}
.tjq-faq details{border:1px solid currentColor;border-color:color-mix(in srgb,currentColor 28%,transparent);border-radius:10px;margin:0 0 12px;background:color-mix(in srgb,currentColor 5%,transparent)}
.tjq-faq summary{cursor:pointer;list-style:none;padding:15px 46px 15px 18px;position:relative;font-weight:700}
.tjq-faq summary::-webkit-details-marker{display:none}
.tjq-faq summary::after{content:"";position:absolute;right:20px;top:50%;width:9px;height:9px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:translateY(-70%) rotate(45deg);opacity:.55}
.tjq-faq details[open] summary::after{transform:translateY(-30%) rotate(225deg)}
.tjq-faq summary h3.qa-q{display:inline;font:inherit;color:inherit;margin:0;letter-spacing:inherit}
.tjq-faq .tjq-a{padding:0 18px 17px;line-height:1.95;opacity:.92}
</style>
  <h2 id="tjq-faq-h">よくあるご質問</h2>
${list}
</section>
<!-- tjq-faq-v1 ここまで -->
`;

const detailsItem = (q, a) =>
  `  <details>
    <summary><h3 class="qa-q">${esc(q)}</h3></summary>
    <div class="tjq-a">${esc(a)}</div>
  </details>`;

/* ---------------------------------------------------------------- 本体 */
const files = collect(ROOT);
let pages = 0,
  added = 0;
const report = [];

for (const rel of files) {
  const p = join(ROOT, rel);
  const s = readFileSync(p, 'utf8');
  const qa = markedQA(s);
  if (!qa.length) continue;

  const vis = visibleText(s);
  const miss = qa.filter((x) => !vis.includes(norm(x.q)));
  if (!miss.length) continue;

  pages++;
  added += miss.length;
  report.push({ rel, total: qa.length, miss });

  if (CHECK) continue;

  let out;
  if (INTO_FAQ_LIST.test(s)) {
    /* すでにある問答の並びへ、同じ書き方で足す */
    out = s.replace('<div class="faq-list">', '<div class="faq-list">' + miss.map((x) => faqItem(x.q, x.a)).join(''));
  } else {
    /* 画面に問答が無いので、節ごと作って footer の直前に置く */
    if (!s.includes('<footer')) {
      report[report.length - 1].ng = 'footer が見つからないので足せません';
      continue;
    }
    const sec = newSection(miss.map((x) => detailsItem(x.q, x.a)).join('\n'));
    out = s.replace('<footer', sec + '\n<footer');
  }

  if (!DRY) writeFileSync(p, out);
}

/* ---------------------------------------------------------------- 報告 */
console.log('');
console.log(`${C.b}  記しにあるのに画面に無い一問一答${C.x}`);
console.log(`${C.d}  ─────────────────────────────────────${C.x}`);
if (!pages) {
  console.log(`  ${C.g}✓ ありません。記しと画面はそろっています。${C.x}\n`);
  process.exit(0);
}
for (const r of report) {
  const how = INTO_FAQ_LIST.test(readFileSync(join(ROOT, r.rel), 'utf8'))
    ? '既存の問答の並びへ追加'
    : '節を作って footer の直前へ';
  console.log(`  ${C.y}${String(r.miss.length).padStart(2)}問${C.x}  ${r.rel}${C.d}（記し${r.total}問）${C.x}`);
  if (r.ng) console.log(`        ${C.r}✗ ${r.ng}${C.x}`);
  else if (!CHECK) console.log(`        ${C.d}${how}${C.x}`);
  for (const m of r.miss) console.log(`        ${C.d}・${m.q.slice(0, 44)}${C.x}`);
}
console.log('');
console.log(`  ${pages} ページ / ${added} 問`);
if (CHECK) console.log(`  ${C.d}数えただけです。足すときは --check を外してください。${C.x}`);
else if (DRY) console.log(`  ${C.d}下見でした。実際に足すときは --dry を外してください。${C.x}`);
else console.log(`  ${C.g}✓ 画面に出しました。${C.x}`);
console.log('');
