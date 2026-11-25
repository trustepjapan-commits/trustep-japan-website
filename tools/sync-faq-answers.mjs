/**
 * ============================================================================
 *  TRUSTEP JAPAN - よくあるご質問の「答え」を、画面の文に合わせ直す
 *  (tools/sync-faq-answers.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 * ----------------------------------------------------------------------------
 *
 *  ★何のための道具か
 *    ページには、人には見えない「記し」（構造化データ／JSON-LD）が入っています。
 *    検索会社とAIは、これを読んで「このページにはこの質問とこの答えがある」と
 *    判断します。記しと画面が食い違っていると、質問と答えを検索結果に
 *    出してもらえません。ひどい場合はサイト全体に手作業の処分が下ります。
 *
 *  ★2026-11-23 に分かったこと
 *    サイトマップの158ページ、86ページ・492組を調べたところ、
 *      ・質問が画面に無い  … 0件
 *      ・答えが画面に無い  … 38件
 *    でした。38件はすべて同じ原因で、記しの側だけ
 *      「・」→「や」、「」（かぎ括弧）の削除、「or」→「または」
 *    のように書き換えられていました。答えの中身そのものは画面にあります。
 *    読みやすくしようとして整えたものと思われますが、記しは画面とそろえます。
 *
 *  ★この道具のやり方（安全のための二重の確認つき）
 *    ① 画面の中から質問を探し、そのすぐ後ろの文を答えとして取り出す
 *    ② 取り出した文が、いまの記しの答えと十分に似ているかを測る
 *       似ていなければ、取り違えた可能性があるので書き換えず、一覧に出す
 *    ③ 取り出した文が、本当に画面に出ているかをもう一度確かめる
 *    この3つを通ったものだけ書き換えます。画面の文は一切変えません。
 *
 *  使い方:
 *    node tools/sync-faq-answers.mjs --dry   中身の確認だけ（書き換えない）
 *    node tools/sync-faq-answers.mjs         実際に書き換える
 *
 *  ★自動で組み立てているページ（fde-lp / fde-oem-lp / grow など）は、
 *    記しも画面も同じ元データから作っているので食い違いません。
 *    調べはしますが、直すものは出ないはずです。
 * ============================================================================
 */

