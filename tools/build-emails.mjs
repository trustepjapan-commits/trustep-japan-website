/**
 * ============================================================================
 *  TRUSTEP JAPAN - 既存のお客様へ送る業種別ご案内メールの文面を作る
 *  (tools/build-emails.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  使い方:
 *    cd ~/Desktop/ホームページ && node tools/build-emails.mjs
 *    → sales-tools/業種別ご案内メール.html が出来ます。ブラウザで開いて、
 *      件名と本文をボタンでコピーし、メールソフトに貼って送ってください。
 *
 *  ★このファイルと出力先は社内用です。ホームページには公開されません。
 *    （deploy.sh は転送するファイルを名前で指定しているため、対象外です）
 * ============================================================================
 */

import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const DATA_DIR = join(__dirname, 'industry-data');
const OUT_DIR = join(ROOT, 'sales-tools');
const SITE = 'https://trustep-japan.co.jp';

/* 記事の公開日（記事ページのURLに使われている） */
const ART_DATE = '2026-10-27';

/** 業種slug → その業種の記事slug */
const ARTICLE = {
  construction: 'koji-daicho-excel-genkai',
  manufacturing: 'seisan-kanri-excel-sotsugyo',
  wholesale: 'juhatchu-miss-nakusu',
  retail: 'zaiko-zure-genin',
  logistics: 'haisha-kousokujikan-kanri',
  realestate: 'yachin-nyukin-shoukomi',
  'nursing-care': 'kaigo-kiroku-nijyu-nyuryoku',
  medical: 'monshinhyo-web-ka',
  professional: 'shigyo-kigen-kanri',
  staffing: 'haken-teishokubi-kanri',
  'food-hospitality': 'genkaritsu-shimete-kara',
  maintenance: 'tenken-houkokusho-sakusei-kouritsu'
};

/** 業種ごとの「ひとこと」。相手の現場を名指しする一文 */
const HOOK = {
  construction: '工事ごとの原価が、締めてからしか見えない',
  manufacturing: '製造の指示が口頭で流れ、在庫はあるのに足りなくなる',
  wholesale: '注文がFAXと電話で届き、得意先ごとに単価が違う',
  retail: '店舗とネット販売で在庫が別物になっている',
  logistics: '明日の配車が担当者の頭の中にしかない',
  realestate: '家賃の入金消込を、通帳とExcelの目視で合わせている',
  'nursing-care': '手書きの記録を、事務所でもう一度打ち直している',
  medical: '予約の電話が鳴るたびに、受付の手が止まる',
  professional: '申告や登記の期限が、担当者の記憶と手帳にある',
  staffing: '抵触日が管理台帳の外にあり、確認が人頼みになっている',
  'food-hospitality': '原価率も人件費率も、月末に締めてから気づく',
  maintenance: '点検報告書づくりが、現場から戻ったあとの夜の仕事になっている'
};

/** 相手との関係別の書き出し（2パターン） */
const OPENINGS = [
  {
    key: 'subsidy',
    label: '補助金でご支援した先へ',
    text: (name) =>
      `${name} 様\n\nご無沙汰しております。TRUSTEP JAPAN の飛田でございます。\n補助金のご申請の折には、大変お世話になりました。その後、事業の進み具合はいかがでしょうか。`
  },
  {
    key: 'advisory',
    label: '経営・営業・人材育成でご支援した先へ',
    text: (name) =>
      `${name} 様\n\nご無沙汰しております。TRUSTEP JAPAN の飛田でございます。\nその節は、大変お世話になりました。その後、現場の動きはいかがでしょうか。`
  }
];

const SIGNATURE = `────────────────────────
TRUSTEP JAPAN株式会社　代表取締役　飛田 昌邦
〒102-0074 東京都千代田区九段南 1-5-6 りそな九段ビル 5F
TEL 03-6869-5250（平日 9:00-18:00）／ FAX 03-4216-7051
Mail info@trustep-japan.co.jp
${SITE}/
認定経営革新等支援機関
────────────────────────
※ 本メールは、これまでにお取引・ご支援のあった皆さまへ、
　 個別にお送りしております。今後のご案内が不要な場合は、
　 お手数ですが本メールにご返信にてお知らせください。
　 以後、ご案内をお送りいたしません。`;

/* ------------------------------------------------------------------ *
 *  本文の組み立て
 * ------------------------------------------------------------------ */
