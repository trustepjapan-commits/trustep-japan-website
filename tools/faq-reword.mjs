/**
 * ============================================================================
 *  TRUSTEP JAPAN - すでに出ている一問一答の「答え」を差し替える
 *  (tools/faq-reword.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  ★なぜ要るか（2026-11-30）
 *    「費用」「相場」で検索して来た方が着地する記事で、
 *    答えが「金額の目安を書くことは控えています」になっていました。
 *    8.2位に出て12回表示されて、クリックは0回です。
 *    検索結果に出ていても、金額が一円も無いページは押されません。
 *    飛田様のご判断で、おおよその幅を載せることにしました。
 *
 *  ★載せてよい額（すべて、すでに自社サイトで公開しているもの）
 *    ・FDE（現場実装支援）  月額30万円（税別）のみ／初期費用0円／1ヶ月から
 *                           平均3ヶ月で社内定着まで＝100万円以下が目安
 *                           引き渡し後の保守 月額5万円から
 *    ・TRUST FORGE          10万円台から／最短2週間
 *    ・Claude Training      1名40万円（税込・11時間）
 *    ★顧問・社外取締役の月額は公開していません。ここに書かないこと。
 *
 *  ★何をするか
 *    画面に出ている答えと、検索エンジンに伝える記しの答えを、
 *    同じ中身で同時に差し替えます。片方だけ直すと決まりに反します。
 *    画面の書き方は3通りあるので、どれでも差し替えられるようにしています。
 *
 *  ★使い方
 *      node tools/faq-reword.mjs --dry   … 下見（書き換えない）
 *      node tools/faq-reword.mjs         … 書き換える
 *    差し替える中身は tools/faq-rewords.mjs に書きます。
 * ==========================================================================*/

import { readFileSync, writeFileSync, existsSync, copyFileSync, readdirSync } from 'node:fs';
import process from 'node:process';

const DRY = process.argv.includes('--dry');

/* ---- 差し替える中身を読む ----------------------------------------------
   ★2026-12-01 に変えた点
     はじめは tools/faq-rewords.mjs 1本だけを読んでいた。あとから別の回の
     差し替えを足したいとき、1本のファイルに書き足すと「いつ・なぜ直したか」
     が混ざって追えなくなる。回ごとにファイルを分けられるようにした。
       tools/faq-rewords.mjs    … 2026-11-30 の回
       tools/faq-rewords-2.mjs  … 2026-12-01 の回（以降も番号を足す）
     すでに当て終わった回をもう一度流しても、同じ中身を同じ場所に書くだけで
     害はない（問いの文字で場所を見つけ、その答えだけを置き換えるため）。 */
const REWORDS = [];
for (const f of readdirSync('tools').filter((f) => /^faq-rewords(-\d+)?\.mjs$/.test(f)).sort()) {
  const mod = await import(`./${f}`);
  for (const x of mod.REWORDS || []) REWORDS.push(x);
  console.log(`  （${f} を読み込み）`);
}
const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const L = (s = '') => console.log(s);
let done = 0, fail = 0;

L();
L(DRY ? '  ■ 下見（書き換えません）' : '  ■ 答えを差し替えます');
L('  ─────────────────────────────────────');

for (const r of REWORDS) {
  if (!existsSync(r.file)) { L(`  ✗ ${r.file} … ページがありません`); fail++; continue; }
  let s = readFileSync(r.file, 'utf8');
  const before = s;

  /* ---- ① 画面の答えを差し替える -------------------------------------
     書き方が3通りある。問いの文字で場所を見つけ、その直後の答えだけを替える。 */
  const qEsc = esc(r.q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const patterns = [
    /* <details class="qa"><summary>問</summary><p>答</p></details> */
    { re: new RegExp(`(<summary>${qEsc}</summary>\\s*<p>)([\\s\\S]*?)(</p>)`), name: 'details' },
    /* <h3>問</h3> ... <p>答</p> */
    { re: new RegExp(`(<h3>${qEsc}</h3>\\s*<p>)([\\s\\S]*?)(</p>)`), name: 'h3' },
    /* <p><strong>Q. 問</strong><br>A. 答</p> */
    { re: new RegExp(`(<strong>\\s*Q[.．]\\s*${qEsc}</strong><br>\\s*A[.．]\\s*)([\\s\\S]*?)(</p>)`), name: 'strongQ' }
  ];
  let hit = null;
  for (const p of patterns) if (p.re.test(s)) { hit = p; break; }
  if (!hit) { L(`  ✗ ${r.file.replace('blog/', '')}`); L(`     画面に問いが見つかりません: ${r.q}`); fail++; continue; }
  s = s.replace(hit.re, (_m, a, _old, c) => a + esc(r.a) + c);

  /* ---- ② 記しの答えを差し替える -------------------------------------
     構造化データは単体のときも @graph の中のときもある。両方に対応する。 */
  let ldDone = false;
  s = s.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, (whole, inner) => {
    if (ldDone) return whole;
    let d;
    try { d = JSON.parse(inner); } catch { return whole; }
    const nodes = Array.isArray(d) ? d : (d['@graph'] || [d]);
    let changed = false;
    for (const n of nodes) {
      if (n && n['@type'] === 'FAQPage' && Array.isArray(n.mainEntity)) {
        for (const q of n.mainEntity) {
          if (q.name === r.q && q.acceptedAnswer) { q.acceptedAnswer.text = r.a; changed = true; }
        }
      }
    }
    if (!changed) return whole;
    ldDone = true;
    return `<script type="application/ld+json">${JSON.stringify(d)}</script>`;
  });
  if (!ldDone) { L(`  ✗ ${r.file.replace('blog/', '')}`); L(`     記しに問いが見つかりません: ${r.q}`); fail++; continue; }

  /* ---- ③ 壊していないかを数えて確かめる ------------------------------ */
  const count = (t, re) => (t.match(re) || []).length;
  const guards = [
    ['大見出し', /<h1[\s>]/g],
    ['相談フォーム', /lead-form/g],
    ['追従ボタン', /tj-sticky/g],
    ['記しの問の数', /"@type":\s*"Question"/g],
    ['画面の問の数', /(<summary>|<h3>|<strong>\s*Q[.．])/g],
    ['節の数', /<\/section>/g]
  ];
  const broken = guards.filter(([, re]) => count(before, re) !== count(s, re)).map(([n]) => n);
  if (broken.length) { L(`  ✗ ${r.file.replace('blog/', '')} … ${broken.join('・')} が変わります（中止）`); fail++; continue; }

  /* ④ 画面と記しに、同じ答えが入ったか */
  if (!s.includes(esc(r.a)) || !s.includes(JSON.stringify(r.a).slice(1, -1))) {
    L(`  ✗ ${r.file.replace('blog/', '')} … 画面と記しの両方に入ったか確かめられません（中止）`); fail++; continue;
  }

  if (!DRY) { copyFileSync(r.file, r.file + '.bak-reword'); writeFileSync(r.file, s, 'utf8'); }
  L(`  ${DRY ? '下見' : '○'} ${r.file.replace('blog/', '')}　（画面の書き方: ${hit.name}）`);
  L(`     Q. ${r.q}`);
  L(`     新 A. ${r.a.slice(0, 90)}…`);
  L(`     理由: ${r.why}`);
  done++;
}

L();
L(`  差し替えた: ${done}件　／ できなかった: ${fail}件`);
if (DRY) L('  下見だけで、書き換えていません（--dry）');
else if (done) L('  控え: 各ファイルの .bak-reword');
L();
if (fail) process.exit(1);
