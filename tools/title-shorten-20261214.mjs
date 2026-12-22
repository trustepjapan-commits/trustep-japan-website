/**
 * ============================================================================
 *  TRUSTEP JAPAN - 検索結果で切られる題名を、35字以内に収める
 *  (tools/title-shorten-20261214.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 * ----------------------------------------------------------------------------
 *  なぜ要るか（2026-12-14 飛田様のご指示：順位データを見て効果の大きい20本から）
 *
 *    検索結果に出る題名は、全角32〜35字ほどで切られます。
 *    それより長いと、後ろが「…」になるか、Googleが勝手に別の文へ
 *    書き換えます。書き換えられると、こちらが伝えたい内容が消えます。
 *
 *    Search Consoleの実測（2026-08-29〜11-28の3か月）で、
 *    「検索結果に出ているのにクリックが0」の語を受けているページのうち、
 *    題名が35字を超えていた21本を選びました。
 *
 *    ★顧問・社外取締役の記事は外しています。
 *      11月30日に説明文を直したばかりで、12月21日にその効果を測ります。
 *      いま題名も変えると、どちらが効いたのか分からなくなるためです。
 *
 *  何をするか
 *    ① <title> を新しい題名に差し替える
 *    ② SNS用の題名（og:title / twitter:title）と、
 *       構造化データの headline も、同じ題名にそろえる
 *       （ただし、もともと題名と別の文を入れているページは、題名だけ直す）
 *    ③ 変える前の題名を tools/title-backup-20261214.json に残す
 *
 *  使い方
 *    node tools/title-shorten-20261214.mjs          … 変えずに、何をするか見る
 *    node tools/title-shorten-20261214.mjs --直す     … 実際に書き換える
 * ============================================================================
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

/* 旧題名から社名の部分を落とした形（SNS用の題名と突き合わせるため） */
const stripBrand = (t) =>
  t.replace(/\s*[|｜]\s*TRUSTEP JAPAN(株式会社)?\s*$/u, '').trim();

/* ファイル → 新しい題名（すべて35字以内。検索される言葉を先頭に置く） */
const PLAN = {
  'blog/2026-11-02-keiei-shikumika-houhou.html':
    '経営の仕組み化とは？仕組みで回る会社をつくる5つの手順と具体例',
  'blog/2026-11-04-eigyo-shikumika.html':
    '営業の仕組み化とは？属人化した営業を標準化する5つの手順',
  'blog/2026-08-21-chatgpt-claude-tsukaiwake.html':
    'ChatGPTとClaudeの使い分け｜業務別の向き不向きを表で比較',
  'blog/2026-09-26-saitei-chingin-hikiage-taiou.html':
    '最低賃金の引き上げ対策｜確認手順と人件費を吸収する打ち手',
  'blog/2026-10-26-system-kaihatsu-hiyou-souba.html':
    'システム開発の費用相場と期間｜中小企業が1/10に抑える進め方',
  'claude-training-lp.html':
    'Claude Code研修（法人向け）｜生成AI研修 全3回・各2日間',
  'top-seller-advance-lp.html':
    'Top Seller Advance｜次世代型営業コンサルティング',
  'fde-lp.html':
    'AI・業務システム開発のFDE支援｜契約前に無料デモ／月額30万円〜',
  'blog/2026-11-22-system-kaihatsu-gekkagaku-erabikata.html':
    'システム開発を月額で頼む｜初期費用0円と一括払いの違い',
  'blog/2026-11-22-it-dounyu-hojokin-2026.html':
    'IT導入補助金【2026年版】使えるツールと申請の流れ｜認定支援機関',
  'blog/2026-09-18-hojokin-koufu-kettei-jisseki-houkoku.html':
    '補助金の交付決定後にやること｜実績報告までの実務の進め方',
  'blog/2026-11-20-system-kaihatsu-oem-toha.html':
    'システム開発のOEMとは｜受託・代理店との違いと売る仕組み',
  'blog/2026-11-22-ibaraki-system-kaihatsu-kaisha.html':
    '茨城県のシステム開発会社17社一覧｜選ぶ前に確かめる5つのこと',
  'blog/2026-11-01-butsuryugyou-hojokin-ai-system-dounyu.html':
    '物流・運送業が補助金でAI・業務システムを導入する方法【2026年版】',
  'blog/2026-11-28-shigoto-wo-shikumi-ni.html':
    '会社の運営を仕組みにする考え方｜その仕事、あなたでなくても回るか',
  'blog/2026-11-28-shikumizukuri-tejun.html':
    '仕組みづくりの手順｜どこから手をつけるか、最初に選ぶ業務の決め方',
  'blog/2026-10-13-jinji-hyoka-seido-tsukurikata.html':
    '中小企業の人事評価制度の作り方｜シンプルな設計手順と運用のコツ',
  'blog/2026-09-01-shikinguri-hyo-tsukurikata.html':
    '黒字なのに月末が不安な理由｜資金繰り表で先回りする',
  'blog/2026-12-01-chusho-shikinguri-hyo.html':
    '資金繰り表の作り方｜利益が出ても金が足りない理由と3ヶ月先の読み方',
  'blog/2026-05-30-ai-jinzai-ikusei-roadmap.html':
    '中小企業のAI人材育成ロードマップ｜採用・育成・定着の3ステップ',
  'blog/2026-10-27-koji-daicho-excel-genkai.html':
    '工事台帳をExcelで管理する限界｜原価を締める前に見る手順',
};

