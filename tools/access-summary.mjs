/**
 * ============================================================================
 *  TRUSTEP JAPAN - 自社の記録から、見られ方を数える
 *  (tools/access-summary.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 * ----------------------------------------------------------------------------
 *
 *  ★なぜ要るか（2026-12-04）
 *    サイトには自社の記録の仕組み（track.php）が入っていて、
 *    公開先には毎日の記録がたまっています。
 *    ところが、それを見る手立てが社内にありませんでした。
 *    集計の画面（access-report.php）は合言葉が要り、その合言葉は
 *    公開先のサーバーの中にしかありません。
 *    そのため「数字を見る入口が Google だけ」という状態になり、
 *    Google にログインできない日は、何も判断できませんでした。
 *
 *  ★使い方
 *      node tools/access-summary.mjs            … 今月の記録をまとめる
 *      node tools/access-summary.mjs 2026-11    … 月を指定する
 *      node tools/access-summary.mjs --page=/fde-academy-lp.html
 *                                               … 1ページだけ詳しく見る
 *
 *  ★記録の取り寄せ方（公開先から手元へ）
 *      bash tools/fetch-access-log.sh
 *
 *  ★見られる数字
 *    ・ページごとの表示回数と、訪れた方の人数
 *    ・どこから来たか（参照元）
 *    ・どこまで読まれたか（25%・50%・75%・読了）
 *    ・端末の内訳（PC・スマホ）
 *
 *  ★数え方の但し書き（お客様へのご説明用）
 *    訪問者符号は、同じ方を数え直さないための符号です。個人は分かりません。
 *    また、広告よけの設定をしている方や、記録が届かなかった分は数に入りません。
 *    ですから、ここに出る数は「少なくともこれだけはあった」という下限です。
 * ==========================================================================*/

import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LOG_DIR = join(ROOT, 'access-log');

const args = process.argv.slice(2);
const pageArg = (args.find((a) => a.startsWith('--page=')) || '').replace('--page=', '');
const monthArg = args.find((a) => /^\d{4}-\d{2}$/.test(a));

if (!existsSync(LOG_DIR)) {
  console.log('\n  記録のフォルダがありません。先に取り寄せてください:\n    bash tools/fetch-access-log.sh\n');
  process.exit(1);
}

const months = readdirSync(LOG_DIR)
  .filter((f) => /^\d{4}-\d{2}\.csv$/.test(f))
  .map((f) => f.replace('.csv', ''))
  .sort();

if (!months.length) {
  console.log('\n  記録のファイルがありません。先に取り寄せてください:\n    bash tools/fetch-access-log.sh\n');
  process.exit(1);
}

const month = monthArg || months[months.length - 1];
const file = join(LOG_DIR, `${month}.csv`);
if (!existsSync(file)) {
  console.log(`\n  ${month} の記録がありません。あるのは: ${months.join(' / ')}\n`);
  process.exit(1);
}

