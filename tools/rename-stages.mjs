/**
 * ============================================================================
 *  TRUSTEP JAPAN - 建設業向け研修の段階名を入れ替える
 *  (tools/rename-stages.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 * ----------------------------------------------------------------------------
 *  何をするか:
 *    1段階目 活用編 → 基礎編
 *    2段階目 応用編 → 実践編
 *    3段階目 実践編 → 応用編
 *    （結果として「基礎編 → 実践編 → 応用編」の順になる）
 *
 *  ★順番に置換してはいけない
 *    応用編→実践編 を先に実行すると、元の実践編と区別がつかなくなり、
 *    次の 実践編→応用編 で元に戻ってしまう。
 *    そのため、いったん印（PLACEHOLDER）に置き換えてから戻す。
 *
 *  英語表記も合わせる:
 *    Utilization → Foundation / Application → Practice / Practice → Application
 *
 *  安全のための決まり:
 *    ・書き換える前に控え（.bak-stages）を残す
 *    ・置換の前後で件数を数えて報告する
 * ============================================================================
 */

import { readFileSync, writeFileSync, existsSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const DRY = process.argv.includes('--dry');

/* 全文を入れ替えるのは建設業向けページだけ。
   ★Claude研修ページには、そのページ自身の「基礎編・応用編・実践編」があり、
     全文置換すると無関係な段階名まで入れ替わる。
     そちらは建設業向け研修に触れている一文だけを直す（下の FIX_ONE）。 */
const TARGETS = ['aix-program-construction.html'];

/* 一文だけ直す対象 */
const FIX_ONE = [
  {
    file: 'claude-training-lp.html',
    from: '活用編・応用編・実践編の全3段階',
    to: '基礎編・実践編・応用編の全3段階'
  }
];

/* 置換の対応表。左を右に「同時に」変える */
const MAP = [
  ['活用編', '基礎編'],
  ['応用編', '実践編'],
  ['実践編', '応用編'],
  /* 英語の段階名（Step 01/02/03 の見出し） */
  ['Utilization', 'Foundation'],
  ['Application', 'Practice'],
  ['Practice', 'Application'],
  ['UTILIZATION', 'FOUNDATION'],
  ['APPLICATION', 'PRACTICE'],
  ['PRACTICE', 'APPLICATION']
];

function swap(text) {
  /* いったん衝突しない印に置き換えてから、本来の語に戻す */
  let s = text;
  MAP.forEach(([from], i) => {
    s = s.split(from).join(`\u0000TJ${i}\u0000`);
  });
  MAP.forEach(([, to], i) => {
    s = s.split(`\u0000TJ${i}\u0000`).join(to);
  });
  return s;
}

const count = (s, w) => (s.split(w).length - 1);

for (const f of TARGETS) {
  const p = join(ROOT, f);
  if (!existsSync(p)) { console.log(`  ${f}: ありません`); continue; }

  const before = readFileSync(p, 'utf8');
  const after = swap(before);

  if (before === after) { console.log(`  ${f}: 変更なし`); continue; }

  console.log(`  ${f}`);
  console.log(`    活用編 ${count(before, '活用編')} → 基礎編 ${count(after, '基礎編')}`);
  console.log(`    応用編 ${count(before, '応用編')} → 実践編 ${count(after, '実践編')}`);
  console.log(`    実践編 ${count(before, '実践編')} → 応用編 ${count(after, '応用編')}`);
  console.log(`    残った活用編: ${count(after, '活用編')} 件（0が正解）`);

  if (!DRY) {
    const bak = p + '.bak-stages';
    if (!existsSync(bak)) copyFileSync(p, bak);
    writeFileSync(p, after, 'utf8');
  }
}

/* 建設業向け研修に触れている一文だけを直す */
for (const fix of FIX_ONE) {
  const p = join(ROOT, fix.file);
  if (!existsSync(p)) { console.log(`  ${fix.file}: ありません`); continue; }
  const before = readFileSync(p, 'utf8');
  const n = count(before, fix.from);
  if (n === 0) { console.log(`  ${fix.file}: 該当の一文なし（変更なし）`); continue; }
  const after = before.split(fix.from).join(fix.to);
  console.log(`  ${fix.file}`);
  console.log(`    「${fix.from}」→「${fix.to}」 ${n} 件`);
  console.log(`    このページ自身の段階名は触らない（基礎編 ${count(after, '基礎編')} / 応用編 ${count(after, '応用編')} / 実践編 ${count(after, '実践編')}）`);
  if (!DRY) {
    const bak = p + '.bak-stages';
    if (!existsSync(bak)) copyFileSync(p, bak);
    writeFileSync(p, after, 'utf8');
  }
}

console.log(DRY ? '\n  【確認のみ・書き換えていません】' : '\n  控え: 各ファイルの .bak-stages');
