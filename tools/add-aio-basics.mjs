/**
 * ============================================================================
 *  TRUSTEP JAPAN - AIに読ませるための下ごしらえを、足りないページに足す
 *  (tools/add-aio-basics.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *
 *  ★何をするか（2026-11-28）
 *    tools/check-aio.mjs が「足りない」と言ったものを足します。
 *      ① 会社の情報（Organization）の記し
 *      ② SNS・AIに渡す題名／説明／画像／URL（og:*）
 *      ③ X(Twitter)用の指定
 *
 *  ★足すだけで、書き換えません
 *    すでに入っているものには一切触れません。
 *    値は、そのページがすでに持っているものから作ります。
 *      og:title       ← そのページの <title>
 *      og:description ← そのページの説明文（description）
 *      og:url         ← そのページの正規URL（canonical）
 *      og:image       ← サイト共通の画像
 *    勝手に文章を作ることはしません。
 *
 *  ★なぜページを作り直さずに、この道具で足すのか
 *    記事やLPを作り直すと、相談フォームや画面下の追従ボタンが消えることがあります
 *    （2026-11-22 に実際に消えた記録があります）。
 *    この道具は </head> の直前に足すだけで、本文には触れません。
 *    tools/add-tsa-tag.mjs と同じ考え方です。
 *
 *  ★会社の情報を全ページに同じ @id で書く理由
 *    AIの検索は「誰が言っているのか」が分からない情報を引用しません。
 *    すべてのページで同じ @id（#organization）を名乗ると、
 *    ばらばらのページではなく、1つの会社が書いたものとして扱われます。
 *    詳しい中身（沿革・人数・対応地域）は index.html に1か所だけ置き、
 *    他のページはそこを指すだけにしてあります。二重に持たないためです。
 *
 *  ★公開の関門としても使えます（ご指示「今後もずっと」への答え）
 *    --check を付けると、足すものが1つでも残っていれば終了コード1で止まります。
 *    deploy.sh がこれを呼ぶので、
 *    ページを足して下ごしらえを忘れると、その場で公開が止まります。
 *    点検専用の道具を別に作らないのは、同じことを2か所で測ると
 *    片方だけ直されてずれていくためです。
 *
 *  ★tools/check-aio.mjs とは役割が違います（重ねないこと）
 *    check-aio.mjs … AIに引用されやすい中身かどうかを広く見る（報告のみ）
 *    この道具　　　 … 足りない下ごしらえを実際に足す／残っていれば止める
 *
 *  使い方:
 *    node tools/add-aio-basics.mjs --dry    足すものを見るだけ（書き換えない）
 *    node tools/add-aio-basics.mjs --check  残っていれば止める（公開の関門用）
 *    node tools/add-aio-basics.mjs          実際に足す
 * ============================================================================
 */

import { readFileSync, writeFileSync, existsSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CHECK = process.argv.includes('--check');
const DRY = CHECK || process.argv.includes('--dry');
const SITE = 'https://trustep-japan.co.jp';
const OG_IMAGE = `${SITE}/assets/images/og-image.png`;

/* 会社の情報。詳しい中身は index.html にあり、ここは同じ @id を名乗るだけ。
   ★住所・電話・メールは index.html と1文字も変えないこと。
     ばらつくと、AIは別の会社だと判断します。 */
const ORG = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${SITE}/#organization`,
  name: 'TRUSTEP JAPAN株式会社',
  alternateName: 'TRUSTEP JAPAN',
  url: `${SITE}/`,
  logo: `${SITE}/assets/trustep-logo-white.png`,
  telephone: '+81-3-6869-5250',
  email: 'info@trustep-japan.co.jp',
  address: {
    '@type': 'PostalAddress',
    streetAddress: '九段南 1-5-6 りそな九段ビル 5F',
    addressLocality: '千代田区',
    addressRegion: '東京都',
    postalCode: '102-0074',
    addressCountry: 'JP'
  },
  areaServed: { '@type': 'Country', name: 'Japan' }
};

const sm = readFileSync(join(ROOT, 'sitemap.xml'), 'utf8');
const pages = [...sm.matchAll(/<loc>https:\/\/trustep-japan\.co\.jp\/([^<]*)<\/loc>/g)]
  .map((m) => (m[1] === '' || m[1].endsWith('/') ? `${m[1]}index.html` : m[1]));

const metaOf = (h, attr, name) => {
  const tag = h.match(new RegExp(`<meta\\b[^>]*\\b${attr}\\s*=\\s*"${name}"[^>]*>`, 's'));
  if (!tag) return null;
  const c = tag[0].match(/content\s*=\s*"([^"]*)"/s);
  return c ? c[1].replace(/\s+/g, ' ').trim() : null;
};
const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

let nPages = 0, nAdded = 0;
const skipped = [];
const lines = [];

