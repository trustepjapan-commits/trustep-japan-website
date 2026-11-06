/**
 * ============================================================================
 *  TRUSTEP JAPAN - デモ画面の写しをサイトへ取り込む
 *  (tools/import-demo-shots.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  何をするか:
 *    開発実績サイト（~/Desktop/開発実績LP/shots）にある実際のデモ画面から、
 *    FDEのLPで使うものだけを選んで、軽い形（WebP）に変換して取り込みます。
 *
 *  なぜ変換するか:
 *    元の画像は1枚130〜190KBあり、20枚入れるとページが3MB近くになります。
 *    スマホの通信では表示が遅くなり、問い合わせの前に離脱されます。
 *    WebPへ変換し、表示する大きさに合わせて縮めることで、
 *    見た目を保ったまま1枚20〜60KB程度に収めます。
 *
 *  使い方:
 *    cd ~/Desktop/ホームページ
 *    node tools/import-demo-shots.mjs --dry   # 何を取り込むか確認
 *    node tools/import-demo-shots.mjs         # 実際に取り込む
 *
 *  安全のための決まり:
 *    ・元の画像には一切触らない（読み取りだけ）
 *    ・変換後の大きさを1枚ずつ数えて報告する
 *    ・元ファイルが無いものは飛ばして報告する
 * ============================================================================
 */

