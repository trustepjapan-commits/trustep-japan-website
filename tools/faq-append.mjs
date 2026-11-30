/**
 * ============================================================================
 *  TRUSTEP JAPAN - すでにある「よくある質問」の節に、問を足す
 *  (tools/faq-append.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  ★この道具が要るようになった経緯（2026-11-30）
 *    記事29本に「よくある質問が無い」と見て、6問ずつ書きました。
 *    ところが書いている間に、別の作業で29本すべてに節が出ており、
 *    記しと画面もそろっていました。足す先が「空の記事」から
 *    「すでに5問ある記事」に変わったため、入れ方を変えたのがこれです。
 *
 *  ★なぜ足すのか（捨てずに足す理由）
 *    すでにある5問は「○○とは何ですか」という説明の問いが中心です。
 *    一方、お客様が実際に打つのは
 *      「いくらかかるのか」「何を決めればよいのか」
 *      「うまくいかなかったらどうなるのか」
 *    という問いです。この観点が、どの記事にもほとんどありませんでした。
 *    足すのはその分です。
 *
 *  ★何をするか
 *    ① tools/faq-adds*.mjs から、その記事ぶんの問を読む
 *    ② すでにある問と重なるものは見送る
 *    ③ 節の終わり（</article> の直前の </section>）の前に足す
 *    ④ head の記しを「もとの問＋足した問」に書き換える
 *    これで画面と記しが必ず同じ中身になります。
 *
 *  ★触らないもの
 *    本文、ほかの見出し、相談フォーム、追従ボタン、
 *    ほかの構造化データ（記事・パンくず・会社情報）。実行後に数えて確かめます。
 *
 *  ★使い方
 *      node tools/faq-append.mjs --dry   … 下見（書き換えない）
 *      node tools/faq-append.mjs         … 書き換える
 * ==========================================================================*/

import { readFileSync, writeFileSync, existsSync, copyFileSync, readdirSync } from 'node:fs';
import process from 'node:process';

const DRY = process.argv.includes('--dry');
const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ---- 足す問を読む ------------------------------------------------------- */
const adds = new Map();
for (const f of readdirSync('tools').filter((f) => /^faq-adds-\d+\.mjs$/.test(f)).sort()) {
  const mod = await import(`./${f}`);
  for (const x of mod.FAQ_ADDS || []) adds.set(x.file, (adds.get(x.file) || []).concat(x.items));
  console.log(`  （${f} を読み込み）`);
}

