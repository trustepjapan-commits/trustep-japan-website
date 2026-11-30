/**
 * ============================================================================
 *  TRUSTEP JAPAN - 画面の一問一答を、記事データへ書き戻す
 *  (tools/faq-sync-data.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  ★なぜ要るか（2026-12-01 に実際に起きかけたこと）
 *    記事には2通りあります。
 *      ① 記事データ（tools/article-data/*.json）から作る記事
 *      ② 手書きの記事
 *    ①の記事のHTMLを直接書き換えると、画面はすぐ直ります。ところが
 *    記事データのほうは古いままです。あとで誰かが記事を作り直した瞬間に、
 *    直したはずの中身が静かに元へ戻ります。
 *
 *    実際、11-30 と 12-01 に一問一答の答えへ料金を入れたところ、
 *    2本・3問が記事データと食い違ったままになっていました。
 *    気づかず作り直していたら、載せた金額がすべて消えていました。
 *
 *  ★何をするか
 *    画面（HTMLの記し）に出ている一問一答を正として、
 *    記事データの faqs を同じ中身にそろえます。
 *    画面にあって記事データに無い問は足し、答えが違う問は画面に合わせます。
 *    記事データにしかない問は消さずに残します（手で足した可能性があるため）。
 *
 *  ★いつ流すか
 *    HTMLを直接書き換える道具（faq-append.mjs / faq-reword.mjs）を
 *    流したあと、記事を作り直す前に必ず1回。
 *
 *  ★使い方
 *      node tools/faq-sync-data.mjs --dry   … 下見（書き換えない）
 *      node tools/faq-sync-data.mjs         … 書き戻す
 * ==========================================================================*/

import { readFileSync, writeFileSync, existsSync, readdirSync, copyFileSync } from 'node:fs';
import process from 'node:process';

const DRY = process.argv.includes('--dry');
const DATA = 'tools/article-data';

/* ---- HTMLの記しから一問一答を読む --------------------------------------- */
const faqOfHtml = (s) => {
  const out = [];
  for (const m of s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    let d;
    try { d = JSON.parse(m[1]); } catch { continue; }
    const ns = Array.isArray(d) ? d : (d['@graph'] || [d]);
    for (const n of ns) {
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

const L = (s = '') => console.log(s);
const slugs = new Set(
  readdirSync(DATA).filter((f) => f.endsWith('.json')).map((f) => f.replace(/\.json$/, ''))
);

let done = 0, same = 0, addedTotal = 0, fixedTotal = 0;

L();
L(DRY ? '  ■ 下見（書き換えません）' : '  ■ 画面の中身を記事データへ書き戻します');
L('  ─────────────────────────────────────');

for (const f of readdirSync('blog').filter((f) => /^\d{4}-\d{2}-\d{2}-.*\.html$/.test(f)).sort()) {
  const slug = f.replace(/^\d{4}-\d{2}-\d{2}-/, '').replace(/\.html$/, '');
  if (!slugs.has(slug)) continue;                       /* 手書きの記事は対象外 */

  const html = faqOfHtml(readFileSync(`blog/${f}`, 'utf8'));
  if (!html.length) continue;

  const path = `${DATA}/${slug}.json`;
  const d = JSON.parse(readFileSync(path, 'utf8'));
  const faqs = Array.isArray(d.faqs) ? d.faqs : [];
  const byQ = new Map(faqs.map((x, i) => [x.q, i]));

  const added = [], fixed = [];
  for (const x of html) {
    if (!byQ.has(x.q)) { faqs.push({ q: x.q, a: x.a }); added.push(x.q); }
    else if (faqs[byQ.get(x.q)].a !== x.a) { faqs[byQ.get(x.q)].a = x.a; fixed.push(x.q); }
  }

  if (!added.length && !fixed.length) { same++; continue; }

  d.faqs = faqs;
  if (!DRY) {
    copyFileSync(path, path + '.bak-sync');
    writeFileSync(path, JSON.stringify(d, null, 2) + '\n', 'utf8');
  }
  L(`  ${DRY ? '下見' : '○'} ${slug}`);
  for (const q of added) L(`     ＋ 足す: ${q}`);
  for (const q of fixed) L(`     ↻ 答えを画面に合わせる: ${q}`);
  done++; addedTotal += added.length; fixedTotal += fixed.length;
}

L();
L(`  書き戻した記事: ${done}本　／ もともと一致していた記事: ${same}本`);
L(`  足した問: ${addedTotal}問　／ 答えを直した問: ${fixedTotal}問`);
if (DRY) L('  下見だけで、書き換えていません（--dry）');
else if (done) L('  控え: 各記事データの .bak-sync');
L();