for (const rel of pages) {
  const fp = join(ROOT, rel);
  if (!existsSync(fp)) continue;
  let h = readFileSync(fp, 'utf8');
  const add = [];

  /* --- そのページがすでに持っている材料 --- */
  const titleM = h.match(/<title>([\s\S]*?)<\/title>/);
  const title = titleM ? titleM[1].replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim() : '';
  const desc = metaOf(h, 'name', 'description');
  const canM = h.match(/<link rel="canonical" href="([^"]+)"/);
  const canonical = canM ? canM[1] : '';

  /* --- ① SNS・AIに渡す情報 --- */
  if (!metaOf(h, 'property', 'og:title')) {
    if (title) add.push(`<meta property="og:title" content="${esc(title)}" />`);
    else skipped.push([rel, 'og:title', 'ページに題名がありません']);
  }
  if (!metaOf(h, 'property', 'og:description')) {
    if (desc) add.push(`<meta property="og:description" content="${esc(desc)}" />`);
    else skipped.push([rel, 'og:description', 'ページに説明文がありません']);
  }
  if (!metaOf(h, 'property', 'og:url')) {
    if (canonical) add.push(`<meta property="og:url" content="${esc(canonical)}" />`);
    else skipped.push([rel, 'og:url', '正規URL(canonical)がありません']);
  }
  if (!metaOf(h, 'property', 'og:image')) {
    add.push(`<meta property="og:image" content="${OG_IMAGE}" />`);
  }
  if (!metaOf(h, 'property', 'og:type')) {
    add.push(`<meta property="og:type" content="${rel.startsWith('blog/') ? 'article' : 'website'}" />`);
  }
  if (!metaOf(h, 'property', 'og:site_name')) {
    add.push('<meta property="og:site_name" content="TRUSTEP JAPAN株式会社" />');
  }
  if (!metaOf(h, 'name', 'twitter:card')) {
    add.push('<meta name="twitter:card" content="summary_large_image" />');
  }

  /* --- ② 会社の情報の記し --- */
  let hasOrg = false;
  for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    let data;
    try { data = JSON.parse(m[1]); } catch { continue; }
    const list = data['@graph'] || (Array.isArray(data) ? data : [data]);
    for (const o of list) {
      if (!o || typeof o !== 'object') continue;
      if (/^(Organization|LocalBusiness|ProfessionalService)$/.test(String(o['@type']))) hasOrg = true;
      for (const k of ['publisher', 'provider', 'author', 'seller']) {
        const v = o[k];
        if (v && typeof v === 'object' && /Organization|LocalBusiness/.test(String(v['@type']))) hasOrg = true;
      }
    }
  }
  if (!hasOrg) {
    add.push(`<script type="application/ld+json">${JSON.stringify(ORG)}</script>`);
  }

  if (!add.length) continue;

  /* --- </head> の直前に入れる --- */
  const m = h.match(/^([ \t]*)<\/head>/m);
  if (!m) { skipped.push([rel, '全体', '</head> が見つかりません']); continue; }
  const indent = m[1] || '';
  const block =
    `${indent}<!-- AIに読ませるための下ごしらえ。tools/add-aio-basics.mjs が入れています。\n` +
    `${indent}     手で消さないでください。消すと公開が止まります\n` +
    `${indent}     （deploy.sh が node tools/add-aio-basics.mjs --check で確かめています）。 -->\n` +
    add.map((x) => `${indent}${x}`).join('\n') + '\n';

  const next = h.replace(m[0], `${block}${m[0]}`);
  nPages++;
  nAdded += add.length;
  lines.push(`  ✓ ${rel}　${add.length}件`);
  add.forEach((x) => lines.push(`      ${x.slice(0, 96)}${x.length > 96 ? '…' : ''}`));

  if (!DRY) {
    copyFileSync(fp, fp + '.bak-aio');
    writeFileSync(fp, next, 'utf8');
  }
}

console.log('');
if (CHECK) console.log('  AIに読ませるための下ごしらえの点検');
else console.log(DRY ? '  【確認のみ・書き換えていません】' : '  AIに読ませるための下ごしらえを足します');
console.log('');
if (!CHECK) lines.forEach((l) => console.log(l));
else if (nPages) {
  /* 関門として呼ばれたときは、どのページに何が足りないかだけを短く出す */
  const seen = new Set();
  for (const l of lines) {
    const m = l.match(/^  ✓ (\S+)\s+(\d+)件$/);
    if (m && !seen.has(m[1])) { seen.add(m[1]); console.log(`     ${m[1]}　${m[2]}件`); }
  }
}
console.log('');
if (skipped.length) {
  console.log(`  ★手で確かめていただきたいもの: ${skipped.length}件`);
  skipped.forEach(([f, w, why]) => console.log(`     - ${f}　${w}　${why}`));
  console.log('');
}
if (CHECK) {
  if (nPages) {
    console.log(`  ★AIに読ませるための下ごしらえが ${nAdded}件（${nPages}ページ）足りません。`);
    console.log('     次の1行で入れてから、もう一度公開してください。');
    console.log('       node tools/add-aio-basics.mjs');
    console.log('');
    process.exit(1);
  }
  console.log('  下ごしらえの点検: 問題なし（足りないものはありません）');
  console.log('');
} else {
  console.log(`  足した: ${nAdded}件（${nPages}ページ）`);
  if (!DRY && nPages) console.log('  控え: 各ファイルの .bak-aio');
  console.log('');
}
