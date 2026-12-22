/**
 * ============================================================================
 *  TRUSTEP JAPAN - 記事の一番下に「OEM提供」のご案内を入れる
 *  (tools/add-article-oem.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  何をするか:
 *    blog/ の記事それぞれの、フッターのすぐ上に、OEM提供のご案内を1区画だけ足す。
 *    記事の本文には一切触らない。足すだけ。
 *
 *  なぜ記事に入れるか:
 *    記事は検索から人が来る入口なのに、OEMページへの出口が無かった。
 *    その業種のお客様を多く持っている会社様（専門商社・業界に強いベンダー・
 *    士業法人）は、補助金や業務改善の記事から入ってくることが多い。
 *
 *  なぜフッターの直前なのか:
 *    記事の読み手は「自社で使いたい会社」で、OEMの読み手は別人。
 *    本文や相談フォームより前に置くと、自社で使うつもりで来た方が
 *    「売る話か」と離れてしまう。全部を読み終えた一番下に置く。
 *
 *  ★2026-12-01：2つ（OEM・GROW）から3つ（FDE・OEM・GROW）に変えた
 *    もとは「御社の商材にしませんか」というパートナー向けだけの区画で、
 *    大元のサービスであるFDEへの出口がありませんでした。
 *    実際、記事122本のうち22本にはFDEのページへのリンクが1つも無く、
 *    残りも本文の途中に紛れている状態でした。
 *
 *    上の「読み手が別人」という考え方は変えていません。むしろ3つを
 *    並べることで、読んでいる方が自分の立場を選べるようにしています。
 *      ① 自社で使いたい → FDE（いちばん上に置く）
 *      ② 自社の名前で売りたい → AI OEM
 *      ③ 自分の事業にしたい → TRUSTEP GROW
 *    自社で使うつもりで来た方の目に、最初に入るのが①になります。
 *
 *    この変更にともない、目印を partner-invite-v3 に変えました。
 *    古い2つ版（partner-invite）と、さらに古いOEM単独版（oem-invite）は、
 *    見つけたら外して新しい区画に入れ替えます。
 *
 *  ★見た目を自前で持っている理由:
 *    記事には2つの形があり、industry.css を読む記事（109本）と
 *    読まない記事（13本・2026-11-20以降の新しい形）が混ざっている。
 *    どちらでも同じに見えるよう、この区画の見た目はここに書いてある。
 *    他の作業窓が CSS を入れ替えても、この区画は崩れない。
 *
 *  ★紹介料の率・金額・計算例は書かないこと（OEM・紹介代理店・比較と同じ約束）。
 *    条件はお打ち合わせの場でお伝えする。下の点検で機械が止める。
 *
 *  使い方:
 *    cd ~/Desktop/ホームページ
 *    node tools/add-article-oem.mjs --dry     # 何をするかだけ見る（書き換えない）
 *    node tools/add-article-oem.mjs           # 実際に足す
 *    node tools/add-article-oem.mjs --check   # 足りない記事があれば終了コード1
 *
 *  安全のための決まり:
 *    ・すでに入っている記事は触らない（何度実行しても同じ結果になる）
 *    ・控えは tools/.backups/article-oem/ に残す
 *      ★blog/ の中に置かない。2026-11-29 に blog/ 内の控え(.bak-faq)が
 *        別の片付けで消えた。記事と同じ場所に控えを置かないこと。
 *    ・差し込む場所（フッター）が見つからない記事は、触らずに飛ばして報告する
 * ============================================================================
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync, readdirSync } from 'node:fs';
import { dirname, join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const BLOG = join(ROOT, 'blog');
const BACKUP = join(__dirname, '.backups', 'article-oem');

const DRY = process.argv.includes('--dry');
const CHECK = process.argv.includes('--check');

const FDE_PAGE = '/fde-lp.html';
const OEM_PAGE = '/fde-oem-lp.html';
const GROW_PAGE = '/grow/';
const MARK = '<!-- partner-invite-v3 -->';     /* いまの版（FDE・OEM・GROWの3つ）の目印 */
/* 古い版の目印。見つけたら、その区画ごと外して新しい区画に入れ替える。
   新しい順に並べること（後ろのものほど古い）。 */
const OLD_MARKS = [
  { mark: '<!-- partner-invite -->', box: /<!-- partner-invite -->[\s\S]*?<\/section>\n*/, name: '2つ版' },
  { mark: '<!-- oem-invite -->', box: /<!-- oem-invite -->[\s\S]*?<\/section>\n*/, name: 'OEM単独版' }
];
const ANCHOR = '<footer class="site-footer">'; /* この直前に差し込む */

