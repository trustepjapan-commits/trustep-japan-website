/**
 * ============================================================================
 *  TRUSTEP JAPAN - 特定商取引法に基づく表記のページを作る
 *  (tools/build-tokushoho.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 * ----------------------------------------------------------------------------
 *  なぜ要るか（2026-11-23）:
 *    有料の講座（次世代型FDE養成講座）をウェブで募集しているのに、
 *    特定商取引法に基づく表記のページが無かった。
 *    通信販売を行う事業者には、法第11条で表示が義務づけられている。
 *
 *  作り方:
 *    terms.html（利用規約）の頭と足をそのまま使い、本文だけ差し替える。
 *    ヘッダー・フッター・読み込むファイルを手で書き写すと、
 *    サイト全体を直したときにこのページだけ取り残されるため。
 *
 *  使い方:
 *    node tools/build-tokushoho.mjs
 *      → tokushoho.html を書き出す
 *
 *  ★未確定の項目について
 *    受講料・支払方法・支払時期・解約と返金の条件は、お客様にしか
 *    決められない。data の値が空のままだと、画面に赤字で
 *    「【ご記入をお願いします】」と出る。公開前に必ず埋めること。
 *    埋まっていない項目があるときは、最後に件数を知らせる。
 * ============================================================================
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

/* ---------------------------------------------------------------------------
 * ここが中身。確定しているものは文字列、未確定は空文字にしてある。
 * ------------------------------------------------------------------------- */
const D = {
  /* --- 確定（about.html の会社概要から） --- */
  事業者名: 'TRUSTEP JAPAN株式会社',
  代表者: '代表取締役　飛田　昌邦',
  責任者: '代表取締役　飛田　昌邦',
  所在地: '〒102-0074　東京都千代田区九段南 1-5-6　りそな九段ビル 5F',
  営業所: '〒301-0824　茨城県龍ケ崎市下町4872-11 3F（茨城営業所）',
  電話番号: '03-6869-5250（受付時間：平日 9:00〜18:00／土日祝・年末年始を除く）',
  fax: '03-4216-7051',
  メール: 'info@trustep-japan.co.jp',
  url: 'https://trustep-japan.co.jp/',

  /* --- 未確定（お客様にしか決められない。空のままだと画面に赤字で出る） ---
     埋めかたの目安:
       販売価格 … コースごとの税込金額。「無料説明会でご案内」は不可
                  （販売価格は法第11条で省略できない表示事項）。
       支払方法 … 例「銀行振込（一括）」「銀行振込（一括または分割）」
                  「クレジットカード（各社）」など、実際に受けられる方法。
       支払時期 … 例「ご契約後に発行する請求書に記載の期日まで（開講日の前日まで）」
       解約返金 … お申し込み前にお渡ししている書面の内容をそのまま書き写す。 */
  販売価格: '',
  支払方法: '',
  支払時期: '',
  解約返金: '',

  /* --- 確定（養成講座ページの「開講はいつですか？定員はありますか？」より） --- */
  申込有効期限:
    '各コースは期ごとに定員を設けており、定員に達した時点で当該期のお申し込みの受付を終了します。' +
    '直近の開講日および残席は、無料の個別説明会でご案内します。',

  /* --- 確定（養成講座ページの記載から） --- */
  役務提供時期:
    'ご契約と所定のお手続きの完了後、お申し込みいただいたコースの開講日から提供を開始します。' +
    '提供期間はコースにより異なり、基礎習得コースおよび実践パートナーコースは12週間' +
    '（実践パートナーコースはこれに実案件でのOJTが加わります）、法人導入コースは3〜6か月' +
    '（規模により調整）です。開講日は無料の個別説明会でご案内します。',
  追加費用:
    'インターネットの通信料金、およびお客様がご用意されるパソコン等の機器の費用は、お客様のご負担となります。' +
    '講座のなかで有料のツールが必要になる場合は、金額と必要性を事前にお伝えしたうえで、ご判断いただきます。' +
    'このほかに当社へお支払いいただく費用はありません。',
  動作環境:
    'パソコン（Windows / Mac いずれも可）と、インターネット回線をご用意ください。' +
    '講義・個別面談はオンラインで行います。開発に使用するツールは講座のなかでご案内します。',
  申込方法:
    '当サイトのお申し込みフォーム、またはお電話（03-6869-5250）で無料の個別説明会にお申し込みください。' +
    '説明会（オンライン・約45分）で講座の内容・受講料・開講日・定員をご案内します。' +
    '説明会の場でご契約をお願いすることはありません。' +
    'お申し込みの際は、契約内容・支払条件・解約の取り扱いを記した書面をお渡しし、' +
    'ご確認いただいたうえでお手続きいただきます。',
  不適合責任:
    '提供した役務が契約の内容に適合しない場合は、当社の負担で追加の提供または是正を行います。' +
    '詳細はご契約時にお渡しする書面に定めます。'
};

