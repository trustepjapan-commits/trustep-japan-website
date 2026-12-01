/**
 * ============================================================================
 *  TRUSTEP JAPAN - 折りたたみの質問を「見出し」にする
 *  (tools/qa-heading.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  ★なぜ要るか（2026-12-01）
 *    記事の質問欄は <details><summary>質問</summary> の形で書いてあります。
 *    画面には出ていますが、<summary> は「見出し」ではありません。
 *
 *    Googleの「AIによる概要」や ChatGPT は、長いページから答えを取り出すとき、
 *    まず見出しを拾って「このあたりに答えがある」と当たりをつけます。
 *    問いの形の見出しは、そのための目印になります。
 *    2026-12-01 の点検では、178ページ中60ページに問いの形の見出しがなく、
 *    そのうち38本は、質問が <summary> の中にあるだけでした。
 *
 *  ★何をするか
 *    サイトには質問の書き方が3通りあります。どれも同じように直します。
 *
 *      1. 記事の折りたたみ  <details class="qa"><summary>質問</summary>
 *      2. 業種ページの折りたたみ  <div class="tj-faq"><details><summary>質問</summary>
 *         → どちらも <summary><h3 class="qa-q">質問</h3></summary> にします。
 *           HTMLの決まりでは、summary の中に見出しを1つ置けます。
 *
 *      3. 一部の記事の太字  <p><strong>Q. 質問</strong><br>A. 答え</p>
 *         → <h3 class="qa-q">Q. 質問</h3><p>A. 答え</p> にします。
 *           太字は「見た目が太いだけ」で、機械には見出しとして伝わりません。
 *
 *    見た目が変わらないよう、そのページの <style> に1行足します。
 *    質問の文そのものは1文字も変えません。畳んで開く動きも変わりません。
 *
 *  ★使い方
 *      node tools/qa-heading.mjs --dry   … 下見（書き換えない）
 *      node tools/qa-heading.mjs         … 書き換える
 *      node tools/qa-heading.mjs --check … 入っているかを見るだけ（戻り値で判定）
 * ==========================================================================*/

import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ARG = process.argv.slice(2);
const DRY = ARG.includes('--dry');
const CHECK = ARG.includes('--check');

/* 見た目を変えないための決まり。印を兼ねています */
const CSS_OLD = '.qa summary h3{display:inline;font:inherit;color:inherit;margin:0;letter-spacing:inherit}';
const CSS = '.qa summary h3,.tj-faq summary h3{display:inline;font:inherit;color:inherit;margin:0;letter-spacing:inherit}';
/* 見た目を外のファイルに持っているページのために、そちらにも足します。
   [ファイル, 足す決まり, 入っているかを見る印] */
const SHARED_CSS = [
  [
    join(ROOT, 'assets', 'css', 'industry.css'),
    '.tj-faq summary h3 { display: inline; font: inherit; color: inherit; margin: 0; letter-spacing: inherit; }',
    '.tj-faq summary h3'
  ],
  [
    join(ROOT, 'blog', '_blog-article.css'),
    '.qa summary h3 { display: inline; font: inherit; color: inherit; margin: 0; letter-spacing: inherit; }\n.faq-block h3.qa-q { font: inherit; font-weight: 700; margin: 14px 0 4px; color: inherit; }\n.faq-block h3.qa-q + p { margin: 0 0 14px; }',
    '.faq-block h3.qa-q'
  ]
];
/* 太字の質問を見出しにしたときの見た目（太字のままに見えるようにします） */
const CSS_BLOCK = '.faq-block h3.qa-q{font:inherit;font-weight:700;margin:14px 0 4px;color:inherit}\n.faq-block h3.qa-q+p{margin:0 0 14px}';

/* 見に行かないところ */
const SKIP = new Set(['node_modules', '.git', 'backups', 'sales-tools', 'tools', 'assets', 'data']);

function htmlFiles(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name) || name.startsWith('.')) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...htmlFiles(p));
    else if (name.endsWith('.html')) out.push(p);
  }
  return out;
}

let changed = 0;
let already = 0;
let qTotal = 0;
const notYet = [];

/* 2 の形：業種ページの折りたたみ。入れ子を数えずに済むよう、
   <div class="tj-faq"> から、そのまとまりの終わりまでを取り出して直します */
function fixTjFaq(src, bump) {
  return src.replace(/<div class="tj-faq">([\s\S]*?)<\/div>\s*<\/div>/g, (whole, inner) =>
    whole.replace(inner, fixPlainSummary(inner, bump))
  );
}
function fixPlainSummary(src, bump) {
  return src.replace(/<summary>([\s\S]*?)<\/summary>/g, (whole, t) => {
    if (/<h[1-6][\s>]/.test(t)) return whole;
    bump();
    return `<summary><h3 class="qa-q">${t}</h3></summary>`;
  });
}

