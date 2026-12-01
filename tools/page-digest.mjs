/**
 * ============================================================================
 *  TRUSTEP JAPAN - ページの要点だけを短く取り出す
 *  (tools/page-digest.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 * ----------------------------------------------------------------------------
 *  ★なぜ要るか（2026-12-01）
 *    「言い切りの定義文」は、そのページの本文に書いてあることだけで
 *    書かなければなりません。書いていないことを書くと、引用されたときに
 *    中身が無く、読んだ人がすぐ離れます。逆効果です。
 *
 *    183ページ分の本文を全部読み直すのは現実的でないため、
 *    題名・見出し・はじめの段落だけを短く取り出す道具を作りました。
 *    これを見ながら、本文に沿った定義文を書きます。
 *
 *  ★使い方
 *      node tools/page-digest.mjs --missing-def        … 定義文の無いページ全部
 *      node tools/page-digest.mjs --missing-def 1 25   … そのうち1〜25番目
 *      node tools/page-digest.mjs blog/xxx.html        … ページを指定
 * ==========================================================================*/

import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ARG = process.argv.slice(2);

const textOf = (s) =>
  s
    .replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();

function targets() {
  if (!ARG.includes('--missing-def')) return ARG.filter((a) => a.endsWith('.html'));
  const p = join(ROOT, 'sales-tools', 'aio-audit-latest.json');
  if (!existsSync(p)) {
    console.error('先に node tools/aio-audit.mjs --json を流してください。');
    process.exit(1);
  }
  const raw = JSON.parse(readFileSync(p, 'utf8'));
  const r = Array.isArray(raw) ? raw : Object.values(raw).find(Array.isArray);
  let list = r
    .filter((x) => (x.missing || []).some((m) => m.name.startsWith('言い切り')))
    .sort((a, b) => (b.impact || 0) - (a.impact || 0))
    .map((x) => x.file);
  const i = ARG.indexOf('--missing-def');
  const from = Number(ARG[i + 1]);
  const to = Number(ARG[i + 2]);
  if (from && to) list = list.slice(from - 1, to);
  return list;
}

const list = targets();
console.log(`# ページの要点（${list.length} 件）\n`);

for (const rel of list) {
  const f = join(ROOT, rel);
  if (!existsSync(f)) {
    console.log(`## ${rel}\n(ページがありません)\n`);
    continue;
  }
  const s = readFileSync(f, 'utf8');
  const title = ((s.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '').trim();
  const h1 = textOf((s.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || '');
  const desc = ((s.match(/<meta\s+name="description"\s+content="([\s\S]*?)"/) || [])[1] || '').trim();
  const h2 = [...s.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => textOf(m[1])).filter(Boolean);

  /* はじめの段落（h1 のあと、最初の h2 の前） */
  const afterH1 = s.slice(s.search(/<\/h1>/) + 5);
  const beforeH2 = afterH1.slice(0, afterH1.search(/<h2[\s>]/) >= 0 ? afterH1.search(/<h2[\s>]/) : 2500);
  const lead = textOf(beforeH2).slice(0, 700);

  /* 最初の h2 のすぐ下の段落（結論が書かれていることが多い） */
  const firstSec = afterH1.slice(afterH1.search(/<h2[\s>]/));
  const firstBody = textOf(firstSec.slice(0, 1600)).slice(0, 500);

  const hasH2 = /<h2[\s>]/.test(s);
  console.log(`## ${rel}`);
  console.log(`- 題名: ${title}`);
  console.log(`- 大見出し: ${h1}`);
  console.log(`- 説明文: ${desc}`);
  console.log(`- 中見出し: ${h2.slice(0, 10).join(' / ')}`);
  console.log(`- 差し込み先: ${hasH2 ? '最初の中見出しの前' : '※中見出しが無い（目印の指定が必要）'}`);
  console.log(`- はじめの文: ${lead}`);
  console.log(`- 最初の節: ${firstBody}`);
  console.log('');
}
