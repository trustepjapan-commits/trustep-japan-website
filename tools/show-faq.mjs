/**
 * ============================================================================
 *  TRUSTEP JAPAN - 構造化データにしか無い一問一答を、画面にも出す
 *  (tools/show-faq.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  ★なぜ要るか
 *    検索エンジンに「このページにはこの一問一答があります」と伝える記し
 *    （構造化データ）だけがあって、画面に同じ中身が無いページがありました。
 *    これは検索会社の決まりに反します。見つかると、その記しは無視されるか、
 *    悪くすると検索結果から外されます。2026-11-28 の点検で 3ページ・11問。
 *
 *    しかも、せっかく書いてある「全国47都道府県にオンラインで対応しています」
 *    のような大事な答えが、お客様の目に一度も触れていませんでした。
 *
 *  ★何をするか
 *    そのページの構造化データから一問一答を読み取り、同じ中身を画面にも出します。
 *    記しのほうは書き換えません。画面に足すだけです。
 *
 *  ★使い方
 *      node tools/show-faq.mjs --dry   … 下見（書き換えない）
 *      node tools/show-faq.mjs         … 書き換える
 * ==========================================================================*/

import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DRY = process.argv.includes('--dry');
const MARK = '<!-- faq-visible -->';
const END = '<!-- /faq-visible -->';

/* 直すページと、どこに差し込むか（この文字列の直前） */
const TARGETS = [
  { file: 'about.html', anchor: '<footer class="site-footer">', h2: 'よくいただくご質問' },
  { file: 'case-studies.html', anchor: '<section class="tjf-sec" id="contact">', h2: 'よくいただくご質問' },
  { file: 'services.html', anchor: '<section class="tjf-sec" id="contact">', h2: 'よくいただくご質問' }
];

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* そのページの構造化データから一問一答を取り出す */
const faqOf = (s) => {
  const out = [];
  for (const m of s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    let d;
    try { d = JSON.parse(m[1]); } catch { continue; }
    const nodes = Array.isArray(d) ? d : (d['@graph'] ? d['@graph'] : [d]);
    for (const n of nodes) {
      if (n && n['@type'] === 'FAQPage' && Array.isArray(n.mainEntity)) {
        for (const q of n.mainEntity) {
          const a = q.acceptedAnswer && q.acceptedAnswer.text;
          if (q.name && a) out.push({ q: q.name, a });
        }
      }
    }
  }
  return out;
};

const blockOf = (h2, items) => `${MARK}
<!-- ★地の色が濃いページにも置くため、この節は自前で明るい地を持ちます。
     これを外すと、濃紺のページで見出しが沈んで読めなくなります。 -->
<section aria-label="${esc(h2)}" style="background:#f4f7fb;padding:52px 0;">
  <div style="max-width:880px;margin:0 auto;padding:0 20px;box-sizing:border-box;">
    <h2 style="font-size:clamp(21px,2.6vw,28px);font-weight:800;color:#071a35;margin:0 0 8px;line-height:1.5;">${esc(h2)}</h2>
    <p style="margin:0 0 22px;font-size:14.4px;line-height:1.9;color:#5a6b7d;">ここに無いことも、無料相談でお尋ねいただけます。</p>
${items
  .map(
    (x) => `    <details style="background:#fff;border:1px solid #dce3ec;border-radius:12px;margin-bottom:10px;">
      <summary style="cursor:pointer;padding:16px 18px;font-size:15.4px;font-weight:700;color:#071a35;line-height:1.6;">${esc(x.q)}</summary>
      <div style="padding:0 18px 16px;font-size:14.4px;line-height:1.95;color:#3a4a60;">${esc(x.a)}</div>
    </details>`
  )
  .join('\n')}
  </div>
</section>
${END}
`;

let done = 0;
let fail = 0;
console.log('');
console.log('  記しだけの一問一答を、画面にも出す');
console.log('  ─────────────────────────────────────');

for (const t of TARGETS) {
  const p = join(ROOT, t.file);
  if (!existsSync(p)) { console.log(`  ✗ ${t.file} … ページがありません`); fail++; continue; }
  let s = readFileSync(p, 'utf8');

  /* すでに入っていれば、いったん外してから入れ直す */
  if (s.includes(MARK)) {
    const a = s.indexOf(MARK);
    const b = s.indexOf(END);
    if (b < 0) { console.log(`  ✗ ${t.file} … 古い箱の終わりの印がありません`); fail++; continue; }
    s = s.slice(0, a) + s.slice(b + END.length).replace(/^\n/, '');
  }

  const items = faqOf(s);
  if (!items.length) { console.log(`  － ${t.file} … 一問一答の記しがありません`); continue; }

  const at = s.indexOf(t.anchor);
  if (at < 0) { console.log(`  ✗ ${t.file} … 差し込む目印が見つかりません`); fail++; continue; }

  const next = s.slice(0, at) + blockOf(t.h2, items) + s.slice(at);
  const h1a = (s.match(/<h1[\s>]/g) || []).length;
  const h1b = (next.match(/<h1[\s>]/g) || []).length;
  const fa = (s.match(/<form[\s>]/g) || []).length;
  const fb = (next.match(/<form[\s>]/g) || []).length;
  if (h1a !== h1b || fa !== fb) { console.log(`  ✗ ${t.file} … 入れると構成が変わります（中止）`); fail++; continue; }

  if (!DRY) writeFileSync(p, next, 'utf8');
  console.log(`  ${DRY ? '下見' : '○'} ${t.file} … ${items.length}問を画面に出します`);
  for (const x of items) console.log(`       ・${x.q}`);
  done++;
}

console.log('');
console.log(`  直した: ${done}　できなかった: ${fail}`);
if (DRY) console.log('  下見だけで、書き換えていません（--dry）');
console.log('');
if (fail) process.exit(1);
