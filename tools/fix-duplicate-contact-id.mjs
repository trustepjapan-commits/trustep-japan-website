/**
 * ============================================================================
 *  TRUSTEP JAPAN - 相談ボタンが別の場所へ飛ぶ不具合を直す
 *  (tools/fix-duplicate-contact-id.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  何が起きていたか:
 *    ページの中に contact という同じ目印が2つあった。
 *      1つ目 … ページがもともと持っている締めくくりの部分
 *      2つ目 … あとから足した相談フォーム
 *    画面下の固定ボタンは「contact」を探して飛ぶため、先に見つかる方
 *    （＝締めくくりの部分）に着いてしまい、フォームまで届かなかった。
 *    Claude研修ページでは、フォームの 1,940px 手前に着いていた（本番で実測）。
 *
 *  何をするか:
 *    相談フォームの目印を contact から apply に変え、
 *    固定ボタンの行き先もそれに合わせる。
 *    ページがもともと持っている締めくくりの目印は触らない
 *    （そちらを指しているページ内の案内を壊さないため）。
 *
 *  使い方:
 *    cd ~/Desktop/ホームページ
 *    node tools/fix-duplicate-contact-id.mjs --dry   # 確認だけ
 *    node tools/fix-duplicate-contact-id.mjs         # 実際に直す
 *
 *  安全のための決まり:
 *    ・直す前に控え（.bak-dupid）を残す
 *    ・すでに直っているページは触らない
 *    ・フォームと締めくくり、どちらが先にあったかを数えて報告する
 * ============================================================================
 */

import { readFileSync, writeFileSync, existsSync, copyFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const DRY = process.argv.includes('--dry');

const FORM_SEC = '<section class="tjf-sec" id="contact">';
const FORM_SEC_FIXED = '<section class="tjf-sec" id="apply">';
const STICKY = '<a class="s-form" href="#contact" data-tj-jump>';
const STICKY_FIXED = '<a class="s-form" href="#apply" data-tj-jump>';

function collect(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    if (name.startsWith('.') || name === 'node_modules' || name === 'tools') continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) collect(p, acc);
    else if (name.endsWith('.html')) acc.push(p);
  }
  return acc;
}

const fixed = [];
const already = [];
const notes = [];

for (const p of collect(ROOT)) {
  const name = relative(ROOT, p);
  const before = readFileSync(p, 'utf8');

  /* 固定バーが無いページは対象外 */
  if (!before.includes('data-tj-sticky')) continue;

  const dup = (before.match(/id="contact"/g) || []).length;
  if (dup < 2) { continue; }

  if (!before.includes(FORM_SEC)) {
    notes.push(`${name}: contact が${dup}件あるが、フォームの書き方が想定と違うため触っていません`);
    continue;
  }

  /* フォームと締めくくり、どちらが先にあるか（飛び先の判断に効く） */
  const formAt = before.indexOf(FORM_SEC);
  const otherAt = before.indexOf('id="contact"');
  const order = formAt === otherAt ? 'フォームが先' : '締めくくりが先';

  let s = before.replace(FORM_SEC, FORM_SEC_FIXED);
  if (s.includes(STICKY)) s = s.replace(STICKY, STICKY_FIXED);

  const stillDup = (s.match(/id="contact"/g) || []).length;

  if (s === before) { already.push(name); continue; }

  if (!DRY) {
    const bak = p + '.bak-dupid';
    if (!existsSync(bak)) copyFileSync(p, bak);
    writeFileSync(p, s, 'utf8');
  }
  fixed.push(`${name}（直す前: ${order} / 直した後の contact: ${stillDup}件）`);
}

console.log(DRY ? '  【確認のみ・書き換えていません】\n' : '');
console.log(`  直したページ: ${fixed.length}`);
fixed.forEach((f) => console.log(`    ・${f}`));
if (already.length) console.log(`  すでに直っていたページ: ${already.length}`);
if (notes.length) {
  console.log('\n  触っていないページ:');
  notes.forEach((n) => console.log(`    ・${n}`));
}
if (!DRY && fixed.length) console.log('\n  控え: 各ファイルの .bak-dupid');
