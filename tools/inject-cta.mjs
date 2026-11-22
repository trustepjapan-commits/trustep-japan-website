/**
 * ============================================================================
 *  TRUSTEP JAPAN - 既存ページに相談フォームと追従CTAを一括で入れる
 *  (tools/inject-cta.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  何をするか:
 *    すでに公開している記事・LPに、次の3つを追加する。
 *      1. 画面下に常に出る相談ボタン（電話 / 無料で相談する）
 *      2. ページ内で送信できる相談フォーム
 *      3. 業種別ページへの導線
 *    これにより、いまサイトに来ている方が別ページへ移動せずに相談できる。
 *
 *  使い方:
 *    cd ~/Desktop/ホームページ
 *    node tools/inject-cta.mjs --dry    # 変更内容だけ確認（書き換えない）
 *    node tools/inject-cta.mjs          # 実際に書き換える
 *
 *  安全のための決まり:
 *    ・すでに入っているページは触らない（何度実行しても同じ結果になる）
 *    ・書き換える前に必ず控え（.bak-cta）を残す
 *    ・挿入位置が見つからないページは、触らずに飛ばして報告する
 *    ・フォームの目印は、そのページで使われていない名前を選ぶ
 *      （下の pickFormId。同じ名前が重なると相談ボタンが別の場所へ飛ぶ）
 * ============================================================================
 */

import { readFileSync, writeFileSync, existsSync, copyFileSync, readdirSync } from 'node:fs';
import { dirname, join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const DRY = process.argv.includes('--dry');

/* 業種ページの一覧（導線に使う） */
const INDUSTRIES = [
  ['construction', '🏗', '建設・工事業'],
  ['manufacturing', '🏭', '製造・加工業'],
  ['wholesale', '📦', '卸売・商社'],
  ['logistics', '🚚', '運送・物流業'],
  ['realestate', '🏠', '不動産・賃貸管理'],
  ['nursing-care', '🤝', '介護・福祉'],
  ['medical', '🏥', '医療・クリニック'],
  ['professional', '⚖️', '士業・会計事務所'],
  ['staffing', '👥', '人材・派遣・SES'],
  ['retail', '🛒', '小売・EC'],
  ['food-hospitality', '🍽', '飲食・宿泊'],
  ['maintenance', '🔧', '設備・保守点検業']
];

/* ------------------------------------------------------------------ *
 *  差し込む部品
 * ------------------------------------------------------------------ */
const cssLink = `<link rel="stylesheet" href="/assets/css/industry.css">`;

/* ------------------------------------------------------------------ *
 *  フォームの目印（id）の決め方
 * ----------------------------------------------------------------------
 *  ★ここを contact にしてはいけない。
 *    既存のページの多くは、締めくくりの部分にもともと id="contact" を
 *    持っている。同じ名前が2つあると、画面下の固定ボタンは先に見つかる方
 *    （＝締めくくり）に飛び、フォームまで届かなくなる。
 *    実際に8ページで起きていた（Claude研修ページではフォームの1,940px手前で
 *    止まっていた。2026-10-28に本番で実測し、全ページ修正済み）。
 *
 *  念のため、差し込む先のページが apply をすでに使っていた場合は、
 *  apply-form → apply-2 … と、空いている名前を選ぶ。
 * ------------------------------------------------------------------ */
function pickFormId(pageHtml) {
  const candidates = ['apply', 'apply-form', 'apply-2', 'apply-3'];
  for (const id of candidates) {
    if (!pageHtml.includes(`id="${id}"`)) return id;
  }
  /* ここまで全部埋まっているのは異常だが、重複だけは避ける */
  return 'apply-' + Date.now();
}

/* ------------------------------------------------------------------ *
 *  すでに入っている相談フォームの目印を、そのまま使い回す
 * ----------------------------------------------------------------------
 *  ★なぜ必要か（2026-11-22）:
 *    フォームは入っているが追従ボタンだけ無いページが20ページあった。
 *    その場合、上の pickFormId は「まだ使われていない名前」を返すため
 *    apply になる。しかしページにあるフォームの名前は contact なので、
 *    追従ボタンの飛び先が、どこにも無い場所を指すことになる。
 *    （動作ファイル側に逃げ道があるため画面は動くが、
 *    　その逃げ道が効かない状況では、押しても何も起きない。）
 *    すでにフォームがあるときは、その名前をそのまま使う。
 * ------------------------------------------------------------------ */
function existingFormId(pageHtml) {
  const m = pageHtml.match(/<section[^>]*class="tjf-sec"[^>]*id="([^"]+)"/)
    || pageHtml.match(/<section[^>]*id="([^"]+)"[^>]*class="tjf-sec"/);
  return m ? m[1] : null;
}

