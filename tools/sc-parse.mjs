/**
 * ============================================================================
 *  TRUSTEP JAPAN - Search Console の画面テキストを、数字の表に変える
 *  (tools/sc-parse.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 * ----------------------------------------------------------------------------
 *  なぜ要るか:
 *    Search Console は、ふつうに画面から文字をコピーすると
 *    「fde講座124924.5%3.6」のように全部つながってしまう。
 *    どこまでが語で、どこからがクリック数なのかが分からない。
 *    この道具は、CTR（％）と掛け算が合うかを確かめながら切り分ける。
 *
 *  使い方:
 *    1) Search Console →「検索パフォーマンス」→ 期間を3か月にする
 *    2) 下の「クエリ」の表を、ページごと全部選んでコピーする
 *    3) sales-tools/search-console-log/<日付>-raw.txt に貼り付けて保存
 *    4) node tools/sc-parse.mjs sales-tools/search-console-log/<日付>-raw.txt
 *    → 同じ場所に <日付>.json ができる
 *
 *  切り分け方:
 *    「語 + クリック数 + 表示回数 + CTR% + 掲載順位」の順に並んでいる。
 *    掲載順位は必ず小数第1位まである（例 3.6 / 13.0）。
 *    CTR は % が付く。この2つを手がかりに後ろから切り、
 *    残った数字の並びを「クリック数」と「表示回数」に分ける。
 *    分け方の候補が複数あるときは、
 *    クリック ÷ 表示 が CTR と合うものを選ぶ。
 * ============================================================================
 */

import { readFileSync, writeFileSync } from 'node:fs';

const src = process.argv[2];
if (!src) {
  console.log('\n  使い方: node tools/sc-parse.mjs <画面テキストのファイル>\n');
  process.exit(1);
}

let text = readFileSync(src, 'utf-8');

/* 表より前（合計の数字やグラフの説明）を落とす */
const head = text.indexOf('上位のクエリ');
if (head >= 0) text = text.slice(head + '上位のクエリクリック数表示回数CTR掲載順位'.length);
/* 表より後（ページ送り）を落とす */
const tail = text.indexOf('1 ページあたりの行数');
if (tail >= 0) text = text.slice(0, tail);
/* 改行だけ落とす。語の中の空白（「fde 講座」と「fde講座」は別の語）は残す */
text = text.replace(/[\n\r\t]+/g, '');

/* 「なにか % 順位」で区切る。順位は必ず小数第1位まである。
   ★ここが難しいところ:
     「trustep japan株式会社3759 62.7% 1.0」は、区切りが無いと
     「…375962.7%」となり、CTR を「2.7%」とも「62.7%」とも読めてしまう。
     そこで CTR の桁数を変えながら、
     クリック ÷ 表示 がその CTR と合う切り方を探す。 */
const chunks = [...text.matchAll(/(.+?)%(\d+\.\d+)/g)];

const rows = [];
const ng = [];

for (const m of chunks) {
  const blob = m[1];               // 語 + クリック数 + 表示回数 + CTR（全部つながっている）
  const pos = parseFloat(m[2]);    // 掲載順位

  /* 末尾の数字のかたまり（クリック数 + 表示回数 + CTR） */
  const nm = blob.match(/([\d.]+)$/);
  if (!nm) { ng.push(blob); continue; }

  const digits = nm[1];
  const query = blob.slice(0, blob.length - digits.length);
  if (!query) { ng.push(blob); continue; }

  let found = null;

  /* CTR を後ろから何文字とするかを試す（「0」〜「100」「62.7」など） */
  for (let k = 1; k <= Math.min(5, digits.length - 1); k++) {
    const ctrStr = digits.slice(digits.length - k);
    if (!/^\d+(\.\d)?$/.test(ctrStr)) continue;
    const ctr = parseFloat(ctrStr);
    if (ctr > 100) continue;

    const rest = digits.slice(0, digits.length - k);   // クリック数 + 表示回数
    if (!/^\d+$/.test(rest)) continue;

    if (ctr === 0) {
      /* 0% のときは「0」+ 表示回数 の形 */
      if (!rest.startsWith('0')) continue;
      const v = parseInt(rest.slice(1), 10);
      if (v > 0) { found = { clicks: 0, imps: v, ctr: 0 }; break; }
      continue;
    }

    for (let i = 1; i < rest.length; i++) {
      const c = parseInt(rest.slice(0, i), 10);
      const vStr = rest.slice(i);
      if (vStr.startsWith('0')) continue;          // 表示回数が 0 で始まることはない
      const v = parseInt(vStr, 10);
      if (!v || c > v) continue;                   // クリックが表示を超えることはない
      if (Math.abs((c / v) * 100 - ctr) < 0.06) {  // 画面は小数第1位まで
        found = { clicks: c, imps: v, ctr };
        break;
      }
    }
    if (found) break;
  }

  if (!found) { ng.push(blob); continue; }
  rows.push({ query, clicks: found.clicks, imps: found.imps, ctr: found.ctr, pos });
}

const out = src.replace(/-raw\.txt$|\.txt$/, '.json');
const total = rows.reduce((a, r) => ({ clicks: a.clicks + r.clicks, imps: a.imps + r.imps }), { clicks: 0, imps: 0 });

writeFileSync(out, JSON.stringify({
  取得日: (src.match(/(\d{4}-\d{2}-\d{2})/) || [, ''])[1],
  語数: rows.length,
  合計クリック: total.clicks,
  合計表示: total.imps,
  rows
}, null, 2), 'utf-8');

console.log(`\n  ${rows.length} 語を読み取りました（クリック計 ${total.clicks} / 表示計 ${total.imps}）`);
if (ng.length) console.log(`  読み取れなかったもの: ${ng.length} 件`);
console.log(`  書き出し: ${out}\n`);
