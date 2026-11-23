/**
 * ============================================================================
 *  TRUSTEP JAPAN - 一覧・サイトマップ・RSSの日付の取り違えを直す
 *  (tools/fix-fde-article-dates.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 * ----------------------------------------------------------------------------
 *  なぜ要るか（2026-11-23）:
 *    FDE関連の記事4本を、最初に日付を指定せずに書き出してしまった。
 *    記事そのものは消して 2026-11-23 で作り直したが、そのときに
 *    一覧・RSS・サイトマップへ載せるための控え（tools/articles-snippets/）は
 *    古い日付（2026-10-27）のまま残っていた。
 *    その控えを使って一覧へ反映する処理が走ったため、
 *    blog.html・sitemap.xml・feed.xml の3つが、存在しないURL
 *    （blog/2026-10-27-....html）を指す状態になった。本番で404になる。
 *
 *    記事のファイル自体は正しい日付で本番にあるので、
 *    ここでは「指し先の日付だけ」を直す。
 *
 *  使い方:
 *    node tools/fix-fde-article-dates.mjs --dry   # 確認だけ
 *    node tools/fix-fde-article-dates.mjs         # 直す
 *
 *  安全のための決まり:
 *    ・対象の4本に関係する箇所だけを直す（同じ日付の他の記事には触らない）
 *    ・書き換える前に控え（.bak-fixdate）を残す
 *    ・直した件数を数えて報告する
 * ============================================================================
 */

import { readFileSync, writeFileSync, existsSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DRY = process.argv.includes('--dry');

const WRONG = '2026-10-27';
const RIGHT = '2026-11-23';
const WRONG_DOT = '2026.10.27';
const RIGHT_DOT = '2026.11.23';
/* RSSの日付。曜日まで含めて正しくする（2026-11-23 は月曜） */
const WRONG_RFC = 'Tue, 27 Oct 2026 09:00:00 +0900';
const RIGHT_RFC = 'Mon, 23 Nov 2026 09:00:00 +0900';

const SLUGS = ['fde-nenshu', 'fde-ni-naru-niwa', 'fde-kyujin-tenshoku', 'shanai-fde'];

let total = 0;

/* --- 1. blog.html：カードのリンク先と、表示している日付 --- */
function fixBlogIndex() {
  const p = join(ROOT, 'blog.html');
  if (!existsSync(p)) return console.log('  blog.html が見つかりません');
  const before = readFileSync(p, 'utf8');
  let s = before;
  let n = 0;

  for (const slug of SLUGS) {
    const href = `blog/${WRONG}-${slug}.html`;
    let i = s.indexOf(`href="${href}"`);
    if (i < 0) { console.log(`    ・${slug}: 対象なし（すでに直っている可能性）`); continue; }

    /* そのカードの範囲（<a ...> から対応する </a> まで）だけで日付を置き換える。
       同じ日付を持つ他の記事のカードに触らないため。 */
    const end = s.indexOf('</a>', i);
    const card = s.slice(i, end);
    const fixed = card
      .replace(`href="${href}"`, `href="blog/${RIGHT}-${slug}.html"`)
      .replace(WRONG_DOT, RIGHT_DOT);
    s = s.slice(0, i) + fixed + s.slice(end);
    n++;
  }

  if (s !== before) {
    if (!DRY) { copyFileSync(p, p + '.bak-fixdate'); writeFileSync(p, s, 'utf8'); }
    console.log(`  blog.html : ${n}件のカードを直しました`);
    total += n;
  } else {
    console.log('  blog.html : 直すところはありません');
  }
}

/* --- 2. sitemap.xml：URLと lastmod --- */
function fixSitemap() {
  const p = join(ROOT, 'sitemap.xml');
  if (!existsSync(p)) return console.log('  sitemap.xml が見つかりません');
  const before = readFileSync(p, 'utf8');
  let s = before;
  let n = 0;

  for (const slug of SLUGS) {
    const needle = `/blog/${WRONG}-${slug}.html</loc><lastmod>${WRONG}</lastmod>`;
    if (!s.includes(needle)) { console.log(`    ・${slug}: 対象なし`); continue; }
    s = s.split(needle).join(`/blog/${RIGHT}-${slug}.html</loc><lastmod>${RIGHT}</lastmod>`);
    n++;
  }

  if (s !== before) {
    if (!DRY) { copyFileSync(p, p + '.bak-fixdate'); writeFileSync(p, s, 'utf8'); }
    console.log(`  sitemap.xml : ${n}件のURLを直しました`);
    total += n;
  } else {
    console.log('  sitemap.xml : 直すところはありません');
  }
}

/* --- 3. feed.xml：link / guid / pubDate --- */
function fixFeed() {
  const p = join(ROOT, 'feed.xml');
  if (!existsSync(p)) return console.log('  feed.xml が見つかりません');
  const before = readFileSync(p, 'utf8');
  let s = before;
  let n = 0;

  for (const slug of SLUGS) {
    const url = `https://trustep-japan.co.jp/blog/${WRONG}-${slug}.html`;
    const i = s.indexOf(url);
    if (i < 0) { console.log(`    ・${slug}: 対象なし`); continue; }

    /* その <item> の中だけを直す（他の記事の pubDate に触らないため） */
    const start = s.lastIndexOf('<item>', i);
    const end = s.indexOf('</item>', i);
    if (start < 0 || end < 0) { console.log(`    ・${slug}: 項目の範囲が取れません`); continue; }

    const item = s.slice(start, end);
    const fixed = item
      .split(url).join(`https://trustep-japan.co.jp/blog/${RIGHT}-${slug}.html`)
      .replace(WRONG_RFC, RIGHT_RFC);
    s = s.slice(0, start) + fixed + s.slice(end);
    n++;
  }

  if (s !== before) {
    if (!DRY) { copyFileSync(p, p + '.bak-fixdate'); writeFileSync(p, s, 'utf8'); }
    console.log(`  feed.xml : ${n}件の項目を直しました`);
    total += n;
  } else {
    console.log('  feed.xml : 直すところはありません');
  }
}

console.log(DRY ? '  【確認のみ・書き換えていません】\n' : '');
fixBlogIndex();
fixSitemap();
fixFeed();
console.log('');
console.log(`  合計 ${total} 箇所`);
