/**
 * ============================================================================
 *  TRUSTEP JAPAN - 顧問系の記事に「比べる表」を足す
 *  (tools/add-komon-tables.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 * ----------------------------------------------------------------------------
 *  なぜ要るか（2026-11-28）:
 *    検索の実データで、顧問系の言葉は3か月で915回表示されているのに
 *    クリックが3回しかない。しかも順位は7〜10位＝1ページ目の下に多い。
 *      外部顧問 178表示 / 外部 顧問 128 / 社外取締役 顧問 123
 *      社外顧問 103 / 取締役顧問 100 / 取締役 顧問 89 / 経営顧問 86
 *    一方、サイト全体の点検では「比べる表がある」が173本中140本で不足し、
 *    AIの概要向けの点数が47%にとどまっていた。
 *    「AとBの違い」を調べる人に対しては、表があるほうが
 *    検索結果でもAIの回答でも拾われやすい。
 *
 *  何をするか:
 *    記事データ（tools/article-data/*.json）の該当する節に table を足す。
 *    中身は、その節の本文と箇条書きに既に書かれていることだけを使う。
 *    新しい主張は足さない。
 *
 *  使い方:
 *    node tools/add-komon-tables.mjs --dry   # 確認だけ
 *    node tools/add-komon-tables.mjs         # 足す
 *    そのあと:
 *      node tools/build-articles.mjs --date <公開日> --only <slug>
 *      node tools/inject-cta.mjs
 *
 *  安全のための決まり:
 *    ・すでに table がある節には触らない（何度実行しても同じ結果）
 *    ・節の見出しが想定と違う場合は、足さずに知らせる
 * ============================================================================
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DRY = process.argv.includes('--dry');

/* 足す表。slug / 何番目の節 / その節の見出しに必ず含まれる語 / 表の中身 */
const JOBS = [
  {
    slug: 'chusho-shagai-torishimariyaku',
    index: 2,
    expect: '社外取締役と顧問',
    table: {
      caption: '社外取締役と顧問の違い（5点）',
      head: ['', '社外取締役', '顧問（社外顧問）'],
      rows: [
        ['登記', '必要。誰が取締役かが公になる', '不要'],
        ['選び方', '株主総会で選任する', '会社と本人の契約だけで置ける'],
        ['責任', '取締役として、会社に対する法的な責任を負う', '契約で定めた範囲'],
        ['取締役会の決議', '1票を持つ', '加わらない（意見は述べる）'],
        ['やめ方', '任期があり、辞任・解任に手続きが要る', '契約の区切りで終われる']
      ]
    }
  },
  {
    slug: 'shagai-komon-toha',
    index: 1,
    expect: '社外取締役との',
    table: {
      caption: '社外顧問と社外取締役の違い（5点）',
      head: ['', '社外顧問', '社外取締役'],
      rows: [
        ['登記', '不要', '必要'],
        ['選び方', '契約のみで置ける', '株主総会で選任する'],
        ['責任', '契約で定めた範囲', '法的な責任を負う'],
        ['取締役会の決議', '加わらない', '1票を持つ'],
        ['設置の義務', 'なし', '上場企業等にはある。中小企業には無い']
      ]
    }
  },
  {
    slug: 'shagai-komon-toha',
    index: 2,
    expect: '「顧問」と名のつくもの',
    table: {
      caption: '「顧問」と名のつくものの整理',
      head: ['呼び方', '何をする人か'],
      rows: [
        ['顧問', 'いちばん広い言い方。税理士・社労士・弁護士の顧問も含む'],
        ['経営顧問', '経営そのものの相談に乗る'],
        ['社外顧問', '社外の人を顧問に置くこと。社内顧問と区別する言い方'],
        ['外部CxO', '特定の役割を外から担う。実務まで持つことが多い'],
        ['社外取締役', '法律上の取締役。別物']
      ]
    }
  },
  {
    slug: 'gaibu-komon-toha',
    index: 1,
    expect: '社内顧問との',
    table: {
      caption: '外部顧問と社内顧問の違い（4点）',
      head: ['', '外部顧問', '社内顧問'],
      rows: [
        ['利害関係', 'しがらみがない', '人間関係を背負う。言いにくいことが言いにくい'],
        ['他社を見ているか', '比べる物差しを持っている', '自社の経緯に詳しい'],
        ['やめやすさ', '契約の区切りでやめられる', '区切りをつけにくい'],
        ['費用の見え方', 'はっきり見える', '見えにくい']
      ]
    }
  }
];

let added = 0;
let skipped = 0;
let failed = 0;

for (const job of JOBS) {
  const path = join(ROOT, 'tools', 'article-data', `${job.slug}.json`);
  let d;
  try {
    d = JSON.parse(readFileSync(path, 'utf8'));
  } catch (e) {
    console.log(`  ✗ ${job.slug}: 読めません（${e.message}）`);
    failed++;
    continue;
  }

  const sec = (d.sections || [])[job.index];
  if (!sec) {
    console.log(`  ✗ ${job.slug}[${job.index}]: その番号の節がありません`);
    failed++;
    continue;
  }
  if (!sec.h2.includes(job.expect)) {
    console.log(`  ✗ ${job.slug}[${job.index}]: 見出しが想定と違います`);
    console.log(`      期待「${job.expect}」を含む／実際「${sec.h2}」`);
    failed++;
    continue;
  }
  if (sec.table) {
    console.log(`  － ${job.slug}[${job.index}]: すでに表があります（触りません）`);
    skipped++;
    continue;
  }

  /* 列数が合っているかを、書き出す前に確かめる */
  const bad = job.table.rows.findIndex((r) => r.length !== job.table.head.length);
  if (bad >= 0) {
    console.log(`  ✗ ${job.slug}[${job.index}]: 表の列数が合いません（${bad + 1}行目）`);
    failed++;
    continue;
  }

  sec.table = job.table;
  if (!DRY) writeFileSync(path, JSON.stringify(d, null, 2) + '\n', 'utf8');
  console.log(`  ✓ ${job.slug}[${job.index}] ${sec.h2}`);
  console.log(`      「${job.table.caption}」 ${job.table.rows.length}行 × ${job.table.head.length}列`);
  added++;
}

console.log('');
console.log(DRY ? '  【確認のみ・書き換えていません】' : '  書き換えました');
console.log(`  足した ${added} ／ すでにあった ${skipped} ／ 失敗 ${failed}`);
if (failed) process.exit(2);
