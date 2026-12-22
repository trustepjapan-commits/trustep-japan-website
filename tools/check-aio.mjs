/**
 * ============================================================================
 *  TRUSTEP JAPAN - AIに読まれる条件がそろっているかを確かめる
 *  (tools/check-aio.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 * ----------------------------------------------------------------------------
 *  ★ tools/check-seo.mjs との違い
 *    check-seo.mjs … 狙った言葉が置かれているか（検索エンジン向け）
 *    この道具　　　 … AIが読んで引用できる形になっているか
 *
 *  ★何を見るか
 *    ① 基礎 … 題名・説明文・canonical・OGP・h1
 *    ② AIが読む印 … 構造化データ（記事・FAQ・パンくず・会社情報）
 *    ③ AIの入口 … llms.txt / robots.txt でAIのクローラーを止めていないか
 *
 *  ★使い方
 *      node tools/check-aio.mjs          … 足りないところを出す
 *      node tools/check-aio.mjs --all    … 全ページの一覧も出す
 *
 *  ★約束しないこと（大事です）
 *    AIの答えに載ることは約束しません。載るかどうかはAIの会社が決めます。
 *    約束するのは「載るための条件が、いつ見ても欠けていないこと」だけです。
 * ============================================================================
 */

import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ALL = process.argv.includes('--all');
const SKIP = /(\.bak|_reference|trustep-backup|node_modules|sales-tools|agent-evidence)/;

/* 検索にもAIにも出す必要がないページ（社内用・エラーページ・印刷物）は見ない。
   ここを外さないと「直すところ」が水増しされ、本当に直すべき記事が埋もれる。 */
/* 品質証明書・段階別到達表は、作り直すたびに「検索に出さない」印が消えるため、
   robots.txt で塞いだうえで、ここでも名前で外しています（2026-12-14）。 */
const NOT_FOR_SEARCH = /^(404|admin|thanks|complete|preview|test)[-.]|名刺|台帳|品質証明書|段階別到達表|^TRUSTEP_GROW_|^google[0-9a-f]{8,}\.html$/;