function buildBody(d, opening) {
  const hook = HOOK[d.slug] || 'いまの業務で手間になっているところ';
  const indUrl = `${SITE}/industries/${d.slug}.html`;
  const artUrl = ARTICLE[d.slug] ? `${SITE}/blog/${ART_DATE}-${ARTICLE[d.slug]}.html` : '';
  const pains = (d.pains || []).slice(0, 3).map((p) => `・${p.title}`).join('\n');

  return `${opening.text('○○')}

さて、本日は売り込みではなく、ご参考までのご連絡です。

当社はこれまで経営・営業・人材育成のご支援を本業としてまいりましたが、
社内にシステム開発のエンジニアが加わり、業務システムの開発も
お引き受けするようになりました。開発実績は200件を超えています。

このたび、${d.name}の皆さま向けのページを新しく公開いたしました。

　${indUrl}

${d.name}のお客様から、よくこういったお話を伺います。

${pains}

${hook}——
もし心当たりがございましたら、一度ご覧いただければ幸いです。
${artUrl ? `\nあわせて、この件を実務の観点でまとめた記事もご用意しました。\nシステムを入れずに、いまのやり方のままできる改善も書いております。\n\n　${artUrl}\n` : ''}
ご相談・お見積り・画面のご提示まで費用はかかりません。
全国オンラインで対応しておりますので、お気軽にお声がけください。

もちろん、いますぐ何かという話ではございません。
頭の片隅に置いていただければ、それで十分でございます。

引き続き、どうぞよろしくお願いいたします。

${SIGNATURE}`;
}

function buildGeneric(opening) {
  return `${opening.text('○○')}

さて、本日は売り込みではなく、ご参考までのご連絡です。

当社はこれまで経営・営業・人材育成のご支援を本業としてまいりましたが、
社内にシステム開発のエンジニアが加わり、業務システムの開発も
お引き受けするようになりました。開発実績は200件を超えています。

このたび、業種ごとの業務に合わせたページを新しく公開いたしました。

　${SITE}/industries/

建設、製造、卸売、小売・EC、運送、不動産、介護、医療、士業、
人材派遣、飲食・宿泊、設備保守——12の業種をご用意しております。

「市販のソフトが業務に合わない」「見積を取ったが高すぎた」
「Excelの手作業が担当者に貼り付いている」——
こうしたご相談を多くいただいております。

ご相談・お見積り・画面のご提示まで費用はかかりません。
全国オンラインで対応しておりますので、お気軽にお声がけください。

もちろん、いますぐ何かという話ではございません。
頭の片隅に置いていただければ、それで十分でございます。

引き続き、どうぞよろしくお願いいたします。

${SIGNATURE}`;
}

/* ------------------------------------------------------------------ *
 *  件名（2案ずつ）
 * ------------------------------------------------------------------ */
function subjects(d) {
  if (!d) {
    return [
      '【TRUSTEP JAPAN】業種別の業務システムのページを公開しました',
      '【ご参考】Excelの手作業を減らす、業種別のページをご用意しました'
    ];
  }
  return [
    `【ご参考】${d.name}向けの業務システムのページを公開しました`,
    `【TRUSTEP JAPAN】${d.name}のご相談で多い3つのこと`
  ];
}

/* ------------------------------------------------------------------ *
 *  読み込みと出力
 * ------------------------------------------------------------------ */
const ORDER = ['construction', 'manufacturing', 'wholesale', 'logistics', 'realestate',
  'nursing-care', 'medical', 'professional', 'staffing', 'retail', 'food-hospitality', 'maintenance'];

const all = readdirSync(DATA_DIR).filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(readFileSync(join(DATA_DIR, f), 'utf8')));
const bySlug = Object.fromEntries(all.map((d) => [d.slug, d]));
const ordered = ORDER.filter((s) => bySlug[s]).map((s) => bySlug[s]);

const esc = (s) => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

/* 1業種あたり 2つの書き出し × 本文 */
const blocks = [];
for (const d of ordered) {
  const subs = subjects(d);
  blocks.push({
    id: d.slug,
    icon: d.icon,
    name: d.name,
    subs,
    variants: OPENINGS.map((o) => ({ label: o.label, key: o.key, body: buildBody(d, o) }))
  });
}
blocks.push({
  id: 'general',
  icon: '📨',
  name: '業種が分からない方・その他',
  subs: subjects(null),
  variants: OPENINGS.map((o) => ({ label: o.label, key: o.key, body: buildGeneric(o) }))
});

/* ------------------------------------------------------------------ *
 *  HTML（社内用・コピーボタンつき）
 * ------------------------------------------------------------------ */
