/**
 * ============================================================================
 *  TRUSTEP JAPAN - 相談ボックスの見出しに出ていた「&lt;br&gt;」を直す
 *  (tools/fix-cta-br.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  なぜ必要か（2026-11-22）:
 *    記事の中の相談ボックス（「まずは45分お話しします。」などの箱）の
 *    見出しで、改行の指定が改行にならず、
 *    「&lt;br&gt;」という文字がそのまま画面に出ていた。
 *    公開済みの記事11本で起きていた。
 *    お客様が見るいちばん大事な箱なので、ここが崩れていると目立つ。
 *
 *    原因は記事を作る道具（tools/build-articles.mjs）側にあり、
 *    そちらは直した。この道具は、すでに公開してしまった分を直すためのもの。
 *
 *  なぜ作り直し（build-articles.mjs）ではなく、この道具で直すのか:
 *    ★公開済みの記事を作り直すと、
 *      記事の下の相談フォームと、画面下の追従ボタンが消える。
 *      あれらは別の道具（tools/inject-cta.mjs）が後から入れているため。
 *      2026-11-22 に実際に消して、控えから戻した。
 *    この道具は、相談ボックスの見出しの中だけを見て、
 *    改行の指定を改行に戻す。それ以外の場所には一切触らない。
 *
 *  使い方:
 *    cd ~/Desktop/ホームページ
 *    node tools/fix-cta-br.mjs --dry    # 直す先を見るだけ（書き換えない）
 *    node tools/fix-cta-br.mjs          # 実際に直す
 *
 *  安全のための決まり:
 *    ・直すのは <div class="cta-card-title"> の中だけ
 *    ・すでに直っているページには何もしない（何度実行しても同じ結果）
 *    ・書き換える前に、控えを .bak-ctabr として残す
 *      （.gitignore の *.bak-* と .htaccess の両方で、
 *      　git にも Web にも出ないようにしてある）
 * ============================================================================
 */

import { readFileSync, writeFileSync, readdirSync, existsSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const BLOG = join(ROOT, 'blog');
const DRY = process.argv.includes('--dry');

/** 相談ボックスの見出しの箱を1つ取り出す形 */
const TITLE_BOX = /(<div class="cta-card-title">)([\s\S]*?)(<\/div>)/g;
/** 文字として出てしまっている改行の指定 */
const BROKEN_BR = /&lt;br\s*\/?&gt;/g;

if (!existsSync(BLOG)) {
  console.error('  blog フォルダがありません。');
  process.exit(1);
}

const fixed = [];
const already = [];

for (const name of readdirSync(BLOG).filter((f) => f.endsWith('.html'))) {
  const full = join(BLOG, name);
  const html = readFileSync(full, 'utf8');

  let count = 0;
  const next = html.replace(TITLE_BOX, (whole, open, inner, close) => {
    const hits = inner.match(BROKEN_BR);
    if (!hits) return whole;
    count += hits.length;
    return open + inner.replace(BROKEN_BR, '<br>') + close;
  });

  if (!count) {
    already.push(name);
    continue;
  }

  if (!DRY) {
    const bak = full + '.bak-ctabr';
    if (!existsSync(bak)) copyFileSync(full, bak);
    writeFileSync(full, next, 'utf8');
  }
  fixed.push({ name, count });
}

console.log('');
if (DRY) console.log('  【確認のみ・書き換えていません】\n');
console.log(`  見た記事        : ${readdirSync(BLOG).filter((f) => f.endsWith('.html')).length}`);
console.log(`  直した記事      : ${fixed.length}`);
console.log(`  もともと問題なし: ${already.length}`);
if (fixed.length) {
  console.log('');
  console.log(DRY ? '  直す先:' : '  直した記事:');
  for (const r of fixed) console.log(`    ・${r.name}（${r.count}箇所）`);
}
console.log('');
if (!DRY && fixed.length) console.log('  控え: 各ファイルの .bak-ctabr');
