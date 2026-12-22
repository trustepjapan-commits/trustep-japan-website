/**
 * ============================================================================
 *  TRUSTEP JAPAN - デモに出る日付を今に近づける道具
 *  (tools/demo-date-refresh.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  何をする道具か:
 *    公開中のデモは「今日」を決め打ちで持っています（例 2026年8月6日）。
 *    放っておくと、触りに来た方に何ヶ月も前の日付が見えてしまいます。
 *    この道具は、データの日付と画面の日付を同じ日数だけまとめて進めて、
 *    「今日」を現在に近づけます。
 *
 *  曜日は必ず保ちます（7日の倍数だけ進めます）。
 *    勤怠・配車・予約は曜日に意味があるため、土日に平日の予定が来ると
 *    おかしくなるからです。そのため新しい基準日は「今日以前で、
 *    元の基準日と同じ曜日の、いちばん近い日」になります。
 *
 *  生年月日・入社日・開店日・資格の取得日は進めません
 *    （demo-base-dates.json の skipCols に書いてあるもの）。
 *    進めると入社日が未来になるなど、おかしくなるためです。
 *
 *  使い方:
 *    node tools/demo-date-refresh.mjs --check            … 今の状態を見るだけ
 *    node tools/demo-date-refresh.mjs --all              … 全部を今に近づける
 *    node tools/demo-date-refresh.mjs --id clinic --id kintai
 *
 *  走らせたあとは、各デモのフォルダで vercel --prod --yes を実行して
 *  公開し直してください（この道具は公開まではしません）。
 * ============================================================================
 */

