/**
 * ============================================================================
 *  TRUSTEP JAPAN - 画面に出ている「最終更新日」を外す
 *  (tools/remove-visible-updated-date.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  何をするか:
 *    ページを見た方の目に入る「最終更新日：〜」の表示だけを消します。
 *    検索エンジンに「いつ更新したか」を伝える情報（dateModified）は
 *    そのまま残します。表示が無くても、検索側には新しさが伝わります。
 *
 *  消し方の決まり:
 *    ・GROWのページは「最終更新日：〜／本ページの内容は〜が確認しています」と
 *      1つの文になっているため、日付の部分だけを外し、
 *      誰が確認したかの一文は必ず残します（信頼性を示す大事な一文のため）。
 *    ・プライバシーポリシーは「個人情報保護方針｜最終更新日：〜」の形なので、
 *      区切りごと外して「個人情報保護方針」だけにします。
 *    ・当てはまる形が見つからないページは、何もせず報告だけします。
 *      見当違いの場所を書き換えてしまわないためです。
 *
 *  使い方:
 *    node tools/remove-visible-updated-date.mjs          （確認だけ）
 *    node tools/remove-visible-updated-date.mjs --write  （実際に書き換え）
 * ============================================================================
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const WRITE = process.argv.includes('--write');

/* 対象のページと、外す形 */
const TARGETS = [
  { file: 'early-management-improvement-privacy.html', kind: 'bar' },
  { file: 'grow/index.html', kind: 'slash' },
  { file: 'grow/faq/index.html', kind: 'slash' },
  /* 会社名のうしろに「／最終更新 2026年11月6日」と付いている形 */
  { file: 'grow/faq/index.html', kind: 'bar' },
  { file: 'grow/blog/index.html', kind: 'slash' },
  { file: 'grow/blog/index.html', kind: 'bar' },
  { file: 'grow/blog/kamei-go-no-shigoto.html', kind: 'slash' },
  { file: 'grow/blog/hitori-shacho-shinki-jigyo.html', kind: 'slash' },
  { file: 'grow/blog/engineer-nashi-de-tsukuru.html', kind: 'slash' },
  { file: 'grow/blog/hojin-dai2-no-hashira.html', kind: 'slash' }
];

/* ★言い回しは1つではない。
     「最終更新日：」のほかに「最終更新 」（日が付かず、区切りが空白）もあり、
     最初に作ったときはこちらを取り逃がした。
     以下は「最終更新」で始まり、日付で終わる形をまとめて拾う。 */
const DATE = '\\d{4}年\\d{1,2}月\\d{1,2}日';
/* 日付のうしろの区切り（／）まで外す。例：最終更新日：2026年11月6日／本ページは… */
const SLASH = new RegExp('最終更新日?[：\\s]' + DATE + '／', 'g');
/* 日付の手前の区切り（｜や／）から外す。例：個人情報保護方針｜最終更新日：2026年5月19日 */
const BAR = new RegExp('[｜／]最終更新日?[：\\s]' + DATE, 'g');

let changed = 0, skipped = 0, failed = 0;

for (const t of TARGETS) {
  const path = join(ROOT, t.file);
  let html;
  try { html = readFileSync(path, 'utf8'); }
  catch { console.log(`  ✗ ${t.file} … ファイルが見つかりません`); failed += 1; continue; }

  const re = t.kind === 'bar' ? BAR : SLASH;
  const hits = html.match(re);
  if (!hits) {
    const still = html.includes('最終更新日');
    console.log(`  － ${t.file} … ${still ? '★形が違うため手を触れていません（目視で確認してください）' : 'すでに出ていません'}`);
    if (still) failed += 1; else skipped += 1;
    continue;
  }

  const after = html.replace(re, '');
  /* 検索エンジン向けの更新日を巻き添えで消していないか必ず確かめる */
  const beforeMeta = (html.match(/dateModified/g) || []).length;
  const afterMeta = (after.match(/dateModified/g) || []).length;
  if (beforeMeta !== afterMeta) {
    console.log(`  ✗ ${t.file} … 検索向けの更新日まで消えるため中止しました`);
    failed += 1;
    continue;
  }

  if (WRITE) writeFileSync(path, after, 'utf8');
  console.log(`  ✓ ${t.file} … 表示 ${hits.length}か所を外しました${WRITE ? '' : '（確認のみ・まだ書き換えていません）'}`);
  changed += 1;
}

console.log('');
console.log(`  外した: ${changed}ページ ／ もともと無し: ${skipped}ページ ／ 要確認: ${failed}ページ`);
if (!WRITE) console.log('  実際に書き換えるには --write を付けて実行してください。');
if (failed > 0) process.exit(1);
