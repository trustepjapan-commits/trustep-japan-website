/**
 * ============================================================================
 *  TRUSTEP JAPAN - 建設業向け研修ページの申し込み導線を直す
 *  (tools/fix-construction-apply.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  直す前の状態（本番の画面で実測）:
 *    ・フォームはページの 95% の位置（23,875px のうち 22,575px）にあった
 *    ・id="contact" がページ内に2つあり、画面下の固定ボタンを押すと
 *      フォームではなく、その2,458px 手前の締めの見出しに飛んでいた
 *    ・フォームの文面が「業務システム開発のご相談」になっており、
 *      研修の申し込みページの中身と合っていなかった
 *
 *  何をするか:
 *    1. フォームの id を apply に変え、ページ内で重複しないようにする
 *    2. フォームを「募集要項」の直後まで引き上げる
 *    3. 文面・選択肢を研修の申し込み向けに差し替える
 *    4. 希望日時の欄を足す（メールの往復を減らすため）
 *    5. 固定ボタン・ナビ・締めのボタンの行き先をフォームに合わせる
 *
 *  使い方:
 *    cd ~/Desktop/ホームページ
 *    node tools/fix-construction-apply.mjs --dry   # 確認だけ（書き換えない）
 *    node tools/fix-construction-apply.mjs         # 実際に書き換える
 *
 *  安全のための決まり:
 *    ・書き換える前に控え（.bak-apply-form）を残す
 *    ・すでに直っているときは何もしない（何度実行しても同じ結果になる）
 *    ・置き換える文字列が1つも見つからなければ、そこで止めて報告する
 * ============================================================================
 */