import { readFileSync, writeFileSync, existsSync, copyFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { homedir } from 'node:os';

const __dirname = dirname(fileURLToPath(import.meta.url));
const CONF = join(__dirname, 'demo-base-dates.json');

const args = process.argv.slice(2);
const checkOnly = args.includes('--check');
const all = args.includes('--all');
const ids = [];
for (let i = 0; i < args.length; i++) if (args[i] === '--id') ids.push(args[i + 1]);

const conf = JSON.parse(readFileSync(CONF, 'utf8'));
const DAY = 86400000;
const sq = (db, q) => execFileSync('sqlite3', [db, q], { encoding: 'utf8' }).trim();
const ymd = (d) => d.toISOString().slice(0, 10);
const 曜日 = ['日', '月', '火', '水', '木', '金', '土'];

/** 今日以前で、元の基準日と同じ曜日の、いちばん近い日 */
function 新しい基準日(base) {
  const b = new Date(base + 'T00:00:00Z');
  const t = new Date(ymd(new Date()) + 'T00:00:00Z');
  const 日数 = Math.floor((t - b) / DAY);
  const 週 = Math.floor(日数 / 7);
  return new Date(b.getTime() + 週 * 7 * DAY);
}

/** src の中の日付の書き方をまとめて置き換える。他にも進めたい日付があれば一緒に */
function ソースを書き換える(dir, 旧, 新, 他 = []) {
  const o = new Date(旧 + 'T00:00:00Z'), n = new Date(新 + 'T00:00:00Z');
  const 置換 = [
    [new RegExp(`new Date\\(${o.getUTCFullYear()}, ?${o.getUTCMonth()}, ?${o.getUTCDate()}\\)`, 'g'),
      `new Date(${n.getUTCFullYear()}, ${n.getUTCMonth()}, ${n.getUTCDate()})`],
    [new RegExp(`${o.getUTCFullYear()}年${o.getUTCMonth() + 1}月${o.getUTCDate()}日`, 'g'),
      `${n.getUTCFullYear()}年${n.getUTCMonth() + 1}月${n.getUTCDate()}日`],
    [new RegExp(旧, 'g'), 新],
  ];
  const ずらす日数 = Math.round((n - o) / DAY);
  for (const d of 他) {
    const 後 = ymd(new Date(new Date(d + 'T00:00:00Z').getTime() + ずらす日数 * DAY));
    置換.push([new RegExp(d, 'g'), 後]);
  }
  let 件数 = 0;
  const 歩く = (p) => {
    for (const e of readdirSync(p)) {
      if (e === 'node_modules' || e === '.next' || e.startsWith('.next-')) continue;
      const f = join(p, e);
      if (statSync(f).isDirectory()) { 歩く(f); continue; }
      if (!/\.(ts|tsx|js|jsx|mjs)$/.test(e)) continue;
      let s = readFileSync(f, 'utf8');
      const before = s;
      for (const [re, to] of 置換) s = s.replace(re, to);
      if (s !== before) { writeFileSync(f, s); 件数++; }
    }
  };
  /* src にまとめてあるデモと、app/lib が直下にあるデモの両方がある */
  const 中 = join(dir, 'src');
  if (existsSync(中)) 歩く(中);
  else for (const sub of ['app', 'lib', 'components']) {
    const p = join(dir, sub);
    if (existsSync(p)) 歩く(p);
  }
  return 件数;
}

let 直した = 0;
const 報告 = [];

for (const d of conf.demos) {
  if (!all && !checkOnly && !ids.includes(d.id)) continue;
  if (checkOnly && ids.length && !ids.includes(d.id)) continue;
  const dir = d.dir.replace(/^~/, homedir());
  const db = join(dir, 'prisma', 'dev.db');
  if (!existsSync(db)) { 報告.push(`${d.name}：データが見つかりません`); continue; }

  const 新 = ymd(新しい基準日(d.baseDate));
  const ずらす日数 = Math.round((new Date(新 + 'T00:00:00Z') - new Date(d.baseDate + 'T00:00:00Z')) / DAY);
  const w = 曜日[new Date(d.baseDate + 'T00:00:00Z').getUTCDay()];

  if (checkOnly) {
    console.log(`  ${d.name.padEnd(28)} いまの「今日」= ${d.baseDate}（${w}）→ ${新} に進められます（${ずらす日数}日）`);
    continue;
  }
  if (ずらす日数 <= 0) { 報告.push(`${d.name}：すでに新しいので何もしませんでした`); continue; }

  /* 念のため控えを取る */
  copyFileSync(db, db + '.bak-' + Date.now());

  /* 日付の持ち方は2通りある。数値（ミリ秒）と、文字（2026-11-03 のような形） */
  const 種類 = d.dateCols || 'datetime';
  const 数値も = 種類 === 'datetime' || 種類 === 'both';
  const 文字も = 種類 === 'text' || 種類 === 'both';

  const skip = new Set(d.skipCols || []);
  const tables = sq(db, "select name from sqlite_master where type='table' and name not like 'sqlite_%' and name not like '_prisma%';").split('\n').filter(Boolean);
  let 直した欄 = 0, 飛ばした欄 = [];
  for (const t of tables) {
    const cols = sq(db, `select name,type from pragma_table_info('${t}');`).split('\n').filter(Boolean).map((l) => l.split('|'));
    for (const [name, type] of cols) {
      const key = `${t}.${name}`;
      if (/DATETIME/i.test(type)) {
        if (!数値も) continue;
        if (skip.has(key)) { 飛ばした欄.push(key); continue; }
        /* 「同じ人の同じ日は1件だけ」といった決まりがある表だと、
           1件ずつ進める途中で既にある行とぶつかる。いったん遠い先へ逃がしてから
           戻すと、ぶつからずに全件を同じだけ進められる */
        sq(db, `update "${t}" set ${name} = ${name} + ${(ずらす日数 + 10000) * DAY} where ${name} is not null;`);
        sq(db, `update "${t}" set ${name} = ${name} - ${10000 * DAY} where ${name} is not null;`);
        直した欄++;
      } else if (/TEXT/i.test(type) && 文字も) {
        const v = sq(db, `select ${name} from "${t}" where ${name} is not null and ${name} != '' limit 1;`);
        if (!/^20\d\d-\d\d-\d\d$/.test(v)) continue;
        if (skip.has(key)) { 飛ばした欄.push(key); continue; }
        sq(db, `update "${t}" set ${name} = date(${name}, '+${ずらす日数 + 10000} days') where ${name} is not null and ${name} != '';`);
        sq(db, `update "${t}" set ${name} = date(${name}, '-10000 days') where ${name} is not null and ${name} != '';`);
        直した欄++;
      }
    }
  }

  const ファイル数 = ソースを書き換える(dir, d.baseDate, 新, d.alsoShiftInSrc || []);
  /* 次に走らせたときのために、覚えている日付も同じだけ進めておく */
  if (d.alsoShiftInSrc) {
    d.alsoShiftInSrc = d.alsoShiftInSrc.map((x) =>
      ymd(new Date(new Date(x + 'T00:00:00Z').getTime() + ずらす日数 * DAY)));
  }
  d.baseDate = 新;
  直した++;
  console.log(`  ✓ ${d.name}`);
  console.log(`      ${ずらす日数}日 進めました（${w}曜はそのまま）／ 日付の欄 ${直した欄}個・画面のファイル ${ファイル数}個`);
  if (飛ばした欄.length) console.log(`      進めなかった欄: ${飛ばした欄.join('・')}（生年月日や入社日など）`);
}

if (!checkOnly) {
  writeFileSync(CONF, JSON.stringify(conf, null, 2) + '\n', 'utf8');
  console.log(`\n  直したデモ: ${直した}件`);
  if (報告.length) console.log(`  直さなかったデモ: ${報告.length}件 … ${報告.join(' / ')}`);
  if (直した) console.log(`\n  このあと各デモのフォルダで vercel --prod --yes を実行すると、公開中の画面に反映されます。`);
}