/* ------------------------------------------------------------------ *
 *  追従CTA（画面下に常に出る相談ボタン）
 * ----------------------------------------------------------------------
 *  ★withScript（動作ファイルを一緒に読み込むか）について（2026-11-22）:
 *    フォームは入っているが追従ボタンだけ無いページでは、
 *    動作ファイル(lead-form.js)はすでに読み込まれている。
 *    ここで無条件に読み込みの行を足すと、同じものが2回動くことになり、
 *    都道府県の選択肢が2組並ぶなどの不具合が出る。
 *    （送信の重複だけは動作ファイル側に歯止めがあるため起きない。）
 *    すでに読み込まれているページでは、足さない。
 * ------------------------------------------------------------------ */
function stickyBar(formId, withScript) {
  const tag = withScript
    ? `<script src="/assets/js/lead-form.js" defer></script>\n`
    : '';
  return `
<!-- 追従CTA（画面下に常に出る相談ボタン） -->
<div class="tj-sticky" data-tj-sticky>
  <div class="tj-sticky-in">
    <div class="tj-sticky-txt">
      <b>業務システムのご相談は、30分の無料相談から</b>
      <span>全国オンライン対応／ご返信は原則1営業日以内／その場でのご契約はお願いしません</span>
    </div>
    <div class="tj-sticky-btns">
      <a class="s-tel" href="tel:0368695250">☎ 電話</a>
      <a class="s-form" href="#${formId}" data-tj-jump>無料で相談する</a>
    </div>
  </div>
</div>
${tag}`;
}

function industryLinks() {
  return INDUSTRIES.map(([slug, icon, name]) =>
    `          <a class="tj-ind-link" href="/industries/${slug}.html"><i>${icon}</i><span>${name}</span><em>→</em></a>`
  ).join('\n');
}

