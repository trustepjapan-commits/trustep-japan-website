/**
 * ============================================================================
 *  TRUSTEP JAPAN - 実績ページの各事例から、その事例を書いた記事へリンクする
 *  (tools/add-case-links.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  ★なぜ要るか（2026-12-01）
 *    同じ日に、記事9本へ実績9社の事例を1社ずつ入れました。
 *    記事からは実績ページへリンクしています。ところが逆が無く、
 *    実績ページを見た方は、その事例の詳しい話にたどり着けません。
 *    実績ページのカードは1段落＋数字だけなので、
 *    いまは記事のほうが詳しいという逆転が起きています。
 *
 *  ★何をするか
 *    各カードの札が並ぶところ（case-meta）の末尾に、
 *    その事例を書いた記事へのリンクを1つ足します。
 *    記事の中の事例の位置（#jirei-…）まで直接飛ぶようにしています。
 *
 *  ★触らないもの
 *    カードの題名・説明・数字・既にある札。足すだけです。
 *
 *  ★使い方
 *      node tools/add-case-links.mjs --dry   … 下見（書き換えない）
 *      node tools/add-case-links.mjs         … 足す
 * ==========================================================================*/

import { readFileSync, writeFileSync, existsSync, copyFileSync } from 'node:fs';
import process from 'node:process';

const DRY = process.argv.includes('--dry');
const FILE = 'case-studies.html';
const L = (s = '') => console.log(s);

/* 事例と、その事例を書いた記事。#以下は記事の中の事例の位置 */
const LINKS = [
  ['精密部品メーカー A社', 'blog/2026-11-04-eigyo-shikumika.html#jirei-seimitsu-a'],
  ['建設会社 B社', 'blog/2026-11-04-claude-code-hojin-kenshu.html#jirei-kensetsu-b'],
  ['物流会社 C社', 'blog/2026-10-21-hojokin-jigyo-keikakusho-kakikata.html#jirei-butsuryu-c'],
  ['SaaS企業 D社', 'blog/2026-05-23-shagai-torishimariyaku-katsuyou.html#jirei-saas-d'],
  ['税理士法人 E社', 'blog/2026-11-22-ai-bansou-shien-toha.html#jirei-zeirishi-e'],
  ['医療法人 F社', 'blog/2026-05-20-ai-keiei-kaizen-keikaku.html#jirei-iryo-f'],
  ['町工場 G社', 'blog/2026-09-08-jigyo-shokei-junbi.html#jirei-machikoba-g'],
  ['食品卸売業 H社', 'blog/2026-10-26-system-kaihatsu-hiyou-souba.html#jirei-shokuhin-h'],
  ['受託開発企業 I社', 'blog/2026-05-14-zero-to-one-framework.html#jirei-jutaku-i']
];

if (!existsSync(FILE)) { console.error(`  ${FILE} がありません`); process.exit(1); }
const before = readFileSync(FILE, 'utf8');
let s = before;

L();
L(DRY ? '  ■ 下見（書き換えません）' : '  ■ 実績から記事へのリンクを足します');
L('  ─────────────────────────────────────');

let done = 0, skipped = 0, fail = 0;

for (const [name, href] of LINKS) {
  /* リンク先の記事と、その中の事例が本当にあるか確かめる */
  const [path, anchor] = href.split('#');
  if (!existsSync(path)) { L(`  ✗ ${name} … リンク先の記事がありません（${path}）`); fail++; continue; }
  if (!readFileSync(path, 'utf8').includes(`id="${anchor}"`)) {
    L(`  ✗ ${name} … 記事の中に事例が見つかりません（#${anchor}）`); fail++; continue;
  }

  /* そのカードの case-meta を探す */
  const at = s.indexOf(`<h3>${name}`);
  if (at < 0) { L(`  ✗ ${name} … カードが見つかりません`); fail++; continue; }
  const metaAt = s.indexOf('<div class="case-meta">', at);
  const metaEnd = s.indexOf('</div>', metaAt);
  if (metaAt < 0 || metaEnd < 0) { L(`  ✗ ${name} … 札の並びが見つかりません`); fail++; continue; }

  if (s.slice(metaAt, metaEnd).includes(href)) {
    L(`  － ${name} … すでに入っています`); skipped++; continue;
  }

  const link = `<a class="tag" href="${href}" style="text-decoration:none">この事例を詳しく →</a>`;
  s = s.slice(0, metaEnd) + link + s.slice(metaEnd);
  L(`  ${DRY ? '下見' : '○'} ${name}`);
  L(`     → ${href}`);
  done++;
}

/* ---- 壊していないかを数えて確かめる ---------------------------------- */
const count = (t, re) => (t.match(re) || []).length;
const guards = [
  ['カードの数', /case-card/g],
  ['見出し', /<h3>/g],
  ['数字の欄', /case-result/g],
  ['相談フォーム', /lead-form/g],
  ['構造化データ', /application\/ld\+json/g]
];
const broken = guards.filter(([, re]) => count(before, re) !== count(s, re)).map(([n]) => n);

L();
if (broken.length) {
  L(`  ✗ ${broken.join('・')} の数が変わります。書き込みを中止しました。`);
  process.exit(1);
}
L(`  足した: ${done}件　／ すでに入っていた: ${skipped}件　／ できなかった: ${fail}件`);
if (DRY) L('  下見だけで、書き換えていません（--dry）');
else if (done) {
  copyFileSync(FILE, FILE + '.bak-caselink');
  writeFileSync(FILE, s, 'utf8');
  L('  控え: case-studies.html.bak-caselink');
}
L();
if (fail) process.exit(1);