/* ---------------------------------------------------------------------------
 * 未確定のものは、埋め忘れが一目で分かる形で出す
 * ------------------------------------------------------------------------- */
const TBD_LABEL = '【ご記入をお願いします】';
let missing = [];
function v(key) {
  const s = D[key];
  if (s && String(s).trim()) return String(s);
  missing.push(key);
  return `<strong class="tsh-tbd">${TBD_LABEL}</strong>`;
}

const rows = [
  ['販売業者（事業者名）', v('事業者名')],
  ['代表者', v('代表者')],
  ['通信販売業務の責任者', v('責任者')],
  ['所在地', `${v('所在地')}<br><span class="tsh-sub">${D.営業所}</span>`],
  ['電話番号', `${v('電話番号')}<br><span class="tsh-sub">FAX：${D.fax}</span>`],
  ['メールアドレス', `<a href="mailto:${D.メール}">${D.メール}</a>`],
  ['ホームページ', `<a href="${D.url}">${D.url}</a>`],
  ['販売価格（役務の対価）', v('販売価格')],
  ['対価以外に必要となる費用', v('追加費用')],
  ['支払方法', v('支払方法')],
  ['支払時期', v('支払時期')],
  ['役務の提供時期', v('役務提供時期')],
  ['申込みの有効期限', v('申込有効期限')],
  ['契約の申込みの撤回・解除<br>（中途解約・返金）', v('解約返金')],
  ['役務が契約内容に適合しない場合の責任', v('不適合責任')],
  ['動作環境', v('動作環境')],
  ['お申し込みの方法', v('申込方法')]
];

const tableHtml = rows
  .map(
    ([k, val]) =>
      `          <tr>\n            <th scope="row">${k}</th>\n            <td>${val}</td>\n          </tr>`
  )
  .join('\n');

/* ---------------------------------------------------------------------------
 * 本文
 * ------------------------------------------------------------------------- */
const body = `<section class="page-hero">
  <div class="container">
    <p class="page-eyebrow reveal">Specified Commercial Transactions Act</p>
    <h1 class="page-title reveal delay-1">特定商取引法に基づく表記</h1>
    <p class="page-lead reveal delay-2">特定商取引に関する法律（昭和51年法律第57号）第11条に基づき、当社が通信販売により提供する役務について、以下のとおり表示します。</p>
    <div class="crumbs reveal delay-3"><a href="index.html">Home</a><span>/</span><span>特定商取引法に基づく表記</span></div>
  </div>
</section>

<section class="section">
  <div class="container container-narrow">

    <article class="legal-section reveal">
      <h2><span class="num">01</span>事業者および取引に関する表示</h2>
      <p>本表記は、当社がウェブサイト上でお申し込みを受け付けている有料の役務（次世代型FDE養成講座ほか）を対象としています。</p>
      <div class="tsh-wrap">
        <table class="tsh-table">
          <tbody>
${tableHtml}
          </tbody>
        </table>
      </div>
    </article>

    <article class="legal-section reveal">
      <h2><span class="num">02</span>お問い合わせ</h2>
      <p>本表記の内容、ご契約、解約のお取り扱いに関するお問い合わせは、下記までご連絡ください。</p>
      <p>
        ${D.事業者名}<br>
        ${D.所在地}<br>
        電話：${D.電話番号}<br>
        メール：<a href="mailto:${D.メール}">${D.メール}</a>
      </p>
      <p class="tsh-sub">ご請求をいただいた場合は、本表記に記載した事項を記載した書面または電子メールを、遅滞なくお送りいたします。</p>
    </article>

  </div>
</section>`;

