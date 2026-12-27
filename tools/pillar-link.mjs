#!/usr/bin/env node
/**
 * 「まとめ役のページ」へのリンクを、同じ話題のページから足します。
 *
 * なぜ要るか:
 *   FDEの記事は28本あります。本数は足りているのに、検索データ（2026-12-18）では
 *   「fde とは」が47.1位、「fdeとは」が34.8位でした。28本で同じ語を取り合い、
 *   どれも強くなりきれていません。こういうときは、記事を増やすのではなく、
 *   まとめ役の1本に向けて中からリンクを集めます。
 *   「FDEとは」に向けてリンクしているのは、FDE関連28本のうち17本だけでした。
 *
 * 何をするか:
 *   本文の中で最初に出てくる語（例：FDE）を、まとめ役のページへのリンクにします。
 *   すでにそのページへリンクしているファイルは、さわりません。
 *
 * さわらないところ:
 *   <head>、<script>、<style>、コメント、すでにリンクの中（<a>…</a>）、タグの中。
 *   入れ子のリンクは作れないので、必ず避けます。
 *
 * 使い方:
 *   node tools/pillar-link.mjs --check            # 何が変わるか見るだけ
 *   node tools/pillar-link.mjs                    # 実際に足す
 *   node tools/pillar-link.mjs --word FDE --to blog/2026-10-26-fde-towa.html
 *
 * 元に戻すとき:
 *   git checkout -- <ファイル>
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative, posix } from 'node:path';
import { globSync } from 'node:fs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const argOf = (n) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : null; };
const check = process.argv.includes('--check');

const WORD = argOf('word') || 'FDE';
const PILLAR = argOf('to') || 'blog/2026-10-26-fde-towa.html';

/** 本文として書き換えてよい場所だけ true にした地図を作る */
function bodyMask(html) {
  const ok = new Uint8Array(html.length).fill(1);
  const block = (re) => { let m; re.lastIndex = 0; while ((m = re.exec(html))) ok.fill(0, m.index, m.index + m[0].length); };
  block(/<head[\s\S]*?<\/head>/gi);
  block(/<script[\s\S]*?<\/script>/gi);
  block(/<style[\s\S]*?<\/style>/gi);
  block(/<!--[\s\S]*?-->/g);
  block(/<a\b[\s\S]*?<\/a>/gi);   // すでにリンクの中には入れない
  /* 見出し・パンくず・メニュー・ボタンの中には入れない。
     ここにリンクが入ると、見た目が崩れたり、同じ場所に二重のリンクができる。 */
  block(/<h[1-6]\b[\s\S]*?<\/h[1-6]>/gi);
  block(/<nav\b[\s\S]*?<\/nav>/gi);
  block(/<header\b[\s\S]*?<\/header>/gi);
  block(/<footer\b[\s\S]*?<\/footer>/gi);
  block(/<title>[\s\S]*?<\/title>/gi);
  block(/<[^>]*class="[^"]*(crumb|breadcrumb|nav|menu|btn|button|cta|sticky|pill|card-|meta|eyebrow|kicker|hero|badge|label|eyecatch|tag)[^"]*"[\s\S]{0,4000}?<\/[a-z]+>/gi);
  block(/<[^>]*>/g);              // タグそのもの
  return ok;
}

const files = globSync('{*.html,blog/*.html,grow/blog/*.html,industries/*.html}', { cwd: ROOT });
const pillarTitle = (readFileSync(join(ROOT, PILLAR), 'utf8').match(/<title>(.*?)<\/title>/s) || [, ''])[1].split('｜')[0].trim();

const done = [];
const skipped = [];

/* 転送だけのページ（中身が無く、別のページへ送るだけ）は、リンクを足しても意味がない */
const REDIRECT_ONLY = ['fde-entry.html'];

for (const rel of files) {
  if (rel === PILLAR) continue;
  if (REDIRECT_ONLY.includes(rel)) continue;
  const file = join(ROOT, rel);
  let html = readFileSync(file, 'utf8');

  // この話題のページか（題名に語が入っているか）
  const title = (html.match(/<title>(.*?)<\/title>/s) || [, ''])[1];
  if (!new RegExp(WORD, 'i').test(title)) continue;

  const href = posix.relative(posix.dirname(rel), PILLAR) || PILLAR;
  if (html.includes(PILLAR) || html.includes(href)) { skipped.push([rel, 'もうリンクがある']); continue; }

  const ok = bodyMask(html);
  const re = new RegExp(WORD, 'g');
  let m, at = -1;
  while ((m = re.exec(html))) {
    let clean = true;
    for (let i = m.index; i < m.index + m[0].length; i++) if (!ok[i]) { clean = false; break; }
    if (clean) { at = m.index; break; }
  }
  if (at < 0) { skipped.push([rel, '本文に語が見つからない']); continue; }

  const link = `<a href="${href}">${WORD}</a>`;
  html = html.slice(0, at) + link + html.slice(at + WORD.length);
  done.push([rel, href]);
  if (!check) writeFileSync(file, html, 'utf8');
}

console.log(`  まとめ役: ${PILLAR}（${pillarTitle}）`);
console.log(`  対象の語: ${WORD}\n`);
console.log(`  リンクを足す: ${done.length}本`);
for (const [f, h] of done) console.log(`    ${f}  →  ${h}`);
if (skipped.length) {
  console.log(`\n  さわらなかった: ${skipped.length}本`);
  for (const [f, why] of skipped.slice(0, 40)) console.log(`    ${f}  （${why}）`);
}
console.log(check ? '\n  ※ --check を付けたので、書き換えていません。' : '\n  書き換えました。戻すときは git checkout -- <ファイル>');
