/**
 * ============================================================================
 *  TRUSTEP JAPAN - サイト全体を「検索」と「AI」の4つの観点で点検する
 *  (tools/aio-audit.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  ★何をするか
 *    サイトマップに載っている全ページを読み、次の4つの観点で足りないものを出します。
 *
 *      ① 検索エンジン向け（SEO）
 *         題名・説明文・大見出し・正式なURL・SNS用の情報・画像の説明文
 *      ② AIによる概要に引用される形（AIO）
 *         一問一答・言い切りの定義文・問いの形の見出し・表
 *      ③ ChatGPTなどが事実として読む形（LLMO）
 *         構造化データの種類・運営者が分かるか・更新日・会社の説明書への掲載
 *      ④ 生成AIに出典として引かれる形（GEO）
 *         具体的な数字・固有名詞・根拠の書き方
 *
 *    ★この仕組みが約束しないこと
 *      検索で上位になることも、AIに引用されることも約束しません。
 *      「条件がそろっているか」だけを見ます。順位を決めるのは検索会社とAIです。
 *
 *  ★使い方
 *      node tools/aio-audit.mjs              … 直すと効く順に出す
 *      node tools/aio-audit.mjs --all        … 全ページ出す
 *      node tools/aio-audit.mjs --page <道>  … 1ページだけ詳しく見る
 *      node tools/aio-audit.mjs --json       … 機械で読む形で出す
 * ==========================================================================*/

import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ARG = process.argv.slice(2);
const SHOW_ALL = ARG.includes('--all');
const AS_JSON = ARG.includes('--json');
const ONE = ARG.includes('--page') ? ARG[ARG.indexOf('--page') + 1] : null;

const C = {
  g: (s) => `\x1b[0;32m${s}\x1b[0m`,
  y: (s) => `\x1b[1;33m${s}\x1b[0m`,
  r: (s) => `\x1b[0;31m${s}\x1b[0m`,
  d: (s) => `\x1b[2m${s}\x1b[0m`,
  b: (s) => `\x1b[1m${s}\x1b[0m`
};

