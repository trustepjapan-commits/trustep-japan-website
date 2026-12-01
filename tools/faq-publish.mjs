/**
 * ============================================================================
 *  TRUSTEP JAPAN - 記事の一問一答を、画面と記しの両方にそろえて出す
 *  (tools/faq-publish.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  ★なぜ要るか（2026-11-30 に分かったこと）
 *    記事29本に「よくある質問が無い」と見ていましたが、違いました。
 *    検索エンジンに伝える記し（構造化データ）は、head の中に
 *    5問ずつ、ちゃんと入っていました。入れたのは add-aio-basics.mjs です。
 *    ところが、その中身が画面にはどこにも出ていませんでした。
 *
 *    これは検索会社の決まりに反します。記しに書いたことは、
 *    画面にも同じ中身がなければなりません。見つかると記しは無視され、
 *    悪くすると検索結果から外されます。
 *    しかも、せっかく書いた答えがお客様の目に一度も触れていませんでした。
 *
 *  ★何をするか
 *    ① head の記しから一問一答を読む
 *    ② tools/faq-adds*.mjs に、その記事ぶんの追加の問があれば足す
 *       （問いが重なるものは、記しのほうを残す）
 *    ③ 画面（</article> の直前）に、同じ中身を出す
 *    ④ head の記しを、合わせたあとの全問に書き換える
 *    これで「画面の問数＝記しの問数」が必ずそろいます。
 *
 *  ★触らないもの
 *    本文、ほかの見出し、相談フォーム、追従ボタン、ほかの構造化データ
 *    （記事・パンくず・会社情報）。実行後に数えて確かめます。
 *
 *  ★使い方
 *      node tools/faq-publish.mjs --dry   … 下見（書き換えない）
 *      node tools/faq-publish.mjs         … 書き換える
 *      node tools/faq-publish.mjs --check … 画面と記しがそろっているか見るだけ
 * ==========================================================================*/

import { readFileSync, writeFileSync, existsSync, copyFileSync, readdirSync } from 'node:fs';
import process from 'node:process';

const DRY = process.argv.includes('--dry');
const CHECK = process.argv.includes('--check');
const MARK = 'id="faq"';
const HEADING = 'よくある質問';

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ---- 追加の問を読む（tools/faq-adds*.mjs を全部） ---------------------- */
const adds = new Map();
for (const f of readdirSync('tools').filter((f) => /^faq-adds.*\.mjs$/.test(f)).sort()) {
  const mod = await import(`./${f}`);
  for (const x of mod.FAQ_ADDS || []) {
    adds.set(x.file, (adds.get(x.file) || []).concat(x.items));
  }
}

/* ---- head の記しから一問一答を読む ------------------------------------- */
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

/* ---- 画面に出ている問の数を数える --------------------------------------
   書き方が3通りある。片方だけ数えると、入っているのに「無い」と出る
   （2026-11-30 に2度踏んだ）。新しい書き方が増えたらここに足すこと。
     ① 古い記事　　　　　　 <h3>問</h3><p>答</p>
     ② build-articles.mjs 製 <details class="qa"><summary>問</summary>
     ③ 手書きの記事　　　　 <div class="faq-block"> の中の <strong>Q. 問</strong> */
/* ★2026-12-01：4つめの書き方を数えていなかった。
   `<h3 class="qa-q">Q. …</h3>` 形式の記事20本が「画面が足りません」と
   誤って出ていた（画面には実際に5問あった）。
   `<h3>` だけを見ていたため、属性つきの h3 を取りこぼしていた。
   数え方を増やすときは、必ず1本を目で開いて確かめること。 */
const countScreen = (s) =>
  (s.match(/<h3>/g) || []).length +
  (s.match(/<h3 class="qa-q">/g) || []).length +
  (s.match(/<details class="qa">/g) || []).length +
  (s.match(/<strong>\s*Q[.．]/g) || []).length;

/* ---- 問いが重なっているかを見る ---------------------------------------
   助詞や記号を落として、2文字以上の語がどれだけ重なるかで見ます。
   機械の判定なので、下見（--dry）で目で確かめてから実行してください。 */
const words = (q) =>
  new Set(
    q.replace(/[。、？「」（）\s]/g, '')
      .replace(/(ですか|ますか|でしょうか|のですか|よいですか|ください|とは|には|では|から|まで|ので|のに|こと|もの)/g, ' ')
      .split(/[\sはがをにでものとやかもな]/)
      .filter((w) => w.length >= 2)
  );
const same = (a, b) => {
  const A = words(a), B = words(b);
  if (!A.size || !B.size) return false;
  let n = 0;
  for (const w of A) if (B.has(w)) n++;
  return n / Math.min(A.size, B.size) >= 0.6;
};

/* ---- 対象を集める ------------------------------------------------------- */
const files = readdirSync('blog')
  .filter((f) => f.endsWith('.html') && !f.startsWith('_'))
  .map((f) => 'blog/' + f);

const L = (s = '') => console.log(s);

