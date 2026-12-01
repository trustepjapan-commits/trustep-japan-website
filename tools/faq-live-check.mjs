/**
 * ============================================================================
 *  TRUSTEP JAPAN - 公開した一問一答が、本番にも出ているか確かめる
 *  (tools/faq-live-check.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  ★なぜ要るか（2026-12-02）
 *    手元で正しくても、転送に失敗していれば本番は古いままです。
 *    公開のあと、本番から取り直して、手元と同じ数の問が
 *    画面と記しの両方に出ていることを確かめます。
 *
 *  ★使い方
 *      node tools/faq-live-check.mjs <記事名...>
 * ==========================================================================*/

import { readFileSync } from 'node:fs';
import process from 'node:process';

const BASE = 'https://trustep-japan.co.jp';
const names = process.argv.slice(2).map((a) => a.replace(/^blog\//, '').replace(/\.html$/, ''));
if (!names.length) { console.error('記事名を指定してください'); process.exit(1); }

const countScreen = (s) =>
  (s.match(/<h3>/g) || []).length +
  (s.match(/<h3 class="qa-q">/g) || []).length +
  (s.match(/<details class="qa">/g) || []).length +
  (s.match(/<strong>\s*Q[.．]/g) || []).length;

const countLd = (s) => {
  let n = 0;
  for (const m of s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    let d;
    try { d = JSON.parse(m[1]); } catch { continue; }
    const ns = Array.isArray(d) ? d : (d['@graph'] || [d]);
    for (const x of ns) {
      if (x && x['@type'] === 'FAQPage' && Array.isArray(x.mainEntity)) n += x.mainEntity.length;
    }
  }
  return n;
};

const L = (s = '') => console.log(s);
L();
L('  ■ 本番に出ているか確かめます');
L('  ─────────────────────────────────────────────');

let ok = 0, ng = 0;
for (const name of names) {
  const local = readFileSync(`blog/${name}.html`, 'utf8');
  let live;
  try {
    const r = await fetch(`${BASE}/blog/${name}.html`, { cache: 'no-store' });
    if (!r.ok) { L(`  ✗ ${name} … 取得できません（${r.status}）`); ng++; continue; }
    live = await r.text();
  } catch (e) {
    L(`  ✗ ${name} … 取得に失敗（${e.message}）`); ng++; continue;
  }

  const a = { b: local.length, ld: countLd(local), mark: (local.match(/faq-appended/g) || []).length };
  const b = { b: live.length, ld: countLd(live), mark: (live.match(/faq-appended/g) || []).length };
  const bad = [];
  if (a.b !== b.b) bad.push(`大きさが違う（手元${a.b}／本番${b.b}）`);
  if (a.ld !== b.ld) bad.push(`記しの問数が違う（手元${a.ld}／本番${b.ld}）`);
  if (a.mark !== b.mark) bad.push('あとから足した印が本番にない');
  if (countScreen(live) < b.ld) bad.push(`本番の画面の問が記しより少ない（画面${countScreen(live)}／記し${b.ld}）`);

  if (bad.length) { L(`  ✗ ${name}`); for (const x of bad) L(`       ${x}`); ng++; }
  else { L(`  ○ ${name}　記し${b.ld}問・画面${countScreen(live)}個の見出し・${b.b}B`); ok++; }
}

L();
L(`  一致: ${ok}本　／ 合わない: ${ng}本`);
L();
if (ng) process.exit(1);