/* ---- 調べるページを集める ------------------------------------------------ */
const pages = [];
const walk = (dir, depth = 0) => {
  if (depth > 2) return;
  for (const e of readdirSync(dir)) {
    const p = dir === '.' ? e : join(dir, e);
    if (SKIP.test(p)) continue;
    if (statSync(p).isDirectory()) { if (['blog', 'industries', 'grow', 'lp'].includes(e) || depth > 0) walk(p, depth + 1); continue; }
    if (e.endsWith('.html') && !NOT_FOR_SEARCH.test(e)) {
      /* ★2026-12-14 追加
         「検索に出さない」と自分で指定しているページ（noindex）は、点検の対象から外す。
         お客様にお渡しする書類（品質証明書・チラシなど）や社内の記録が
         「直すところ」に毎回並び、本当に直すべき記事が埋もれていたため。 */
      if (/<meta[^>]+name=["']robots["'][^>]*noindex/i.test(readFileSync(p, 'utf-8').slice(0, 4000))) continue;
      pages.push(p);
    }
  }
};
walk('.');

/* ---- 1ページを見る -------------------------------------------------------- */
const check = (file) => {
  const s = readFileSync(file, 'utf-8');
  const ng = [];

  const title = (s.match(/<title>([\s\S]*?)<\/title>/) || [])[1]?.trim();
  if (!title) ng.push('題名が無い');
  else if (title.length > 70) ng.push(`題名が長い(${title.length}字)`);

  if (!/<meta\s+name=["']description["']/i.test(s)) ng.push('説明文が無い');
  if (!/rel=["']canonical["']/i.test(s)) ng.push('canonical が無い');
  if (!/property=["']og:title["']/i.test(s)) ng.push('OGPの題名が無い');
  if (!/property=["']og:description["']/i.test(s)) ng.push('OGPの説明文が無い');

  const h1 = (s.match(/<h1[\s>]/g) || []).length;
  if (h1 === 0) ng.push('大見出し(h1)が無い');
  if (h1 > 1) ng.push(`大見出し(h1)が${h1}個ある`);

  /* 構造化データ：AIが「これは何のページか」を読む印 */
  const ld = s.match(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g) || [];
  if (!ld.length) ng.push('構造化データが無い');
  const kinds = new Set();
  for (const b of ld) for (const m of b.matchAll(/"@type"\s*:\s*"([^"]+)"/g)) kinds.add(m[1]);

  const isArticle = /^blog\//.test(file);
  if (isArticle) {
    if (!kinds.has('BlogPosting') && !kinds.has('Article')) ng.push('記事の構造化が無い');
    if (!kinds.has('FAQPage')) ng.push('FAQの構造化が無い（AIが引用しにくい）');
    if (!kinds.has('BreadcrumbList')) ng.push('パンくずの構造化が無い');
  }

  /* 画像の代替文（読み上げとAIの理解に効く） */
  const imgs = s.match(/<img[^>]*>/g) || [];
  const noAlt = imgs.filter((t) => !/\salt\s*=/.test(t)).length;
  if (noAlt) ng.push(`画像の説明文(alt)が無い ${noAlt}枚`);

  return { file, title, kinds: [...kinds], ng };
};

const results = pages.map(check);
const bad = results.filter((r) => r.ng.length);

const L = (s = '') => console.log(s);
L();
L('━'.repeat(72));
L('  AIに読まれる条件の点検');
L('━'.repeat(72));
L();
L(`  調べたページ：${results.length}本 ／ 直すところがある：${bad.length}本`);
L();

/* ---- サイト全体の入口 ----------------------------------------------------- */
L('─'.repeat(72));
L('  ■ サイト全体');
L('─'.repeat(72));
for (const f of ['llms.txt', 'robots.txt', 'sitemap.xml']) {
  L(`     ${existsSync(f) ? '✓' : '✗'} ${f}`);
}
if (existsSync('robots.txt')) {
  const r = readFileSync('robots.txt', 'utf-8');
  /* AIのクローラーを止めていないか。止めると答えに載らなくなる */
  const bots = ['GPTBot', 'ClaudeBot', 'Claude-Web', 'PerplexityBot', 'Google-Extended', 'CCBot'];
  const blocked = bots.filter((b) => new RegExp(`User-agent:\\s*${b}[\\s\\S]{0,120}?Disallow:\\s*/\\s*$`, 'im').test(r));
  if (blocked.length) L(`     ✗ AIのクローラーを止めています: ${blocked.join(', ')}`);
  else L('     ✓ AIのクローラーを止めていません');
}
L();

/* ---- 直すところ ----------------------------------------------------------- */
if (bad.length) {
  /* 多い順に、何が足りないかをまとめる */
  const tally = new Map();
  for (const r of bad) for (const n of r.ng) {
    const key = n.replace(/\d+/g, 'N');
    tally.set(key, (tally.get(key) || 0) + 1);
  }
  L('─'.repeat(72));
  L('  ■ 足りないもの（多い順）');
  L('─'.repeat(72));
  for (const [k, n] of [...tally].sort((a, b) => b[1] - a[1])) L(`     ${String(n).padStart(4)}本   ${k}`);
  L();

  L('─'.repeat(72));
  L('  ■ 直すところがあるページ（上から20本）');
  L('─'.repeat(72));
  for (const r of bad.slice(0, 20)) {
    L(`     ${r.file}`);
    L(`        ${r.ng.join(' / ')}`);
  }
  if (bad.length > 20) L(`     …ほか ${bad.length - 20} 本`);
  L();
} else {
  L('  ✓ 直すところはありません');
  L();
}

if (ALL) {
  L('─'.repeat(72));
  L('  ■ 全ページの構造化データ');
  L('─'.repeat(72));
  for (const r of results) L(`     ${r.file}  [${r.kinds.join(', ') || 'なし'}]`);
  L();
}

L('━'.repeat(72));
L('  ※ この点検は「条件がそろっているか」だけを見ます。');
L('     AIの答えに載るかどうかは、AIの会社が決めます。約束はできません。');
L('━'.repeat(72));
L();

process.exit(bad.length ? 1 : 0);