/* ---- --check：そろっているかを見るだけ --------------------------------- */
if (CHECK) {
  let ng = 0;
  L();
  L('  画面の問数と、記しの問数がそろっているか');
  L('  ─────────────────────────────────────');
  for (const f of files) {
    const s = readFileSync(f, 'utf8');
    const ld = faqOf(s).length;
    /* 画面の問の数え方は2通りある。
       ・古い記事 … <h3>問</h3><p>答</p>
       ・build-articles.mjs が作る記事 … <details class="qa"><summary>問</summary>
       片方だけを数えると、入っているのに「無い」と出る（2026-11-30 に踏んだ）。 */
    const screen = countScreen(s);
    const hasH2 = /<h[23][^>]*>[^<]*よくある(ご)?質問/.test(s);
    if (!ld && !hasH2) continue;                      /* 一問一答を持たないページ */
    if (ld && !hasH2) { L(`  ✗ ${f}`); L(`     記しに${ld}問あるのに、画面に節がありません（決まりに反します）`); ng++; continue; }
    if (!ld && hasH2) { L(`  ✗ ${f}`); L(`     画面に節があるのに、記しがありません`); ng++; continue; }
    if (screen < ld) { L(`  ✗ ${f}`); L(`     記し${ld}問 ／ 画面の小見出し${screen}個（画面が足りません）`); ng++; }
  }
  L();
  L(ng ? `  そろっていないページ: ${ng}本` : '  ✓ すべてそろっています');
  L();
  process.exit(ng ? 1 : 0);
}

/* ---- 本体 --------------------------------------------------------------- */
let done = 0, skipped = 0, fail = 0;
L();
L(DRY ? '  ■ 下見（書き換えません）' : '  ■ 画面と記しをそろえます');
L('  ─────────────────────────────────────');

for (const f of files) {
  const s = readFileSync(f, 'utf8');
  const ld = faqOf(s);
  const extra = adds.get(f) || [];

  /* すでに画面に節があるページは触らない（二重に入れない） */
  if (/<h[23][^>]*>[^<]*よくある(ご)?質問/.test(s) || s.includes(MARK)) { skipped++; continue; }
  if (!ld.length && !extra.length) { skipped++; continue; }
  if (!s.includes('</article>')) {
    L(`  ✗ ${f}`); L('     差し込む目印 </article> がありません'); fail++; continue;
  }

  /* 記しを先に、重ならない追加の問を後ろに */
  const items = [...ld];
  const dropped = [];
  for (const x of extra) {
    if (items.some((y) => same(y.q, x.q))) { dropped.push(x.q); continue; }
    items.push(x);
  }

  /* ---- 画面に出す部分 ---------------------------------------------- */
  const body = [
    `<h2 ${MARK}>${esc(HEADING)}</h2>`,
    ...items.map((it) => `<h3>${esc(it.q)}</h3>\n<p>${esc(it.a)}</p>`)
  ].join('\n\n');

  /* ---- 記しを、合わせたあとの全問に書き換える ---------------------- */
  const ldJson = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((it) => ({
      '@type': 'Question',
      name: it.q,
      acceptedAnswer: { '@type': 'Answer', text: it.a }
    }))
  });

  let next = s.replace('</article>', `${body}\n\n</article>`);

  /* 既にある FAQPage のブロックだけを差し替える。
     ほかの構造化データ（記事・パンくず・会社情報）には触りません。 */
  let replaced = false;
  next = next.replace(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
    (whole, inner) => {
      if (replaced || !/"@type"\s*:\s*"FAQPage"/.test(inner)) return whole;
      replaced = true;
      return `<script type="application/ld+json">${ldJson}</script>`;
    }
  );
  if (!replaced) {
    /* 記しが無いページ（追加の問だけのページ）は、本文の末尾に足す */
    next = next.replace('</article>', `<script type="application/ld+json">${ldJson}</script>\n\n</article>`);
  }

  /* ---- 壊していないかを数えて確かめる ------------------------------ */
  const count = (t, re) => (t.match(re) || []).length;
  const guards = [
    ['大見出し', /<h1[\s>]/g],
    ['相談フォーム', /lead-form/g],
    ['追従ボタン', /tj-sticky/g],
    ['記事の構造化', /"@type"\s*:\s*"BlogPosting"/g],
    ['パンくず', /"@type"\s*:\s*"BreadcrumbList"/g]
  ];
  const broken = guards.filter(([, re]) => count(s, re) !== count(next, re)).map(([n]) => n);
  if (broken.length) {
    L(`  ✗ ${f}`); L(`     入れると ${broken.join('・')} の数が変わります（中止）`); fail++; continue;
  }

  const screenQ = countScreen(next) - countScreen(s);
  const ldQ = count(next, /"@type":"Question"/g);
  if (screenQ !== items.length || ldQ !== items.length) {
    L(`  ✗ ${f}`); L(`     画面${screenQ}問／記し${ldQ}問 で、ねらいの${items.length}問と合いません（中止）`); fail++; continue;
  }

  if (!DRY) {
    copyFileSync(f, f + '.bak-faqpub');
    writeFileSync(f, next, 'utf8');
  }
  L(`  ${DRY ? '下見' : '○'} ${f.replace('blog/', '')}`);
  L(`     記し${ld.length}問 ＋ 追加${extra.length - dropped.length}問 ＝ ${items.length}問（画面・記しの両方）`);
  if (dropped.length) L(`     重なるため見送り: ${dropped.length}問`);
  done++;
}

L();
L(`  そろえた: ${done}本　／ 触らなかった: ${skipped}本　／ できなかった: ${fail}本`);
if (DRY) L('  下見だけで、書き換えていません（--dry）');
else if (done) L('  控え: 各ファイルの .bak-faqpub');
L();
if (fail) process.exit(1);
