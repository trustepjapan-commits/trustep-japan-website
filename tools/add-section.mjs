/**
 * ============================================================================
 *  TRUSTEP JAPAN - 公開済みの記事に、節を差し込む
 *  (tools/add-section.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 * ----------------------------------------------------------------------------
 *  使い方:
 *    node tools/add-section.mjs --dry   … 何が起きるかだけ見る
 *    node tools/add-section.mjs         … 実際に差し込む
 *
 *  何をするか:
 *    tools/section-adds.mjs に書いた中身を、指定した目印の直前に差し込む。
 *    本文のほかの場所も、相談フォームも、追従ボタンも触らない。
 *    すでに入っている場合は、二重に入れずに飛ばす。
 * ============================================================================
 */

import { readFileSync, writeFileSync, existsSync, copyFileSync } from 'node:fs';
import { ADDS } from './section-adds.mjs';

const DRY = process.argv.includes('--dry');
let added = 0, skipped = 0;

console.log(DRY ? '\n  ■ 下見（差し込みません）\n' : '\n  ■ 差し込みます\n');

for (const a of ADDS) {
  if (!existsSync(a.file)) { console.log(`  ✗ ${a.file} が見つかりません\n`); skipped++; continue; }

  const html = readFileSync(a.file, 'utf-8');

  if (a.marker && html.includes(a.marker)) {
    console.log(`  － ${a.file}\n     すでに入っています（二重に入れません）\n`);
    skipped++;
    continue;
  }
  if (!html.includes(a.before)) {
    console.log(`  ✗ ${a.file}`);
    console.log(`     差し込む目印が見つかりません: ${a.before}\n`);
    skipped++;
    continue;
  }

  const next = html.replace(a.before, a.html.trim() + '\n\n' + a.before);

  /* 文字数と、見出しの数を前後で比べる */
  const h3before = (html.match(/<h3/g) || []).length;
  const h3after = (next.match(/<h3/g) || []).length;

  console.log(`  ${a.file}`);
  console.log(`     差し込む場所： ${a.before}`);
  console.log(`     足す中身　　： 小見出し1つ＋本文${(a.html.match(/<p>/g) || []).length}段落＋箇条書き${(a.html.match(/<li>/g) || []).length}項目`);
  console.log(`     文字数　　　： ${html.length} → ${next.length}（+${next.length - html.length}）`);
  console.log(`     小見出しの数： ${h3before} → ${h3after}`);
  console.log();

  if (!DRY) {
    copyFileSync(a.file, a.file + '.bak-section');
    writeFileSync(a.file, next, 'utf-8');
    added++;
  }
}

if (DRY) {
  console.log('  下見でした。実際に差し込むときは --dry を外してください。\n');
} else {
  console.log(`  差し込んだ: ${added} ページ／ 飛ばした: ${skipped} ページ`);
  console.log('  控え: 各ファイルの .bak-section\n');

  if (added) {
    console.log('  ■ 相談フォームと追従ボタンの確認');
    for (const a of ADDS) {
      if (!existsSync(a.file)) continue;
      const s = readFileSync(a.file, 'utf-8');
      const form = (s.match(/lead-form/g) || []).length;
      const sticky = (s.match(/tj-sticky/g) || []).length;
      console.log(`     ${form > 0 && sticky > 0 ? '✓' : '✗'} ${a.file}  相談フォーム${form}／追従ボタン${sticky}`);
    }
    console.log();
  }
}
