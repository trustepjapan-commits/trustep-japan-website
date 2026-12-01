/**
 * ============================================================================
 *  TRUSTEP JAPAN - ご登録の入口を、独自の住所へ切り替える
 *  (tools/switch-fde-entry.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 * ----------------------------------------------------------------------------
 *
 *  ★何のためのものか（2026-12-01）
 *    募集ページ（fde-engineer-lp.html）からは、提供元の会社名が入った住所を
 *    すでに消してあります。残っているのは、応募ボタンを押したあとの
 *    ご登録画面の住所だけです。
 *
 *      いま  : https://trustep-fde-partner.vercel.app/register
 *      予定  : https://fde.trustep-japan.co.jp/register
 *
 *    切り替えに必要なのは、住所録（DNS）の1行だけです。
 *      種別 A ／ ホスト fde ／ 値 76.76.21.21
 *    これは、お名前.com のレンタルサーバーの管理画面（cp.onamae.ne.jp）で
 *    お客様に入れていただく必要があります（ログインが要るため）。
 *
 *  ★この台本がすること
 *    1. 新しい住所が本当に開くかを、実際に見に行って確かめます
 *    2. 開かないときは、何もせずに止まります（早すぎる切り替えを防ぐため）
 *    3. 開いたときだけ、fde-entry.html の2か所を書き換えます
 *    4. 公開の命令を画面に出します
 *
 *  ★使い方
 *      node tools/switch-fde-entry.mjs          … 確かめるだけ（書き換えません）
 *      node tools/switch-fde-entry.mjs --apply  … 確かめて、問題なければ書き換え
 *
 *  ★戻すとき
 *    fde-entry.html.bak-switch という控えを同じ場所に残します。
 * ============================================================================
 */

import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const FILE = join(ROOT, 'fde-entry.html');

const OLD = 'https://trustep-fde-partner.vercel.app/register';
const NEW = 'https://fde.trustep-japan.co.jp/register';

const apply = process.argv.includes('--apply');

console.log('');
console.log('  ご登録の入口の住所を切り替えます');
console.log(`    いま  : ${OLD}`);
console.log(`    予定  : ${NEW}`);
console.log('');

/* ------------------------------------------------------------------ *
 *  1. 新しい住所が本当に開くか
 *     住所録の1行が入っていないと、ここで止まります。
 * ------------------------------------------------------------------ */
let reachable = false;
let detail = '';
try {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  const res = await fetch(NEW, { redirect: 'follow', signal: ctrl.signal });
  clearTimeout(timer);
  detail = `応答 ${res.status}`;
  reachable = res.status >= 200 && res.status < 400;
} catch (e) {
  detail = `つながりません（${e.name === 'AbortError' ? '時間切れ' : e.cause?.code || e.message}）`;
}

console.log(`  新しい住所の確認 : ${detail}`);

if (!reachable) {
  console.log('');
  console.log('  ★まだ切り替えられません。何も変えていません。');
  console.log('');
  console.log('    住所録（DNS）の1行が、まだ入っていないと思われます。');
  console.log('    お名前.com のレンタルサーバーの管理画面（https://cp.onamae.ne.jp）で、');
  console.log('    trustep-japan.co.jp の DNSレコード設定に次の1行を足してください。');
  console.log('');
  console.log('      種別（タイプ） : A');
  console.log('      ホスト名       : fde');
  console.log('      値             : 76.76.21.21');
  console.log('');
  console.log('    ※ 他の行は触らないでください（消すとサイトとメールが止まります）');
  console.log('    ※ 入れたあと、反映まで少し時間がかかることがあります。');
  console.log('       しばらくしてから、もう一度この命令を動かしてください。');
  console.log('');
  process.exit(1);
}

/* ------------------------------------------------------------------ *
 *  2. 書き換える場所があるか
 * ------------------------------------------------------------------ */
const before = readFileSync(FILE, 'utf8');
const hits = before.split(OLD).length - 1;
console.log(`  書き換える場所   : ${hits}か所`);

if (hits === 0) {
  console.log('');
  console.log('  ★古い住所が1か所も見つかりません。すでに切り替え済みかもしれません。');
  console.log('    何も変えていません。');
  console.log('');
  process.exit(before.includes(NEW) ? 0 : 1);
}
if (hits !== 2) {
  console.log('');
  console.log(`  ★古い住所が${hits}か所あります（2か所のはずです）。`);
  console.log('    思っている形と違うので、念のため何も変えずに止めます。');
  console.log('    fde-entry.html を開いて中身をお確かめください。');
  console.log('');
  process.exit(1);
}

if (!apply) {
  console.log('');
  console.log('  確かめただけです。書き換えていません。');
  console.log('  切り替えるときは、もう一度 --apply を付けて動かしてください。');
  console.log('');
  process.exit(0);
}

/* ------------------------------------------------------------------ *
 *  3. 書き換える
 * ------------------------------------------------------------------ */
copyFileSync(FILE, FILE + '.bak-switch');
const after = before.split(OLD).join(NEW);
writeFileSync(FILE, after, 'utf8');

const left = after.split('vercel.app').length - 1;
console.log('');
console.log('  書き換えました: fde-entry.html');
console.log(`    控え         : fde-entry.html.bak-switch`);
console.log(`    残っている vercel.app の数 : ${left}（0 であること）`);
console.log('');
if (left > 0) {
  console.log('  ★まだ vercel.app が残っています。中身をお確かめください。');
  console.log('');
  process.exit(1);
}
console.log('  次にこれを動かすと、公開されます:');
console.log('    bash deploy-selected.sh fde-entry.html');
console.log('');