function formBlock(source, formId) {
  const id = 'tjf_' + source.replace(/[^a-zA-Z0-9]/g, '_');
  return `
<!-- 業種別ページへの導線 -->
<section class="tj-sec tj-sec--soft">
  <div class="tj-wrap">
    <p class="tj-eyebrow">Industries</p>
    <h2 class="tj-h2">御社の業種のページも、ご用意しています。</h2>
    <p class="tj-lead">業種ごとに、よく伺う困りごと・作っているシステムの例・関わる制度・よくあるご質問をまとめています。一覧に無い業種でもお引き受けしています。</p>
    <div class="tj-ind-links">
${industryLinks()}
    </div>
  </div>
</section>

<!-- 相談フォーム -->
<section class="tjf-sec" id="${formId}">
  <div class="tjf-in">
    <div class="tjf-pitch">
      <p class="tj-eyebrow">Contact</p>
      <h2>その手間、システムで減らせるかもしれません。<br>まず30分だけ聞かせてください。</h2>
      <p>
        社内にシステム開発のプロのエンジニアがいます。「何を作るべきか分からない」段階で構いません。
        いま手間がかかっている業務を伺い、システムにできるところ・しなくてよいところを一緒に整理します。
      </p>
      <ul>
        <li>ご相談・お見積り・デモ画面のご提示まで無料です</li>
        <li>全国オンライン対応。訪問は必要なときだけです</li>
        <li>ご返信は原則1営業日以内です</li>
        <li>その場でのご契約をお願いすることはありません</li>
      </ul>
      <div class="tjf-contact-alt">
        <p style="margin:0 0 4px;">お急ぎの方はお電話ください</p>
        <a class="tjf-tel-big" href="tel:0368695250">03-6869-5250</a>
        <p style="margin:0;">平日 9:00〜18:00　／　メール: <a href="mailto:info@trustep-japan.co.jp">info@trustep-japan.co.jp</a></p>
      </div>
    </div>

    <div data-tj-formbox>
      <div class="tjf-box">
        <h3 class="tjf-box-head">無料相談のお申し込み</h3>
        <p class="tjf-box-sub">入力は<b>約30秒</b>です。このままこの画面で送信いただけます。</p>

        <form id="${id}" data-tj-form action="/send-mail.php" method="POST" novalidate>
          <input type="hidden" name="topic" value="system-dev">
          <input type="hidden" name="source" value="${source}">
          <input type="hidden" name="page" value="">
          <input type="hidden" name="referrer" value="">
          <div class="tjf-honey"><label>この欄は入力しないでください<input type="text" name="_honey" tabindex="-1" autocomplete="off"></label></div>

          <p style="font-size:12.8px;font-weight:700;margin:0 0 9px;">ご相談されたいこと<span class="tjf-opt">任意・複数選べます</span></p>
          <div class="tjf-chips">
            <button type="button" data-tj-chip="何を作るべきか相談したい" aria-pressed="false">何を作るべきか相談したい</button>
            <button type="button" data-tj-chip="費用と期間を知りたい" aria-pressed="false">費用と期間を知りたい</button>
            <button type="button" data-tj-chip="Excelの手作業をやめたい" aria-pressed="false">Excelの手作業をやめたい</button>
            <button type="button" data-tj-chip="既存システムとつなげたい" aria-pressed="false">既存システムとつなげたい</button>
            <button type="button" data-tj-chip="まずデモを見たい" aria-pressed="false">まずデモを見たい</button>
            <button type="button" data-tj-chip="補助金を使いたい" aria-pressed="false">補助金を使いたい</button>
          </div>

          <div class="tjf-row">
            <div class="tjf-field" data-tj-field>
              <label for="${id}-company">会社名・屋号<span class="tjf-req">必須</span></label>
              <input type="text" id="${id}-company" name="company" autocomplete="organization" placeholder="株式会社トラステップ">
            </div>
            <div class="tjf-field" data-tj-field>
              <label for="${id}-name">ご担当者名<span class="tjf-req">必須</span></label>
              <input type="text" id="${id}-name" name="name" autocomplete="name" placeholder="山田 太郎">
            </div>
          </div>

          <div class="tjf-row">
            <div class="tjf-field" data-tj-field>
              <label for="${id}-email">メールアドレス<span class="tjf-req">必須</span></label>
              <input type="email" id="${id}-email" name="email" autocomplete="email" placeholder="you@example.co.jp">
            </div>
            <div class="tjf-field" data-tj-field>
              <label for="${id}-phone">電話番号<span class="tjf-opt">任意</span></label>
              <input type="tel" id="${id}-phone" name="phone" autocomplete="tel" placeholder="03-1234-5678">
            </div>
          </div>

          <div class="tjf-row">
            <div class="tjf-field" data-tj-field>
              <label for="${id}-pref">都道府県<span class="tjf-opt">任意</span></label>
              <select id="${id}-pref" name="prefecture"><option value="">選択してください</option></select>
            </div>
            <div class="tjf-field" data-tj-field>
              <label for="${id}-industry">業種<span class="tjf-opt">任意</span></label>
              <select id="${id}-industry" name="industry"><option value="">選択してください</option></select>
            </div>
          </div>

          <div class="tjf-field" data-tj-field>
            <label for="${id}-message">ご相談内容<span class="tjf-req">必須</span></label>
            <textarea id="${id}-message" name="message" placeholder="例）毎月の集計をExcelで手作業しています。担当者しか分からない状態で、休まれると止まります。何から手を付けるべきか相談したいです。"></textarea>
            <p class="tjf-hint">箇条書きでも、一行でも構いません。うまく言葉にできない場合は「相談したい」だけでも送信いただけます。</p>
          </div>

          <button type="submit" class="tj-btn tj-btn--gold tj-btn--lg" data-tj-submit>無料で相談する（30秒）</button>
          <p class="tjf-result" data-tj-result></p>
          <p class="tjf-submit-note">
            送信いただいた内容は、ご相談への対応のみに使用します。<br>
            <a href="/privacy-policy.html">プライバシーポリシー</a>に同意のうえ送信してください。
          </p>
        </form>
      </div>
    </div>
  </div>
</section>
`;
}

/* ------------------------------------------------------------------ *
 *  1ページ処理
 * ------------------------------------------------------------------ */
