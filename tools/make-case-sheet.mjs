/**
 * ============================================================================
 *  TRUSTEP JAPAN - 実績リストの記入用ファイルを作る
 *  (tools/make-case-sheet.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 * ----------------------------------------------------------------------------
 *  使い方:
 *    node tools/make-case-sheet.mjs
 *    → sales-tools/実績リスト記入用.csv ができます。Excelで開いて埋めてください。
 *      すでに入っている実績は、埋まった状態で出てきます（上書きされません）。
 * ============================================================================
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const DATA_DIR = join(__dirname, 'industry-data');
const CASE_DIR = join(__dirname, 'case-data');
const OUT_DIR = join(ROOT, 'sales-tools');
const OUT = join(OUT_DIR, '実績リスト記入用.csv');

const ORDER = ['construction', 'manufacturing', 'wholesale', 'logistics', 'realestate',
  'nursing-care', 'medical', 'professional', 'staffing', 'retail', 'food-hospitality', 'maintenance'];

const names = {};
for (const f of readdirSync(DATA_DIR).filter((x) => x.endsWith('.json'))) {
  const d = JSON.parse(readFileSync(join(DATA_DIR, f), 'utf8'));
  names[d.slug] = d.name;
}

function existing(slug) {
  const p = join(CASE_DIR, `${slug}.json`);
  if (!existsSync(p)) return [];
  try { return JSON.parse(readFileSync(p, 'utf8')).real || []; } catch { return []; }
}

/** CSVの1項目を安全に囲う */
const q = (s) => '"' + String(s ?? '').replace(/"/g, '""') + '"';

const rows = [
  ['業種コード', '業種', 'お客様（社名は出しません）', 'システム名', '概要（1〜2文）', '規模', '一般的な受託開発なら', '当社なら'].map(q).join(',')
];

for (const slug of ORDER) {
  const have = existing(slug);
  for (let i = 0; i < 3; i++) {
    const c = have[i];
    rows.push([
      slug,
      names[slug] || slug,
      c ? c.client : '',
      c ? c.name : '',
      c ? c.body : '',
      c ? c.screens : '',
      c ? c.typical : '',
      c ? c.ours : ''
    ].map(q).join(','));
  }
}

const note = [
  '',
  q('■ 記入のしかた'),
  q('・1業種につき3行あります。分かる範囲で、上から埋めてください。'),
  q('・社名は出しません。「建設会社 様」「精密部品メーカー 様」のような書き方で結構です。'),
  q('・「規模」は画面数の目安（例: 25画面）。分からなければ空欄で構いません。'),
  q('・「一般的な受託開発なら」「当社なら」は比較用（例: 約8人月相当 / 約1〜2ヶ月）。空欄可。'),
  q('・業種コードは変更しないでください。この列で、どのページに載せるかを判断します。'),
  q('・埋め終わったら、このファイルをそのままお渡しください。実績欄に反映します。')
].join('\n');

if (!existsSync(OUT_DIR)) mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(OUT, '﻿' + rows.join('\n') + '\n' + note + '\n', 'utf8');

const filled = ORDER.reduce((n, s) => n + existing(s).length, 0);
console.log(`  ✓ sales-tools/実績リスト記入用.csv`);
console.log(`    12業種 × 3行 = 36行（うち ${filled} 行は記入済み）`);
