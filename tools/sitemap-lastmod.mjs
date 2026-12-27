#!/usr/bin/env node
/**
 * sitemap.xml の「最終更新日（lastmod）」を、記事そのものの更新日に合わせます。
 *
 * なぜ要るか:
 *   公開済みの記事に中身を足しても、sitemap.xml の lastmod は公開日のままでした。
 *   検索側は lastmod を「いつ見に来るか」の手がかりにするため、
 *   直したことが伝わらず、せっかくの加筆が拾われにくくなります。
 *   手で直すと必ずずれるので、記事から読み取って合わせます。
 *
 * どこから読むか:
 *   各記事の中の構造化データ（JSON-LD）の dateModified。
 *   build-articles.mjs が、記事データの "updated" から書き出しています。
 *   dateModified が無いページ（会社案内などの固定ページ）は、さわりません。
 *
 * 使い方:
 *   node tools/sitemap-lastmod.mjs --check   # ずれているところを見るだけ
 *   node tools/sitemap-lastmod.mjs           # 実際に合わせる
 */

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const MAP = join(ROOT, 'sitemap.xml');
const SITE = 'https://trustep-japan.co.jp/';

const check = process.argv.includes('--check');
const xml = readFileSync(MAP, 'utf8');

const re = /<loc>([^<]+)<\/loc><lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>/g;
const fixes = [];
let missing = 0;

let out = xml.replace(re, (whole, loc, lastmod) => {
  if (!loc.startsWith(SITE)) return whole;
  const rel = loc.slice(SITE.length);
  // トップページやフォルダのURL（末尾が / など）は、読む相手がファイルではないので飛ばす
  if (!rel.endsWith('.html')) return whole;
  const file = join(ROOT, rel);
  if (!existsSync(file)) { missing++; return whole; }

  const html = readFileSync(file, 'utf8');
  const m = html.match(/"dateModified"\s*:\s*"(\d{4}-\d{2}-\d{2})"/);
  if (!m) return whole;              // 更新日を持たないページはさわらない

  /* ★日付を過去に戻してはいけない。
     sitemap.xml の日付のほうが新しいことがあります。たとえば記事の中身は
     そのままでも、ボタンや計測タグを入れ直して公開したときです。
     記事の中の dateModified は、長いあいだ公開日と同じ値しか入っていませんでした。
     そちらに合わせると、「12月24日に直した」と伝えてあるページを
     「9月1日のまま」に書き戻すことになり、検索側に嘘をつくことになります。
     だから、新しいほうだけを採ります。 */
  if (m[1] <= lastmod) return whole;

  fixes.push({ rel, from: lastmod, to: m[1] });
  return `<loc>${loc}</loc><lastmod>${m[1]}</lastmod>`;
});

if (missing) console.log(`  ※ sitemap.xml に載っているが手元に無いページ: ${missing}件（さわっていません）`);

if (!fixes.length) {
  console.log('  サイトマップの更新日: 新しくするところはありません。');
  process.exit(0);
}

console.log(`  記事のほうが新しいページ: ${fixes.length}件（サイトマップを前に進めます）`);
for (const f of fixes) console.log(`    ${f.from} → ${f.to}  ${f.rel}`);

if (check) {
  console.log('\n  ※ --check を付けたので、書き換えていません。');
  process.exit(0);
}

writeFileSync(MAP, out, 'utf8');
console.log('\n  sitemap.xml を合わせました。');
