/**
 * ============================================================================
 *  TRUSTEP JAPAN - 記事の本文だけを取り出して読む
 *  (tools/article-text.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  ★なぜ要るか（2026-12-02）
 *    記事に問と答えを足すとき、答えは記事に書いてあることだけで
 *    書かなければなりません。書いていないことを足すと、
 *    読んだ方が記事に戻って確かめられなくなります。
 *    ところが記事のファイルは40〜50キロバイトあり、その大半が
 *    記しと見た目の指定です。本文だけを読めるようにしました。
 *
 *  ★使い方
 *      node tools/article-text.mjs <記事名>        … 本文を出す
 *      node tools/article-text.mjs <記事名> --head … 見出しだけ
 * ==========================================================================*/

import { readFileSync } from 'node:fs';
import process from 'node:process';

const args = process.argv.slice(2);
const HEAD_ONLY = args.includes('--head');
const name = (args.find((a) => !a.startsWith('--')) || '').replace(/^blog\//, '').replace(/\.html$/, '');
if (!name) { console.error('記事名を指定してください'); process.exit(1); }

const decode = (s) =>
  s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
   .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ');

const s = readFileSync(`blog/${name}.html`, 'utf8');

/* 記事の本体だけに絞る */
const a0 = s.indexOf('<article');
const a1 = s.indexOf('</article>');
let body = a0 >= 0 && a1 > a0 ? s.slice(a0, a1) : s;

/* 記し・見た目の指定・コメントを落とす */
body = body.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, '');

/* 見出しと段落だけを順番に取り出す */
const out = [];
const re = /<(h1|h2|h3|h4|p|li|th|td|caption|summary|figcaption)[^>]*>([\s\S]*?)<\/\1>/g;
let m;
while ((m = re.exec(body))) {
  const tag = m[1];
  const t = decode(m[2].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
  if (!t) continue;
  if (HEAD_ONLY && !/^h[1-4]$/.test(tag)) continue;
  const mark = /^h[12]$/.test(tag) ? '\n■ ' : /^h[34]$/.test(tag) ? '  ◆ ' : /^(th|td|caption)$/.test(tag) ? '    | ' : /^li$/.test(tag) ? '    ・' : '    ';
  out.push(mark + t);
}
console.log(out.join('\n'));