import { readFileSync, writeFileSync, existsSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const DRY = process.argv.includes('--dry');
const FILE = join(ROOT, 'aix-program-construction.html');

const log = [];
const problems = [];

/* 置き換えを1件行う。見つからなければ記録して先へ進む */
function sub(s, from, to, label) {
  const n = s.split(from).length - 1;
  if (n === 0) {
    problems.push(`${label}: 置き換え元が見つかりません`);
    return s;
  }
  log.push(`${label}（${n}件）`);
  return s.split(from).join(to);
}

let s = readFileSync(FILE, 'utf8');

if (s.includes('id="apply"')) {
  console.log('  すでに直っています（変更なし）');
  process.exit(0);
}

const before = s;

/* ------------------------------------------------------------------ *
 *  1. フォームの塊を切り出す
 * ------------------------------------------------------------------ */
const START = '<!-- 相談フォーム -->';
const END = '\n</section>\n\n<footer>';

const i = s.indexOf(START);
const j = s.indexOf(END, i);
if (i < 0 || j < 0) {
  console.log('  フォームの範囲が特定できませんでした。中断します。');
  process.exit(1);
}

let form = s.slice(i, j) + '\n</section>\n';
s = s.slice(0, i) + '<footer>' + s.slice(j + END.length);
log.push('フォームを本文末から切り出した');

/* ------------------------------------------------------------------ *
 *  2. フォームの中身を研修の申し込み向けに直す
 * ------------------------------------------------------------------ */
form = sub(form, '<section class="tjf-sec" id="contact">', '<section class="tjf-sec" id="apply">', 'フォームの id を apply に変更');

form = sub(
  form,
  '      <p class="tj-eyebrow">Contact</p>\n      <h2>その手間、システムで減らせるかもしれません。<br>まず30分だけ聞かせてください。</h2>',
  '      <p class="tj-eyebrow">Application</p>\n      <h2>受講のお申し込み・ご相談は、<br>このページからお送りいただけます。</h2>',
  '見出しを研修向けに変更'
);

form = sub(
  form,
  `      <p>
        社内にシステム開発のプロのエンジニアがいます。「何を作るべきか分からない」段階で構いません。
        いま手間がかかっている業務を伺い、システムにできるところ・しなくてよいところを一緒に整理します。
      </p>
      <ul>
        <li>ご相談・お見積り・デモ画面のご提示まで無料です</li>
        <li>全国オンライン対応。訪問は必要なときだけです</li>
        <li>ご返信は原則1営業日以内です</li>
        <li>その場でのご契約をお願いすることはありません</li>
      </ul>`,
  `      <p>
        「まず内容を詳しく聞きたい」「何人から受けられるのか知りたい」という段階で構いません。
        受講をお決めになる前のご相談だけでも承っております。研修の内容・日程・費用・助成金の使い方をご案内します。
      </p>
      <ul>
        <li>ご相談・お見積り・カリキュラムのご提示まで無料です</li>
        <li>全国オンライン対応。貴社でのご受講も承ります</li>
        <li>ご返信は原則1営業日以内です</li>
        <li>その場でのお申し込みをお願いすることはありません</li>
        <li>人材開発支援助成金の申請手続きについてもご相談いただけます</li>
      </ul>`,
  '説明文を研修向けに変更'
);

form = sub(
  form,
  '<h3 class="tjf-box-head">無料相談のお申し込み</h3>',
  '<h3 class="tjf-box-head">受講のお申し込み・無料相談</h3>',
  'フォームの見出しを変更'
);

form = sub(form, 'value="system-dev"', 'value="training-construction"', 'お問い合わせ種別を研修に変更');

/* 選択肢（チップ）を研修向けに入れ替える */
const OLD_CHIPS = `            <button type="button" data-tj-chip="何を作るべきか相談したい" aria-pressed="false">何を作るべきか相談したい</button>
            <button type="button" data-tj-chip="費用と期間を知りたい" aria-pressed="false">費用と期間を知りたい</button>
            <button type="button" data-tj-chip="Excelの手作業をやめたい" aria-pressed="false">Excelの手作業をやめたい</button>
            <button type="button" data-tj-chip="既存システムとつなげたい" aria-pressed="false">既存システムとつなげたい</button>
            <button type="button" data-tj-chip="まずデモを見たい" aria-pressed="false">まずデモを見たい</button>
            <button type="button" data-tj-chip="補助金を使いたい" aria-pressed="false">補助金を使いたい</button>`;

const NEW_CHIPS = `            <button type="button" data-tj-chip="まず研修の内容を詳しく聞きたい" aria-pressed="false">まず内容を詳しく聞きたい</button>
            <button type="button" data-tj-chip="費用と日程を知りたい" aria-pressed="false">費用と日程を知りたい</button>
            <button type="button" data-tj-chip="人材開発支援助成金を使いたい" aria-pressed="false">助成金を使いたい</button>
            <button type="button" data-tj-chip="オンラインで受講したい" aria-pressed="false">オンラインで受講したい</button>
            <button type="button" data-tj-chip="自社の書類に合わせてほしい" aria-pressed="false">自社の書類に合わせてほしい</button>
            <button type="button" data-tj-chip="一部の段階だけ受講したい" aria-pressed="false">一部の段階だけ受けたい</button>`;

form = sub(form, OLD_CHIPS, NEW_CHIPS, 'ご相談内容の選択肢を研修向けに変更');

form = sub(
  form,
  'placeholder="例）毎月の集計をExcelで手作業しています。担当者しか分からない状態で、休まれると止まります。何から手を付けるべきか相談したいです。"',
  'placeholder="例）施工管理3名での受講を検討しています。積算と試験成績書の作成に時間がかかっており、基礎編だけ先に受けることは可能でしょうか。助成金が使えるかも知りたいです。"',
  'ご相談内容の記入例を研修向けに変更'
);

form = sub(
  form,
  '<label for="tjf_lp_aix_program_construction-message">ご相談内容',
  '<label for="tjf_lp_aix_program_construction-message">ご相談内容・ご受講予定の人数',
  'ご相談内容の見出しに人数を追記'
);

/* 希望日時の欄を足す（FDEページと同じ作り） */
const TIME_OPTS = `                      <option value="">選択してください</option>
                      <option value="午前（9:00〜12:00）">午前（9:00〜12:00）</option>
                      <option value="午後前半（13:00〜15:00）">午後前半（13:00〜15:00）</option>
                      <option value="午後後半（15:00〜18:00）">午後後半（15:00〜18:00）</option>
                      <option value="18時以降">18時以降</option>
                      <option value="いつでも可">いつでも可</option>`;

const SCHED = `
          <!-- 日程をここで決めてしまう（メールの往復をなくす） -->
          <div class="tjf-sched">
            <p class="tjf-sched-head">オンライン説明のご希望日時<span class="tjf-opt">任意</span></p>
            <p class="tjf-sched-note">ご記入いただくと、<b>1往復でお打ち合わせが決まります</b>。30分のオンライン（Google Meet 等）で、カリキュラムと日程をご説明します。空欄の場合は、こちらから候補日をご返信します。</p>
            <div class="tjf-row">
              <div class="tjf-field" data-tj-field>
                <label for="aixc-date1">第1希望日</label>
                <input type="date" id="aixc-date1" name="date1" />
              </div>
              <div class="tjf-field" data-tj-field>
                <label for="aixc-time1">時間帯</label>
                <select id="aixc-time1" name="time1">
${TIME_OPTS}
                </select>
              </div>
            </div>
            <div class="tjf-row">
              <div class="tjf-field" data-tj-field>
                <label for="aixc-date2">第2希望日</label>
                <input type="date" id="aixc-date2" name="date2" />
              </div>
              <div class="tjf-field" data-tj-field>
                <label for="aixc-time2">時間帯</label>
                <select id="aixc-time2" name="time2">
${TIME_OPTS}
                </select>
              </div>
            </div>
          </div>

`;

form = sub(
  form,
  '\n          <button type="submit" class="tj-btn tj-btn--gold tj-btn--lg" data-tj-submit>無料で相談する（30秒）</button>',
  SCHED + '          <button type="submit" class="tj-btn tj-btn--gold tj-btn--lg" data-tj-submit>この内容で申し込む・相談する</button>',
  '希望日時の欄を追加し、送信ボタンの文言を変更'
);

/* ------------------------------------------------------------------ *
 *  3. フォームを「募集要項」の直後に差し込む
 * ------------------------------------------------------------------ */
const ANCHOR = '    <section id="steps" class="service-bg">';
if (!s.includes(ANCHOR)) {
  console.log('  差し込み位置（3段階の全体像）が見つかりませんでした。中断します。');
  process.exit(1);
}
s = s.replace(ANCHOR, form + '\n' + ANCHOR);
log.push('フォームを「募集要項」の直後へ移動');

/* ------------------------------------------------------------------ *
 *  4. 行き先をフォームに合わせる
 * ------------------------------------------------------------------ */

/* 画面下の固定ボタン */
s = sub(s, '<a class="s-form" href="#contact" data-tj-jump>', '<a class="s-form" href="#apply" data-tj-jump>', '固定ボタンの行き先をフォームに変更');

/* ヘッダーの「受講のご相談」 */
s = sub(
  s,
  '<a href="#contact" class="header-cta">受講のご相談</a>',
  '<a href="#apply" class="header-cta">受講のお申し込み</a>',
  'ヘッダーのボタンの行き先をフォームに変更'
);

/* 右側のセクション一覧に「お申し込み」を足す */
s = sub(
  s,
  '      <a href="#steps" data-target="steps"><span class="label">3段階の全体像</span></a>',
  '      <a href="#apply" data-target="apply"><span class="label">お申し込み</span></a>\n      <a href="#steps" data-target="steps"><span class="label">3段階の全体像</span></a>',
  'セクション一覧に「お申し込み」を追加'
);

/* 締めのボタン：別ページへ送らず、同じページのフォームへ戻す */
s = sub(
  s,
  `          <a href="contact.html" class="btn-cta">
            <span>お問い合わせフォームから相談する</span>
            <span class="arrow">→</span>
          </a>`,
  `          <a href="#apply" class="btn-cta">
            <span>このページのフォームから申し込む</span>
            <span class="arrow">→</span>
          </a>`,
  '締めのボタンを同じページのフォームへ変更'
);

/* ------------------------------------------------------------------ *
 *  5. 結果の報告
 * ------------------------------------------------------------------ */
console.log(DRY ? '  【確認のみ・書き換えていません】\n' : '');
log.forEach((l) => console.log(`  ・${l}`));

if (problems.length) {
  console.log('\n  直せなかったところ:');
  problems.forEach((p) => console.log(`    ・${p}`));
}

/* 数えて確認する */
const countId = (t, id) => (t.match(new RegExp(`id="${id}"`, 'g')) || []).length;
console.log('');
console.log(`  id="contact" の数: ${countId(before, 'contact')} → ${countId(s, 'contact')}（1が正解）`);
console.log(`  id="apply"   の数: ${countId(before, 'apply')} → ${countId(s, 'apply')}（1が正解）`);
console.log(`  日程の欄（date1）: ${(s.match(/name="date1"/g) || []).length} 件`);
console.log(`  フォーム（data-tj-form）: ${(s.match(/data-tj-form/g) || []).length} 件（1が正解）`);
console.log(`  固定ボタン（data-tj-sticky）: ${(s.match(/data-tj-sticky/g) || []).length} 件（1が正解）`);

if (!DRY) {
  const bak = FILE + '.bak-apply-form';
  if (!existsSync(bak)) copyFileSync(FILE, bak);
  writeFileSync(FILE, s, 'utf8');
  console.log('\n  控え: aix-program-construction.html.bak-apply-form');
}
