/**
 * ============================================================================
 *  TRUSTEP JAPAN - 記事から著者プロフィールの箱を外す
 *  (tools/remove-author-card.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  なぜ作ったか（2026-11-11 御社のご指示）:
 *    記事の末尾に出ていた代表者のプロフィールを外す。
 *    「代表が前に出すぎると、一人の会社だと受け取られる」ため。
 *
 *  何をするか（blog/ の記事だけ）:
 *    ① 著者プロフィールの箱を丸ごと外す
 *    ② 記事上部の「筆者：飛田 昌邦」を「筆者：TRUSTEP JAPAN株式会社」に
 *    ③ 検索エンジン向けの著者を、個人から会社に変える
 *
 *  ★ blog/ 以外は触らない
 *    about.html（会社概要）、grow/index.html（加盟募集）、
 *    sales-tools/proposal-v2.html（提案資料）にも代表者の紹介があるが、
 *    こちらは会社を紹介する場なので性質が違う。御社のご判断を待つ。
 *
 *  使い方:
 *    node tools/remove-author-card.mjs          （確認だけ）
 *    node tools/remove-author-card.mjs --write  （実際に書き換え）
 * ============================================================================
 */

import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BLOG = join(ROOT, 'blog');
const WRITE = process.argv.includes('--write');

/* 著者プロフィールの箱。前後の空行ごと外す */
const CARD = /\n*<div class="author-card">[\s\S]*?\n<\/div>\n/;
const BYLINE = /<span>筆者：飛田 昌邦<\/span>/g;
const LD_AUTHOR = /"author":\{"@type":"Person","name":"飛田 昌邦"\}/g;
const LD_AUTHOR2 = /"author": *\{ *"@type": *"Person", *"name": *"飛田 昌邦" *\}/g;

const files = readdirSync(BLOG).filter((f) => f.endsWith('.html'));
let card = 0, byline = 0, ld = 0, touched = 0, skipped = 0;

for (const f of files) {
  const path = join(BLOG, f);
  let h = readFileSync(path, 'utf8');
  const before = h;

  if (CARD.test(h)) { h = h.replace(CARD, '\n'); card += 1; }
  const b = (h.match(BYLINE) || []).length;
  if (b) { h = h.replace(BYLINE, '<span>筆者：TRUSTEP JAPAN株式会社</span>'); byline += b; }
  const l1 = (h.match(LD_AUTHOR) || []).length;
  const l2 = (h.match(LD_AUTHOR2) || []).length;
  if (l1) h = h.replace(LD_AUTHOR, '"author":{"@type":"Organization","name":"TRUSTEP JAPAN株式会社","url":"https://trustep-japan.co.jp"}');
  if (l2) h = h.replace(LD_AUTHOR2, '"author": { "@type": "Organization", "name": "TRUSTEP JAPAN株式会社", "url": "https://trustep-japan.co.jp" }');
  ld += l1 + l2;

  if (h === before) { skipped += 1; continue; }
  if (WRITE) writeFileSync(path, h, 'utf8');
  touched += 1;
}

console.log('');
console.log(`  記事: ${files.length}本 ／ 直した: ${touched}本 ／ もともと無し: ${skipped}本`);
console.log(`  外した著者の箱     : ${card}件`);
console.log(`  直した「筆者：」    : ${byline}件`);
console.log(`  直した検索向けの著者: ${ld}件`);
if (!WRITE) console.log('  ※ 書き換えていません。--write を付けて実行してください。');

/* 書き換えたあと、代表者の名前が記事に残っていないかを数える */
if (WRITE) {
  let left = 0;
  for (const f of files) {
    const h = readFileSync(join(BLOG, f), 'utf8');
    if (h.includes('飛田')) left += 1;
  }
  console.log(`  代表者の名前が残っている記事: ${left}本`);
  if (left > 0) process.exit(1);
}
