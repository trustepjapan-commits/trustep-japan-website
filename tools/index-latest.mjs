#!/usr/bin/env node
/**
 * トップページ（index.html）の「経営の"次の一手"を、毎週お届け。」の欄を、
 * blog.html の先頭3記事に合わせます。
 *
 * なぜ作ったか:
 *   この欄は、どのツールも更新していませんでした。
 *   そのため 2026-05-30 の記事が載ったまま、7か月のあいだ古くなっていました。
 *   「毎週お届け」と書いてある場所なので、ここだけ止まって見えます。
 *   記事を出すたびに手で直すと、また忘れます。だから道具にしました。
 *
 * 使い方:
 *   node tools/index-latest.mjs --check   # 変わるところを見るだけ
 *   node tools/index-latest.mjs           # 実際に書き換える
 *
 * 記事を公開するときの並び:
 *   node tools/build-articles.mjs --date YYYY-MM-DD --only <slug...>
 *   node tools/inject-cta.mjs / add-article-oem.mjs / add-tsa-tag.mjs
 *   node tools/apply-articles.mjs      ← blog.html・feed.xml・sitemap.xml
 *   node tools/index-latest.mjs        ← ここ（トップページ）
 *   node tools/sitemap-lastmod.mjs     ← 直した記事の更新日をサイトマップに反映
 *   node tools/llms-index.mjs
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BLOG = join(ROOT, 'blog.html');
const INDEX = join(ROOT, 'index.html');

const HOW_MANY = 3;

// 見出し画像のかわりに出す短い文字。
// もとの作りに合わせて、記事ごとに違う一文字にします（「議事録…」→「議」のように）。
// 分類はほとんどが AI / DX のため、分類から決めると3枚とも同じ文字になってしまいます。
function glyph(a) {
  if (/^AI/i.test(a.title)) return 'AI';
  // 題名の先頭の文字。かぎかっこ・記号は飛ばします。
  const ch = [...a.title].find((c) => !/[「『（(【\[\s・]/.test(c));
  return ch || '経';
}

// 3枚のカードに順に付けるクラス（見た目の色違い）
const THUMB_CLASS = ['blog-thumb', 'blog-thumb thumb-2', 'blog-thumb thumb-3'];
const CARD_CLASS = ['blog-card reveal', 'blog-card reveal reveal-delay-1', 'blog-card reveal reveal-delay-2'];

const die = (msg) => { console.error('  ✗ ' + msg); process.exit(1); };

/** blog.html から、先頭 n 件の記事を取り出す
 *
 * 1日に何本も出すことがあるため、同じ日の記事は1本までにします。
 * そうしないと、同じ題材の記事が3枚並んでしまい、トップページが単調になります。
 */
function latest(n) {
  const html = readFileSync(BLOG, 'utf8');
  const re = /<a class="post-card"[^>]*href="(blog\/[^"]+\.html)"[\s\S]*?<span class="post-card-cat (cat-[a-z-]+)">([^<]*)<\/span>\s*<span class="post-card-date">([^<]*)<\/span>[\s\S]*?<h2 class="post-card-title">([\s\S]*?)<\/h2>\s*<p class="post-card-excerpt">([\s\S]*?)<\/p>/g;
  const out = [];
  const seenDates = new Set();
  let m;
  while ((m = re.exec(html)) && out.length < n) {
    const date = m[4].trim();
    if (seenDates.has(date)) continue;
    seenDates.add(date);
    out.push({
      href: m[1],
      catClass: m[2],
      cat: m[3].trim(),
      date,
      title: m[5].replace(/\s+/g, ' ').trim(),
      excerpt: m[6].replace(/\s+/g, ' ').trim(),
    });
  }
  if (out.length < n) die(`blog.html から記事を ${n} 件読み取れませんでした（${out.length} 件）。blog.html の作りが変わっています。`);
  return out;
}

function card(a, i) {
  const g = glyph(a);
  return `      <a href="${a.href}" class="${CARD_CLASS[i]}">
        <div class="${THUMB_CLASS[i]}">${g}</div>
        <div class="blog-body">
          <div class="blog-meta">
            <span class="cat">${a.cat}</span>
            <span class="date">${a.date}</span>
          </div>
          <h3 class="blog-title">${a.title}</h3>
          <p class="blog-excerpt">${a.excerpt}</p>
          <span class="blog-readmore">続きを読む <span>→</span></span>
        </div>
      </a>`;
}

function main() {
  const check = process.argv.includes('--check');
  const arts = latest(HOW_MANY);
  const src = readFileSync(INDEX, 'utf8');

  // index.html の blog-grid は1か所だけ（blog.html のほうは id="blogGrid" で別物）
  const open = '<div class="blog-grid">';
  const at = src.indexOf(open);
  if (at < 0) die('index.html に <div class="blog-grid"> が見つかりません。');
  if (src.indexOf(open, at + 1) >= 0) die('index.html に <div class="blog-grid"> が2か所以上あります。止めました。');

  // 対応する閉じタグを、入れ子を数えて探す
  let i = at + open.length, depth = 1;
  const tag = /<\/?div\b[^>]*>/g;
  tag.lastIndex = i;
  let t, close = -1;
  while ((t = tag.exec(src))) {
    depth += t[0].startsWith('</') ? -1 : 1;
    if (depth === 0) { close = t.index; break; }
  }
  if (close < 0) die('blog-grid の閉じタグが見つかりません。止めました。');

  const before = src.slice(at + open.length, close);
  const after = '\n' + arts.map(card).join('\n') + '\n    ';

  const oldHrefs = [...before.matchAll(/href="(blog\/[^"]+)"/g)].map((m) => m[1]);
  const newHrefs = arts.map((a) => a.href);

  console.log('いま載っている記事:');
  oldHrefs.forEach((h) => console.log('  ' + h));
  console.log('差し替える記事:');
  newHrefs.forEach((h) => console.log('  ' + h));

  if (before === after) {
    console.log('\n変わりません（すでに最新です）。');
    return;
  }
  if (check) {
    console.log('\n※ --check を付けたので、書き換えていません。');
    return;
  }

  writeFileSync(INDEX, src.slice(0, at + open.length) + after + src.slice(close), 'utf8');
  console.log('\nindex.html のブログ欄を書き換えました。');
}

main();
