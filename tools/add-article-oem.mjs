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

const OEM_PAGE = '/fde-oem-lp.html';
const MARK = '<!-- oem-invite -->';          /* 入っているかどうかの目印 */
const ANCHOR = '<footer class="site-footer">'; /* この直前に差し込む */

/* ------------------------------------------------------------------ *
 *  差し込む部品
 *  ★言葉づかいは fde-oem-lp.html と合わせてある。
 *    「当社の名前はお客様の前に出しません」「全国47都道府県」
 *    「初期費用・加盟金は0円」「1案件から」は、あちらにも同じ形で書いてある。
 *  ★ここに率や金額（◯％・◯万円・◯割）を書かないこと。下で機械が止める。
 * ------------------------------------------------------------------ */
const BLOCK = `${MARK}
<section id="oem-invite" style="background:#f6f8fb;border-top:1px solid #e3e9f0;padding:56px 20px;">
  <div style="max-width:1024px;margin:0 auto;">
    <p style="font-family:Georgia,'Times New Roman',serif;font-size:12px;letter-spacing:.18em;color:#b8963e;margin:0 0 10px;">OEM</p>
    <h2 style="font-size:26px;font-weight:900;color:#1a2f5e;line-height:1.5;margin:0 0 16px;">お客様に、御社の名前でシステムを届けたい会社様へ</h2>
    <p style="font-size:15px;color:#44525f;line-height:2;margin:0 0 20px;">
      当社が開発するAI業務システムを、<b style="color:#1a2f5e;">御社の名前でお客様にご提供いただけます</b>。OEM提供と呼んでいます。
      お客様とのご契約・ご請求は御社の名前で進み、当社の名前はお客様の前に出しません。
      設計・開発・納品後の保守は当社が裏側で担当しますので、社内に技術者を置いていただく必要はありません。
      初期費用・加盟金は0円、1案件からお請けし、最低件数もありません。
      全国47都道府県に対応し、やり取りはオンラインで完結します。
    </p>
    <p style="margin:0;">
      <a href="${OEM_PAGE}" style="display:inline-block;background:#b8963e;color:#fff;font-size:15px;font-weight:700;text-decoration:none;padding:15px 30px;border-radius:7px;">AI OEM提供について詳しく見る →</a>
    </p>
    <p style="font-size:12px;color:#9aa7b4;line-height:1.9;margin:16px 0 0;">
      ※ お取引の条件は、お打ち合わせの場で個別にお伝えしています。ご登録や費用は一切かかりません。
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
if (!existsSync(join(ROOT, OEM_PAGE.replace(/^\//, '')))) {
  fatal.push(`リンク先がありません: ${OEM_PAGE}`);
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

  const at = html.indexOf(ANCHOR);
  if (at < 0) {
    skipped.push(`${name}（差し込む場所「${ANCHOR}」が見つかりません）`);
    missing.push(name);
    continue;
  }

  missing.push(name);

  if (CHECK) continue;

  if (DRY) {
    console.log(`  （予定）blog/${name}`);
    added++;
    continue;
  }

  if (!existsSync(BACKUP)) mkdirSync(BACKUP, { recursive: true });
  copyFileSync(path, join(BACKUP, name));

  const next = html.slice(0, at) + BLOCK + html.slice(at);

  /* 書いたものを読み返して、足した以外が変わっていないことを確かめる */
  if (next.replace(BLOCK, '') !== html) {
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