function injectInto(path, kind) {
  const name = basename(path);
  let s = readFileSync(path, 'utf8');

  if (s.includes('data-tj-form') && s.includes('data-tj-sticky')) {
    return { name, status: 'skip', reason: 'すでに入っています' };
  }

  const before = s;
  const source = (kind === 'blog' ? 'blog/' : 'lp/') + name.replace(/\.html$/, '');

  /* このページで使う目印を、先に1つだけ決める。
     フォームと固定ボタンで必ず同じ名前を使うため、ここで確定させる。
     すでにフォームがあるページでは、その名前をそのまま引き継ぐ
     （新しい名前を付けると、追従ボタンの飛び先が無くなる）。 */
  const formId = existingFormId(s) || pickFormId(s);

  /* (1) スタイルの読み込み */
  if (!s.includes('assets/css/industry.css')) {
    if (!s.includes('</head>')) return { name, status: 'skipped', reason: '差し込み位置が見つかりません(head)' };
    s = s.replace('</head>', `${cssLink}\n</head>`);
  }

  /* (2) フォーム本体 */
  if (!s.includes('data-tj-form')) {
    const block = formBlock(source, formId);
    if (kind === 'blog' && s.includes('<section class="related-posts">')) {
      s = s.replace('<section class="related-posts">', block + '\n<section class="related-posts">');
    } else if (s.includes('<footer')) {
      s = s.replace('<footer', block + '\n<footer');
    } else {
      return { name, status: 'skipped', reason: '差し込み位置が見つかりません(本文末)' };
    }
  }

  /* (3) 追従CTA + 動作ファイル（まだ読み込まれていないときだけ足す） */
  if (!s.includes('data-tj-sticky')) {
    if (!s.includes('</body>')) return { name, status: 'skipped', reason: '差し込み位置が見つかりません(body)' };
    const needScript = !s.includes('assets/js/lead-form.js');
    s = s.replace('</body>', `${stickyBar(formId, needScript)}</body>`);
  }

  if (s === before) return { name, status: 'skip', reason: '変更なし' };

  if (!DRY) {
    const bak = path + '.bak-cta';
    if (!existsSync(bak)) copyFileSync(path, bak);
    writeFileSync(path, s, 'utf8');
  }
  return { name, status: DRY ? 'would-add' : 'added' };
}

/* ------------------------------------------------------------------ *
 *  対象の決定と実行
 * ------------------------------------------------------------------ */
const targets = [];

/* 既存ブログ記事（すべて対象にする）
   ★2026-11-22 まで、10月27日の業種記事12本を対象から外していた。
     「すでに導線がある」と見ていたが、実際にあったのは
     記事の下の相談フォームだけで、画面下の追従ボタンは入っていなかった。
     スマホで読む方は記事の途中で離れることが多く、
     下まで読まないと相談の入口に出会えない状態だった。
     この行を戻すと、また12本が外れる。戻さないこと。 */
for (const f of readdirSync(join(ROOT, 'blog')).filter((x) => x.endsWith('.html'))) {
  targets.push([join(ROOT, 'blog', f), 'blog']);
}

/* 主要LP・情報ページ */
const LPS = [
  'claude-training-lp.html', 'aix-program.html', 'aix-program-construction.html',
  'mitasu-consul.html', 'top-seller-advance-lp.html',
  'advisory-and-outside-director-consulting.html', 'ai-talent-development-consulting.html',
  'corporate-custom-ai-training.html', 'early-management-improvement-lp.html',
  'service-subsidy-support-consulting.html', 'case-studies.html', 'faq.html'
];
for (const f of LPS) {
  const p = join(ROOT, f);
  if (existsSync(p)) targets.push([p, 'lp']);
}

const res = targets.map(([p, k]) => injectInto(p, k));

const added = res.filter((r) => r.status === 'added' || r.status === 'would-add');
const skipped = res.filter((r) => r.status === 'skipped');
const already = res.filter((r) => r.status === 'skip');

console.log(DRY ? '  【確認のみ・書き換えていません】\n' : '');
console.log(`  追加した       : ${added.length} ページ`);
added.forEach((r) => console.log(`    ・${r.name}`));
console.log(`  すでに入っていた : ${already.length} ページ`);
if (skipped.length) {
  console.log(`  飛ばした       : ${skipped.length} ページ`);
  skipped.forEach((r) => console.log(`    ・${r.name} — ${r.reason}`));
} else {
  console.log(`  飛ばした       : 0 ページ`);
}
if (!DRY && added.length) console.log(`\n  控え: 各ファイルの .bak-cta`);