import { readFileSync, writeFileSync, existsSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DRY = process.argv.includes('--dry');

/* 似ている度合いの下限。これを下回ったら書き換えない。
   ★0.72 にした理由：今回の38件は、句読点や記号の違いだけなので
     どれも0.8以上になります。0.72 より下は「別の文を拾った」とみなします。 */
const SIM_MIN = 0.72;

/* ------------------------------------------------------------------ *
 *  画面の文を作る
 *  タグのあった場所には \u0001 を置いておく（語がつながるのを見分けるため）
 * ------------------------------------------------------------------ */
const decode = (s) =>
  s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
   .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ');

function visibleRaw(html) {
  let t = html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ');
  t = t.replace(/<[^>]+>/g, '\u0001');
  return decode(t);
}
/* 空白とタグの印を落とした文字列と、元の位置の対応表 */
function squash(raw) {
  let s = '';
  const map = [];
  for (let i = 0; i < raw.length; i++) {
    const c = raw[i];
    if (c === '\u0001' || /\s/.test(c)) continue;
    s += c;
    map.push(i);
  }
  return { s, map };
}
/* 元の並びから、読める1行の文にする */
const toSentence = (raw) =>
  raw.replace(/\u0001/g, '').replace(/\s+/g, ' ').trim();

/* 記号の違いを消してから比べるための下ごしらえ。
   ここでそろえるのは、まさに今回ずれていた種類の記号です。 */
const flatten = (s) =>
  s.replace(/[\s\u0001]/g, '')
   .replace(/[・、,，]/g, '')
   .replace(/[「」『』（）()｢｣"'’”]/g, '')
   .replace(/[〜~]/g, '')
   .replace(/や/g, '')
   .replace(/[･·]/g, '');

/* 似ている度合い（共通する文字の並びの長さ ÷ 長いほうの長さ） */
function similarity(a, b) {
  const A = flatten(a), B = flatten(b);
  if (!A || !B) return 0;
  /* 2文字の並びがどれだけ共通するかで測る（速く、語順の入れ替えに強い） */
  const grams = (s) => { const m = new Map(); for (let i = 0; i < s.length - 1; i++) { const g = s.slice(i, i + 2); m.set(g, (m.get(g) || 0) + 1); } return m; };
  const ga = grams(A), gb = grams(B);
  let shared = 0;
  for (const [g, n] of ga) shared += Math.min(n, gb.get(g) || 0);
  return (2 * shared) / ((A.length - 1) + (B.length - 1));
}

/* ------------------------------------------------------------------ *
 *  調べる対象：サイトマップに載っているページ
 * ------------------------------------------------------------------ */
const sm = readFileSync(join(ROOT, 'sitemap.xml'), 'utf8');
const pages = [...sm.matchAll(/<loc>https:\/\/trustep-japan\.co\.jp\/([^<]*)<\/loc>/g)]
  .map((m) => (m[1] === '' || m[1].endsWith('/') ? `${m[1]}index.html` : m[1]));

let nPages = 0, nFixed = 0, nSkipped = 0, nAlready = 0;
const skipped = [];

console.log('');
console.log(DRY ? '  【確認のみ・書き換えていません】' : '  記しの答えを、画面の文に合わせ直します');
console.log('');

for (const rel of pages) {
  const fp = join(ROOT, rel);
  if (!existsSync(fp)) continue;
  let html = readFileSync(fp, 'utf8');

  /* このページの記しを集める */
  const blocks = [];
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    let data;
    try { data = JSON.parse(m[1]); } catch { continue; }
    const list = Array.isArray(data) ? data : [data];
    if (list.some((o) => o && o['@type'] === 'FAQPage')) blocks.push({ whole: m[0], body: m[1], data, list });
  }
  if (!blocks.length) continue;

  const raw = visibleRaw(html);
  const { s: sq, map } = squash(raw);
  let pageChanged = false;
  const lines = [];

  for (const blk of blocks) {
    const faq = blk.list.find((o) => o['@type'] === 'FAQPage');
    const entries = faq.mainEntity || [];
    const qFlat = entries.map((e) => String(e.name).replace(/[\s\u0001]/g, ''));

    entries.forEach((e, i) => {
      const curr = String((e.acceptedAnswer || {}).text || '');
      if (!curr) return;
      /* すでに画面にそのまま出ているなら、触らない */
      if (sq.includes(curr.replace(/[\s\u0001]/g, ''))) { nAlready++; return; }

      /* ① 画面から質問を探し、その後ろを答えとして取り出す */
      const qPos = sq.indexOf(qFlat[i]);
      if (qPos < 0) { skipped.push([rel, e.name, '質問が画面で見つかりません']); nSkipped++; return; }
      const from = qPos + qFlat[i].length;
      /* 終わりは、次の質問の手前。最後の質問なら、いまの答えの1.6倍までを見る */
      let to = Infinity;
      for (let k = i + 1; k < qFlat.length; k++) {
        const p = sq.indexOf(qFlat[k], from);
        if (p > from) to = Math.min(to, p);
      }
      const cap = from + Math.ceil(curr.replace(/\s/g, '').length * 1.6);
      if (to === Infinity) to = Math.min(cap, sq.length);
      else to = Math.min(to, cap);

      if (to <= from) { skipped.push([rel, e.name, '答えの範囲が取れません']); nSkipped++; return; }

      /* 元の並びに戻して、読める文にする */
      let cand = toSentence(raw.slice(map[from], map[to - 1] + 1));
      /* 先頭の「A.」「Q.」「+」などの目印を外す */
      cand = cand.replace(/^[\s+＋]*[AQ]\s*[.．、:：]?\s*/i, '').trim();
      /* 末尾に次の見出しの頭（「Q.」「Q.07」「Share」など）が混ざったら切る */
      cand = cand.replace(/\s*(Q\s*[.．]?\s*\d*|Share|Still\s*have.*|Industries.*)$/i, '').trim();
      /* 最後の「。」までで切る（文の途中で切れたままにしない）。
         ★ただし、そこで切ると大半が消えてしまう場合は切らない。
           箇条書きの答えは「。」が先頭に1つしかないことがあり、
           そこで切ると①②③…の中身が丸ごと落ちるため
           （faq.html の「お問い合わせから支援開始まで」が実例）。 */
      const lastDot = cand.lastIndexOf('。');
      if (lastDot > 20 && lastDot + 1 >= cand.length * 0.6) cand = cand.slice(0, lastDot + 1);

      /* ② 取り違えていないかを測る */
      const sim = similarity(cand, curr);
      if (sim < SIM_MIN) {
        skipped.push([rel, e.name, `画面から取れた文が、いまの記しと似ていません（${(sim * 100).toFixed(0)}%）`]);
        nSkipped++;
        return;
      }
      /* ③ 取り出した文が、本当に画面に出ているか */
      if (!sq.includes(cand.replace(/[\s\u0001]/g, ''))) {
        skipped.push([rel, e.name, '取り出した文が画面で確認できません']);
        nSkipped++;
        return;
      }

      e.acceptedAnswer.text = cand;
      pageChanged = true;
      nFixed++;
      lines.push(`      Q. ${String(e.name).slice(0, 36)}　似ている度 ${(sim * 100).toFixed(0)}%`);
    });

    if (pageChanged) {
      const rebuilt = `<script type="application/ld+json">\n${JSON.stringify(blk.data, null, 2)}\n</script>`;
      html = html.replace(blk.whole, rebuilt);
    }
  }

  if (pageChanged) {
    nPages++;
    console.log(`  ✓ ${rel}`);
    lines.forEach((l) => console.log(l));
    if (!DRY) {
      copyFileSync(fp, fp + '.bak-faqa');
      writeFileSync(fp, html, 'utf8');
    }
  }
}

console.log('');
if (skipped.length) {
  console.log(`  ★手で確かめていただきたいもの: ${skipped.length}件`);
  for (const [f, q, why] of skipped) console.log(`     - ${f}\n         Q. ${String(q).slice(0, 36)}\n         ${why}`);
  console.log('');
}
console.log(`  直した: ${nFixed}組（${nPages}ページ） / すでに一致: ${nAlready}組 / 手で確かめる: ${nSkipped}組`);
if (!DRY && nFixed) console.log('  控え: 各ファイルの .bak-faqa');
console.log('');