const WRITE = process.argv.includes('--直す');
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const backup = {};
let done = 0;
let skipped = 0;
let overLong = 0;

console.log('');
console.log('  検索結果で切られる題名を、35字以内に収める');
console.log('  ─────────────────────────────────────────');
console.log('');

for (const [file, newTitle] of Object.entries(PLAN)) {
  if (!existsSync(file)) {
    console.log(`  × 見つかりません: ${file}`);
    skipped++;
    continue;
  }
  let s = readFileSync(file, 'utf-8');

  const m = s.match(/<title>([\s\S]*?)<\/title>/);
  if (!m) {
    console.log(`  × 題名がありません: ${file}`);
    skipped++;
    continue;
  }
  const oldTitle = m[1].trim();
  const oldBare = stripBrand(oldTitle);

  if (newTitle.length > 35) {
    console.log(`  ！ 新しい題名が35字を超えています(${newTitle.length}字): ${file}`);
    overLong++;
  }

  backup[file] = { title: oldTitle };

  /* ① 題名 */
  s = s.replace(/<title>[\s\S]*?<\/title>/, `<title>${newTitle}</title>`);

  /* ② SNS用の題名と構造化データ。
        もともと「題名から社名を落とした形」が入っているページだけ、そろえます。
        別の文を意図して入れているページ（fde-lp など）は、題名だけ直します。 */
  const alsoFix = [];
  for (const [label, re] of [
    ['og:title', new RegExp(`(property=["']og:title["']\\s+content=["'])${esc(oldBare)}(["'])`)],
    ['twitter:title', new RegExp(`(name=["']twitter:title["']\\s+content=["'])${esc(oldBare)}(["'])`)],
    ['headline', new RegExp(`(["']headline["']\\s*:\\s*["'])${esc(oldBare)}(["'])`)],
  ]) {
    if (re.test(s)) {
      s = s.replace(re, `$1${newTitle}$2`);
      alsoFix.push(label);
      backup[file][label] = oldBare;
    }
  }

  if (WRITE) writeFileSync(file, s, 'utf-8');
  done++;

  console.log(`  ○ ${file}`);
  console.log(`      前(${oldTitle.length}字): ${oldTitle}`);
  console.log(`      後(${newTitle.length}字): ${newTitle}`);
  if (alsoFix.length) console.log(`      あわせてそろえた: ${alsoFix.join(' / ')}`);
}

console.log('');
console.log(`  直す対象 ${done} 本 / 見送り ${skipped} 本 / 35字超の案 ${overLong} 本`);

if (WRITE) {
  writeFileSync(
    'tools/title-backup-20261214.json',
    JSON.stringify(backup, null, 2),
    'utf-8',
  );
  console.log('  書き換えました。元の題名は tools/title-backup-20261214.json に残しています。');
} else {
  console.log('  ※ まだ書き換えていません。--直す を付けてください。');
}
console.log('');
