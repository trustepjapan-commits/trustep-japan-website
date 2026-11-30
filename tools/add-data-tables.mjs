/**
 * ============================================================================
 *  TRUSTEP JAPAN - 記事データに「比べる表」を足す
 *  (tools/add-data-tables.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  ★3つある似た道具の区別（まちがえないこと）
 *    tools/add-komon-tables.mjs … 2026-11-28 に顧問系へ足した一回きりのもの
 *    tools/add-html-tables.mjs  … 手書きの記事のHTMLに直接差し込む
 *    tools/add-data-tables.mjs  … これ。記事データに足して作り直す
 *
 *    記事データから作る記事のHTMLを直接いじってはいけません。
 *    次に作り直したときに、静かに消えます。
 *
 *  ★流す順番（ここを守らないと中身が消えます）
 *    ① node tools/faq-sync-data.mjs
 *         画面だけ直した一問一答を、記事データへ書き戻す。
 *         これを飛ばして作り直すと、画面の中身が古いものに戻ります。
 *    ② node tools/add-data-tables.mjs
 *    ③ node tools/build-articles.mjs --only <slug>   （記事ごとに）
 *    ④ node tools/inject-cta.mjs
 *    ⑤ bash deploy-selected.sh <ファイル...>
 *
 *  ★使い方
 *      node tools/add-data-tables.mjs --dry   … 下見（書き換えない）
 *      node tools/add-data-tables.mjs         … 足す
 *    中身は tools/data-tables.mjs に書きます。
 *
 *  ★安全のための決まり
 *    ・すでに table がある節には触らない（何度流しても同じ結果）
 *    ・節の見出しが想定と違えば、足さずに知らせて止まる
 *    ・各行の数が head の列数と合わなければ、足さずに止まる
 *      （合わないまま作り直すと、build-articles.mjs がそこで止まります）
 * ==========================================================================*/

import { readFileSync, writeFileSync, existsSync, copyFileSync } from 'node:fs';
import process from 'node:process';
import { TABLES } from './data-tables.mjs';

const DRY = process.argv.includes('--dry');
const DATA = 'tools/article-data';
const L = (s = '') => console.log(s);

let done = 0, skipped = 0, fail = 0;

L();
L(DRY ? '  ■ 下見（書き換えません）' : '  ■ 記事データに比べる表を足します');
L('  ─────────────────────────────────────');

for (const job of TABLES) {
  const path = `${DATA}/${job.slug}.json`;
  if (!existsSync(path)) { L(`  ✗ ${job.slug} … 記事データがありません`); fail++; continue; }

  const d = JSON.parse(readFileSync(path, 'utf8'));
  const sec = (d.sections || [])[job.index];
  if (!sec) { L(`  ✗ ${job.slug} … ${job.index}番目の節がありません`); fail++; continue; }

  /* ---- 節の取り違えを防ぐ：見出しに想定の語が入っているか -------------- */
  const h = sec.h2 || sec.h || '';
  if (!h.includes(job.expect)) {
    L(`  ✗ ${job.slug} … ${job.index}番目の節の見出しが想定と違います`);
    L(`     想定: ${job.expect}`);
    L(`     実際: ${h}`);
    fail++; continue;
  }

  if (sec.table) { L(`  － ${job.slug} … この節にはすでに表があります`); skipped++; continue; }

  /* ---- 列の数がそろっているか ----------------------------------------- */
  const cols = job.table.head.length;
  const bad = job.table.rows.filter((r) => r.length !== cols);
  if (bad.length) {
    L(`  ✗ ${job.slug} … ${bad.length}行の列数が見出しの${cols}列と合いません（中止）`);
    fail++; continue;
  }

  sec.table = job.table;
  if (!DRY) {
    copyFileSync(path, path + '.bak-dtable');
    writeFileSync(path, JSON.stringify(d, null, 2) + '\n', 'utf8');
  }
  L(`  ${DRY ? '下見' : '○'} ${job.slug}`);
  L(`     ${job.table.caption}　（節: ${h}）`);
  L(`     ${cols}列 × ${job.table.rows.length}行　理由: ${job.why}`);
  done++;
}

L();
L(`  足した記事: ${done}本　／ すでに表があった: ${skipped}本　／ できなかった: ${fail}本`);
if (DRY) L('  下見だけで、書き換えていません（--dry）');
else if (done) {
  L('  控え: 各記事データの .bak-dtable');
  L('  このあと記事を作り直してください（build-articles.mjs → inject-cta.mjs）');
}
L();
if (fail) process.exit(1);
