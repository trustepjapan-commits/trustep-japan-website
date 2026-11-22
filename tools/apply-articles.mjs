/**
 * ============================================================================
 *  TRUSTEP JAPAN - 生成した記事を一覧・RSS・サイトマップへ反映する
 *  (tools/apply-articles.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  使い方:
 *    cd ~/Desktop/ホームページ
 *    node tools/build-articles.mjs   # 記事ページを作る
 *    node tools/apply-articles.mjs   # 一覧・RSS・サイトマップに載せる
 *
 *  安全のための決まり:
 *    すでに載っている記事は二重に追加しない（何度実行しても同じ結果になる）。
 *    書き換える前に、必ず元のファイルの控えを .bak-apply として残す。
 * ============================================================================
 */

import { readFileSync, writeFileSync, existsSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const SNIP = join(__dirname, 'articles-snippets');

const BLOG = join(ROOT, 'blog.html');
const FEED = join(ROOT, 'feed.xml');
const SITEMAP = join(ROOT, 'sitemap.xml');

/** RSSの「最後に更新した日時」。
 *  ★2026-11-22 修正：ここが 10月27日 に固定で書かれていた。
 *    そのため11月に記事を足してこれを実行すると、
 *    RSSの更新日時が10月27日に巻き戻っていた
 *    （読み取る側に「更新が止まっている」と見える）。
 *    いまは、これから足す記事の公開日時のうち一番新しいものを使う。
 *    拾えなかったときだけ、もとの日付に戻す。 */
const FALLBACK_RFC822 = 'Tue, 27 Oct 2026 09:00:00 +0900';

function need(p, label) {
  if (!existsSync(p)) {
    console.error(`  ${label} が見つかりません: ${p}`);
    console.error('  先に node tools/build-articles.mjs を実行してください。');
    process.exit(1);
  }
}
need(join(SNIP, 'blog-cards.html'), '一覧用カード');
need(join(SNIP, 'feed-items.xml'), 'RSS用の項目');
need(join(SNIP, 'sitemap-lines.txt'), 'サイトマップ用の行');

const cards = readFileSync(join(SNIP, 'blog-cards.html'), 'utf8').trimEnd();
const items = readFileSync(join(SNIP, 'feed-items.xml'), 'utf8').trimEnd();
const smLines = readFileSync(join(SNIP, 'sitemap-lines.txt'), 'utf8').trimEnd();

/** 追加する記事のファイル名を拾う（二重追加の判定に使う） */
const fnames = [...smLines.matchAll(/\/blog\/([^<]+\.html)/g)].map((m) => m[1]);

/** これから足す記事の公開日時のうち、一番新しいものを RSS の更新日時にする */
const PUB_RFC822 = (() => {
  const dates = [...items.matchAll(/<pubDate>([^<]+)<\/pubDate>/g)]
    .map((m) => m[1].trim())
    .filter((d) => !Number.isNaN(Date.parse(d)))
    .sort((a, b) => Date.parse(b) - Date.parse(a));
  return dates[0] || FALLBACK_RFC822;
})();

function backup(p) {
  const b = p + '.bak-apply';
  if (!existsSync(b)) copyFileSync(p, b);
}

/* ------------------------------------------------------------------ *
 *  1. blog.html（記事一覧）— 新しい記事を先頭に差し込む
 * ------------------------------------------------------------------ */
{
  let s = readFileSync(BLOG, 'utf8');
  const already = fnames.filter((f) => s.includes(`blog/${f}`));
  if (already.length === fnames.length) {
    console.log('  ・記事一覧: すでに全件載っています（変更なし）');
  } else {
    backup(BLOG);
    // すでに載っているものがあれば、その分だけ取り除いてから入れる
    const addCards = cards
      .split(/\n(?=      <a class="post-card")/)
      .filter((c) => {
        const m = c.match(/href="blog\/([^"]+)"/);
        return m && !s.includes(`blog/${m[1]}`);
      })
      .join('\n');

    const anchor = '<div class="blog-grid reveal" id="blogGrid">';
    if (!s.includes(anchor)) {
      console.error('  記事一覧の差し込み位置が見つかりませんでした。blog.html を確認してください。');
      process.exit(1);
    }
    s = s.replace(anchor, anchor + '\n\n' + addCards + '\n');
    writeFileSync(BLOG, s, 'utf8');
    console.log(`  ・記事一覧: ${fnames.length - already.length} 件を追加`);
  }
}

/* ------------------------------------------------------------------ *
 *  2. feed.xml（RSS）— 最新の項目として先頭に差し込む
 * ------------------------------------------------------------------ */
{
  let s = readFileSync(FEED, 'utf8');
  const already = fnames.filter((f) => s.includes(`/blog/${f}`));
  if (already.length === fnames.length) {
    console.log('  ・RSS: すでに全件載っています（変更なし）');
  } else {
    backup(FEED);
    const addItems = items
      .split(/\n(?=    <item>)/)
      .filter((it) => {
        const m = it.match(/<link>[^<]*\/blog\/([^<]+)<\/link>/);
        return m && !s.includes(`/blog/${m[1]}`);
      })
      .join('\n');

    const m = s.match(/(<\/image>\s*\n)/);
    if (!m) {
      console.error('  RSS の差し込み位置が見つかりませんでした。feed.xml を確認してください。');
      process.exit(1);
    }
    s = s.replace(m[1], m[1] + addItems + '\n');
    s = s.replace(/<lastBuildDate>[^<]*<\/lastBuildDate>/, `<lastBuildDate>${PUB_RFC822}</lastBuildDate>`);
    writeFileSync(FEED, s, 'utf8');
    console.log(`  ・RSS: ${fnames.length - already.length} 件を追加（更新日時も反映）`);
  }
}

/* ------------------------------------------------------------------ *
 *  3. sitemap.xml
 * ------------------------------------------------------------------ */
{
  let s = readFileSync(SITEMAP, 'utf8');
  const already = fnames.filter((f) => s.includes(`/blog/${f}`));
  if (already.length === fnames.length) {
    console.log('  ・サイトマップ: すでに全件載っています（変更なし）');
  } else {
    backup(SITEMAP);
    const addLines = smLines
      .split('\n')
      .filter((l) => {
        const m = l.match(/\/blog\/([^<]+\.html)/);
        return m && !s.includes(`/blog/${m[1]}`);
      })
      .join('\n');
    s = s.replace('</urlset>', addLines + '\n</urlset>');
    writeFileSync(SITEMAP, s, 'utf8');
    console.log(`  ・サイトマップ: ${fnames.length - already.length} 件を追加`);
  }
  const total = (readFileSync(SITEMAP, 'utf8').match(/<url>/g) || []).length;
  console.log(`\n  サイトマップの総ページ数: ${total}`);
}

console.log('  控え: blog.html.bak-apply / feed.xml.bak-apply / sitemap.xml.bak-apply');
