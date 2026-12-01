/**
 * ============================================================================
 *  TRUSTEP JAPAN - 一問一答が、正しい場所に収まっているかを点検する
 *  (tools/faq-place-check.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  ★なぜ要るか（2026-12-02）
 *    11月30日に、記事29本へ118問を足しました。そのとき使った道具は
 *    「節の終わりの前に入れる」という作りで、入れた場所そのものを
 *    見張っていませんでした。
 *    12月1日に同じ道具で5問足したとき、実際に2度やり直しています。
 *      1回目 … 記事の題名のすぐ下に問が3つ並んだ
 *      2回目 … 関連記事のうしろに問が並んだ
 *    どちらも「問の数を数える確かめ」では合格し、画面を見て気づきました。
 *    11月30日の29本は、位置を見張る前の道具で入っています。
 *    同じことが起きていないかを、ここで機械で確かめます。
 *
 *  ★数え方でつまずいた記録（この道具を1度作り直した・2026-12-02）
 *    はじめは faq-append.mjs と同じ数え方を流用しました。つまり
 *      <h3> の数 ＋ <details class="qa"> の数 ＋ <strong>Q. の数
 *    です。これを記事全体に当てたところ、30本すべてが不合格になりました。
 *    画面で正しいと確かめたばかりの記事まで不合格だったので、調べました。
 *    原因は2つです。
 *      ① 問の書き方が実際には
 *           <details class="qa"><summary><h3 class="qa-q">問</h3></summary>
 *         という入れ子で、1問が details と h3 の両方で数えられていた
 *      ② 「無料相談のお申し込み」「— 関連記事 —」も <h3> なので、
 *         問として数えられていた
 *    足す道具の中では、足す前の文書に当てていたので害が出ていません。
 *    記事全体に当てるこの道具では、数え方を変える必要がありました。
 *    いまは「よくある質問の見出しから次の見出しまで」に範囲を限り、
 *    入れ子は1問として数えます。
 *
 *  ★何を見るか
 *    ① 「よくある質問」の節の中に、問答がひとかたまりで収まっているか
 *    ② 問答の列の間に、相談のご案内や関連記事が挟まっていないか
 *    ③ 節の外（記事の冒頭や関連記事の後ろ）に問答がこぼれていないか
 *    ④ 画面の問の数と、記しの問の数が合っているか
 *
 *  ★読むだけで、書き換えません。
 *
 *  ★使い方
 *      node tools/faq-place-check.mjs          … 全記事
 *      node tools/faq-place-check.mjs --ng     … 問題のある記事だけ
 *      node tools/faq-place-check.mjs <ファイル> … 1本だけ詳しく
 * ==========================================================================*/

import { readFileSync, readdirSync } from 'node:fs';
import process from 'node:process';

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const ONLY_NG = process.argv.includes('--ng');
const L = (s = '') => console.log(s);

/* ---- 問の位置を拾う ------------------------------------------------------
   入れ子（details の中の h3）を二重に数えないため、
   先に details の範囲を控えて、その中の h3 は飛ばす。 */
const findQuestions = (t) => {
  const out = [];
  const inside = [];

  for (const m of t.matchAll(/<details class="qa">[\s\S]*?<\/details>/g)) {
    inside.push([m.index, m.index + m[0].length]);
    const q = /<summary>(?:<h3[^>]*>)?([^<]{0,80})/.exec(m[0]);
    out.push({ at: m.index, how: 'details', q: (q && q[1]) || '' });
  }
  const covered = (i) => inside.some(([a, b]) => i >= a && i < b);

  for (const m of t.matchAll(/<h3[^>]*>([^<]{0,80})/g)) {
    if (covered(m.index)) continue;
    out.push({ at: m.index, how: 'h3', q: m[1] });
  }
  for (const m of t.matchAll(/<strong>\s*Q[.．]\s*([^<]{0,80})/g)) {
    if (covered(m.index)) continue;
    out.push({ at: m.index, how: 'Q', q: m[1] });
  }
  return out.sort((a, b) => a.at - b.at);
};

/* 記しの中の問の数 */
const countLd = (s) => {
  let n = 0;
  for (const m of s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    let d;
    try { d = JSON.parse(m[1]); } catch { continue; }
    const ns = Array.isArray(d) ? d : (d['@graph'] || [d]);
    for (const x of ns) {
      if (x && x['@type'] === 'FAQPage' && Array.isArray(x.mainEntity)) n += x.mainEntity.length;
    }
  }
  return n;
};