/* CSVを読む。中身に「,」が入る欄があるため、引用符を見ながら切る。 */
function parseCsv(text) {
  const rows = [];
  let row = [], cell = '', q = false;
  const s = text.replace(/^﻿/, '');
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) {
      if (c === '"' && s[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (c !== '\r') cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

const rows = parseCsv(readFileSync(file, 'utf8')).filter((r) => r.length >= 7);
const head = rows.shift();
const col = (name) => head.indexOf(name);
const C = {
  time: col('日時'), kind: col('種別'), page: col('ページ'),
  ref: col('参照元'), device: col('端末'), visitor: col('訪問者符号')
};

const pages = new Map();   /* ページ → { 表示, 人, 読了 } */
const refs = new Map();    /* 参照元 → 回数 */
const devices = new Map();
const days = new Map();

for (const r of rows) {
  const page = r[C.page] || '(不明)';
  if (pageArg && page !== pageArg) continue;
  const kind = r[C.kind] || '';
  const visitor = r[C.visitor] || '';

  /* ★2026-12-04 修正：記録に入っている言い方に合わせました。
       「読了」を頭から探していたため、実際の「最後まで読了」に当たらず、
       どのページも読了0件と出ていました。実物の記録に入っている言い方は
       表示／25%まで読了／50%まで読了／75%まで読了／最後まで読了／
       フォーム入力開始／申込ボタン押下 の7つです。 */
  if (!pages.has(page)) {
    pages.set(page, { view: 0, visitors: new Set(), read: 0, half: 0, formStart: 0, ctaClick: 0 });
  }
  const p = pages.get(page);
  if (visitor) p.visitors.add(visitor);
  if (kind === '表示') p.view++;
  if (kind === '最後まで読了') p.read++;
  if (kind === '50%まで読了') p.half++;
  if (kind === 'フォーム入力開始') p.formStart++;
  if (kind === '申込ボタン押下') p.ctaClick++;

  const ref = (r[C.ref] || '直接').trim() || '直接';
  refs.set(ref, (refs.get(ref) || 0) + 1);
  const dev = r[C.device] || '(不明)';
  devices.set(dev, (devices.get(dev) || 0) + 1);
  const day = (r[C.time] || '').slice(0, 10);
  if (day) days.set(day, (days.get(day) || 0) + 1);
}

const n = (x) => String(x).padStart(5);
console.log('');
console.log(`  自社の記録のまとめ（${month}${pageArg ? ` ／ ${pageArg} だけ` : ''}）`);
console.log('  ─────────────────────────────────────────────');
console.log(`  記録の行数   : ${rows.length} 行`);
console.log(`  記録のある日 : ${[...days.keys()].sort()[0] || '—'} 〜 ${[...days.keys()].sort().pop() || '—'}`);
console.log('');

const list = [...pages.entries()]
  .map(([page, v]) => ({
    page, view: v.view, people: v.visitors.size,
    half: v.half, read: v.read, formStart: v.formStart, ctaClick: v.ctaClick
  }))
  .sort((a, b) => b.people - a.people);

console.log('  よく見られているページ（訪れた方の人数の順）');
console.log(`  ${'人数'.padStart(5)} ${'表示'.padStart(5)} ${'半分'.padStart(5)} ${'読了'.padStart(5)} ${'申込押'.padStart(6)} ${'入力開始'.padStart(8)}  ページ`);
for (const p of list.slice(0, 20)) {
  console.log(
    `  ${n(p.people)} ${n(p.view)} ${n(p.half)} ${n(p.read)} ${n(p.ctaClick).padStart(6)} ${n(p.formStart).padStart(8)}  ${p.page}`
  );
}
console.log('');

/* 申し込みまでの落ち方。問い合わせを増やすとき、どこで帰られているかが要るため。 */
const tot = list.reduce(
  (a, p) => ({
    people: a.people + p.people, read: a.read + p.read,
    cta: a.cta + p.ctaClick, form: a.form + p.formStart
  }),
  { people: 0, read: 0, cta: 0, form: 0 }
);
console.log('  申し込みまでの落ち方（サイト全体）');
console.log(`  ${n(tot.people)}  訪れた方（のべ・ページごとに数えています）`);
console.log(`  ${n(tot.read)}  最後まで読んだ`);
console.log(`  ${n(tot.cta)}  申込ボタンを押した`);
console.log(`  ${n(tot.form)}  フォームに入力を始めた`);
console.log('');

console.log('  どこから来たか（上位10）');
for (const [k, v] of [...refs.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10)) {
  console.log(`  ${n(v)}  ${k.slice(0, 90)}`);
}
console.log('');

console.log('  端末');
for (const [k, v] of [...devices.entries()].sort((a, b) => b[1] - a[1])) {
  console.log(`  ${n(v)}  ${k}`);
}
console.log('');
console.log('  ※ ここに出るのは「少なくともこれだけはあった」という下限です。');
console.log('     広告よけの設定をしている方や、記録が届かなかった分は数に入りません。');
console.log('');