/* ---------- サイトマップから、公開しているページの一覧を取る ---------- */
const smPath = join(ROOT, 'sitemap.xml');
if (!existsSync(smPath)) {
  console.error('sitemap.xml が見つかりません。');
  process.exit(1);
}
const sm = readFileSync(smPath, 'utf8');
const pages = [];
for (const m of sm.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
  const block = m[1];
  const loc = (block.match(/<loc>(.*?)<\/loc>/) || [])[1];
  const pri = parseFloat((block.match(/<priority>(.*?)<\/priority>/) || [])[1] || '0.5');
  if (!loc) continue;
  let rel = loc.replace(/^https?:\/\/[^/]+\//, '');
  if (rel === '' || rel.endsWith('/')) rel += 'index.html';
  pages.push({ url: loc, file: rel, priority: pri });
}

/* ---------- 会社の説明書に載っているURL ---------- */
const llms = existsSync(join(ROOT, 'llms.txt')) ? readFileSync(join(ROOT, 'llms.txt'), 'utf8') : '';

/* ---------- サイトの中のリンクを数える（孤児ページを見つけるため） ---------- */
const inbound = new Map();
for (const p of pages) {
  const f = join(ROOT, p.file);
  if (!existsSync(f)) continue;
  const s = readFileSync(f, 'utf8');
  for (const m of s.matchAll(/href="([^"]+)"/g)) {
    let h = m[1].split('#')[0].split('?')[0];
    if (!h || h.startsWith('http') || h.startsWith('mailto') || h.startsWith('tel')) continue;
    h = h.replace(/^\//, '');
    if (h === '' || h.endsWith('/')) h += 'index.html';
    if (h !== p.file) inbound.set(h, (inbound.get(h) || 0) + 1);
  }
}

/* ---------- 文字だけを取り出す ---------- */
const textOf = (s) =>
  s
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/* ---------- 1ページを点検する ---------- */
/* 重さ：大きいほど「直すと効く」。見出しだけ直せば済むものは軽く、
   中身を書き足すものは重く置いています。 */
const CHECKS = {
  seo: [
    ['題名', 3, (d) => !!d.title],
    ['題名の長さが15〜60字', 1, (d) => d.title && d.title.length >= 15 && d.title.length <= 60],
    ['題名がほかと重なっていない', 2, (d) => !d.dupTitle],
    ['説明文', 3, (d) => !!d.desc],
    ['説明文の長さが70〜170字', 1, (d) => d.desc && d.desc.length >= 70 && d.desc.length <= 170],
    ['説明文がほかと重なっていない', 2, (d) => !d.dupDesc],
    ['大見出し（h1）が1つ', 2, (d) => d.h1 === 1],
    ['正式なURLの指定', 2, (d) => d.canonical],
    ['SNSに出るときの題名と画像', 1, (d) => d.ogTitle && d.ogImage],
    ['サイトの中から入ってくるリンク', 2, (d) => d.inbound > 0],
    ['画像にすべて説明文', 1, (d) => d.imgNoAlt === 0]
  ],
  aio: [
    ['一問一答の構造化データ', 3, (d) => d.hasFaq],
    ['言い切りの定義文（〜とは、…です）', 3, (d) => d.hasDef],
    ['問いの形の見出しがある', 2, (d) => d.qHeadings > 0],
    ['表がある（比べる・数字）', 2, (d) => d.tables > 0],
    ['中見出しが3つ以上', 1, (d) => d.h2 >= 3]
  ],
  llmo: [
    ['構造化データが3種類以上', 3, (d) => d.ldTypes >= 3],
    ['運営している会社が分かる', 2, (d) => d.hasOrg],
    ['更新日が入っている', 2, (d) => d.hasDateMod],
    ['会社の説明書に載っている', 2, (d) => d.inLlms],
    ['パンくず（どこにいるか）', 1, (d) => d.hasCrumb]
  ],
  geo: [
    ['具体的な数字がある', 2, (d) => d.numbers >= 5],
    ['本文が800字以上', 2, (d) => d.chars >= 800],
    ['会社名・地名などの固有名詞', 1, (d) => d.hasProper],
    ['根拠や出どころの書き方', 2, (d) => d.hasSource]
  ]
};

const titleSeen = new Map();
const descSeen = new Map();
const results = [];

for (const p of pages) {
  const f = join(ROOT, p.file);
  if (!existsSync(f)) {
    results.push({ ...p, missing: [{ lens: 'seo', name: 'ページの実体がありません', w: 5 }], score: 0, max: 1, d: {} });
    continue;
  }
  const s = readFileSync(f, 'utf8');
  const body = textOf(s);
  const title = ((s.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '').trim();
  const desc = ((s.match(/<meta\s+name="description"\s+content="([\s\S]*?)"/) || [])[1] || '').trim();
  const ldTypes = new Set([...s.matchAll(/"@type"\s*:\s*"([A-Za-z]+)"/g)].map((m) => m[1]));
  const headings = [...s.matchAll(/<h[23][^>]*>([\s\S]*?)<\/h[23]>/g)].map((m) => textOf(m[1]));

  const d = {
    title,
    desc,
    h1: (s.match(/<h1[\s>]/g) || []).length,
    h2: (s.match(/<h2[\s>]/g) || []).length,
    canonical: /rel="canonical"/.test(s),
    ogTitle: /property="og:title"/.test(s),
    ogImage: /property="og:image"/.test(s),
    inbound: inbound.get(p.file) || 0,
    imgNoAlt: [...s.matchAll(/<img\b[^>]*>/g)].filter((m) => !/\balt=/.test(m[0])).length,
    hasFaq: ldTypes.has('FAQPage') || ldTypes.has('Question'),
    /* 「〇〇とは、……です。」の形。AIがそのまま抜き出す形です */
    hasDef: /[^。]{2,30}とは[、，][^。]{10,200}?です。/.test(body),
    /* 問いの形の見出し。
       2026-12-01 の修正：以前は「ですか」しか見ておらず、
       「費用はどれくらいかかりますか。」のような「〜ますか。」の形を
       1件も数えていませんでした。業種ページ12本の質問欄が、
       画面にも見出しにも出ているのに「問いが無い」と出ていたのは、
       ページではなく、この判定のほうが間違っていたためです。
       日本語の問いは文末の「か」で決まるため、「か。」「か？」も数えます。 */
    qHeadings: headings.filter((h) =>
      /[？?]\s*$|か[。．]?\s*$|ですか|ますか|でしょうか|とは|なぜ|どう/.test(h)
    ).length,
    tables: (s.match(/<table[\s>]/g) || []).length,
    ldTypes: ldTypes.size,
    hasOrg: ldTypes.has('Organization') || /TRUSTEP JAPAN株式会社/.test(body),
    hasDateMod: /dateModified/.test(s),
    inLlms: llms.includes(p.url) || llms.includes(p.url.replace(/index\.html$/, '')),
    hasCrumb: ldTypes.has('BreadcrumbList'),
    numbers: (body.match(/\d[\d,．.]*\s*(円|％|%|件|社|人|名|年|ヶ月|か月|日|時間|分|倍|位|回|画面)/g) || []).length,
    chars: body.length,
    hasProper: /TRUSTEP|株式会社|東京都|千代田区/.test(body),
    hasSource: /出典|厚生労働省|経済産業省|中小企業庁|総務省|国税庁|によると|時点|調べ/.test(body)
  };

  /* 題名・説明文の重なりを数える */
  if (title) titleSeen.set(title, (titleSeen.get(title) || 0) + 1);
  if (desc) descSeen.set(desc, (descSeen.get(desc) || 0) + 1);

  results.push({ ...p, d, s: null });
}

/* 重なりの判定は、全ページを読んだあとで */
for (const r of results) {
  if (!r.d) continue;
  r.d.dupTitle = r.d.title && titleSeen.get(r.d.title) > 1;
  r.d.dupDesc = r.d.desc && descSeen.get(r.d.desc) > 1;
}

/* 点をつける */
const LENS = { seo: '検索エンジン', aio: 'AIの概要', llmo: 'ChatGPTなど', geo: '出典に引かれる' };
for (const r of results) {
  if (r.missing) continue;
  r.missing = [];
  r.score = 0;
  r.max = 0;
  r.byLens = {};
  for (const [lens, items] of Object.entries(CHECKS)) {
    let got = 0;
    let tot = 0;
    for (const [name, w, fn] of items) {
      tot += w;
      let ok = false;
      try { ok = !!fn(r.d); } catch { ok = false; }
      if (ok) got += w;
      else r.missing.push({ lens, name, w });
    }
    r.byLens[lens] = { got, tot };
    r.score += got;
    r.max += tot;
  }
  /* 直すと効く順＝足りない重さ × ページの大切さ */
  r.lost = r.missing.reduce((a, m) => a + m.w, 0);
  r.impact = r.lost * (0.4 + r.priority);
}

results.sort((a, b) => b.impact - a.impact);

if (AS_JSON) {
  const out = join(ROOT, 'sales-tools', 'aio-audit-latest.json');
  writeFileSync(out, JSON.stringify({ 点検日: new Date().toISOString().slice(0, 10), ページ数: results.length, results }, null, 2), 'utf8');
  console.log('書き出しました:', out);
  process.exit(0);
}

/* ---------- 1ページだけ詳しく ---------- */
if (ONE) {
  const r = results.find((x) => x.file === ONE || x.file.endsWith(ONE));
  if (!r) { console.error('そのページは見つかりません:', ONE); process.exit(1); }
  console.log('\n' + C.b(r.file) + C.d(`  （${r.score}/${r.max}点）`));
  for (const [lens, label] of Object.entries(LENS)) {
    const v = r.byLens[lens];
    console.log(`\n  ${C.b(label)} ${v.got}/${v.tot}`);
    for (const [name, w, fn] of CHECKS[lens]) {
      let ok = false; try { ok = !!fn(r.d); } catch {}
      console.log(`    ${ok ? C.g('○') : C.r('✗')} ${name}${ok ? '' : C.d(`  （重さ${w}）`)}`);
    }
  }
  console.log('');
  process.exit(0);
}

/* ---------- 全体のまとめ ---------- */
const tot = { seo: [0, 0], aio: [0, 0], llmo: [0, 0], geo: [0, 0] };
for (const r of results) {
  if (!r.byLens) continue;
  for (const k of Object.keys(tot)) { tot[k][0] += r.byLens[k].got; tot[k][1] += r.byLens[k].tot; }
}
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

console.log('\n' + C.b('  サイト全体の点検（検索とAIの4つの観点）'));
console.log(C.d('  ─────────────────────────────────────────'));
console.log(`  調べたページ: ${results.length}本\n`);
for (const [k, label] of Object.entries(LENS)) {
  const p = pct(tot[k][0], tot[k][1]);
  const bar = '█'.repeat(Math.round(p / 5)).padEnd(20, '・');
  const col = p >= 85 ? C.g : p >= 65 ? C.y : C.r;
  console.log(`  ${label.padEnd(8, '　')} ${col(bar)} ${col(String(p).padStart(3) + '%')}`);
}

/* どの項目が、何ページで足りていないか */
const byItem = new Map();
for (const r of results) for (const m of r.missing || []) {
  const k = `${m.lens}\u0000${m.name}`;
  byItem.set(k, (byItem.get(k) || 0) + 1);
}
console.log('\n' + C.b('  足りていないものの多い順'));
console.log(C.d('  ─────────────────────────────────────────'));
[...byItem.entries()].sort((a, b) => b[1] - a[1]).slice(0, 14).forEach(([k, n]) => {
  const [lens, name] = k.split('\u0000');
  const col = n > results.length * 0.5 ? C.r : n > results.length * 0.2 ? C.y : C.d;
  console.log(`  ${col(String(n).padStart(4) + '本')}  ${C.d('[' + LENS[lens] + ']')} ${name}`);
});

const bad = results.filter((r) => r.lost > 0);
const list = SHOW_ALL ? bad : bad.slice(0, 20);
console.log('\n' + C.b('  直すと効く順（足りない重さ × ページの大切さ）'));
console.log(C.d('  ─────────────────────────────────────────'));
for (const r of list) {
  const top = r.missing.slice().sort((a, b) => b.w - a.w).slice(0, 3).map((m) => m.name).join('／');
  console.log(`  ${C.b(r.file)} ${C.d(`${r.score}/${r.max}点`)}`);
  console.log(`      ${C.d(top)}`);
}
if (!SHOW_ALL && bad.length > list.length) {
  console.log(C.d(`\n  （ほかに ${bad.length - list.length}本。全部見るには --all）`));
}
console.log('');
