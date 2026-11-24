/**
 * ============================================================================
 *  TRUSTEP JAPAN - 無料相談の時間を 30分 → 45分 にそろえる
 *  (tools/fix-soudan-45min.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  なぜ必要か（2026-11-24・飛田様のご指示）:
 *    無料相談を45分にそろえることになった。ところが「30分」は
 *    サイト全体で400回以上出てくる（多くは画面下の相談ボタン）。
 *    ページによって30分と45分が混ざると、同じ会社の案内なのに
 *    条件が食い違って見える。
 *
 *  ★なぜ「30分」を全部置き換えないのか:
 *    「30分」は、相談の時間以外にも使われている。
 *      ・健康診断などの制度の説明（合計30分以上の確保が必要です）
 *      ・業務の説明（日報・報告に毎日30分以上）
 *      ・作業時間の目安（約30分）
 *    これらを一緒に変えると、事実と違う文章になる。
 *    そのため、下の「直す言い回し」に書いたものだけを置き換える。
 *    新しい言い回しが増えたら、ここに足してから実行すること。
 *
 *  ★なぜ作り直し（build-*.mjs）ではなく、この道具で直すのか:
 *    公開済みの記事を作り直すと、記事の下の相談フォームと
 *    画面下の追従ボタンが消える（別の道具が後から入れているため）。
 *    この道具は、決めた言い回しの中だけを直し、他には触らない。
 *
 *  使い方:
 *    cd ~/Desktop/ホームページ
 *    node tools/fix-soudan-45min.mjs --dry    # 直す先を見るだけ
 *    node tools/fix-soudan-45min.mjs          # 実際に直す
 *
 *  安全のための決まり:
 *    ・直すのは下の一覧にある言い回しだけ
 *    ・すでに45分になっている所には何もしない（何度実行しても同じ結果）
 *    ・書き換える前に、控えを .bak-45min として残す
 *      （.gitignore の *.bak-* と .htaccess の両方で守られる）
 * ============================================================================
 */

import { readFileSync, writeFileSync, readdirSync, existsSync, copyFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const DRY = process.argv.includes('--dry');

/** ★直す言い回し（ここに無いものは触らない） */
const RULES = [
  ['30分の無料相談', '45分の無料相談'],
  ['30分の相談', '45分の相談'],
  ['まず30分だけ', 'まず45分だけ'],
  ['まずは30分だけ', 'まずは45分だけ'],
  ['初回の30分相談', '初回の45分相談'],
  ['30分で形になります', '45分で形になります'],
  ['無料相談の30分の中で', '無料相談の45分の中で'],
  ['30分のオンライン相談', '45分のオンライン相談'],
  ['30分のオンライン（', '45分のオンライン（'],
  ['30分で無料デモシステムを相談する', '45分で無料デモシステムを相談する'],
  ['最短30分・オンライン', '最短45分・オンライン'],
  ['無料相談 ／ 30分オンライン', '無料相談 ／ 45分オンライン'],
  ['無料相談（30分・オンライン', '無料相談（45分・オンライン'],
  ['30分お話を伺います', '45分お話を伺います'],
  ['30分だけ、御社の業務を', '45分だけ、御社の業務を'],
  ['30分相談', '45分相談'],
  /* ★2回目の確認で見つかった言い回し（2026-11-24） */
  ['30分で見立てます', '45分で見立てます'],
  ['まず30分ご相談ください', 'まず45分ご相談ください'],
  ['30分ほどで業務と困りごとを伺い', '45分ほどで業務と困りごとを伺い'],
  ['30分のご相談で御社の業務を伺い', '45分のご相談で御社の業務を伺い']
];

/* ★わざと残している「30分」（相談の時間ではないもの）:
 *    ・運転の中断は合計30分以上 … 法令の説明
 *    ・日報・報告に毎日30分以上 … 業務の説明
 *    ・約30分／30分前後／h30分 … 作業時間の目安
 *    ・案件レビュー会議を15-30分 … 会議の説明
 *    ・週に1回30分の確認の時間 … 開発中にお客様に取っていただく時間
 *    ・30分の商談で使う資料 … 商談の説明
 *  これらを変えると、事実と違う文章になる。 */

/** 見に行くフォルダ（公開しないものは入れない） */
const DIRS = ['.', 'blog', 'industries', 'tools', 'assets/js'];
const EXT = /\.(html|mjs|js)$/;
/** 触らないもの
 *  ★この道具そのものを必ず除く。上の「直す言い回し」の表に
 *    「30分…」と書いてあるため、自分で自分を書き換えてしまい、
 *    二度と動かなくなる（2026-11-24 の確認で実際に検出した）。 */
const SKIP = /(\.bak|node_modules|sales-tools|agent-evidence|_reference|fix-soudan-45min)/;

const hits = [];
let scanned = 0;

for (const d of DIRS) {
  const dir = join(ROOT, d);
  if (!existsSync(dir)) continue;
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (SKIP.test(full)) continue;
    if (!statSync(full).isFile() || !EXT.test(name)) continue;
    scanned += 1;

    const before = readFileSync(full, 'utf8');
    let after = before;
    let count = 0;
    for (const [from, to] of RULES) {
      const n = after.split(from).length - 1;
      if (n) { after = after.split(from).join(to); count += n; }
    }
    if (!count) continue;

    if (!DRY) {
      const bak = full + '.bak-45min';
      if (!existsSync(bak)) copyFileSync(full, bak);
      writeFileSync(full, after, 'utf8');
    }
    hits.push({ f: relative(ROOT, full), count });
  }
}

console.log('');
if (DRY) console.log('  【確認のみ・書き換えていません】\n');
console.log(`  見たファイル    : ${scanned}`);
console.log(`  直したファイル  : ${hits.length}`);
console.log(`  直した箇所の合計: ${hits.reduce((a, b) => a + b.count, 0)}`);
if (hits.length) {
  console.log('');
  const top = hits.slice().sort((a, b) => b.count - a.count).slice(0, 12);
  for (const h of top) console.log(`    ・${h.f}（${h.count}箇所）`);
  if (hits.length > top.length) console.log(`    … ほか ${hits.length - top.length} ファイル`);
}
console.log('');
if (!DRY && hits.length) console.log('  控え: 各ファイルの .bak-45min');
console.log('  ★「30分」が残っていても、相談の時間でないもの（制度の説明・');
console.log('  　 業務の説明・作業時間の目安）は、わざと残しています。');
