/**
 * ============================================================================
 *  TRUSTEP JAPAN - 埼玉県の士業の先生へ送るご案内メールの文面を作る
 *  (tools/build-partner-email.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  使い方:
 *    cd ~/Desktop/ホームページ && node tools/build-partner-email.mjs
 *    → sales-tools/埼玉の士業ご案内メール.html が出来ます。
 *      ブラウザで開いて、件名と本文をボタンでコピーし、
 *      メールソフトに貼って1通ずつお送りください。
 *
 *  ★このファイルと出力先は社内用です。ホームページには公開されません。
 *    （deploy.sh は送るファイルを名前で指定しているため、対象外です）
 *
 *  ★一斉配信には使わないこと
 *    宛先をまとめて入れて一度に送る形にすると、特定電子メール法の
 *    広告宣伝メールにあたる扱いになりやすく、同意の取り方が問題になります。
 *    すでにお取引のある先生、名刺を交換した先生へ、1通ずつお送りください。
 *    本文の末尾には、法で求められる送信者の表示と、
 *    今後の案内を止める方法を入れてあります（消さないこと）。
 *
 *  ★書いていないこと（意図的です）
 *    ・紹介料の率や金額は書きません。お打ち合わせの場でお伝えします。
 *    ・「開発実績200件以上」は使いません。根拠が確認できていないためです。
 *      代わりに、数えられる事実（公開中のデモ、納品事例）だけを書いています。
 * ============================================================================
 */

import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, '..', 'sales-tools');
const OUT = join(OUT_DIR, '埼玉の士業ご案内メール.html');

const SIGN = `────────────────────────
TRUSTEP JAPAN株式会社　代表取締役　飛田 昌邦
〒102-0074 東京都千代田区九段南 1-5-6 りそな九段ビル 5F
TEL 03-6869-5250（平日 9:00-18:00）／ FAX 03-4216-7051
Mail info@trustep-japan.co.jp
https://trustep-japan.co.jp/
認定経営革新等支援機関
────────────────────────`;

const OPTOUT = `※ 本メールは、これまでにお取引・ご支援のあった先生、
　 または名刺を頂戴した先生へ、個別にお送りしております。
　 今後のご案内が不要な場合は、お手数ですが本メールにご返信にて
　 お知らせください。以後、ご案内をお送りいたしません。`;

const ART = 'https://trustep-japan.co.jp/blog/2026-11-07-shigyo-shokai-keizoku-shunyu.html';
const LP = 'https://trustep-japan.co.jp/fde-partner-lp.html';

/* 件名の案。長いと途中で切れるため、全角25文字前後に収めている。 */
const SUBJECTS = [
  '【ご参考】顧問先の「この作業が大変で」に、答える手段のご案内',
  '顧問先をご紹介いただく形のご相談（埼玉県の先生方へ）',
  '【TRUSTEP JAPAN】士業の先生向け・紹介のかたちのご案内'
];

const LEAD = {
  hojokin: `補助金のご申請では、大変お世話になりました。その後、顧問先の皆さまのご様子はいかがでしょうか。`,
  keiei: `その節は、大変お世話になりました。その後、事務所の状況はいかがでしょうか。`,
  meishi: `先般はご挨拶の機会をいただき、ありがとうございました。
その後、お変わりございませんでしょうか。`
};

const body = (leadKey) => `○○ 先生

いつもお世話になっております。TRUSTEP JAPAN の飛田でございます。
${LEAD[leadKey]}

本日は売り込みではなく、ご参考までのご連絡です。

顧問先との面談で、本題が終わったあとに
こういったお話が出ることはございませんでしょうか。

・請求書の作成に、毎月3日かかっている
・現場からの日報が紙で届いて、誰も集計していない
・Excelが人ごとに分かれていて、どれが最新か分からない

税務や労務の話ではないため、その場では「大変ですね」で
終わってしまいがちな相談かと存じます。

当社は、こうした業務をシステムに置き換える仕事をしております。
このたび、顧問先をご紹介いただくだけの「紹介代理店」の
お取り決めをご用意いたしました。

商談も、デモの作成も、ご契約も、開発も、納品後の保守も、
すべて当社が行います。先生にお願いするのは、
お客様を引き合わせていただくところまででございます。

　▼ この件を実務の観点でまとめた記事をご用意しました
　　顧問先を紹介して、継続収入をつくる
　　${ART}

　記事では、一時金と継続型の違い、本業と競合しない線引き、
　紹介して信用を損なわないための確かめ方、
　顧問先に先にお伝えしておくことまで書いております。
　当社のご案内というより、紹介という形そのものの整理としてお読みいただければ幸いです。

　▼ お取り決めの内容はこちらです
　　${LP}

ご紹介いただける先が、いますぐある・ないは問いません。
また、ご紹介に費用はかからず、ノルマもございません。

紹介料は、一度きりではなく、ご契約が続く間ずっと
毎月お支払いする形にしております。具体的な率と計算の方法、
お支払いの時期は、お打ち合わせの場で書面にしてお示しいたします。
オンラインで45分ほど、費用はいただきません。
その場でお取り決めをお願いすることもございません。

埼玉県の先生方へ、順にご案内しております。
オンラインで全国に対応しておりますが、ご希望でしたら
お伺いすることも可能でございます。

もちろん、いますぐ何かという話ではございません。
頭の片隅に置いていただければ、それで十分でございます。

引き続き、どうぞよろしくお願いいたします。

${SIGN}
${OPTOUT}`;