const nav = blocks.map((b) => `<a href="#${b.id}">${esc(b.icon)} ${esc(b.name)}</a>`).join('');

const body = blocks.map((b) => `
<section class="card" id="${b.id}">
  <h2><span class="ic">${esc(b.icon)}</span>${esc(b.name)}</h2>

  <div class="sub-wrap">
    <p class="lbl">件名（どちらか選んでください）</p>
    ${b.subs.map((s, i) => `<div class="row">
      <code class="sub">${esc(s)}</code>
      <button class="copy" data-copy="${esc(s)}">コピー</button>
    </div>`).join('')}
  </div>

  <div class="tabs">
    ${b.variants.map((v, i) => `<button class="tab${i === 0 ? ' on' : ''}" data-t="${b.id}-${v.key}">${esc(v.label)}</button>`).join('')}
  </div>

  ${b.variants.map((v, i) => `<div class="pane${i === 0 ? ' on' : ''}" id="${b.id}-${v.key}">
    <button class="copy big" data-copy-el="${b.id}-${v.key}-txt">本文をコピー</button>
    <pre id="${b.id}-${v.key}-txt">${esc(v.body)}</pre>
  </div>`).join('')}
</section>`).join('\n');

const html = `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>業種別ご案内メール 文面集｜社内用｜TRUSTEP JAPAN</title>
<style>
*{box-sizing:border-box}
body{margin:0;font-family:'Noto Sans JP',-apple-system,BlinkMacSystemFont,'Hiragino Sans','Yu Gothic',sans-serif;background:#f0f4fa;color:#16202e;line-height:1.8}
header{background:linear-gradient(160deg,#1a2f5e,#0d1f3c);color:#fff;padding:30px 24px}
header h1{margin:0 0 8px;font-size:21px}
header p{margin:0;font-size:13px;color:rgba(255,255,255,.78)}
.wrap{max-width:980px;margin:0 auto;padding:24px}
.howto{background:#fff;border:1px solid #e5e9f0;border-left:4px solid #b8963e;border-radius:12px;padding:18px 22px;margin-bottom:20px}
.howto h3{margin:0 0 10px;font-size:15px;color:#1a2f5e}
.howto ol{margin:0;padding-left:20px;font-size:14px}
.howto li{margin:5px 0}
.warn{background:#fff8f0;border:1px solid #e8c76a;border-radius:12px;padding:16px 20px;margin-bottom:22px;font-size:13.5px}
.warn b{color:#b8963e}
nav{display:flex;flex-wrap:wrap;gap:7px;margin-bottom:22px}
nav a{background:#fff;border:1px solid #e5e9f0;border-radius:8px;padding:7px 12px;font-size:12.5px;text-decoration:none;color:#16202e}
nav a:hover{border-color:#b8963e}
.card{background:#fff;border:1px solid #e5e9f0;border-radius:14px;padding:22px 24px;margin-bottom:20px;scroll-margin-top:16px}
.card h2{margin:0 0 16px;font-size:18px;color:#1a2f5e;display:flex;align-items:center;gap:9px}
.ic{font-size:22px}
.lbl{font-size:12px;font-weight:700;color:#61707f;margin:0 0 7px;letter-spacing:.04em}
.row{display:flex;gap:9px;align-items:center;margin-bottom:7px}
.sub{flex:1;background:#f6f8fb;border:1px solid #e5e9f0;border-radius:7px;padding:9px 12px;font-size:13.5px;font-family:inherit}
.copy{background:#1a2f5e;color:#fff;border:0;border-radius:7px;padding:9px 15px;font-size:12.5px;font-weight:700;cursor:pointer;font-family:inherit;white-space:nowrap}
.copy:hover{background:#0d1f3c}
.copy.ok{background:#2e8b57}
.copy.big{display:block;margin:0 0 10px;padding:11px 20px;font-size:13.5px;background:linear-gradient(135deg,#b8963e,#d4af50)}
.tabs{display:flex;gap:7px;margin:18px 0 12px;border-bottom:1px solid #e5e9f0;padding-bottom:10px}
.tab{background:#f6f8fb;border:1px solid #e5e9f0;border-radius:7px;padding:8px 14px;font-size:12.5px;cursor:pointer;font-family:inherit;color:#61707f}
.tab.on{background:#1a2f5e;color:#fff;border-color:#1a2f5e;font-weight:700}
.pane{display:none}
.pane.on{display:block}
pre{background:#f6f8fb;border:1px solid #e5e9f0;border-radius:10px;padding:18px;white-space:pre-wrap;word-break:break-word;font-family:inherit;font-size:13.5px;line-height:1.95;margin:0}
footer{text-align:center;padding:24px;font-size:12px;color:#9aa7b4}
@media print{.copy,.tabs,nav{display:none}.pane{display:block!important}}
</style>
</head>
<body>
<header>
  <h1>業種別 ご案内メール 文面集</h1>
  <p>既存のお客様・ご支援先へ個別にお送りする用｜社内資料（ホームページには公開されません）</p>
</header>

<div class="wrap">

<div class="howto">
  <h3>使い方</h3>
  <ol>
    <li>送る相手の業種を下から選びます</li>
    <li>件名を2案から選んで「コピー」</li>
    <li>相手との関係（補助金／経営支援）のタブを選び、「本文をコピー」</li>
    <li>メールソフトに貼り付け、冒頭の <b>○○ 様</b> を相手のお名前に直して送信</li>
  </ol>
</div>

<div class="warn">
  <b>送る前にご確認ください</b><br>
  ・一斉配信ではなく、<b>1通ずつ個別に</b>お送りください。関係のある方への連絡という形が保てます。<br>
  ・冒頭の「○○ 様」を必ず相手のお名前に直してください。<br>
  ・末尾の署名には、法令で必要な表示（会社名・住所・連絡先・ご案内停止の方法）を入れてあります。<b>削らずにそのままお使いください。</b><br>
  ・「ご案内は不要」とご返信があった方には、以後お送りにならないようご注意ください。
</div>

<nav>${nav}</nav>

${body}

</div>

<footer>TRUSTEP JAPAN株式会社｜社内用資料</footer>

<script>
document.addEventListener('click', function (e) {
  var t = e.target;
  if (t.classList.contains('tab')) {
    var id = t.dataset.t, card = t.closest('.card');
    card.querySelectorAll('.tab').forEach(function (b) { b.classList.toggle('on', b === t); });
    card.querySelectorAll('.pane').forEach(function (p) { p.classList.toggle('on', p.id === id); });
    return;
  }
  if (t.classList.contains('copy')) {
    var txt = t.dataset.copy;
    if (!txt && t.dataset.copyEl) { txt = document.getElementById(t.dataset.copyEl).innerText; }
    copyText(txt, t);
  }
});

/* コピーの実行。
   ファイルを直接開いた場合、ブラウザによっては新しい方式が使えないため、
   使えなければ昔からある方式に切り替える。それも駄目なら選択状態にして、
   手でコピーしていただけるようにする（押しても何も起きない状態を作らない）。 */
function copyText(txt, btn) {
  function done(ok) {
    var o = btn.textContent;
    btn.textContent = ok ? 'コピーしました' : '選択しました。⌘Cでコピー';
    btn.classList.add('ok');
    setTimeout(function () { btn.textContent = o; btn.classList.remove('ok'); }, ok ? 1500 : 2600);
  }
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(txt).then(function () { done(true); }, function () { legacy(); });
  } else {
    legacy();
  }
  function legacy() {
    var ta = document.createElement('textarea');
    ta.value = txt;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, ta.value.length);
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    if (ok) { done(true); return; }
    /* 最後の手段：本文そのものを選択状態にする */
    if (btn.dataset.copyEl) {
      var el = document.getElementById(btn.dataset.copyEl);
      var r = document.createRange(); r.selectNodeContents(el);
      var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
    }
    done(false);
  }
}
</script>
</body>
</html>
`;

if (!existsSync(OUT_DIR)) mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(join(OUT_DIR, '業種別ご案内メール.html'), html, 'utf8');

/* テキスト版（メールソフトに直接貼りたいとき用） */
const txt = blocks.map((b) =>
  `${'='.repeat(60)}\n【${b.name}】\n${'='.repeat(60)}\n\n` +
  b.subs.map((s, i) => `［件名${i + 1}］${s}`).join('\n') + '\n\n' +
  b.variants.map((v) => `---- ${v.label} ----\n\n${v.body}\n`).join('\n')
).join('\n\n');
writeFileSync(join(OUT_DIR, '業種別ご案内メール.txt'), txt, 'utf8');

console.log(`  ✓ sales-tools/業種別ご案内メール.html  (${blocks.length}業種 × 2パターン = ${blocks.length * 2}通)`);
console.log(`  ✓ sales-tools/業種別ご案内メール.txt   (テキスト版)`);
