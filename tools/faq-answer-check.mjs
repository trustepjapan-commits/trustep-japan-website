/**
 * ============================================================================
 *  TRUSTEP JAPAN - 「よくある質問」の答えが答えになっているかを見る
 *  (tools/faq-answer-check.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  ★なぜ要るか（2026-12-01）
 *    問の数がそろっているかは faq-publish.mjs で見られます。
 *    ところが「数はそろっているが、答えが答えになっていない」ことがありました。
 *    費用を聞かれて「金額の目安を書くことは控えています」と返していた記事が
 *    実際にあり、8.2位に出て12回表示されてクリックは0回でした。
 *    そこで、中身の側を見る物差しを別に用意しました。
 *
 *  ★何を見るか（4つ）
 *    ① 額が無い  … 金額を聞かれているのに、答えに一円も書いていない
 *    ② 逃げている … 「控えています」「個別にお見積り」「幅があります」で
 *                    終わっていて、判断の材料を何も渡していない
 *    ③ 短すぎる  … 答えが60字未満。検索エンジンもAIも拾いにくい
 *    ④ 記しが壊れている … 構造化データが読めない
 *
 *  ★金額を聞かれている問いの見分け方
 *    「費用」「料金」「いくら」「相場」「価格」「報酬」「金額」のどれかを含む問い。
 *    「無料ですか」は額を聞いていないので除きます。
 *
 *  ★使い方
 *      node tools/faq-answer-check.mjs           … 記事だけ
 *      node tools/faq-answer-check.mjs --all     … 記事とサービスのページ
 * ==========================================================================*/

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import process from 'node:process';

const ALL = process.argv.includes('--all');

/* ---- 見るファイルを集める ---------------------------------------------- */
const files = [];
if (existsSync('blog')) {
  for (const f of readdirSync('blog').filter((f) => /^\d{4}-\d{2}-\d{2}-.*\.html$/.test(f)).sort()) {
    files.push(`blog/${f}`);
  }
}
if (ALL) {
  /* サービスのページ。社内用・印刷用は見ない */
  const skip = /^(404|admin|meishi|daicho|chirashi|review|thanks)/;
  for (const f of readdirSync('.').filter((f) => f.endsWith('.html')).sort()) {
    if (!skip.test(f)) files.push(f);
  }
}

/* ---- 記しから問と答えを読む -------------------------------------------- */
const faqOf = (s) => {
  const out = [];
  for (const m of s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    let d;
    try { d = JSON.parse(m[1]); } catch { return null; }   /* 読めない＝壊れている */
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

/* 金額を聞かれている問いか */
const asksPrice = (q) =>
  /費用|料金|いくら|相場|価格|報酬|金額|単価|予算/.test(q) && !/^無料/.test(q);

/* 答えに金額が書いてあるか（「10万円」「月額30万円」「400,000円」など） */
const hasPrice = (a) => /[0-9０-９][0-9０-９,，]*\s*(万|千)?円/.test(a);

/* 判断の材料を渡さずに終わっているか */
const dodges = (a) => {
  if (hasPrice(a)) return false;                    /* 額があれば逃げていない */
  return /控えて|個別にお見積り|個別見積|幅があります|お打ち合わせの場でお出し|ご相談ください。?$|お問い合わせください。?$/.test(a);
};

const L = (s = '') => console.log(s);
const noPrice = [], dodging = [], tooShort = [], brokenLd = [];
let faqTotal = 0, priceQ = 0;

for (const file of files) {
  const s = readFileSync(file, 'utf8');
  const faq = faqOf(s);
  if (faq === null) { brokenLd.push(file); continue; }
  if (!faq.length) continue;
  faqTotal += faq.length;

  for (const { q, a } of faq) {
    if (asksPrice(q)) {
      priceQ++;
      if (!hasPrice(a)) noPrice.push({ file, q, a });
    }
    if (dodges(a)) dodging.push({ file, q, a });
    if (a.length < 60) tooShort.push({ file, q, n: a.length });
  }
}

const short = (f) => f.replace('blog/', '');

L();
L(`  ■ 「よくある質問」の中身を見ました（${files.length}ページ・${faqTotal}問）`);
L('  ─────────────────────────────────────');

L();
L(`  ① 金額を聞かれているのに、答えに額が無い … ${noPrice.length}件／金額の問い${priceQ}問`);
for (const x of noPrice) {
  L(`     ${short(x.file)}`);
  L(`       Q. ${x.q}`);
  L(`       A. ${x.a.slice(0, 70)}…`);
}
if (!noPrice.length) L('     ありません');

L();
L(`  ② 判断の材料を渡さずに終わっている … ${dodging.length}件`);
for (const x of dodging) {
  L(`     ${short(x.file)}`);
  L(`       Q. ${x.q}`);
  L(`       A. ${x.a.slice(0, 70)}…`);
}
if (!dodging.length) L('     ありません');

L();
L(`  ③ 答えが短すぎる（60字未満） … ${tooShort.length}件`);
for (const x of tooShort) L(`     ${short(x.file)}　${x.n}字　Q. ${x.q}`);
if (!tooShort.length) L('     ありません');

L();
L(`  ④ 記しが読めない … ${brokenLd.length}件`);
for (const f of brokenLd) L(`     ${short(f)}`);
if (!brokenLd.length) L('     ありません');

L();
const bad = noPrice.length + dodging.length + tooShort.length + brokenLd.length;
L(bad ? `  直すところ: ${bad}件` : '  直すところはありません');
L();
