/**
 * ============================================================================
 *  TRUSTEP JAPAN - FDE LP を短くして、フォームを上に持ってくる
 *  (tools/reorder-fde-lp.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 * ----------------------------------------------------------------------------
 *  何をするか:
 *    1) 「開発実績」と「相談フォーム」を、3つの強みの直後へ移す
 *       （スマホで29.8画面下だったフォームが、3画面目に来る）
 *    2) 「FDEとは」「なぜ今」「他との違い」を折りたたむ
 *       （内容は消さない。押せば開く）
 *    3) ページの最後に、フォームへ戻る相談ボタンを置く
 *
 *  安全のための決まり:
 *    ・実行前に控え（.bak-reorder）を残す
 *    ・すでに並べ替え済みなら何もしない（何度実行しても同じ結果）
 *    ・節が見つからないときは、触らずに中止して理由を出す
 * ============================================================================
 */

import { readFileSync, writeFileSync, existsSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const FILE = join(__dirname, '..', 'fde-lp.html');

let html = readFileSync(FILE, 'utf8');

if (html.includes('data-reordered="1"')) {
  console.log('  すでに並べ替え済みです（変更なし）');
  process.exit(0);
}

/** <section id="X" ...> から対応する </section> までを取り出す（入れ子も数える） */
function cutSection(src, id) {
  const startRe = new RegExp(`<section[^>]*id="${id}"[^>]*>`);
  const m = startRe.exec(src);
  if (!m) return null;
  const start = m.index;
  let depth = 0, i = start;
  const openRe = /<section\b/g, closeRe = /<\/section>/g;
  // 開始タグ・終了タグの位置を順に走査して、対応する終わりを探す
  const tags = [];
  let t;
  openRe.lastIndex = start; closeRe.lastIndex = start;
  const sub = src.slice(start);
  const tagRe = /<section\b|<\/section>/g;
  while ((t = tagRe.exec(sub)) !== null) {
    tags.push({ i: start + t.index, open: t[0] === '<section' });
  }
  for (const tag of tags) {
    depth += tag.open ? 1 : -1;
    if (depth === 0) {
      const end = tag.i + '</section>'.length;
      return { block: src.slice(start, end), before: src.slice(0, start), after: src.slice(end) };
    }
  }
  return null;
}

/* ------------------------------------------------------------------ *
 *  1) 実績とフォームを切り出す
 * ------------------------------------------------------------------ */
const cutContact = cutSection(html, 'contact');
if (!cutContact) { console.error('  相談フォームの節が見つかりません。中止します。'); process.exit(1); }
html = cutContact.before + cutContact.after;

const cutVoice = cutSection(html, 'voice');
if (!cutVoice) { console.error('  開発実績の節が見つかりません。中止します。'); process.exit(1); }
html = cutVoice.before + cutVoice.after;

/* ------------------------------------------------------------------ *
 *  2) 3つの強みの直後に差し込む
 * ------------------------------------------------------------------ */
const strengthEnd = (() => {
  const c = cutSection(html, 'strength');
  if (!c) return null;
  return c.before.length + c.block.length;
})();
if (strengthEnd === null) { console.error('  3つの強みの節が見つかりません。中止します。'); process.exit(1); }

html = html.slice(0, strengthEnd)
  + '\n\n' + cutVoice.block
  + '\n\n' + cutContact.block
  + html.slice(strengthEnd);

/* ------------------------------------------------------------------ *
 *  3) 説明の3節を折りたたむ（内容は消さない）
 * ------------------------------------------------------------------ */
const foldIds = ['definition', 'problem', 'compare'];
const folded = [];
for (const id of foldIds) {
  const c = cutSection(html, id);
  if (!c) continue;
  folded.push(c.block);
  html = c.before + c.after;
}

if (folded.length) {
  const details = `
    <!-- 詳しい説明（初めは閉じておき、押すと開く） -->
    <section id="about-fde" class="tj-sec tj-sec--soft">
      <div class="tj-wrap">
        <details class="tj-more">
          <summary>
            <span class="tj-more-main">FDEという働き方について、詳しく読む</span>
            <span class="tj-more-sub">「FDEとは何か」「なぜ今これが必要か」「AI研修・一般的な受託開発との違い」の3項目</span>
          </summary>
          <div class="tj-more-body">
${folded.join('\n')}
          </div>
        </details>
      </div>
    </section>
`;
  /* 業種から探すの直前に置く（読み物として後ろに回す） */
  const indPos = html.indexOf('<section id="industries"');
  if (indPos > -1) {
    html = html.slice(0, indPos) + details + '\n' + html.slice(indPos);
  } else {
    html = html.replace('<footer', details + '\n<footer');
  }
}

/* ------------------------------------------------------------------ *
 *  4) 末尾に、フォームへ戻る相談ボタンを置く
 * ------------------------------------------------------------------ */
const closing = `
    <!-- 最後にもう一度、相談への入口 -->
    <section class="tj-sec tj-sec--tint" id="closing-cta">
      <div class="tj-wrap tj-wrap--narrow" style="text-align:center;">
        <p class="tj-eyebrow">Let's Talk</p>
        <h2 class="tj-h2">その"止まっているもの"、<br />一緒に動かしませんか。</h2>
        <p class="tj-lead" style="margin:0 auto 26px;">
          30分のご相談で御社の業務を伺い、次のお打ち合わせで御社専用のデモ画面をお見せします。
          ご相談・お見積り・デモのご提示まで無料です。その場でのご契約はお願いしません。
        </p>
        <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">
          <a class="tj-btn tj-btn--gold" href="#contact" data-tj-jump>日程を選んで相談する →</a>
          <a class="tj-btn tj-btn--outline" href="tel:0368695250">☎ 03-6869-5250（平日9:00〜18:00）</a>
        </div>
      </div>
    </section>
`;
html = html.replace('<footer', closing + '\n<footer');

/* 並べ替え済みの印 */
html = html.replace('<body', '<body data-reordered="1"');

const bak = FILE + '.bak-reorder';
if (!existsSync(bak)) copyFileSync(FILE, bak);
writeFileSync(FILE, html, 'utf8');

console.log('  ✓ 開発実績とフォームを、3つの強みの直後へ移しました');
console.log(`  ✓ 説明の${folded.length}節を折りたたみました（内容は残っています）`);
console.log('  ✓ ページ末尾に相談ボタンを置きました');
console.log('  控え: fde-lp.html.bak-reorder');
