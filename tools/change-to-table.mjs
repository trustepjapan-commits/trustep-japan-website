/**
 * ============================================================================
 *  TRUSTEP JAPAN - 業種ページの「いま→導入後」を、機械が読める表にする
 *  (tools/change-to-table.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 * ----------------------------------------------------------------------------
 *  ★なぜ要るか（2026-12-01）
 *    Googleの「AIによる概要」や ChatGPT は、比べているところと数字を
 *    探すとき、まず表を見ます。表は「左と右が対になっている」ことが
 *    機械にはっきり分かる唯一の書き方だからです。
 *
 *    業種ページの「業務の手順が、こう変わります」は、
 *    いまの手順と導入後の手順を対で並べた、まさに比べの中身です。
 *    ところが書き方が <div> の並びだったため、機械には
 *    ただの文章の列にしか見えていませんでした。
 *
 *  ★何をするか
 *    中身の文章は1文字も変えずに、入れ物だけを <table> に変えます。
 *    見た目は変わりません（並べ方の決まりは、そのまま効きます）。
 *    読み上げソフトのために role を付け、表の題名も入れます。
 *
 *  ★使い方
 *      node tools/change-to-table.mjs --dry   … 下見（書き換えない）
 *      node tools/change-to-table.mjs         … 書き換える
 *      node tools/change-to-table.mjs --check … 変わっているかを見るだけ
 * ==========================================================================*/

import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ARG = process.argv.slice(2);
const DRY = ARG.includes('--dry');
const CHECK = ARG.includes('--check');

const DIR = join(ROOT, 'industries');
const CSS_FILE = join(ROOT, 'assets', 'css', 'industry.css');
const CSS_MARK = 'table.tj-change';
const CSS_RULE = `
/* 「いま→導入後」を表にしたときに、見た目を変えないための決まり
   （tools/change-to-table.mjs が入れます） */
table.tj-change { border-collapse: collapse; width: 100%; }
.tj-change tbody { display: contents; }
.tj-change caption {
  position: absolute; width: 1px; height: 1px;
  overflow: hidden; clip-path: inset(50%); white-space: nowrap;
}
`;

let done = 0;
let already = 0;
let rows = 0;
const notYet = [];

for (const name of existsSync(DIR) ? readdirSync(DIR).sort() : []) {
  if (!name.endsWith('.html')) continue;
  const f = join(DIR, name);
  let s = readFileSync(f, 'utf8');
  const rel = relative(ROOT, f);

  if (!/<div class="tj-change">/.test(s)) {
    if (/<table class="tj-change"/.test(s)) already += 1;
    continue;
  }
  if (CHECK) {
    notYet.push(rel);
    continue;
  }

  let n = 0;
  s = s.replace(/<div class="tj-change">([\s\S]*?)<\/div>\s*<\/div>\s*<\/section>/g, (whole, inner) => {
    let body = inner.replace(
      /<div class="(tj-change-row[^"]*)">([\s\S]*?)<\/div>\s*(?=<div class="tj-change-row|\s*$)/g,
      (w, cls, cells) => {
        const b = cells.match(/<div class="tj-change-b">([\s\S]*?)<\/div>/);
        const a = cells.match(/<div class="tj-change-a">([\s\S]*?)<\/div>/);
        const ar = cells.match(/<div class="tj-change-arrow">([\s\S]*?)<\/div>/);
        if (!b || !a) return w;
        n += 1;
        return `<tr class="${cls}" role="row">
            <td class="tj-change-b" role="cell">${b[1]}</td>
            <td class="tj-change-arrow" role="cell">${ar ? ar[1] : '→'}</td>
            <td class="tj-change-a" role="cell">${a[1]}</td>
          </tr>
          `;
      }
    );
    /* 行に変えられなかったものが残っていたら、何もしない（壊さない） */
    if (/<div class="tj-change-row/.test(body)) return whole;
    body = `<table class="tj-change" role="table">
          <caption>いまの手順と、導入後の手順の比べ</caption>
          <tbody>
          ${body.trim()}
          </tbody>
        </table>`;
    return whole.replace(`<div class="tj-change">${inner}</div>`, body);
  });

  if (n === 0) {
    console.log(`   △ ${rel}  行の形が合わないため、そのままにしました`);
    continue;
  }

  if (!DRY) writeFileSync(f, s, 'utf8');
  done += 1;
  rows += n;
  console.log(`   ${DRY ? '下見' : '✓'} ${rel}  ${n} 行を表にしました`);
}

if (!CHECK && existsSync(CSS_FILE)) {
  const css = readFileSync(CSS_FILE, 'utf8');
  if (!css.includes(CSS_MARK)) {
    if (!DRY) writeFileSync(CSS_FILE, css + CSS_RULE, 'utf8');
    console.log(`   ${DRY ? '下見' : '✓'} assets/css/industry.css  見た目の決まりを足しました`);
    console.log('   ※ このあと node tools/bust-asset-cache.mjs を流してください');
  }
}

console.log('');
if (CHECK) {
  if (notYet.length) {
    console.log(`✗ まだ表になっていないページ ${notYet.length} 件`);
    for (const x of notYet) console.log('   -', x);
    process.exit(1);
  }
  console.log(`✓ 業種ページ ${already} 本すべてで、表になっています`);
  process.exit(0);
}
console.log(`${DRY ? '下見：' : '✓ '}${done} ページ・${rows} 行を表にしました（すでに済み ${already} ページ）`);