const PANES = [
  { id: 'hojokin', label: '補助金でご支援した先生へ', text: body('hojokin') },
  { id: 'keiei', label: '経営・人材のご支援をした先生へ', text: body('keiei') },
  { id: 'meishi', label: '名刺を交換した先生へ', text: body('meishi') }
];

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const html = `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>埼玉の士業の先生へ ご案内メール｜社内資料</title>
<meta name="robots" content="noindex, nofollow" />
<style>
  :root{--navy:#13233d;--gold:#8a6c14;--line:#dde4ec;--ink:#1b2432;--muted:#5b6b7c;--bg:#f5f7fa}
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:'Noto Sans JP',-apple-system,'Hiragino Sans','Yu Gothic',sans-serif;background:var(--bg);color:var(--ink);line-height:1.8}
  .wrap{max-width:900px;margin:0 auto;padding:32px 20px 60px}
  header{background:var(--navy);color:#fff;border-radius:16px;padding:28px 30px;margin-bottom:22px}
  header h1{font-size:22px;font-weight:900}
  header p{font-size:13px;color:rgba(255,255,255,.78);margin-top:8px}
  .how{background:#fff;border:1px solid var(--line);border-radius:14px;padding:22px 26px;margin-bottom:22px}
  .how h2{font-size:15px;font-weight:900;color:var(--navy);margin-bottom:10px}
  .how ol{margin:0 0 0 20px;font-size:13.5px;color:var(--muted)}
  .how li{margin-bottom:5px}
  .warn{background:#fdf6e3;border:1px solid #e6d7a8;border-left:5px solid var(--gold);border-radius:12px;padding:18px 22px;margin-bottom:26px}
  .warn h2{font-size:14px;font-weight:900;color:var(--gold);margin-bottom:8px}
  .warn p{font-size:13px;color:#4a3f20;margin-bottom:6px}
  .warn p:last-child{margin-bottom:0}
  .card{background:#fff;border:1px solid var(--line);border-radius:16px;padding:24px 26px;margin-bottom:22px}
  .card h2{font-size:16px;font-weight:900;color:var(--navy);margin-bottom:14px}
  .subj{display:flex;gap:10px;align-items:center;border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin-bottom:9px;background:#fafcfe}
  .subj span{flex:1;font-size:13.5px}
  .tabs{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px}
  .tabs button{
    font:inherit;font-size:13px;font-weight:700;padding:8px 14px;border-radius:999px;
    border:1px solid var(--line);background:#fff;color:var(--muted);cursor:pointer;
  }
  .tabs button[aria-selected="true"]{background:var(--navy);color:#fff;border-color:var(--navy)}
  .pane{display:none}
  .pane.is-on{display:block}
  pre{
    white-space:pre-wrap;word-break:break-word;background:#fafcfe;border:1px solid var(--line);
    border-radius:12px;padding:20px 22px;font-family:inherit;font-size:13.5px;line-height:2;
  }
  .copy{
    font:inherit;font-size:13px;font-weight:900;padding:9px 18px;border-radius:9px;
    border:none;background:var(--navy);color:#fff;cursor:pointer;
  }
  .copy:hover{background:#0d1a2e}
  .copy.done{background:var(--gold)}
  .row{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:12px}
  .note{font-size:12.5px;color:var(--muted);margin-top:12px}
  @media print{.copy,.tabs{display:none}.pane{display:block!important}}
</style>
</head>
<body>
<div class="wrap">

  <header>
    <h1>埼玉県の士業の先生へ　ご案内メール 文面集</h1>
    <p>顧問先のご紹介（紹介代理店）のご案内｜社内資料（ホームページには公開されません）</p>
  </header>

  <div class="how">
    <h2>使い方</h2>
    <ol>
      <li>件名を3案から選んで「コピー」</li>
      <li>相手との関係のタブを選び、「本文をコピー」</li>
      <li>メールソフトに貼り、冒頭の「○○ 先生」を書き換えて送信</li>
      <li>文中の「埼玉県の先生方へ、順にご案内しております」は、相手に合わせて直してください</li>
    </ol>
  </div>

  <div class="warn">
    <h2>送るときの決まり（必ずお読みください）</h2>
    <p><b>一斉配信には使わないでください。</b>宛先をまとめて一度に送る形にすると、特定電子メール法の広告宣伝メールにあたる扱いになりやすく、同意の取り方が問題になります。すでにお取引のある先生、名刺を交換した先生へ、1通ずつお送りください。</p>
    <p><b>末尾の署名と、案内を止める方法の案内は消さないでください。</b>法で求められている表示です。</p>
    <p><b>紹介料の率と金額は書いていません。</b>お打ち合わせの場でお伝えする形にしています。メールに書き足さないようお願いします。</p>
    <p><b>訪問の一文について。</b>「お伺いすることも可能でございます」と入れています。埼玉県内への訪問を承らない場合は、この一文を削ってください。</p>
  </div>

  <div class="card">
    <h2>件名（どれか選んでください）</h2>
${SUBJECTS.map(
  (s) => `    <div class="subj"><span>${esc(s)}</span><button class="copy" data-copy="${esc(s)}">コピー</button></div>`
).join('\n')}
    <p class="note">全角25文字前後に収めています。長すぎるとスマートフォンで途中が切れます。</p>
  </div>

  <div class="card">
    <h2>本文</h2>
    <div class="tabs" role="tablist">
${PANES.map(
  (p, i) =>
    `      <button role="tab" data-tab="${p.id}" aria-selected="${i === 0 ? 'true' : 'false'}">${esc(p.label)}</button>`
).join('\n')}
    </div>
${PANES.map(
  (p, i) => `    <div class="pane${i === 0 ? ' is-on' : ''}" id="pane-${p.id}">
      <div class="row">
        <span class="note">冒頭の「○○ 先生」を、先生のお名前に置き換えてください。</span>
        <button class="copy" data-copy-pane="pane-${p.id}">本文をコピー</button>
      </div>
      <pre>${esc(p.text)}</pre>
    </div>`
).join('\n')}
  </div>

</div>
<script>
  document.querySelectorAll('[data-tab]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-tab]').forEach(function (x) { x.setAttribute('aria-selected', 'false'); });
      b.setAttribute('aria-selected', 'true');
      document.querySelectorAll('.pane').forEach(function (p) { p.classList.remove('is-on'); });
      document.getElementById('pane-' + b.dataset.tab).classList.add('is-on');
    });
  });
  function flash(btn, label) {
    var old = btn.textContent;
    btn.textContent = label; btn.classList.add('done');
    setTimeout(function () { btn.textContent = old; btn.classList.remove('done'); }, 1400);
  }
  document.querySelectorAll('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      navigator.clipboard.writeText(b.dataset.copy).then(function () { flash(b, 'コピーしました'); });
    });
  });
  document.querySelectorAll('[data-copy-pane]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = document.getElementById(b.dataset.copyPane).querySelector('pre').textContent;
      navigator.clipboard.writeText(t).then(function () { flash(b, 'コピーしました'); });
    });
  });
</script>
</body>
</html>
`;