/* 問ではない見出し（節の中に置かれる案内の類）
   ★ここを広げすぎて1度やり直した（2026-12-02）
     はじめは「この記事」「ご相談」なども除いていた。ところが
       「この記事の順番は、おすすめ順ですか。」
     という本物の問いが除かれ、茨城の記事が「画面6問／記し7問」で
     不一致と出た。実際には7問で合っていた。
     除くのは、実際に節の中へ置かれている案内の見出し2つだけにする。 */
const NOT_Q = /^(—\s*関連記事|無料相談のお申し込み)/;

const files = args.length
  ? args.map((a) => a.replace(/^blog\//, ''))
  : readdirSync('blog').filter((f) => /^\d{4}-\d{2}-\d{2}-.*\.html$/.test(f)).sort();

L();
L('  ■ 一問一答が、正しい場所に収まっているかを点検します');
L('  ─────────────────────────────────────────────');

let ok = 0, ng = 0, noFaq = 0;
const problems = [];

for (const f of files) {
  const s = readFileSync(`blog/${f}`, 'utf8');

  /* 「よくある質問」の節の範囲 */
  /* ★見出しの探し方を直した（2026-12-02・3度目）
       はじめは「見出しのすぐ後ろが『よくある』で始まる」形だけを探していた。
       ところが11月以降の記事は見出しに通し番号が付いていて、
         <h2>8. よくある質問（FAQ）</h2>
       という形だった。そのため18本が「一問一答が無い」と出て、
       実際には5問ずつ持っているのに足そうとしてしまった。
       いまは見出しの中に「よくある」が入っていれば拾う。 */
  const h = s.search(/<h2[^>]*>[^<]*よくある(ご)?質問/);
  if (h < 0) { noFaq++; continue; }
  const nextH2 = s.indexOf("<h2", h + 4);
  const segEnd = nextH2 < 0 ? s.length : nextH2;

  const all = findQuestions(s);
  const inSeg = all.filter((x) => x.at >= h && x.at < segEnd && !NOT_Q.test(x.q.trim()));
  const bad = [];

  if (!inSeg.length) {
    bad.push('「よくある質問」の見出しがあるのに、問が1つもありません');
  }

  /* ① 節の外に問答がこぼれていないか（details と Q. の形だけで見る。
        h3 は普通の小見出しにも使うので、節の外では問とみなさない） */
  const outside = all.filter((x) => (x.at < h || x.at >= segEnd) && x.how !== 'h3');
  if (outside.length) {
    const pct = Math.round((outside[0].at / s.length) * 100);
    bad.push(`「よくある質問」の節の外（記事の${pct}%）に問が${outside.length}個あります`);
    for (const x of outside.slice(0, 3)) bad.push(`    こぼれている問: ${x.q.trim()}`);
  }

  /* ② 問答の列の間に、相談のご案内や関連記事が挟まっていないか */
  if (inSeg.length >= 2) {
    const first = inSeg[0].at, last = inSeg[inSeg.length - 1].at;
    const between = s.slice(first, last);
    const intruders = [
      ['相談のご案内', /lead-form|無料相談のお申し込み/],
      ['関連記事', /関連記事/],
      ['追従ボタン', /tj-sticky/]
    ].filter(([, re]) => re.test(between)).map(([n]) => n);
    if (intruders.length) {
      bad.push(`問の列の途中に ${intruders.join('・')} が挟まっています`);
    }
  }

  /* ③ 画面と記しの数 */
  const ld = countLd(s);
  if (ld !== inSeg.length) {
    bad.push(`画面${inSeg.length}問／記し${ld}問 で数が合いません`);
  }

  /* あとから足した問の位置（参考として出す） */
  const marks = [...s.matchAll(/<!--\s*faq-appended\s*-->/g)].map((m) => m.index);
  const markNote = marks.length
    ? marks.map((m) => `${Math.round((m / s.length) * 100)}%`).join('・')
    : 'なし';

  if (bad.length) {
    ng++;
    problems.push({ f, bad });
    L(`  ✗ ${f}`);
    for (const b of bad) L(`       ${b}`);
    L(`       （節の中に${inSeg.length}問・記しに${ld}問／あとから足した印: ${markNote}）`);
  } else {
    ok++;
    if (!ONLY_NG) {
      L(`  ○ ${f}`);
      L(`       節の中に${inSeg.length}問＝記しも${ld}問／あとから足した印: ${markNote}`);
    }
  }
}

L();
L('  ─────────────────────────────────────────────');
L(`  正しい: ${ok}本　／ 問題あり: ${ng}本　／ 一問一答が無い: ${noFaq}本`);
if (problems.length) {
  L();
  L('  直す必要がある記事');
  for (const p of problems) L(`    ・ ${p.f} … ${p.bad[0]}`);
}
L();
if (ng) process.exit(1);