/* ---- head の記しから、いまある問を読む --------------------------------- */
const faqOf = (s) => {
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

/* ---- 問いが重なっているかを見る ----------------------------------------
   ★一度やり直した箇所（2026-11-30）
     はじめは、助詞で切った「語」の重なりで見ていました。ところが日本語は
     語の切れ目が機械で取りにくく、
       「いつから準備すればよいですか」と「いつから準備を始めればよいですか」
     がまったく重ならない判定になりました。ほぼ同じ問いなのに通ってしまいます。
     そこで「2文字の連なり」の重なりで見る形に変えました。
     上の2つは8割以上重なるので、きちんと重複として拾えます。
   判定は機械なので、下見（--dry）で目で確かめてから実行してください。 */
const grams = (q) => {
  const t = q.replace(/[。、？！「」（）\s]/g, '');
  const g = new Set();
  for (let i = 0; i < t.length - 1; i++) g.add(t.slice(i, i + 2));
  return g;
};
const same = (a, b) => {
  const A = grams(a), B = grams(b);
  if (!A.size || !B.size) return false;
  let n = 0;
  for (const w of A) if (B.has(w)) n++;
  return n / Math.min(A.size, B.size) >= 0.5;
};

/* 画面に出ている問の数（書き方が3通りある。faq-publish.mjs と同じ数え方） */
const countScreen = (s) =>
  (s.match(/<h3>/g) || []).length +
  (s.match(/<details class="qa">/g) || []).length +
  (s.match(/<strong>\s*Q[.．]/g) || []).length;

const L = (s = '') => console.log(s);
let done = 0, skipped = 0, fail = 0, addedTotal = 0, droppedTotal = 0;

L();
L(DRY ? '  ■ 下見（書き換えません）' : '  ■ 節に問を足します');
L('  ─────────────────────────────────────');

for (const [file, extra] of adds) {
  if (!existsSync(file)) { L(`  ✗ ${file} … ページがありません`); fail++; continue; }
  const s = readFileSync(file, 'utf8');

  /* ★二重に足さない仕組み（2026-11-30 に変えた）
     はじめは印（faq-appended）があれば飛ばしていた。ところが
     あとから別の問いを足したいとき、印のせいで足せなくなった。
     いまは下の「問いが重なるか」の判定に任せている。
     同じ問いは必ず弾かれるので、何度流しても二重にはならない。 */

  const base = faqOf(s);
  if (!base.length) { L(`  ✗ ${file.replace('blog/', '')} … 記しが読めません（中止）`); fail++; continue; }

  /* 重なる問いは見送る */
  const keep = [], dropped = [];
  for (const x of extra) {
    if (base.some((y) => same(y.q, x.q)) || keep.some((y) => same(y.q, x.q))) dropped.push(x.q);
    else keep.push(x);
  }
  if (!keep.length) { L(`  － ${file.replace('blog/', '')} … 足す問がありません（${dropped.length}問すべて重なり）`); skipped++; continue; }

  /* ---- 差し込む位置：</article> の直前にある、最後の </section> の前 ---- */
  const artAt = s.lastIndexOf('</article>');
  if (artAt < 0) { L(`  ✗ ${file.replace('blog/', '')} … </article> がありません（中止）`); fail++; continue; }
  const secAt = s.lastIndexOf('</section>', artAt);
  if (secAt < 0) { L(`  ✗ ${file.replace('blog/', '')} … 節の終わりが見つかりません（中止）`); fail++; continue; }

  const block =
    '  <!-- faq-appended -->\n' +
    keep.map((x) => `  <h3>${esc(x.q)}</h3>\n  <p>${esc(x.a)}</p>`).join('\n') +
    '\n';

  let next = s.slice(0, secAt) + block + s.slice(secAt);

  /* ---- 記しを「もとの問＋足した問」に書き換える ------------------------ */
  const all = [...base, ...keep];
  const ldJson = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: all.map((x) => ({
      '@type': 'Question',
      name: x.q,
      acceptedAnswer: { '@type': 'Answer', text: x.a }
    }))
  });
  let replaced = false;
  next = next.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, (whole, inner) => {
    if (replaced || !/"@type"\s*:\s*"FAQPage"/.test(inner)) return whole;
    replaced = true;
    return `<script type="application/ld+json">${ldJson}</script>`;
  });
  if (!replaced) { L(`  ✗ ${file.replace('blog/', '')} … 記しを差し替えられませんでした（中止）`); fail++; continue; }

  /* ---- 壊していないかを数えて確かめる --------------------------------- */
  const count = (t, re) => (t.match(re) || []).length;
  const guards = [
    ['大見出し', /<h1[\s>]/g],
    ['相談フォーム', /lead-form/g],
    ['追従ボタン', /tj-sticky/g],
    ['記事の構造化', /"@type"\s*:\s*"BlogPosting"/g],
    ['パンくず', /"@type"\s*:\s*"BreadcrumbList"/g],
    ['節の数', /<\/section>/g]
  ];
  const broken = guards.filter(([, re]) => count(s, re) !== count(next, re)).map(([n]) => n);
  if (broken.length) { L(`  ✗ ${file.replace('blog/', '')} … ${broken.join('・')} の数が変わります（中止）`); fail++; continue; }

  /* 画面に増えた問数と、記しの問数の増え方が合っているか */
  const addedScreen = countScreen(next) - countScreen(s);
  const ldQ = count(next, /"@type":"Question"/g);
  if (addedScreen !== keep.length || ldQ !== all.length) {
    L(`  ✗ ${file.replace('blog/', '')} … 画面+${addedScreen}問／記し${ldQ}問 で、ねらい（+${keep.length}／${all.length}）と合いません（中止）`);
    fail++; continue;
  }

  if (!DRY) {
    copyFileSync(file, file + '.bak-faqapp');
    writeFileSync(file, next, 'utf8');
  }
  L(`  ${DRY ? '下見' : '○'} ${file.replace('blog/', '')}`);
  L(`     もとの${base.length}問 ＋ 足す${keep.length}問 ＝ ${all.length}問${dropped.length ? `（重なり ${dropped.length}問は見送り）` : ''}`);
  for (const x of keep) L(`       ＋ ${x.q}`);
  done++; addedTotal += keep.length; droppedTotal += dropped.length;
}

L();
L(`  足した記事: ${done}本　／ 触らなかった: ${skipped}本　／ できなかった: ${fail}本`);
L(`  足した問: ${addedTotal}問　／ 重なるため見送り: ${droppedTotal}問`);
if (DRY) L('  下見だけで、書き換えていません（--dry）');
else if (done) L('  控え: 各ファイルの .bak-faqapp');
L();
if (fail) process.exit(1);
