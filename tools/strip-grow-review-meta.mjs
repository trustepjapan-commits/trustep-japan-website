/**
 * ============================================================================
 *  TRUSTEP JAPAN - GROWのページから「更新した日」と「確認した人」を外す
 *  (tools/strip-grow-review-meta.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  何をするか:
 *    ページの中にある、検索エンジンだけが読む欄から次の2つを外します。
 *      ・いつ更新したか（dateModified）
 *      ・内容を確認した人（reviewedBy）
 *
 *  外さないもの（わざと残しています）:
 *    ・いつ公開したか（datePublished）
 *        ブログ記事では、検索結果に出る日付のもとになります。
 *        「更新した日」とは別のものなので、ご指示の範囲に含めていません。
 *    ・書いたのは誰か（author＝TRUSTEP JAPAN株式会社）
 *        個人のお名前ではなく、会社名です。
 *    ・会社の創業者（founder）
 *        GROWのトップにだけあります。「内容を確認した人」とは別の、
 *        会社そのものの情報のため、手を触れていません。
 *
 *  安全のための決まり:
 *    ・欄の中身をいったん読み取ってから書き戻します。
 *      読み取れないページは、何もせず報告だけします。
 *    ・書き換えたあと、もう一度読み直して形が壊れていないか確かめます。
 *      ここが壊れると、検索エンジンがページの情報を一切受け取れなくなります。
 *
 *  使い方:
 *    node tools/strip-grow-review-meta.mjs          （確認だけ）
 *    node tools/strip-grow-review-meta.mjs --write  （実際に書き換え）
 * ============================================================================
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const WRITE = process.argv.includes('--write');

const FILES = [
  'grow/index.html',
  'grow/faq/index.html',
  'grow/blog/index.html',
  'grow/blog/kamei-go-no-shigoto.html',
  'grow/blog/hitori-shacho-shinki-jigyo.html',
  'grow/blog/engineer-nashi-de-tsukuru.html',
  'grow/blog/hojin-dai2-no-hashira.html'
];

/* 外す欄 */
const DROP = ['dateModified', 'reviewedBy'];

/* 入れ子になった中身をすべて見て、外す欄を取り除く。
   いくつ取り除いたかを数えて返す（本当に消えたかを確かめるため） */
function strip(node, count) {
  if (Array.isArray(node)) {
    node.forEach((v) => strip(v, count));
    return;
  }
  if (node && typeof node === 'object') {
    for (const key of Object.keys(node)) {
      if (DROP.includes(key)) {
        count[key] = (count[key] || 0) + 1;
        delete node[key];
        continue;
      }
      strip(node[key], count);
    }
  }
}

const BLOCK = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;
let done = 0, failed = 0;

for (const f of FILES) {
  const path = join(ROOT, f);
  let html;
  try { html = readFileSync(path, 'utf8'); }
  catch { console.log(`  ✗ ${f} … ファイルが見つかりません`); failed += 1; continue; }

  const count = {};
  let broken = false;

  const after = html.replace(BLOCK, (whole, body) => {
    let data;
    try { data = JSON.parse(body); }
    catch { broken = true; return whole; }      /* 読めないものは触らない */
    strip(data, count);
    return `<script type="application/ld+json">\n${JSON.stringify(data, null, 2)}\n</script>`;
  });

  if (broken) {
    console.log(`  ✗ ${f} … 検索エンジン向けの欄が読み取れず、手を触れていません`);
    failed += 1;
    continue;
  }

  /* 書き戻したものをもう一度読み直し、形が壊れていないか確かめる */
  let ok = true;
  for (const m of after.matchAll(BLOCK)) {
    try { JSON.parse(m[1]); } catch { ok = false; }
  }
  if (!ok) {
    console.log(`  ✗ ${f} … 書き換えたあとの形が壊れるため中止しました`);
    failed += 1;
    continue;
  }

  const hit = DROP.map((k) => `${k} ${count[k] || 0}`).join(' ／ ');
  if (!count.dateModified && !count.reviewedBy) {
    console.log(`  － ${f} … すでに入っていません`);
    continue;
  }

  if (WRITE) writeFileSync(path, after, 'utf8');
  console.log(`  ✓ ${f} … 外した欄：${hit}${WRITE ? '' : '（確認のみ・まだ書き換えていません）'}`);
  done += 1;
}

console.log('');
console.log(`  外した: ${done}ページ ／ 要確認: ${failed}ページ`);
if (!WRITE) console.log('  実際に書き換えるには --write を付けて実行してください。');
if (failed > 0) process.exit(1);