/* ------------------------------------------------------------------ *
 *  差し込む部品（AI OEM と TRUSTEP GROW の2つの出口）
 *  ★言葉づかいは fde-oem-lp.html / grow/ と合わせてある。
 *    「当社の名前はお客様の前に出しません」「全国47都道府県」
 *    「初期費用・加盟金は0円」「1案件から」は、あちらにも同じ形で書いてある。
 *  ★ここに率や金額（◯％・◯万円・◯割）を書かないこと。下で機械が止める。
 *    GROWのロイヤリティの率や加盟の金額は、ここにも本番にも出さない約束。
 * ------------------------------------------------------------------ */
const BLOCK = `${MARK}
<section id="partner-invite" style="background:#f6f8fb;border-top:1px solid #e3e9f0;padding:56px 20px;">
  <div style="max-width:1024px;margin:0 auto;">
    <p style="font-family:Georgia,'Times New Roman',serif;font-size:12px;letter-spacing:.18em;color:#b8963e;margin:0 0 10px;">SERVICE</p>
    <h2 style="font-size:26px;font-weight:900;color:#1a2f5e;line-height:1.5;margin:0 0 16px;">当社との関わり方は、3つあります</h2>
    <p style="font-size:15px;color:#44525f;line-height:2;margin:0 0 24px;">
      当社が開発するAI業務システムには、御社で使っていただく形と、御社側で扱っていただく形があります。設計・開発・納品後の保守はいずれも当社が担当するため、社内に技術者を置いていただく必要はありません。
    </p>
    <div style="display:flex;flex-wrap:wrap;gap:16px;">
      <div style="flex:1 1 280px;background:#fff;border:2px solid #b8963e;border-radius:8px;padding:24px;">
        <p style="font-size:13px;font-weight:700;color:#b8963e;margin:0 0 8px;">次世代型FDE（システム開発から社内定着まで）</p>
        <p style="font-size:15px;color:#44525f;line-height:1.9;margin:0 0 16px;"><b style="color:#1a2f5e;">御社の業務システムを当社が作り、社員の方が使いこなせるまで支える形</b>です。月額制で、初期費用と着手金は0円。動く画面を見ながら決めるので、要望を文章にできる担当者がいなくても進められます。</p>
        <p style="margin:0;"><a href="${FDE_PAGE}" style="display:inline-block;background:#b8963e;color:#fff;font-size:14px;font-weight:700;text-decoration:none;padding:13px 24px;border-radius:7px;">FDEについて見る →</a></p>
      </div>
      <div style="flex:1 1 280px;background:#fff;border:1px solid #e3e9f0;border-radius:8px;padding:24px;">
        <p style="font-size:13px;font-weight:700;color:#b8963e;margin:0 0 8px;">AI OEM提供</p>
        <p style="font-size:15px;color:#44525f;line-height:1.9;margin:0 0 16px;"><b style="color:#1a2f5e;">御社の名前でお客様にご提供いただく形</b>です。当社の名前はお客様の前に出しません。初期費用・加盟金は0円、1案件からお請けします。</p>
        <p style="margin:0;"><a href="${OEM_PAGE}" style="display:inline-block;background:#1a2f5e;color:#fff;font-size:14px;font-weight:700;text-decoration:none;padding:13px 24px;border-radius:7px;">AI OEM提供について見る →</a></p>
      </div>
      <div style="flex:1 1 280px;background:#fff;border:1px solid #e3e9f0;border-radius:8px;padding:24px;">
        <p style="font-size:13px;font-weight:700;color:#b8963e;margin:0 0 8px;">TRUSTEP GROW（加盟）</p>
        <p style="font-size:15px;color:#44525f;line-height:1.9;margin:0 0 16px;"><b style="color:#1a2f5e;">加盟して、FDE支援を自分の事業として始める形</b>です。当社の看板も使えます。システムの構築は本部（当社）が担い、提案資料や契約書のひな形もご用意します。</p>
        <p style="margin:0;"><a href="${GROW_PAGE}" style="display:inline-block;background:#1a2f5e;color:#fff;font-size:14px;font-weight:700;text-decoration:none;padding:13px 24px;border-radius:7px;">TRUSTEP GROW について見る →</a></p>
      </div>
    </div>
    <p style="font-size:12px;color:#9aa7b4;line-height:1.9;margin:20px 0 0;">
      ※ ご費用・お取引や加盟の条件は、お打ち合わせの場で個別にお伝えしています。ご登録や費用は一切かかりません。全国47都道府県に対応し、やり取りはオンラインで完結します。
    </p>
  </div>
</section>

`;

/* ------------------------------------------------------------------ *
 *  書く前の点検（部品そのものを調べる）
 * ------------------------------------------------------------------ */