for (const f of htmlFiles(ROOT).sort()) {
  let s = readFileSync(f, 'utf8');
  const hasQa = /<details class="qa"/.test(s);
  const hasTj = /<div class="tj-faq">/.test(s);
  const hasBlock = /<div class="faq-block">/.test(s);
  if (!hasQa && !hasTj && !hasBlock) continue;

  const rel = relative(ROOT, f);

  /* summary の中を見出しにする（すでに見出しがあるものは触らない） */
  let n = 0;
  const bump = () => {
    n += 1;
  };
  let after = s.replace(
    /(<details class="qa"[^>]*>\s*)<summary>([\s\S]*?)<\/summary>/g,
    (whole, head, inner) => {
      if (/<h[1-6][\s>]/.test(inner)) return whole;
      n += 1;
      return `${head}<summary><h3 class="qa-q">${inner}</h3></summary>`;
    }
  );
  if (hasTj) after = fixTjFaq(after, bump);

  /* 太字の質問を見出しにする */
  let nBlock = 0;
  if (hasBlock) {
    after = after.replace(/<div class="faq-block">([\s\S]*?)<\/div>/g, (whole, inner) => {
      const fixed = inner.replace(
        /<p><strong>([\s\S]*?)<\/strong><br>([\s\S]*?)<\/p>/g,
        (w, q, a) => {
          nBlock += 1;
          return `<h3 class="qa-q">${q}</h3>\n  <p>${a}</p>`;
        }
      );
      return whole.replace(inner, fixed);
    });
  }
  n += nBlock;
  qTotal += n;

  /* 見た目の決まりは、そのページが <style> を持っているときだけ中に入れます。
     持っていないページ（業種ページなど）は外のファイルにまとめて入れます */
  const hasStyle = /<\/style>/.test(s);
  const needCss = hasStyle && (hasQa || hasTj) && !s.includes(CSS);
  const needCssBlock = hasStyle && nBlock > 0 && !s.includes('.faq-block h3.qa-q');

  if (n === 0 && !needCss && !needCssBlock) {
    already += 1;
    continue;
  }

  if (CHECK) {
    notYet.push(`${rel}（質問 ${n} 問）`);
    continue;
  }

  s = after;

  /* 前の版の決まりが残っていたら、新しい版に入れ替えます（二重に残さない） */
  if (s.includes(CSS_OLD)) s = s.replace(CSS_OLD, CSS);

  /* 見た目の決まりを足す。.qa の決まりの直後に差し込みます */
  if (needCss && !s.includes(CSS)) {
    if (/\.qa p\{[^}]*\}/.test(s)) {
      s = s.replace(/(\.qa p\{[^}]*\})/, `$1\n${CSS}`);
    } else if (/\.qa summary\{[^}]*\}/.test(s)) {
      s = s.replace(/(\.qa summary\{[^}]*\})/, `$1\n${CSS}`);
    } else if (/<\/style>/.test(s)) {
      s = s.replace('</style>', `${CSS}\n</style>`);
    } else {
      console.log(`   △ ${rel}  見た目の決まりを入れる場所が見つかりません`);
    }
  }
  if (needCssBlock) {
    if (/<\/style>/.test(s)) s = s.replace('</style>', `${CSS_BLOCK}\n</style>`);
    else console.log(`   △ ${rel}  見た目の決まりを入れる場所が見つかりません`);
  }

  if (!DRY) writeFileSync(f, s, 'utf8');
  changed += 1;
  console.log(`   ${DRY ? '下見' : '✓'} ${rel}  質問 ${n} 問を見出しにしました`);
}

/* ---------- 外の見た目ファイルにも決まりを入れる ---------- */
let cssTouched = false;
if (!CHECK) {
  for (const [file, rule, mark] of SHARED_CSS) {
    if (!existsSync(file)) continue;
    const css = readFileSync(file, 'utf8');
    if (css.includes(mark)) continue;
    const add = `\n/* 問いを見出しにしたときに、見た目を変えないための決まり（tools/qa-heading.mjs が入れます） */\n${rule}\n`;
    if (!DRY) writeFileSync(file, css + add, 'utf8');
    console.log(`   ${DRY ? '下見' : '✓'} ${relative(ROOT, file)}  見た目の決まりを足しました`);
    cssTouched = true;
  }
  if (cssTouched) {
    console.log('   ※ このあと node tools/bust-asset-cache.mjs を流して、版の印を付け替えてください');
  }
}

console.log('');
if (CHECK) {
  if (notYet.length) {
    console.log(`✗ 質問が見出しになっていないページ ${notYet.length} 件`);
    for (const x of notYet) console.log('   -', x);
    process.exit(1);
  }
  console.log(`✓ 折りたたみの質問は、すべて見出しになっています（${already} ページ）`);
  process.exit(0);
}
console.log(`${DRY ? '下見：' : '✓ '}${changed} ページ・${qTotal} 問を見出しにしました（すでに済み ${already} ページ）`);