/* ---------------------------------------------------------------------------
 * terms.html の頭と足をそのまま使う
 * ------------------------------------------------------------------------- */
const src = readFileSync(join(ROOT, 'terms.html'), 'utf8');
const headEnd = src.indexOf('<section class="page-hero"');
const footStart = src.lastIndexOf('<footer');
if (headEnd < 0 || footStart < 0) {
  console.error('  terms.html の形が想定と違います。中止します。');
  process.exit(1);
}

let head = src.slice(0, headEnd);
const foot = src.slice(footStart);

/* 見出し・説明・正規URLをこのページのものに差し替える */
head = head
  .replace(/<title>[^<]*<\/title>/, '<title>特定商取引法に基づく表記 | TRUSTEP JAPAN</title>')
  .replace(
    /(<meta\s+name="description"\s+content=")[^"]*(")/,
    '$1特定商取引に関する法律第11条に基づく表記です。TRUSTEP JAPAN株式会社が通信販売により提供する役務について、事業者名・所在地・連絡先・販売価格・支払方法・役務の提供時期・契約の解除に関する事項を記載しています。$2'
  )
  .replace(
    /(<link\s+rel="canonical"\s+href=")[^"]*(")/,
    '$1https://trustep-japan.co.jp/tokushoho.html$2'
  )
  .replace(
    /(<meta\s+property="og:url"\s+content=")[^"]*(")/,
    '$1https://trustep-japan.co.jp/tokushoho.html$2'
  )
  .replace(
    /(<meta\s+property="og:title"\s+content=")[^"]*(")/,
    '$1特定商取引法に基づく表記 | TRUSTEP JAPAN$2'
  );

/* このページ専用の見た目（表組み）。共通CSSを汚さないよう、ここだけに入れる */
const style = `<style>
  /* 特定商取引法に基づく表記の表組み。このページだけで使う。
     ★このページの背景は濃紺（body が rgb(10,20,40)）。
       最初に白背景向けの濃い文字色で書いてしまい、項目名が背景に沈んで
       読めなかった（コントラスト比 1.61／必要 4.5）。明るい文字色にしてある。
       色を変えるときは、必ず濃紺の上での見え方で確かめること。 */
  .tsh-wrap { overflow-x: auto; }
  .tsh-table { width: 100%; border-collapse: collapse; margin-top: 1.2rem; font-size: .95rem; line-height: 1.9; }
  .tsh-table th, .tsh-table td { border: 1px solid rgba(255, 255, 255, .14); padding: .95rem 1.1rem; text-align: left; vertical-align: top; }
  .tsh-table th { width: 32%; background: rgba(255, 255, 255, .055); font-weight: 600; color: rgba(232, 238, 247, .94); white-space: normal; }
  .tsh-table td { color: rgba(255, 255, 255, .92); }
  .tsh-table a { color: #e8c76a; }
  .tsh-sub { font-size: .86rem; color: rgba(232, 238, 247, .68); }
  .tsh-tbd { color: #ff8a85; font-weight: 700; }
  @media (max-width: 680px) {
    /* 画面が狭いときは、見出しと中身を上下に並べる */
    .tsh-table, .tsh-table tbody, .tsh-table tr, .tsh-table th, .tsh-table td { display: block; width: 100%; }
    .tsh-table tr { margin-bottom: .9rem; border: 1px solid rgba(255, 255, 255, .14); }
    .tsh-table th, .tsh-table td { border: 0; }
    .tsh-table th { background: rgba(255, 255, 255, .07); padding-bottom: .5rem; }
  }
</style>
`;
head = head.replace('</head>', style + '</head>');

writeFileSync(join(ROOT, 'tokushoho.html'), head + body + '\n\n' + foot, 'utf8');

console.log('  tokushoho.html を書き出しました');
console.log(`  記載した項目: ${rows.length}`);
if (missing.length) {
  console.log('');
  console.log(`  ⚠ まだ埋まっていない項目が ${missing.length} 件あります（画面に赤字で出ます）:`);
  missing.forEach((m) => console.log(`    ・${m}`));
  console.log('');
  console.log('  この状態では公開しないでください。');
  console.log('  tools/build-tokushoho.mjs の D の値を埋めて、もう一度実行してください。');
  process.exit(2);
}