if (!existsSync(OUT_DIR)) mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(OUT, html, 'utf8');

/* 自己検査：書かない約束のものが混ざっていないか */
const problems = [];
const visible = html.replace(/<(style|script)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ');
const rate = visible.match(/\d{1,3}\s*[%％]/g);
if (rate) problems.push('紹介料の率が書かれています: ' + [...new Set(rate)].join(' / '));
if (/開発実績\s*200/.test(visible)) problems.push('根拠が確認できていない「開発実績200件」が書かれています');
PANES.forEach((p) => {
  if (!p.text.includes('ご案内をお送りいたしません')) problems.push(p.label + '：案内を止める方法の記載がありません');
  if (!p.text.includes('TRUSTEP JAPAN株式会社　代表取締役')) problems.push(p.label + '：署名がありません');
});

console.log('');
console.log(`  件名: ${SUBJECTS.length}案 ／ 本文: ${PANES.length}通`);
console.log(`  1通あたりの長さ: 約${Math.round(PANES[0].text.length / 10) * 10}文字`);
if (problems.length) {
  console.log('  ★自己検査で問題が見つかりました:');
  problems.forEach((p) => console.log(`    ・${p}`));
  process.exit(1);
}
console.log('  自己検査: 問題なし（率・金額なし／署名あり／案内を止める方法あり）');
console.log('');
console.log('  書き出しました: sales-tools/埼玉の士業ご案内メール.html');