const MONEY_NG = [
  { re: /\d{1,3}\s*[%％]/, why: '割合（％）' },
  { re: /\d+\s*万円/, why: '金額（万円）' },
  { re: /\d+\s*割(?!合)/, why: '割合（〜割）' }
];

const fatal = [];
for (const [page, file] of [[FDE_PAGE, 'fde-lp.html'], [OEM_PAGE, 'fde-oem-lp.html'], [GROW_PAGE, 'grow/index.html']]) {
  if (!existsSync(join(ROOT, file))) fatal.push(`リンク先がありません: ${page}`);
}
for (const g of MONEY_NG) {
  const hit = BLOCK.match(g.re);
  if (hit) fatal.push(`差し込む文に${g.why}が入っています（「${hit[0]}」）。条件はお打ち合わせの場でお伝えする約束です`);
}
/* タグの開き閉じが合っているか（壊れた断片を122本に配らないため） */
for (const t of ['section', 'div', 'h2', 'a']) {
  const open = (BLOCK.match(new RegExp(`<${t}[\\s>]`, 'g')) || []).length;
  const close = (BLOCK.match(new RegExp(`</${t}>`, 'g')) || []).length;
  if (open !== close) fatal.push(`差し込む文の <${t}> が ${open}個 / </${t}> が ${close}個 で合っていません`);
}
if (fatal.length) {
  console.error('\n  ✗ 差し込む文に問題があります。1本も触っていません。\n');
  for (const m of fatal) console.error(`    ・${m}`);
  console.error('');
  process.exit(1);
}

/* ------------------------------------------------------------------ *
 *  記事を1本ずつ見る
 * ------------------------------------------------------------------ */
const files = readdirSync(BLOG)
  .filter((n) => n.endsWith('.html') && !n.includes('.bak'))
  .sort();

let added = 0;
let already = 0;
const skipped = [];
const missing = [];

for (const name of files) {
  const path = join(BLOG, name);
  const html = readFileSync(path, 'utf8');

  if (html.includes(MARK)) {
    already++;
    continue;
  }

  /* 古い版の区画が入っていれば、外してから新しい区画に入れ替える。
     古い版は順に全部見る（2つ版とOEM単独版が両方残っている記事があり得るため）。 */
  let base = html;
  const replaced = [];
  for (const old of OLD_MARKS) {
    if (base.includes(old.mark)) { base = base.replace(old.box, ''); replaced.push(old.name); }
  }
  const hadOld = replaced.length > 0;

  const at = base.indexOf(ANCHOR);
  if (at < 0) {
    skipped.push(`${name}（差し込む場所「${ANCHOR}」が見つかりません）`);
    missing.push(name);
    continue;
  }

  missing.push(name);

  if (CHECK) continue;

  if (DRY) {
    console.log(`  （予定）blog/${name}${hadOld ? `（${replaced.join('・')}を入れ替え）` : ''}`);
    added++;
    continue;
  }

  if (!existsSync(BACKUP)) mkdirSync(BACKUP, { recursive: true });
  copyFileSync(path, join(BACKUP, name));

  const next = base.slice(0, at) + BLOCK + base.slice(at);

  /* 書いたものを読み返して、足した以外が変わっていないことを確かめる */
  if (next.replace(BLOCK, '') !== base) {
    skipped.push(`${name}（足す以外のところが変わってしまったため、書き込みを中止しました）`);
    continue;
  }

  writeFileSync(path, next, 'utf8');
  console.log(`  ✓ blog/${name}`);
  added++;
}

/* ------------------------------------------------------------------ *
 *  結果
 * ------------------------------------------------------------------ */
console.log('');
if (CHECK) {
  if (missing.length) {
    console.error(`  ✗ OEMのご案内が入っていない記事が ${missing.length} 本あります。`);
    for (const m of missing.slice(0, 10)) console.error(`    ・blog/${m}`);
    if (missing.length > 10) console.error(`    ・ほか ${missing.length - 10} 本`);
    console.error('');
    console.error('    直し方: node tools/add-article-oem.mjs');
    console.error('');
    process.exit(1);
  }
  console.log(`  OEMのご案内の点検: 問題なし（記事 ${files.length} 本すべてに入っています）`);
  process.exit(0);
}

console.log(`  足した: ${added}本 ／ もともと入っていた: ${already}本 ／ 全 ${files.length}本`);
if (!DRY && added) console.log(`  控え: ${BACKUP.replace(ROOT + '/', '')}`);
if (skipped.length) {
  console.log('');
  console.log(`  ▲ 触らずに飛ばした記事: ${skipped.length}本`);
  for (const s of skipped) console.log(`    ・${s}`);
}
console.log('');