import { existsSync, mkdirSync, statSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { homedir } from 'node:os';
import process from 'node:process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const DRY = process.argv.includes('--dry');

const SRC = join(homedir(), 'Desktop', '開発実績LP', 'shots');
const DST = join(ROOT, 'assets', 'images', 'demo');

/* ------------------------------------------------------------------ *
 *  取り込む画像
 *    from  : 元の場所（shots/ の中）
 *    to    : 取り込み後の名前
 *    w     : 表示する最大の横幅（この幅まで縮める）
 *    alt   : 読み上げと検索のための説明文（画像の中身をそのまま書く）
 * ------------------------------------------------------------------ */
const PICKS = [
  /* --- 強みの欄で大きく見せるもの --- */
  { from: '12/04-dashboard.jpg', to: 'demo-kensetsu-dashboard.webp', w: 1280,
    alt: '建設会社向け予実管理システムのダッシュボード画面。当月の売上予算3,000万円、売上見込2,700万円、売上実績2,100万円、予算達成率70%、粗利益630万円、要対応アラート3件などが一覧で表示されている' },
  { from: '99/00-ask.jpg', to: 'demo-ai-knowledge.webp', w: 1280,
    alt: '社内規程をAIが検索して答える画面。「有給休暇は何日前までに申請すればいいですか？」という質問に対し、就業規則第12条と年次有給休暇・特別休暇規程第6条を根拠として示し、該当する条文の箇所が色付きで表示されている' },
  { from: '95/00-takeoff.jpg', to: 'demo-zumen-takeoff.webp', w: 1280,
    alt: '図面から数量を拾い出して見積書を作る画面。図面上の部材を自動で数え、材料ごとの数量と金額が一覧になっている' },
  { from: '07/02-ai.jpg', to: 'demo-ai-meeting.webp', w: 1280,
    alt: '打ち合わせの音声から提案書と見積書を自動で作るAIの画面。会話の内容が整理され、提案の項目と金額が自動で組み立てられている' },

  /* --- 8分野のカード用 --- */
  { from: '83/01.jpg', to: 'card-invoice.webp', w: 720,
    alt: '請求書自動発行システムの画面。請求先ごとの請求状況と入金予定が一覧で表示されている' },
  { from: '08/01-top.jpg', to: 'card-sales.webp', w: 720,
    alt: '営業支援AIシステムのトップ画面。問い合わせの受付状況、提案中の案件、担当者ごとの進捗が表示されている' },
  { from: '07/07-meetings.jpg', to: 'card-meeting.webp', w: 720,
    alt: '打ち合わせ記録の一覧画面。日時・相手・要約・次のアクションが自動で整理されている' },
  { from: '73/01.jpg', to: 'card-reserve.webp', w: 720,
    alt: '予約・顧客・売上管理システムの画面。予約状況がカレンダーと一覧で表示されている' },
  { from: '86/01.jpg', to: 'card-chat.webp', w: 720,
    alt: 'Webサイトに設置する自動応答チャットボットの管理画面。質問と回答の履歴、対応状況が表示されている' },
  { from: '101/01.jpg', to: 'card-excel.webp', w: 720,
    alt: 'Excel・CSVの手作業集計を自動化するシステムの画面。取り込んだファイルから集計結果が自動で作られている' },
  { from: '59/01-dashboard.jpg', to: 'card-construction.webp', w: 720,
    alt: '建設業の統合案件管理システムのダッシュボード。案件ごとの進捗・原価・利益が一覧で表示されている' },
  { from: '91/01.jpg', to: 'card-realestate.webp', w: 720,
    alt: '賃貸管理システムの画面。物件ごとの入居状況、家賃の入金消込、滞納状況が表示されている' },

  /* --- 開発実績3件 --- */
  { from: '12/03-budgets.jpg', to: 'case-kensetsu.webp', w: 880,
    alt: '建設会社向け予実管理システムの予算管理画面。案件ごとの売上予定・原価・粗利が一覧で管理されている' },
  { from: '53/01-dashboard.jpg', to: 'case-hoken.webp', w: 880,
    alt: '保険代理店向け営業・顧客管理システムのダッシュボード。顧客数、契約件数、更新予定、手数料の状況が表示されている' },
  { from: '08/02-activities.jpg', to: 'case-shosha.webp', w: 880,
    alt: '販促品商社向け営業支援AIシステムの活動履歴画面。問い合わせから提案・見積・フォローまでの対応履歴が時系列で並んでいる' }
];

/* ------------------------------------------------------------------ *
 *  変換
 *  sips で横幅を縮めてから、cwebp で WebP にします。
 *  どちらも macOS と Homebrew に入っている道具です。
 * ------------------------------------------------------------------ */
function convert(src, dst, width) {
  const tmp = join(DST, '.tmp-resize.jpg');
  /* 1) 横幅を縮める（縦は比率を保って自動）*/
  execFileSync('sips', ['--resampleWidth', String(width), src, '--out', tmp], { stdio: 'pipe' });
  /* 2) WebP にする。-q 82 は、見た目の劣化が分かりにくく容量が大きく減る値 */
  execFileSync('cwebp', ['-q', '82', '-m', '6', '-quiet', tmp, '-o', dst], { stdio: 'pipe' });
  try { execFileSync('rm', ['-f', tmp]); } catch (e) { /* 消せなくても進む */ }
}

/* ------------------------------------------------------------------ *
 *  実行
 * ------------------------------------------------------------------ */
if (!existsSync(SRC)) {
  console.log(`  元の画像が見つかりません: ${SRC}`);
  console.log('  開発実績LPのフォルダが別の場所にある場合は、このファイルの SRC を直してください。');
  process.exit(1);
}
if (!DRY && !existsSync(DST)) mkdirSync(DST, { recursive: true });

const done = [];
const missing = [];
let beforeTotal = 0;
let afterTotal = 0;

for (const p of PICKS) {
  const src = join(SRC, p.from);
  if (!existsSync(src)) { missing.push(p.from); continue; }
  const before = statSync(src).size;
  beforeTotal += before;

  if (DRY) {
    done.push({ ...p, before, after: null });
    continue;
  }

  const dst = join(DST, p.to);
  try {
    convert(src, dst, p.w);
  } catch (e) {
    missing.push(`${p.from}（変換できませんでした: ${String(e.message).split('\n')[0]}）`);
    continue;
  }
  const after = statSync(dst).size;
  afterTotal += after;
  done.push({ ...p, before, after });
}

/* 差し込む側が使えるよう、説明文つきの一覧を書き出す */
if (!DRY && done.length) {
  const manifest = Object.fromEntries(
    done.map((d) => [d.to.replace(/\.webp$/, ''), { file: '/assets/images/demo/' + d.to, alt: d.alt, w: d.w }])
  );
  writeFileSync(join(__dirname, 'demo-shots.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');
}

const kb = (n) => Math.round(n / 1024) + 'KB';

console.log(DRY ? '  【確認のみ・取り込んでいません】\n' : '');
console.log(`  取り込んだ画像: ${done.length}枚`);
for (const d of done) {
  const line = DRY
    ? `    ・${d.to.padEnd(30)} 元 ${kb(d.before)}`
    : `    ・${d.to.padEnd(30)} ${kb(d.before)} → ${kb(d.after)}`;
  console.log(line);
}
if (!DRY) {
  console.log(`\n  合計: ${kb(beforeTotal)} → ${kb(afterTotal)}（${Math.round((1 - afterTotal / beforeTotal) * 100)}% 削減）`);
  console.log(`  説明文つきの一覧: tools/demo-shots.json`);
}
if (missing.length) {
  console.log('\n  取り込めなかったもの:');
  missing.forEach((m) => console.log(`    ・${m}`));
}
