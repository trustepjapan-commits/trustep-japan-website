/**
 * ============================================================================
 *  TRUSTEP JAPAN - 記入済みの実績リストを読み込んで実績欄に反映する
 *  (tools/import-cases.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 * ----------------------------------------------------------------------------
 *  使い方:
 *    1) sales-tools/実績リスト記入用.csv を Excel で埋める
 *    2) node tools/import-cases.mjs        … 読み込んで case-data に書く
 *    3) node tools/build-industries.mjs    … 業種ページを作り直す
 *    4) bash deploy.sh                     … 本番へ公開
 *
 *  安全のための決まり:
 *    ・お客様名とシステム名の両方が入っている行だけを実績として扱う
 *      （中途半端な行を実績として出さないため）
 *    ・空欄の項目は、その欄ごと表示しない
 *    ・読み取れなかった行は件数と理由を報告する（黙って捨てない）
 * ============================================================================
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const CASE_DIR = join(__dirname, 'case-data');
const SHEET = join(ROOT, 'sales-tools', '実績リスト記入用.csv');

if (!existsSync(SHEET)) {
  console.error('  記入用ファイルが見つかりません: sales-tools/実績リスト記入用.csv');
  console.error('  先に node tools/make-case-sheet.mjs を実行してください。');
  process.exit(1);
}

/** CSVを1行ずつ項目に分ける（項目内の改行・カンマ・二重引用符に対応） */
function parseCsv(text) {
  const rows = [];
  let row = [], field = '', inQ = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQ) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else inQ = false;
      } else field += c;
    } else {
      if (c === '"') inQ = true;
      else if (c === ',') { row.push(field); field = ''; }
      else if (c === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
      else if (c !== '\r') field += c;
    }
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows;
}

/**
 * ファイルを読む。
 * Excel で保存すると文字コードが Shift-JIS（CP932）に変わることがあるため、
 * UTF-8 として読めなければ Shift-JIS として読み直す。
 * どちらでも日本語が壊れずに取り込めるようにしている。
 */
function readSheet(path) {
  const buf = readFileSync(path);
  const utf8 = new TextDecoder('utf-8', { fatal: false }).decode(buf);
  // 文字化けしたときに現れる記号が含まれていなければ UTF-8 とみなす
  if (!utf8.includes('�')) return { text: utf8, encoding: 'UTF-8' };
  try {
    const sjis = new TextDecoder('shift_jis').decode(buf);
    if (!sjis.includes('�')) return { text: sjis, encoding: 'Shift-JIS（Excel保存）' };
  } catch (e) { /* Shift-JIS が使えない環境ならUTF-8のまま進む */ }
  return { text: utf8, encoding: 'UTF-8（一部読めない文字あり）' };
}

const { text: sheetText, encoding } = readSheet(SHEET);
console.log(`  文字コード: ${encoding}\n`);
const raw = sheetText.replace(/^﻿/, '');
const rows = parseCsv(raw);
const header = rows.shift() || [];

const VALID = new Set(['construction', 'manufacturing', 'wholesale', 'logistics', 'realestate',
  'nursing-care', 'medical', 'professional', 'staffing', 'retail', 'food-hospitality', 'maintenance']);

const byIndustry = {};
let skippedEmpty = 0, skippedBadSlug = 0, skippedIncomplete = 0;
const badSlugs = new Set();

for (const r of rows) {
  const [slug, , client, name, body, screens, typical, ours] = r.map((x) => (x || '').trim());
  if (!slug && !client && !name) { skippedEmpty++; continue; }   // 空行
  // ファイル末尾の「記入のしかた」は行頭が ■ や ・ なので、注記として扱う
  if (/^[■・※#]/.test(slug)) { skippedEmpty++; continue; }
  if (!VALID.has(slug)) { skippedBadSlug++; if (slug) badSlugs.add(slug); continue; }
  if (!client || !name) { skippedIncomplete++; continue; }        // 書きかけの行
  (byIndustry[slug] ||= []).push({
    client, name,
    body: body || '',
    screens: screens || '',
    typical: typical || '',
    ours: ours || ''
  });
}

if (!existsSync(CASE_DIR)) mkdirSync(CASE_DIR, { recursive: true });

let total = 0;
for (const slug of VALID) {
  const list = (byIndustry[slug] || []).slice(0, 3);
  const p = join(CASE_DIR, `${slug}.json`);
  if (list.length === 0) continue;
  writeFileSync(p, JSON.stringify({ real: list }, null, 2) + '\n', 'utf8');
  total += list.length;
  console.log(`  ✓ ${slug.padEnd(18)} 実績 ${list.length} 件`);
}

console.log(`\n  取り込んだ実績: ${total} 件`);
if (skippedIncomplete) console.log(`  書きかけのため見送った行: ${skippedIncomplete} 件（お客様名とシステム名の両方が必要です）`);
if (skippedBadSlug)   console.log(`  業種コードが違う行: ${skippedBadSlug} 件${badSlugs.size ? '（' + [...badSlugs].join(', ') + '）' : ''}`);
if (skippedEmpty)     console.log(`  空行・注記行: ${skippedEmpty} 件（これは正常です）`);
console.log(`\n  次に実行してください: node tools/build-industries.mjs`);
