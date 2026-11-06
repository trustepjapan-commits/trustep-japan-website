/**
 * ============================================================================
 *  TRUSTEP JAPAN - 読み込みファイルに版番号を付ける（キャッシュ対策）
 *  (tools/bust-asset-cache.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  なぜ必要か:
 *    サーバーの設定で、JavaScript と CSS は 1週間ブラウザに保存される
 *    （.htaccess の「access plus 1 week」）。
 *    そのため、ファイルを直して公開しても、一度サイトを見たことがある方には
 *    最大1週間、古いファイルが使われ続ける。
 *    HTML は毎回読み直される設定なので、HTML 側の読み込み先に版番号を付ければ、
 *    別のファイルとみなされて新しいものが届く。
 *
 *  使い方:
 *    cd ~/Desktop/ホームページ
 *    node tools/bust-asset-cache.mjs --dry           # 確認だけ
 *    node tools/bust-asset-cache.mjs                 # 今日の日付で付け直す
 *    node tools/bust-asset-cache.mjs --only=js       # JavaScript だけ
 *
 *  安全のための決まり:
 *    ・すでに同じ版番号が付いていれば何もしない
 *    ・付け替えるのは版番号だけで、ファイルの中身には触らない
 *    ・件数を数えて報告する
 * ============================================================================
 */

import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const DRY = process.argv.includes('--dry');
const ONLY = (process.argv.find((a) => a.startsWith('--only=')) || '').split('=')[1] || 'all';

/* 版番号は今日の日付。同じ日に何度公開しても同じ番号になる */
const d = new Date();
const VER =
  d.getFullYear() +
  String(d.getMonth() + 1).padStart(2, '0') +
  String(d.getDate()).padStart(2, '0');

/* 版番号を付ける対象。今回中身を直したものだけに絞る。
   関係ないファイルに付けると、再訪問の方の読み込みが無駄に遅くなる。 */
const ASSETS = [
  { path: 'assets/js/lead-form.js', kind: 'js' },
  /* 見た目を決めるファイル。
     2026-11-06 に追加。読みやすさの修正（申し込みボタンの文字色・押す部分の高さ）を
     公開したのに、ブラウザが1週間前のものを使い続けて反映されなかったため。 */
  { path: 'assets/css/industry.css', kind: 'css' }
];

const targets = ASSETS.filter((a) => ONLY === 'all' || a.kind === ONLY);

/* HTML を集める（控え .bak* は対象外） */
function collect(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    if (name.startsWith('.') || name === 'node_modules' || name === 'tools') continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) collect(p, acc);
    else if (name.endsWith('.html')) acc.push(p);
  }
  return acc;
}

const files = collect(ROOT);
let changed = 0;
let already = 0;
const touched = [];

for (const p of files) {
  const before = readFileSync(p, 'utf8');
  let s = before;

  for (const a of targets) {
    /* 版番号つき・なしの両方をまとめて今日の番号にそろえる */
    const re = new RegExp(a.path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(\\?v=[0-9]+)?', 'g');
    s = s.replace(re, `${a.path}?v=${VER}`);
  }

  if (s === before) { already++; continue; }
  changed++;
  touched.push(relative(ROOT, p));
  if (!DRY) writeFileSync(p, s, 'utf8');
}

console.log(DRY ? '  【確認のみ・書き換えていません】\n' : '');
console.log(`  版番号: ${VER}`);
console.log(`  対象ファイル: ${targets.map((t) => t.path).join(' / ')}`);
console.log(`  付け直したページ: ${changed}`);
console.log(`  もともと同じだったページ: ${already}`);
if (touched.length && touched.length <= 8) touched.forEach((t) => console.log(`    ・${t}`));
