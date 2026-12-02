/**
 * ============================================================================
 *  TRUSTEP JAPAN - 記事の一問一答に、買う側の観点が入っているかを見る
 *  (tools/faq-kanten-check.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  ★なぜ要るか（2026-12-02）
 *    11月30日に、記事29本へ「いくらかかるか」「併用できるか」
 *    「うまくいかなかったらどうなるか」という問いを118問足しました。
 *    もとの5問は「○○とは何ですか」という説明の問いばかりで、
 *    発注する方が実際に打つ問いが一問も無かったからです。
 *    足したのは29本だけで、残りの記事はそのままです。
 *    どの記事に、どの観点が足りていないかをここで見ます。
 *
 *  ★見る観点（5つ）
 *    ① いくらかかるか（費用・相場）
 *    ② 期間はどのくらいか
 *    ③ 自社でもできるか・どう選ぶか（比べる観点）
 *    ④ うまくいかなかったらどうなるか
 *    ⑤ 何から始めればよいか
 *
 *  ★読むだけで、書き換えません。
 *
 *  ★使い方
 *      node tools/faq-kanten-check.mjs            … 足りない観点の多い順
 *      node tools/faq-kanten-check.mjs --list     … 記事ごとに問を並べて出す
 *      node tools/faq-kanten-check.mjs <ファイル> … 1本だけ詳しく
 * ==========================================================================*/

import { readFileSync, readdirSync } from 'node:fs';
import process from 'node:process';

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const LIST = process.argv.includes('--list');
const L = (s = '') => console.log(s);

const KANTEN = [
  ['費用', /費用|料金|いくら|相場|価格|報酬|金額|単価|予算|無料|負担/],
  ['期間', /期間|どのくらいかかり|何か月|何ヶ月|日数|いつまで|どれくらいの時間|スケジュール/],
  ['選び方', /選び方|選べ|比べ|違い|どちら|自社で|自分で|内製|向いて|使い分け/],
  /* ★2026-12-02 に言い回しを足した
       はじめは「失敗」「うまくいかない」といった直接の言葉だけを見ていた。
       ところが実際の問いは
         「以前コンサルを入れたのに、何も変わりませんでした。」
         「採っても早期に辞めてしまいます。」
       のように、失敗という言葉を使わずに書かれていることが多く、
       すでに答えている記事まで「観点が無い」と数えていた。 */
  ['うまくいかない時', /失敗|うまくいかな|成果が出な|合わなかっ|やめ|解約|途中で|続かな|断られ|変わりませ|変わらな|使われな|使わなくな|定着しな|元どおり|戻って|止ま|つまず|辞め|通らな|不採択|間違え|受け取れな|合いませ|機能しませ|減りませ|入力しなくな|増えませ|読んでくれ/],
  ['始め方', /何から|どこから|始め|最初に|進め方|手順|準備/]
];

const faqOf = (s) => {
  const out = [];
  for (const m of s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    let d;
    try { d = JSON.parse(m[1]); } catch { continue; }
    const ns = Array.isArray(d) ? d : (d['@graph'] || [d]);
    for (const x of ns) {
      if (x && x['@type'] === 'FAQPage' && Array.isArray(x.mainEntity)) {
        for (const q of x.mainEntity) {
          out.push({ q: q.name, a: (q.acceptedAnswer && q.acceptedAnswer.text) || '' });
        }
      }
    }
  }
  return out;
};

const files = args.length
  ? args.map((a) => a.replace(/^blog\//, ''))
  : readdirSync('blog').filter((f) => /^\d{4}-\d{2}-\d{2}-.*\.html$/.test(f)).sort();

const rows = [];
for (const f of files) {
  const s = readFileSync(`blog/${f}`, 'utf8');
  const faq = faqOf(s);
  if (!faq.length) continue;
  const text = faq.map((x) => x.q + x.a).join('');
  const missing = KANTEN.filter(([, re]) => !re.test(text)).map(([n]) => n);
  const has = KANTEN.filter(([, re]) => re.test(text)).map(([n]) => n);
  rows.push({ f, n: faq.length, missing, has, faq });
}

rows.sort((a, b) => b.missing.length - a.missing.length || a.f.localeCompare(b.f));

L();
L('  ■ 一問一答に、買う側の観点が入っているか');
L('  ─────────────────────────────────────────────');
for (const r of rows) {
  if (!r.missing.length && !LIST) continue;
  L(`  ${r.missing.length ? '△' : '○'} ${r.f}　${r.n}問`);
  if (r.missing.length) L(`       足りない観点: ${r.missing.join('・')}`);
  if (r.has.length) L(`       入っている観点: ${r.has.join('・')}`);
  if (LIST) for (const x of r.faq) L(`         ・ ${x.q}`);
}

L();
L('  ─────────────────────────────────────────────');
const by = {};
for (const r of rows) for (const m of r.missing) by[m] = (by[m] || 0) + 1;
L(`  点検した記事: ${rows.length}本`);
L(`  5つの観点がそろっている記事: ${rows.filter((r) => !r.missing.length).length}本`);
L('  観点ごとの、足りていない記事の数');
for (const [k] of KANTEN) L(`    ${k}: ${by[k] || 0}本`);
L();
