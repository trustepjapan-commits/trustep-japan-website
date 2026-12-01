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

/* 画面に出ている問の数（書き方が4通りある）
   ★2026-12-02 に「印の付いた h3」を足した
     18本の記事は <h3 class="qa-q">Q. 問</h3> という形で、
     飾りの無い <h3> だけを数えていたため、足した問が
     「画面に増えていない」と判定されて18本すべてが中止になった。 */
const countScreen = (s) =>
  (s.match(/<h3>/g) || []).length +
  (s.match(/<h3 class="qa-q">/g) || []).length +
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

  /* ---- 差し込む位置を決める ---------------------------------------------
     ★2026-12-01 に作り直した箇所（直すまで、記事の冒頭に問が入っていた）
       もとは「</article> の直前にある、最後の </section> の前」に入れていた。
       手書きの記事では正しく末尾に入る。ところが記事データから作る記事は
       「よくある質問」の節が <section> で囲まれておらず、
         <h2>よくある質問</h2>
         <details class="qa">…</details>
       という並びだけでできている。この形だと、記事のいちばん上にある
       ヘッダーの </section> が「最後の </section>」になってしまい、
       題名のすぐ下に問が3つ並んだ。2026-12-01 に実際にそうなり、
       画面を見て気づいた（数える確かめでは気づけなかった）。
       いまは「よくある質問」の節を探し、その中の最後の問答の後ろに入れる。 */
  /* ★2回目の作り直し（2026-12-01）
       1回目は「よくある質問の見出しから次の h2 までの中で、最後に閉じた
       タグ」を探した。ところがその範囲には、問答のあとに置かれている
       相談のご案内と関連記事も入っていた。そのため最後の </p> や </div>
       を拾い、問が関連記事のうしろに並んだ。
       いまは問答の書き方ごとに、その形の最後の1つだけを正確に探す。
       閉じタグを種類で混ぜて「いちばん後ろ」を取ってはいけない。 */
  /* ★3度目の作り直し（2026-12-02）
       見出しを「h2 のすぐ後ろが『よくある』で始まる」形だけで探していた。
       ところが11月以降の記事は見出しに通し番号が付いていて、
         <h2>8. よくある質問（FAQ）</h2>
       という形だった。これを見つけられないため、18本では
       節の終わりを探す方へ落ちてしまい、関連記事の後ろに問が並ぶ
       恐れがあった（12月1日に実際に起きた事故と同じ形）。
       いまは見出しの中に「よくある」が入っていれば拾う。 */
  const findInsertAt = (t) => {
    const h = t.search(/<h2[^>]*>[^<]*よくある(ご)?質問/);
    if (h >= 0) {
      const nextH2 = t.indexOf('<h2', h + 4);
      const seg = t.slice(h, nextH2 < 0 ? t.length : nextH2);
      let m;

      /* ① <details class="qa"> の形 … 最後の </details> の直後 */
      let p = -1;
      const reD = /<\/details>/g;
      while ((m = reD.exec(seg))) p = m.index + m[0].length;
      if (p > 0) return h + p;

      /* ② <h3>問</h3><p>答</p> の形 … 最後の <h3> のあとに来る最初の </p> の直後 */
      let lastH3 = -1;
      const reH = /<h3[\s>]/g;
      while ((m = reH.exec(seg))) lastH3 = m.index;
      if (lastH3 >= 0) {
        const pEnd = seg.indexOf('</p>', lastH3);
        if (pEnd > 0) return h + pEnd + 4;
      }

      /* ③ <strong>Q. 問</strong> の形 … 最後の Q のあとに来る最初の </p> の直後 */
      let lastQ = -1;
      const reQ = /<strong>\s*Q[.．]/g;
      while ((m = reQ.exec(seg))) lastQ = m.index;
      if (lastQ >= 0) {
        const pEnd = seg.indexOf('</p>', lastQ);
        if (pEnd > 0) return h + pEnd + 4;
      }
    }
    /* 見出しが見つからない記事は、これまでどおり節の終わりの前に入れる */
    const artAt = t.lastIndexOf('</article>');
    if (artAt < 0) return -1;
    return t.lastIndexOf('</section>', artAt);
  };

  const at = findInsertAt(s);
  if (at < 0) { L(`  ✗ ${file.replace('blog/', '')} … 入れる場所が見つかりません（中止）`); fail++; continue; }

  /* ★入れる場所が記事の前半だったら中止する。
     上の事故は「場所が前すぎた」ことが原因で、数を数える確かめでは
     気づけなかった。位置そのものを見張る。 */
  if (at < s.length * 0.4) {
    L(`  ✗ ${file.replace('blog/', '')} … 入れる場所が記事の${Math.round(at / s.length * 100)}%の位置で、前すぎます（中止）`);
    fail++; continue;
  }

  /* ★入れる場所より後ろに、まだ問答が残っていないか確かめる。
     残っていれば、問答の並びの途中か、別の節に入れようとしている。
     2026-12-01 に2度やり直したので、位置そのものを2つの目で見張る。 */
  const leftOver = countScreen(s.slice(at));
  if (leftOver > 0) {
    L(`  ✗ ${file.replace('blog/', '')} … 入れる場所より後ろに、まだ問が${leftOver}個あります（中止）`);
    fail++; continue;
  }

  /* ---- 書き方をその記事に合わせる ---------------------------------------
     details を使っている記事に <h3> で足すと、見た目が揃わない。
     ★2026-12-02 に3つ目の形を足した
       18本の記事は、問に印と「Q.」が付いた形で書かれていた。
         <div class="faq-block">
           <h3 class="qa-q">Q. 問</h3>
           <p>A. 答</p>
       そこへ飾りの無い <h3>問</h3> で足したところ、同じ節の中で
       「Q.」が付く問と付かない問が並び、画面で見てすぐ分かるほど
       見た目がばらけた。足す前の控えから戻して、入れ直した。 */
  const useDetails = /<details class="qa">/.test(s);
  const useQaBlock = /<h3 class="qa-q">\s*Q[.．]/.test(s);
  const block = useDetails
    ? '\n<!-- faq-appended -->\n' +
      keep.map((x) => `<details class="qa"><summary>${esc(x.q)}</summary><p>${esc(x.a)}</p></details>`).join('\n') +
      '\n'
    : useQaBlock
    ? '\n  <!-- faq-appended -->\n' +
      keep.map((x) => `  <h3 class="qa-q">Q. ${esc(x.q)}</h3>\n  <p>A. ${esc(x.a)}</p>`).join('\n') +
      '\n'
    : '\n  <!-- faq-appended -->\n' +
      keep.map((x) => `  <h3>${esc(x.q)}</h3>\n  <p>${esc(x.a)}</p>`).join('\n') +
      '\n';

  let next = s.slice(0, at) + block + s.slice(at);

  /* ---- 記しを「もとの問＋足した問」に書き換える ------------------------
     ★2026-12-01 に直した点（直すまで、ここで記事が壊れかけていた）
       記しの書き方は3通りある。
         ① 一問一答だけが単体で入っている
         ② 配列の中に、記事・一問一答・パンくずが並んでいる
         ③ @graph の中に同じものが入っている
       はじめは、一問一答を含むかたまりを「一問一答だけ」で丸ごと
       置き換えていた。①なら正しいが、②と③では同じかたまりに入っている
       記事の情報とパンくずが一緒に消える。
       実際 2026-11-22 の記事（②の形）で消えかけ、下の数える確かめが
       気づいて止めた。いまは②③では中の一問一答だけを入れ替える。 */
  const all = [...base, ...keep];
  const mainEntity = all.map((x) => ({
    '@type': 'Question',
    name: x.q,
    acceptedAnswer: { '@type': 'Answer', text: x.a }
  }));
  let replaced = false;
  next = next.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, (whole, inner) => {
    if (replaced) return whole;
    let d;
    try { d = JSON.parse(inner); } catch { return whole; }

    /* ②配列・③@graph … 中の一問一答だけを入れ替える */
    const nodes = Array.isArray(d) ? d : (d['@graph'] || null);
    if (nodes) {
      let hit = false;
      for (const n of nodes) {
        if (n && n['@type'] === 'FAQPage') { n.mainEntity = mainEntity; hit = true; }
      }
      if (!hit) return whole;
      replaced = true;
      return `<script type="application/ld+json">${JSON.stringify(d)}</script>`;
    }

    /* ①単体 */
    if (d && d['@type'] === 'FAQPage') {
      d.mainEntity = mainEntity;
      replaced = true;
      return `<script type="application/ld+json">${JSON.stringify(d)}</script>`;
    }
    return whole;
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
