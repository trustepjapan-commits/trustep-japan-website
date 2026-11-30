/* ============================================================================
 *  TRUSTEP GROW ／ 加盟ご提案資料（全体版）
 *  (tools/grow-proposal-deck.js)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  何をするか:
 *    加盟をご検討の方へお見せする提案資料（PowerPoint）を書き出します。
 *    中身は /grow/ のご案内ページと同じで、そこに載せていない
 *    「金額」を加えたものです。
 *
 *  ★金額について（2026-11-26 飛田様よりご確認）
 *      加盟金       通常 300万円 ／ 第1期の5社は 0円
 *      月額の本部費用 30万円（税別）
 *      ロイヤリティ  売上の10%。★消費税を含んだ売上から10%です（2026-11-26 確認）
 *      エンジニア派遣 ご希望の場合のみ 月額10万円（2026-11-26 確認）
 *    これらは、ご案内ページ（LP）には載せません。この資料だけに書きます。
 *
 *  ★手残りの計算の前提
 *      受注単価は1件あたり月額30万円（税別）、消費税は10%として計算しています。
 *      ロイヤリティは税込の売上（1件あたり33万円）に対して10%なので、
 *      1件あたり3.3万円です。税別の30万円に対する10%（3万円）ではありません。
 *
 *  ★まだ決まっていないこと（この資料では「ご相談時に」と書いています）
 *      ・第1期5社の、最初の6ヶ月間の月額のお取り扱い
 *      ・契約の期間、更新、途中でやめるときの条件、担当する地域
 *
 *  使い方:
 *    NODE_PATH="$(npm root -g)" node tools/grow-proposal-deck.js
 * ========================================================================== */

const path = require('node:path');
const fs = require('node:fs');
const pptxgen = require('pptxgenjs');

const ROOT = path.join(__dirname, '..');
const OUTDIR = path.join(ROOT, '提案資料');
const OUT = path.join(OUTDIR, 'TRUSTEP_GROW_加盟ご提案資料_2026-11-27.pptx');
const LOGO = path.join(ROOT, 'assets', 'images', 'trustep-grow-logo.png');

/* 見た目は tools/grow-deck-build.js（特典の内訳の資料）と同じにしています。
   2冊を並べてお渡ししても、ちぐはぐに見えないようにするためです。 */
const THEME = {
  name: 'TRUSTEP GROW',
  headFontFace: 'Yu Gothic',
  bodyFontFace: 'Yu Gothic',
  colors: {
    dk1: '071A35', lt1: 'FFFFFF', dk2: '0B2D5C', lt2: 'F4F7FB',
    accent1: '00A99D', accent2: '0757C9', accent3: '19C7BA',
    accent4: '2F7CE8', accent5: '5A6B7D', accent6: 'FF7A45',
    hlink: '0757C9', folHlink: '5A6B7D',
  },
};

const F = 'Yu Gothic';
const NAVY = '071A35', NAVY2 = '0B2D5C', BLUE = '0757C9', TQ = '00A99D',
      TQL = '19C7BA', MUTED = '5A6B7D', LINE = 'DCE3EC', BG = 'F4F7FB',
      WARN = 'FF7A45';

const pres = new pptxgen();
pres.layout = 'LAYOUT_WIDE';            /* 13.3 × 7.5 inch */
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.author = 'TRUSTEP JAPAN';
pres.company = 'TRUSTEP JAPAN';
pres.title = 'TRUSTEP GROW 加盟ご提案資料';
pres.subject = 'TRUSTEP GROW 次世代型AI経営支援フランチャイズ 加盟ご提案';

/* 下の帯（全ページ共通） */
const foot = (dark) => ([
  { text: { text: 'TRUSTEP GROW ／ 次世代型AI経営支援フランチャイズ　第1期 5社限定（2026年11月27日時点 残り2社）',
    options: { x: 0.75, y: 6.9, w: 8.2, h: 0.3, fontSize: 9,
      color: dark ? '8FA8C6' : MUTED, fontFace: F, align: 'left', isTextBox: true } } },
  { text: { text: 'TRUSTEP JAPAN株式会社',
    options: { x: 9.1, y: 6.9, w: 3.45, h: 0.3, fontSize: 9,
      color: dark ? '8FA8C6' : MUTED, fontFace: F, align: 'right', isTextBox: true } } },
]);

/* ---------- ページの型 ---------- */
pres.defineSlideMaster({
  title: 'TITLE_DARK', background: { color: NAVY },
  objects: [
    { rect: { x: 0, y: 0, w: 13.3, h: 7.5, fill: { color: NAVY } } },
    { rect: { x: 7.9, y: 0, w: 5.4, h: 7.5, fill: { color: NAVY2 } } },
    { placeholder: { options: { name: 'title', type: 'title', x: 0.9, y: 2.2, w: 6.6, h: 2.0,
        fontSize: 38, bold: true, color: 'FFFFFF', fontFace: F, valign: 'middle' }, text: '' } },
    { placeholder: { options: { name: 'body', type: 'body', x: 0.9, y: 4.35, w: 6.6, h: 1.5,
        fontSize: 15, color: 'CFE1F6', fontFace: F, valign: 'top' }, text: '' } },
  ],
});

pres.defineSlideMaster({
  title: 'STAT_DARK', background: { color: NAVY },
  objects: [
    { rect: { x: 0, y: 0, w: 13.3, h: 7.5, fill: { color: NAVY } } },
    { placeholder: { options: { name: 'title', type: 'title', x: 0.9, y: 0.55, w: 11.5, h: 0.75,
        fontSize: 22, bold: true, color: 'CFE1F6', fontFace: F, align: 'center', valign: 'middle' }, text: '' } },
    ...foot(true),
  ],
});

pres.defineSlideMaster({
  title: 'CONTENT', background: { color: 'FFFFFF' },
  objects: [
    { placeholder: { options: { name: 'title', type: 'title', x: 0.75, y: 0.5, w: 11.8, h: 0.8,
        fontSize: 30, bold: true, color: NAVY, fontFace: F, valign: 'middle' }, text: '' } },
    { placeholder: { options: { name: 'body', type: 'body', x: 0.75, y: 1.35, w: 11.8, h: 0.55,
        fontSize: 14, color: MUTED, fontFace: F, valign: 'top' }, text: '' } },
    ...foot(false),
  ],
});

/* ---------- よく使う部品 ---------- */
/* 四角いカード1枚（見出し＋説明） */
const card = (s, x, y, w, h, t, b, opt) => {
  const o = opt || {};
  s.addShape(pres.ShapeType.roundRect, {
    x, y, w, h, rectRadius: 0.1,
    fill: { color: o.fill || BG }, line: { color: o.line || LINE, width: o.line ? 1.5 : 1 },
    objectName: 'card-' + t,
  });
  if (o.no) {
    s.addShape(pres.ShapeType.ellipse, { x: x + 0.28, y: y + 0.28, w: 0.56, h: 0.56,
      fill: { color: o.noColor || BLUE }, line: { color: o.noColor || BLUE }, objectName: 'no-' + t });
    s.addText(String(o.no), { x: x + 0.28, y: y + 0.28, w: 0.56, h: 0.56, fontSize: 16, bold: true,
      color: 'FFFFFF', fontFace: F, align: 'center', valign: 'middle', isTextBox: true, margin: 0 });
  }
  const ty = o.no ? y + 1.0 : y + 0.26;
  s.addText(t, { x: x + 0.28, y: ty, w: w - 0.56, h: 0.5, fontSize: 14.5, bold: true,
    color: NAVY, fontFace: F, isTextBox: true, margin: 0, valign: 'top' });
  s.addText(b, { x: x + 0.28, y: ty + 0.52, w: w - 0.56, h: h - (ty - y) - 0.74, fontSize: 11,
    color: MUTED, fontFace: F, isTextBox: true, margin: 0, valign: 'top' });
};

/* 表の見出しセル */
const th = (t) => ({ text: t, options: { bold: true, color: 'FFFFFF', fill: { color: NAVY }, fontSize: 11.5 } });
/* 目立たせるセル */
const hi = (t, col) => ({ text: t, options: { bold: true, color: col || TQ, fill: { color: BG }, fontSize: 12.5 } });

/* 下に小さく置く断り書き */
const note = (s, t, y) => {
  s.addText(t, { x: 0.75, y: y || 6.35, w: 11.8, h: 0.45, fontSize: 10,
    color: MUTED, fontFace: F, isTextBox: true, valign: 'top' });
};

let s;

/* ================= 1. 表紙 ================= */
pres.addSection({ title: 'はじめに' });
s = pres.addSlide({ masterName: 'TITLE_DARK', sectionTitle: 'はじめに' });
s.addText('AI時代の、新しい\n経営支援ビジネスを。', { placeholder: 'title' });
s.addText('TRUSTEP GROW ／ 次世代型AI経営支援フランチャイズ\n加盟ご提案資料　2026年11月', { placeholder: 'body' });
if (fs.existsSync(LOGO)) {
  s.addShape(pres.ShapeType.roundRect, { x: 8.7, y: 1.95, w: 3.8, h: 1.5, rectRadius: 0.12,
    fill: { color: 'FFFFFF' }, line: { color: 'FFFFFF' }, objectName: 'cover-logo-card' });
  s.addImage({ path: LOGO, x: 9.0, y: 2.23, w: 3.2, h: 0.94, objectName: 'cover-logo' });
}
s.addShape(pres.ShapeType.roundRect, { x: 8.7, y: 3.65, w: 3.8, h: 1.95, rectRadius: 0.12,
  fill: { color: TQ }, line: { color: TQ }, objectName: 'cover-badge' });
s.addText('第1期 創業パートナー 5社限定', { x: 8.95, y: 3.85, w: 3.3, h: 0.35, fontSize: 11.5, bold: true,
  color: 'FFFFFF', fontFace: F, isTextBox: true, margin: 0 });
s.addText('残り 2 社', { x: 8.95, y: 4.2, w: 3.3, h: 0.78, fontSize: 34, bold: true,
  color: 'FFFFFF', fontFace: F, isTextBox: true, margin: 0 });
s.addText('加盟金 300万円 → 0円／お早めに', { x: 8.95, y: 4.98, w: 3.3, h: 0.45, fontSize: 13, bold: true,
  color: 'E6FAF8', fontFace: F, isTextBox: true, margin: 0 });
s.addNotes('無料相談の場でお見せする資料です。金額はご案内ページ（LP）には載せていません。');

/* ================= 2. ひとことで言うと ================= */
pres.addSection({ title: '事業の中身' });
s = pres.addSlide({ masterName: 'CONTENT', sectionTitle: '事業の中身' });
s.addText('ひとことで言うと', { placeholder: 'title' });
s.addText('単なるAI開発のフランチャイズではありません。', { placeholder: 'body' });
s.addShape(pres.ShapeType.roundRect, { x: 0.75, y: 2.0, w: 11.8, h: 1.5, rectRadius: 0.12,
  fill: { color: BG }, line: { color: TQ, width: 1.5 }, objectName: 'def-box' });
s.addText('TRUSTEP GROWは、営業・集客・システム開発・経営支援の4つをひとつにまとめた\n事業運営の土台を、本部がまるごとお渡しするフランチャイズです。',
  { x: 1.1, y: 2.0, w: 11.1, h: 1.5, fontSize: 19, bold: true, color: NAVY, fontFace: F,
    valign: 'middle', isTextBox: true, lineSpacingMultiple: 1.3 });
const whatRows = [
  ['加盟された方がすること', '商談して、案件にして、契約する。システムを作って、納める。お客様との関係を続ける。', TQ],
  ['本部がすること', '仕組みとノウハウを全部渡す。案件を管理する。品質を見る。最初の半年は一緒に動く。', BLUE],
  ['お客様に起きること', '毎月の手作業が減る。売り先が増える。新しい事業が立ち上がる。人が育つ。', MUTED],
];
whatRows.forEach(([t, b, col], i) => {
  const x = 0.75 + i * 4.03;
  card(s, x, 3.8, 3.78, 2.3, t, b, { line: col });
});
note(s, '※ システムを作るのは加盟店です。ただし本部のTRUSTEP AIを使うため、プログラムを書く必要はありません。エンジニアの採用も要りません。作り方は、ノウハウごとお渡しします。');
s.addNotes('最初に「何をする事業なのか」を1枚で。ここが曖昧だと後がすべて響かない。');

/* ================= 3. なぜ、いま ================= */
pres.addSection({ title: 'なぜ、いま' });
s = pres.addSlide({ masterName: 'CONTENT', sectionTitle: 'なぜ、いま' });
s.addText('なぜ、いま始めるのか', { placeholder: 'title' });
s.addText('中小企業の側に「AIを使いたい」気持ちはあっても、一緒に考えてくれる相手がいません。', { placeholder: 'body' });
const why = [
  ['人が採れない', '採用できないので、いまいる人の手を空けるしかありません。手作業を減らすご提案は、断られにくいご提案です。'],
  ['入れたいが、入れられない', '道具は安くなりましたが、自社の仕事に合わせて形にする人がいません。ここが空いています。'],
  ['相談できる相手が近くにいない', '大手のIT会社は、中小企業の数百万円の仕事には動きません。地元で相談に乗れる立場の値打ちが上がっています。'],
  ['一度入ると、長く続く', '仕事の仕組みは、入れ替えに手間がかかります。だから毎月の契約が続きやすく、売上が積み上がります。'],
];
why.forEach(([t, b], i) => {
  card(s, 0.75 + i * 3.02, 2.1, 2.77, 3.9, t, b, { no: i + 1, noColor: i === 3 ? TQ : BLUE });
});
note(s, '※ 市場の動きについての当社の見方です。特定の市場規模や成長率を保証するものではありません。');
s.addNotes('4枚目（長く続く）が、あとの「積み上がる収益」につながる。');

/* ================= 4. 4つの土台 ================= */
pres.addSection({ title: '本部が渡すもの' });
s = pres.addSlide({ masterName: 'CONTENT', sectionTitle: '本部が渡すもの' });
s.addText('本部が用意する、4つの土台', { placeholder: 'title' });
s.addText('ひとつの機能ではなく、事業を動かすための土台をまとめてお渡しします。', { placeholder: 'body' });
const base = [
  ['お客様を集める仕組み', 'Meta広告の運用支援、LP（1枚のご案内ページ）の制作、成果の出た型の共有。'],
  ['商談を手伝うAI', '商談中に次に聞くことを支え、終わったあとは振り返り。AIを相手にした練習もできます。'],
  ['システムをつくるAI', 'TRUSTEP AI。設計・開発・検査までを支えます。プログラムを書かずに、ご自身で作れます。'],
  ['お客様と案件の管理', '商談と案件の進み具合、売上の見込みと実績。事業の数字を1か所で見られます。'],
];
base.forEach(([t, b], i) => {
  card(s, 0.75 + i * 3.02, 2.1, 2.77, 2.5, t, b, { no: i + 1, noColor: TQ });
});
/* 本部 → 加盟店 → お客様 のつながり */
s.addText('本部・加盟店・中小企業のつながり', { x: 0.75, y: 4.85, w: 11.8, h: 0.4, fontSize: 14,
  bold: true, color: NAVY, fontFace: F, isTextBox: true });
const chain = [
  ['本部', '教育・品質の管理・経営の支援', NAVY2],
  ['全国の加盟店', '営業・お客様の開拓', BLUE],
  ['中小企業', '手作業を減らす・売上を増やす・人を育てる', TQ],
];
chain.forEach(([t, b, col], i) => {
  const x = 0.75 + i * 4.1;
  s.addShape(pres.ShapeType.roundRect, { x, y: 5.3, w: 3.55, h: 1.0, rectRadius: 0.1,
    fill: { color: col }, line: { color: col }, objectName: 'chain-' + i });
  s.addText(t, { x: x + 0.2, y: 5.42, w: 3.15, h: 0.35, fontSize: 14, bold: true,
    color: 'FFFFFF', fontFace: F, isTextBox: true, margin: 0 });
  s.addText(b, { x: x + 0.2, y: 5.76, w: 3.15, h: 0.45, fontSize: 10.5,
    color: 'E6FAF8', fontFace: F, isTextBox: true, margin: 0, valign: 'top' });
  if (i < 2) {
    s.addText('→', { x: x + 3.6, y: 5.3, w: 0.45, h: 1.0, fontSize: 20, bold: true,
      color: MUTED, fontFace: F, align: 'center', valign: 'middle', isTextBox: true, margin: 0 });
  }
});
s.addNotes('4つそろって初めて事業になる、という話。1つだけ渡す会社との違い。');

/* ================= お渡しするもの（2026-11-26 追加） =================
 *  ★当社が FDE支援 としてお客様にご提供しているもの（trustep-japan.co.jp/fde-lp.html）
 *    そのものを、加盟店様の商品としてお渡しする、という話です。
 *    中身は fde-lp.html と必ずそろえること（金額・画面数・期間）。
 * ==================================================================== */
pres.addSection({ title: 'お渡しするもの' });

/* 5-1. 事業まるごと */
s = pres.addSlide({ masterName: 'CONTENT', sectionTitle: 'お渡しするもの' });
s.addText('お渡しするのは、この事業まるごとです', { placeholder: 'title' });
s.addText('当社がいまお客様にご提供している「FDE支援」。その商品を、そのまま御社の商品にしていただけます。', { placeholder: 'body' });
s.addShape(pres.ShapeType.roundRect, { x: 0.75, y: 2.0, w: 11.8, h: 1.25, rectRadius: 0.12,
  fill: { color: BG }, line: { color: TQ, width: 1.5 }, objectName: 'whole-box' });
s.addText('trustep-japan.co.jp/fde-lp.html に載っているものが、そのまま御社の商品になります。',
  { x: 1.1, y: 2.0, w: 11.1, h: 1.25, fontSize: 18, bold: true, color: NAVY, fontFace: F,
    valign: 'middle', isTextBox: true });
const whole = [
  ['商品', '何を売るのか。中小企業向けのAI業務システム開発（FDE支援）そのものです。'],
  ['売り方', '契約前に動くデモをお見せして決めていただく、当社の売り方をそのままお渡しします。'],
  ['作り方', 'TRUSTEP AIを使った設計・開発・検査の進め方。プログラムを書かずに作れます。'],
  ['値段の付け方', '月額いくらで、どこまで作るのか。当社が実際に使っている考え方をお渡しします。'],
  ['お客様への説明', 'ご提案資料、お見積書、費用対効果の出し方、よくある質問への答え方まで。'],
  ['納めたあと', '保守のご契約の結び方と、続けていただくための関わり方。'],
];
whole.forEach(([t, b], i) => {
  const x = 0.75 + (i % 3) * 4.03;
  const y = 3.5 + Math.floor(i / 3) * 1.45;
  card(s, x, y, 3.78, 1.3, t, b);
});
note(s, '※ 当社が実際にお客様にご提供している内容です。加盟店様が同じ成果をお出しになることを保証するものではありません。');
s.addNotes('「ノウハウを渡す」ではなく「事業をまるごと渡す」。ここが伝わるかどうかが分かれ目。');

/* 5-2. 作れるシステムの例 */
s = pres.addSlide({ masterName: 'CONTENT', sectionTitle: 'お渡しするもの' });
s.addText('御社の商品になるもの', { placeholder: 'title' });
s.addText('これまでにご依頼の多かった領域です。ここに無いものでもお請けしています。', { placeholder: 'body' });
const builds = [
  ['見積書・請求書の自動作成', '案件情報を入れるだけで、見積書・請求書・納品書を自動で作成。転記の間違いをなくします。'],
  ['営業管理・顧客管理', '顧客・案件・進捗・担当者を一元管理。誰がどこまで進めているかが一覧で分かります。'],
  ['AI議事録・報告書の作成', '打ち合わせの音声から議事録の下書きを作成。日報・報告書も話した内容から形にします。'],
  ['予約・問い合わせ管理', 'Webからの予約・問い合わせを自動で受け付け、担当者へ振り分け。対応漏れを防ぎます。'],
  ['AIチャット・社内FAQ', '社内の規程やマニュアルをAIに読ませ、質問に答えられるようにします。'],
  ['Excel業務の自動化', 'いま使っているExcelの集計・転記・突き合わせを、使い慣れた形のまま自動化します。'],
  ['建設業向けの業務改善', '工事台帳、実行予算、原価管理、日報、写真台帳。二重入力をまとめます。'],
  ['不動産業向けの業務管理', '物件管理、入居者情報、家賃の入金消込、更新案内。毎月の事務作業を自動化します。'],
];
builds.forEach(([t, b], i) => {
  const x = 0.75 + (i % 4) * 3.02;
  const y = 2.1 + Math.floor(i / 4) * 2.1;
  card(s, x, y, 2.77, 1.95, t, b);
});
note(s, '※ 当社がこれまでに手がけてきた領域です。作れるものはここに限りません。');
s.addNotes('業種に強い会社様ほど刺さる。「御社のお客様の業種は？」と聞いて、その欄を指す。');

/* 5-2b. みんなで積み上げる実績（2026-11-26 追加）
   ★ trustep-works.vercel.app の中身。件数を直すときは、実物を数えてから直すこと。 */
s = pres.addSlide({ masterName: 'CONTENT', sectionTitle: 'お渡しするもの' });
s.addText('実績は、チームみんなの信用になります', { placeholder: 'title' });
s.addText('本部と加盟店の実績を1か所に集めた共有サイトを、そのままお客様にお見せいただけます。', { placeholder: 'body' });
const worksFacts = [
  ['73件', '掲載している開発実績'],
  ['8業種', '業種から探せます'],
  ['体験デモ', 'その場で触れる実績つき'],
  ['画面数まで', '規模と期間を数字で公開'],
];
worksFacts.forEach(([v, l], i) => {
  const x = 0.75 + i * 3.02;
  s.addShape(pres.ShapeType.roundRect, { x, y: 2.05, w: 2.77, h: 1.3, rectRadius: 0.1,
    fill: { color: BG }, line: { color: i === 0 ? TQ : LINE, width: i === 0 ? 1.5 : 1 },
    objectName: 'wf-' + i });
  s.addText(v, { x: x + 0.22, y: 2.22, w: 2.33, h: 0.6, fontSize: 26, bold: true,
    color: i === 0 ? TQ : BLUE, fontFace: F, isTextBox: true, margin: 0 });
  s.addText(l, { x: x + 0.22, y: 2.84, w: 2.33, h: 0.4, fontSize: 11,
    color: MUTED, fontFace: F, isTextBox: true, margin: 0 });
});
s.addShape(pres.ShapeType.roundRect, { x: 0.75, y: 3.55, w: 11.8, h: 0.6, rectRadius: 0.1,
  fill: { color: NAVY }, line: { color: NAVY }, objectName: 'works-url' });
s.addText('trustep-works.vercel.app', { x: 0.75, y: 3.55, w: 11.8, h: 0.6, fontSize: 15, bold: true,
  color: 'FFFFFF', fontFace: F, align: 'center', valign: 'middle', isTextBox: true });
const worksWhy = [
  ['実績ゼロでも、商談に行けます', '「うちはまだ1件もありません」と言わずに済みます。本部とほかの加盟店が積み上げた73件を、その場でお見せいただけます。'],
  ['お納めしたものが、ここに積み上がります', '加盟店が納めたシステムも、お客様のご承諾をいただいたうえでここに載せます。自分の実績が、チーム全体の資産になります。'],
  ['触れるから、信じてもらえます', '資料の写真ではなく、実際に操作できるデモが並んでいます。画面数も期間も数字で出しているので、話が具体的になります。'],
];
worksWhy.forEach(([t, b], i) => {
  card(s, 0.75 + i * 4.03, 4.35, 3.78, 1.75, t, b, { line: i === 0 ? TQ : null });
});
/* ★パスワードは、この資料には絶対に書かないこと（配った先から漏れます）。
     「後ほど直接お渡しします」とだけ、小さく添えます。 */
note(s, '※ このサイトをご覧いただくにはパスワードが必要です。必要な方には、後ほど直接お渡しします。　※ 掲載しているのは、お客様のご承諾をいただいたものか、デモ用の架空データに置き換えたものだけです。守秘義務のあるお客様は、社名を業種の表記に置き換えています。件数は2026年11月27日時点のものです。');
s.addNotes('商談ではこちらで開いて見せる。パスワードは口頭か別便で。資料には書かない。');

/* 5-3. 値段の付け方 */
s = pres.addSlide({ masterName: 'CONTENT', sectionTitle: 'お渡しするもの' });
s.addText('値段の付け方も、そのままお渡しします', { placeholder: 'title' });
s.addText('当社が実際にお客様にご提示している条件です。御社も同じ形でお売りいただけます。', { placeholder: 'body' });
const priceCards = [
  ['月額 30万円（税別）', '1ヶ月から。これが基本の売価です。'],
  ['初期費用 0円', '着手金・初期設定費はいただきません。'],
  ['最低契約期間 1ヶ月', '長期契約の縛りはありません。'],
  ['契約前のデモ 無料', 'デモの作成に費用はかかりません。'],
];
priceCards.forEach(([t, b], i) => {
  const x = 0.75 + i * 3.02;
  s.addShape(pres.ShapeType.roundRect, { x, y: 2.05, w: 2.77, h: 1.1, rectRadius: 0.1,
    fill: { color: BG }, line: { color: i === 0 ? TQ : LINE, width: i === 0 ? 1.5 : 1 },
    objectName: 'pc-' + i });
  s.addText(t, { x: x + 0.22, y: 2.18, w: 2.33, h: 0.42, fontSize: 14, bold: true,
    color: i === 0 ? TQ : NAVY, fontFace: F, isTextBox: true, margin: 0, valign: 'top' });
  s.addText(b, { x: x + 0.22, y: 2.62, w: 2.33, h: 0.45, fontSize: 10,
    color: MUTED, fontFace: F, isTextBox: true, margin: 0, valign: 'top' });
});
/* ★2026-11-26：売価は加盟店が変えてよい。ただし売上の共有は必須、という話。 */
s.addShape(pres.ShapeType.roundRect, { x: 0.75, y: 3.3, w: 11.8, h: 0.68, rectRadius: 0.1,
  fill: { color: BG }, line: { color: TQ, width: 1.5 }, objectName: 'price-free' });
s.addText([{ text: '売価は、御社がお決めになれます。', options: { bold: true, color: NAVY, fontSize: 14 } },
           { text: '作るものに応じて、30万円より高くお売りいただいて構いません（当社では60万円でお納めした実績もあります）。ただし、実際にいただいた金額に対する本部との売上の共有は必須です。', options: { color: NAVY, fontSize: 11.5 } }],
  { x: 1.05, y: 3.3, w: 11.2, h: 0.68, fontFace: F, valign: 'middle', isTextBox: true });
const scaleRows = [
  [th('期間と金額'), th('どこまで作れるか')],
  ['1ヶ月（30万円）', '画面数の少ない業務システム。実績では13画面の予実管理を約0.5〜1ヶ月で納品。'],
  ['3ヶ月（90万円）', '複数の業務をまたぐシステム。顧客管理と見積・請求がつながる形など。'],
  ['4ヶ月以上', '基幹システムの置き換え。実績では46〜50画面の規模を約1〜4ヶ月で納品。'],
  [hi('納めたあと'), { text: '月額5万円〜の保守。うち1万円を本部へ、加盟店に残るのは1つあたり月額4万円。', options: { bold: true, color: NAVY, fill: { color: BG }, fontSize: 11.5 } }],
];
s.addTable(scaleRows, { x: 0.75, y: 4.08, w: 11.8, colW: [2.4, 9.4],
  fontSize: 11.5, fontFace: F, color: NAVY, border: { type: 'solid', color: LINE, pt: 1 },
  rowH: 0.4, valign: 'middle', align: 'left', autoPage: false, objectName: 'table-scale' });
note(s, '※ 金額は当社がお客様にご提示しているものです。開発の範囲（画面数・データの量・外部サービスとの連携）と期間によって費用は変わります。売価を変えられた場合も、本部との売上の共有は実際にいただいた金額が基準になります。', 6.22);
s.addNotes('売価30万円。本部へのお支払いが月30万円なので、2社目から黒字という話とつながる。');

/* 5-4. 売り方 */
s = pres.addSlide({ masterName: 'CONTENT', sectionTitle: 'お渡しするもの' });
s.addText('売り方も、そのままお渡しします', { placeholder: 'title' });
s.addText('当社が実際に使っている売り方です。ゼロから考えていただく必要はありません。', { placeholder: 'body' });
const sellWay = [
  ['契約前の無料デモ', '提案書ではなく、お客様専用の動く画面をお見せします。「思っていたのと違う」が起きません。'],
  ['費用対効果を数字で', '何時間減って、いくら浮くのか。契約の前に数字でお出しします。決裁の場でそのまま使えます。'],
  ['ご提案資料 20ページ', '当社がお客様にお見せしている資料を、御社の名前でお使いいただけます。'],
  ['30秒で分かる診断', '費用と期間の目安が30秒で分かる仕掛け。ご案内ページに置いてお使いになれます。'],
  ['無料相談から契約までの流れ', '何回お会いして、何をお見せして、いつ決めていただくか。順番が決まっています。'],
  ['よくある質問への答え方', 'お客様から必ず聞かれることと、その答え方。商談でそのまま使えます。'],
];
sellWay.forEach(([t, b], i) => {
  const x = 0.75 + (i % 3) * 4.03;
  const y = 2.1 + Math.floor(i / 3) * 2.1;
  card(s, x, y, 3.78, 1.95, t, b, { no: i + 1, noColor: i === 0 ? TQ : BLUE });
});
note(s, '※ 当社が実際に使っている進め方です。同じ成果をお出しになることを保証するものではありません。');
s.addNotes('「作れるか」より「売れるか」が不安な相手に。ここを厚く話す。');

/* ================= 5. 収益のかたち ================= */
pres.addSection({ title: '収益のかたち' });
s = pres.addSlide({ masterName: 'CONTENT', sectionTitle: '収益のかたち' });
s.addText('売って終わりではない。積み上がります。', { placeholder: 'title' });
s.addText('1件ごとの受注で終わらせず、毎月の継続契約として積み上げます。', { placeholder: 'body' });
s.addChart(pres.ChartType.bar, [{
  name: '月商（万円）',
  labels: ['1ヶ月目', '2ヶ月目', '3ヶ月目', '4ヶ月目', '5ヶ月目', '6ヶ月目'],
  values: [30, 60, 90, 120, 150, 180],
}], {
  x: 0.75, y: 2.1, w: 7.5, h: 3.2, barDir: 'col', barGrouping: 'clustered',
  chartColors: [TQ], showLegend: false, showValue: true, dataLabelPosition: 'outEnd',
  dataLabelColor: NAVY, dataLabelFontSize: 11, dataLabelFontFace: '+mn-lt', dataLabelFontBold: true,
  catAxisLabelColor: NAVY, catAxisLabelFontSize: 11, catAxisLabelFontFace: '+mn-lt',
  valAxisLabelColor: MUTED, valAxisLabelFontSize: 10, valAxisLabelFontFace: '+mn-lt',
  valGridLine: { color: LINE, size: 1 }, catGridLine: { style: 'none' },
  valAxisMaxVal: 220, barGapWidthPct: 55, objectName: 'chart-stack',
});
card(s, 8.55, 2.1, 4.0, 1.5, '毎月1社ずつ増えると',
  '6ヶ月目には、6社分の月額が毎月入ります。新しく取った1社ぶんだけ増えるのではなく、前の月の分に積み上がります。', { line: TQ });
card(s, 8.55, 3.8, 4.0, 1.5, '止まるのは、解約のときだけ',
  '仕事の仕組みは入れ替えに手間がかかるため、契約が続きやすい性質があります。ただし解約が起きれば減ります。');
/* ★2026-11-26 追加：契約が終わっても保守の分は残る、という話。 */
s.addShape(pres.ShapeType.roundRect, { x: 0.75, y: 5.45, w: 11.8, h: 0.78, rectRadius: 0.1,
  fill: { color: BG }, line: { color: TQ, width: 1.5 }, objectName: 'maint-band' });
s.addText([{ text: '契約が終わっても、ゼロには戻りません。', options: { bold: true, color: NAVY, fontSize: 14 } },
           { text: 'お納めしたシステム1つあたり、月額5万円の保守のご契約が続きます。うち1万円を本部へお支払いいただき、', options: { color: NAVY, fontSize: 12.5 } },
           { text: '加盟店に残るのは1つあたり月額4万円', options: { bold: true, color: TQ, fontSize: 13 } },
           { text: 'です。お納めしたものが増えるほど、土台が厚くなります。', options: { color: NAVY, fontSize: 12.5 } }],
  { x: 1.05, y: 5.45, w: 11.2, h: 0.78, fontFace: F, valign: 'middle', isTextBox: true });
note(s, '※ 1件あたり月額30万円で、毎月1社ご契約いただき、解約がなかった場合の推移のイメージです。実際の受注の時期と件数を示すものではなく、売上を保証するものではありません。保守のご契約を続けるかどうかは、お客様のご判断によります。', 6.32);
s.addNotes('ここが提案の芯。1社取るたびに「土台が1段上がる」という言い方をする。');

/* ================= 6. 売上の試算 ================= */
s = pres.addSlide({ masterName: 'CONTENT', sectionTitle: '収益のかたち' });
s.addText('どこまで伸ばせるか', { placeholder: 'title' });
s.addText('受注単価は1件あたり月額30万円。当社がFDE支援としてお請けしている単価です。', { placeholder: 'body' });
const simRows = [
  [th('契約社数'), th('月商'), th('年商換算'), th('位置づけ')],
  ['1社', '30万円', '360万円', '最初の1件。本部が商談から納品まで同席します'],
  ['3社', '90万円', '1,080万円', '進め方が身につき、一人で回せるようになる頃'],
  ['5社', '150万円', '1,800万円', '事業として形になる'],
  ['10社', '300万円', '3,600万円', '担当者を増やすかどうかを考える段階'],
  ['20社', '600万円', '7,200万円', '組織で回す'],
  [hi('30社'), hi('900万円'), hi('1億800万円'), { text: '「1人1億」の目標モデル', options: { bold: true, color: NAVY, fill: { color: BG }, fontSize: 11.5 } }],
];
s.addTable(simRows, { x: 0.75, y: 2.1, w: 11.8, colW: [1.6, 2.0, 2.2, 6.0],
  fontSize: 12, fontFace: F, color: NAVY, border: { type: 'solid', color: LINE, pt: 1 },
  rowH: 0.52, valign: 'middle', align: 'left', autoPage: false, objectName: 'table-sim' });
note(s, '※ 各契約が月額30万円で12ヶ月続いた場合の売上の試算です。実績や収益を保証するものではありません。案件の内容・支援の量・慣れによって、担当できる件数は変わります。立ち上げの期間や契約の終了で、実際の年商は上下します。');
s.addNotes('「30社は一人で担当できる件数」という想定。システムと本部支援が前提だと必ず添える。');

/* ================= 7. 加盟の条件（金額） ================= */
pres.addSection({ title: '加盟の条件' });
s = pres.addSlide({ masterName: 'CONTENT', sectionTitle: '加盟の条件' });
s.addText('加盟の条件（お金のこと）', { placeholder: 'title' });
s.addText('お金のことは、先にすべてお伝えします。', { placeholder: 'body' });
/* ★2026-11-26：項目が14行に増えたので、お金の話と取り決めの話を2枚に分けました。
     1枚に詰めると下の断り書きと重なります。 */
const moneyRows = [
  [th('項目'), th('通常'), th('第1期 創業パートナー 5社'), th('備考')],
  ['加盟金', '300万円', hi('0 円'), '5社に達した時点で受付を終了します'],
  ['月額の本部費用（1ID目）', '30万円（税別）', '30万円（税別）', 'パソコン1台（1ID）あたりの利用料です'],
  ['IDを増やす場合', '2ID目 +20万円／3ID目以降 +15万円', '通常価格と変わりません', 'お使いになる方が増えたときに加わります'],
  ['ロイヤリティ', '売上の 10%', '売上の 10%', { text: '消費税を含んだ売上に対してかかります', options: { bold: true } }],
  ['システム利用料', '別途（目安 月3万円）', hi('加盟後6ヶ月間 0円', TQ), '7ヶ月目以降の扱いはご相談時に'],
  ['エンジニア派遣', '月額 10万円（税別）', '月額 10万円（税別）', 'ご希望の場合のみ。内容はご相談時に'],
  ['広告費', '加盟店のご負担', '加盟店のご負担', 'いくらから始めるかはご自由です'],
  ['保守の分の扱い', '5万円のうち1万円', '5万円のうち1万円', '加盟店に残るのは1つあたり月額4万円'],
];
s.addTable(moneyRows, { x: 0.75, y: 2.05, w: 11.8, colW: [2.4, 2.6, 2.8, 4.0],
  fontSize: 11, fontFace: F, color: NAVY, border: { type: 'solid', color: LINE, pt: 1 },
  rowH: 0.38, valign: 'middle', align: 'left', autoPage: false, objectName: 'table-money' });
note(s, '※ 加盟金・月額の本部費用・エンジニア派遣の金額は税別です。ロイヤリティは、消費税を含んだ売上に対して10%です。月額の本部費用はパソコン1台（1ID）あたりの利用料で、人数が増えるとその分が加わります。', 5.5);
s.addNotes('お金の話はここに全部。1IDあたりという点を必ず口頭で添える。');

/* 7-2. 加盟の条件（取り決めのこと） */
s = pres.addSlide({ masterName: 'CONTENT', sectionTitle: '加盟の条件' });
s.addText('加盟の条件（取り決めのこと）', { placeholder: 'title' });
s.addText('決まっていないことは、決まっていないとお伝えします。', { placeholder: 'body' });
const dealRows = [
  [th('項目'), th('通常'), th('第1期 創業パートナー 5社'), th('備考')],
  ['本部の伴走', '—', hi('加盟後6ヶ月間', TQ), '営業と案件に本部が付きます'],
  ['本部からお回しする案件', '月額を折半（各15万円）', '月額を折半（各15万円）', '本部の案件が重なったとき。件数は保証しません'],
  ['契約期間', '1年', '1年', '以降は1年ごとの自動更新です'],
  ['途中でやめるとき', '3ヶ月前に書面でお知らせ', '3ヶ月前に書面でお知らせ', '期間の途中でもおやめになれます'],
  ['12ヶ月未満でやめる場合', '—', '加盟金のご精算あり', '免除した300万円のうち、残りの月数分'],
  ['担当する地域', 'ご相談のうえ取り決め', 'ご相談のうえ取り決め', '区切る形も、区切らない形もあります'],
];
s.addTable(dealRows, { x: 0.75, y: 2.05, w: 11.8, colW: [2.4, 2.6, 2.8, 4.0],
  fontSize: 11, fontFace: F, color: NAVY, border: { type: 'solid', color: LINE, pt: 1 },
  rowH: 0.38, valign: 'middle', align: 'left', autoPage: false, objectName: 'table-deal' });
note(s, '※「ご相談のうえ取り決め」と書いた項目は、現在条件を整理している途中です。決まっていないことを、決まったようにはお伝えしません。', 4.9);
s.addNotes('ここが本題。曖昧にせず、決まっていないものは決まっていないと言う。');

/* ================= 8. 毎月の手残り ================= */
s = pres.addSlide({ masterName: 'CONTENT', sectionTitle: '加盟の条件' });
s.addText('本部へのお支払いを引くと、いくら残るか', { placeholder: 'title' });
s.addText('月額30万円（税別・1ID）と、消費税を含んだ売上の10%を引いた後の金額です。', { placeholder: 'body' });
/* ★ロイヤリティは税込の売上にかかります（2026-11-26 ご確認）。
     1件あたり 33万円（税込）× 10% = 3.3万円。税別の30万円 × 10% ではありません。 */
const profRows = [
  [th('契約社数'), th('月商（税別）'), th('月商（税込）'), th('本部へ（月額30万＋税込の10%）'), th('残る金額'), th('残る率')],
  ['1社', '30万円', '33万円', '33.3万円', { text: '▲3.3万円', options: { bold: true, color: WARN } }, { text: '—', options: { color: WARN } }],
  ['2社', '60万円', '66万円', '36.6万円', { text: '23.4万円', options: { bold: true, color: NAVY } }, '39%'],
  ['3社', '90万円', '99万円', '39.9万円', { text: '50.1万円', options: { bold: true, color: NAVY } }, '56%'],
  ['5社', '150万円', '165万円', '46.5万円', { text: '103.5万円', options: { bold: true, color: NAVY } }, { text: '69%', options: { bold: true, color: TQ } }],
  ['10社', '300万円', '330万円', '63.0万円', { text: '237万円', options: { bold: true, color: NAVY } }, '79%'],
  ['20社', '600万円', '660万円', '96.0万円', { text: '504万円', options: { bold: true, color: NAVY } }, '84%'],
  [hi('30社'), hi('900万円'), hi('990万円', NAVY), hi('129.0万円', NAVY), hi('771万円'), hi('86%')],
];
s.addTable(profRows, { x: 0.75, y: 2.05, w: 11.8, colW: [1.35, 1.85, 1.85, 3.05, 2.0, 1.7],
  fontSize: 11, fontFace: F, color: NAVY, border: { type: 'solid', color: LINE, pt: 1 },
  rowH: 0.41, valign: 'middle', align: 'left', autoPage: false, objectName: 'table-profit' });
/* ★表の下端（2.05 + 8行 × 0.41 = 5.33）より下に置くこと。重なります。 */
s.addShape(pres.ShapeType.roundRect, { x: 0.75, y: 5.5, w: 11.8, h: 0.66, rectRadius: 0.1,
  fill: { color: BG }, line: { color: TQ, width: 1.5 }, objectName: 'break-even' });
s.addText('2社目のご契約から、本部へのお支払いを上回ります。最初の1社だけの間は足が出ることを、先にお伝えしておきます。',
  { x: 1.05, y: 5.5, w: 11.2, h: 0.66, fontSize: 13, bold: true, color: NAVY, fontFace: F,
    valign: 'middle', isTextBox: true });
s.addText('※ 受注単価は1件あたり月額30万円（税別）、消費税は10%として計算しています。ロイヤリティは消費税を含んだ売上にかかるため、1件あたり3.3万円です。本部費用はお一人（1ID）での計算です。人数を増やす場合は、2ID目で月20万円、3ID目以降は1つにつき月15万円が加わります。エンジニア派遣（ご希望の場合・月額10万円）、ご自身の人件費・広告費などは引いていません。実際の手残りはこれより少なくなります。実績や収益を保証するものではありません。',
  { x: 0.75, y: 6.22, w: 11.8, h: 0.6, fontSize: 9.5, color: MUTED, fontFace: F,
    isTextBox: true, valign: 'top' });
s.addNotes('都合の悪い数字を先に出す。ここで信用が決まる。1社目で足が出る点は必ず口頭でも言う。ロイヤリティは税込の売上から10%。');

/* 8-2. 人数が増えても率は変わらない（2026-11-26 追加）
   ★数字の出どころ：売上＝1社あたり月30万円（税別）。
     本部へ＝システム利用料（1ID:30万／2ID目+20／3ID目以降+15）＋ 税込売上の10%。
     人件費・広告費などは引いていない。 */
s = pres.addSlide({ masterName: 'CONTENT', sectionTitle: '加盟の条件' });
s.addText('人数が増えても、残る率は変わりません', { placeholder: 'title' });
s.addText('お一人あたり5社をお持ちいただければ、何人になっても約70%が残ります。', { placeholder: 'body' });
const rateRows = [
  [th('体制'), th('契約社数'), th('月商（税別）'), th('本部へ'), th('残る金額'), th('残る率')],
  ['1人（1ID）', '5社', '150万円', '46.5万円', '103.5万円', { text: '69%', options: { bold: true, color: TQ } }],
  ['2人（2ID）', '10社', '300万円', '83.0万円', '217万円', { text: '72%', options: { bold: true, color: TQ } }],
  ['3人（3ID）', '15社', '450万円', '114.5万円', '335.5万円', { text: '75%', options: { bold: true, color: TQ } }],
  [{ text: '1人（1ID）', options: { fill: { color: BG } } }, { text: '30社', options: { fill: { color: BG } } }, { text: '900万円', options: { fill: { color: BG } } }, { text: '129.0万円', options: { fill: { color: BG } } }, { text: '771万円', options: { fill: { color: BG } } }, hi('86%')],
  [{ text: '2人（2ID）', options: { fill: { color: BG } } }, { text: '30社', options: { fill: { color: BG } } }, { text: '900万円', options: { fill: { color: BG } } }, { text: '149.0万円', options: { fill: { color: BG } } }, { text: '751万円', options: { fill: { color: BG } } }, hi('83%')],
  [{ text: '3人（3ID）', options: { fill: { color: BG } } }, { text: '30社', options: { fill: { color: BG } } }, { text: '900万円', options: { fill: { color: BG } } }, { text: '164.0万円', options: { fill: { color: BG } } }, { text: '736万円', options: { fill: { color: BG } } }, hi('82%')],
];
s.addTable(rateRows, { x: 0.75, y: 2.05, w: 11.8, colW: [2.0, 1.6, 2.1, 2.1, 2.2, 1.8],
  fontSize: 11.5, fontFace: F, color: NAVY, border: { type: 'solid', color: LINE, pt: 1 },
  rowH: 0.42, valign: 'middle', align: 'left', autoPage: false, objectName: 'table-rate' });
s.addShape(pres.ShapeType.roundRect, { x: 0.75, y: 5.1, w: 11.8, h: 0.75, rectRadius: 0.1,
  fill: { color: BG }, line: { color: TQ, width: 1.5 }, objectName: 'rate-band' });
s.addText([{ text: 'お一人あたり5社で、約70%。', options: { bold: true, color: NAVY, fontSize: 14 } },
           { text: '人数が2人、3人と増えても、1人あたりの持ち社数が同じなら率はほぼ変わりません。社数が増えるほど、率は上がります（下の3行）。', options: { color: NAVY, fontSize: 12 } }],
  { x: 1.05, y: 5.1, w: 11.2, h: 0.75, fontFace: F, valign: 'middle', isTextBox: true });
s.addText('※ この率は、本部へのお支払い（システムの月額利用料と、消費税を含んだ売上の10%）だけを引いたものです。ご自身や従業員の方の人件費、広告費、交通費、事務所の費用などは引いていません。従業員を雇われる場合は、その分だけ率が下がります。実績や収益を保証するものではありません。',
  { x: 0.75, y: 5.98, w: 11.8, h: 0.6, fontSize: 9.5, color: MUTED, fontFace: F,
    isTextBox: true, valign: 'top' });
s.addNotes('「3人でも70%」の根拠。人件費は引いていない点を必ず口頭で添える。');

/* ================= 9. 第1期5社の条件 ================= */
pres.addSection({ title: '第1期5社' });
s = pres.addSlide({ masterName: 'STAT_DARK', sectionTitle: '第1期5社' });
s.addText('第1期 創業パートナー 5社限定の条件（2026年11月27日時点 残り2社）', { placeholder: 'title' });
s.addText([{ text: '加盟金 ', options: { fontSize: 30, bold: true, color: 'FFFFFF' } },
           { text: '300', options: { fontSize: 56, bold: true, color: '8FA8C6', strike: true } },
           { text: ' 万円 → ', options: { fontSize: 30, bold: true, color: 'FFFFFF' } },
           { text: '0', options: { fontSize: 96, bold: true, color: TQL } },
           { text: ' 円', options: { fontSize: 40, bold: true, color: 'FFFFFF' } }],
  { x: 0.9, y: 1.6, w: 11.5, h: 1.6, align: 'center', fontFace: F, isTextBox: true });
const bonus5 = [
  ['加盟金', '300万円 → 0円'],
  ['本部の伴走', '加盟後6ヶ月間'],
  ['システム利用料', '加盟後6ヶ月間 0円'],
  ['12の特典', '自社で用意すると約1,290万円相当'],
];
bonus5.forEach(([t, v], i) => {
  const x = 0.9 + i * 2.95;
  s.addShape(pres.ShapeType.roundRect, { x, y: 3.5, w: 2.75, h: 1.5, rectRadius: 0.1,
    fill: { color: NAVY2 }, line: { color: '1E4B86', width: 1 }, objectName: 'b5-' + i });
  s.addText(t, { x: x + 0.2, y: 3.68, w: 2.35, h: 0.35, fontSize: 11.5, bold: true,
    color: TQL, fontFace: F, isTextBox: true, margin: 0 });
  s.addText(v, { x: x + 0.2, y: 4.02, w: 2.35, h: 0.85, fontSize: 13, bold: true,
    color: 'FFFFFF', fontFace: F, isTextBox: true, margin: 0, valign: 'top' });
});
s.addText('5社のうち3社が決まり、残りは2社です（2026年11月27日時点）。5社に達した時点で受付を終了します。お早めにご相談ください。\n月額の本部費用（30万円・税別）と、ロイヤリティ（消費税を含んだ売上の10%）は、第1期の5社も同じ条件です。',
  { x: 1.4, y: 5.25, w: 10.5, h: 0.95, fontSize: 12.5, color: 'CFE1F6', fontFace: F,
    align: 'center', isTextBox: true, lineSpacingMultiple: 1.3 });
s.addNotes('1,290万円の内訳は別冊（特典の内訳の資料）でお見せする。');

/* ================= 10. 6ヶ月の道筋 ================= */
pres.addSection({ title: '加盟後の道筋' });
s = pres.addSlide({ masterName: 'CONTENT', sectionTitle: '加盟後の道筋' });
s.addText('加盟してからの6ヶ月', { placeholder: 'title' });
s.addText('何をいつまでにやるのかが決まっているので、お一人でも迷いません。', { placeholder: 'body' });
const road = [
  ['1ヶ月目', '立ち上げの準備', '自社のご案内ページと問い合わせの受け皿をつくり、どのお客様から声をかけるかを決めます。'],
  ['2ヶ月目', '最初の商談', '初回の商談には本部が同席します。聞き方と提案の進め方を、実際の場で身につけます。'],
  ['3ヶ月目', '初案件の着手', '受注後のご要望の整理から、システムの提供までを本部と一緒に進めます。'],
  ['4ヶ月目', '初案件のお納め', '納品とご説明まで本部が伴走します。失敗できない1件目を、お一人で抱えません。'],
  ['5ヶ月目', '2件目以降へ', '1件目の進め方を振り返り、ご自身で回せる形に整えます。集客の改善もここから。'],
  ['6ヶ月目', '事業として回す', '案件の管理と数字の見方を整え、毎月の契約を積み上げる形に移ります。'],
];
road.forEach(([n, t, b], i) => {
  const x = 0.75 + (i % 3) * 4.03;
  const y = 2.1 + Math.floor(i / 3) * 2.1;
  s.addShape(pres.ShapeType.roundRect, { x, y, w: 3.78, h: 1.9, rectRadius: 0.1,
    fill: { color: 'FFFFFF' }, line: { color: LINE, width: 1 }, objectName: 'road-' + i });
  s.addShape(pres.ShapeType.roundRect, { x: x + 0.25, y: y + 0.22, w: 1.1, h: 0.33, rectRadius: 0.16,
    fill: { color: BG }, line: { color: TQ, width: 1 }, objectName: 'roadn-' + i });
  s.addText(n, { x: x + 0.25, y: y + 0.22, w: 1.1, h: 0.33, fontSize: 10.5, bold: true,
    color: TQ, fontFace: F, align: 'center', valign: 'middle', isTextBox: true, margin: 0 });
  s.addText(t, { x: x + 0.25, y: y + 0.62, w: 3.28, h: 0.38, fontSize: 14.5, bold: true,
    color: NAVY, fontFace: F, isTextBox: true, margin: 0 });
  s.addText(b, { x: x + 0.25, y: y + 1.0, w: 3.28, h: 0.8, fontSize: 10.5,
    color: MUTED, fontFace: F, isTextBox: true, margin: 0, valign: 'top' });
});
note(s, '※ 7ヶ月目以降も本部の支援は続きますが、最初の6ヶ月の手厚い伴走とは内容が変わります。何をどこまでお支えするか、費用がかかるかどうかは、無料相談の場で個別にご案内します。');
s.addNotes('「いつ売上が立つか」ではなく「いつ何をするか」の話。売上の時期は保証しない。');

/* ================= 11. 認定の協力会社 ================= */
pres.addSection({ title: '認定制度' });
s = pres.addSlide({ masterName: 'CONTENT', sectionTitle: '認定制度' });
s.addText('自社の名前を残したまま、本部が認めた協力会社に', { placeholder: 'title' });
s.addText('看板を掛け替えていただく必要はありません。', { placeholder: 'body' });
const cert = [
  ['認定証と認定ロゴ', '名刺や自社のホームページに掲げていただけます。'],
  ['公式サイトでのご紹介', '本部のサイトから、加盟店としてご紹介します。'],
  ['認定の研修', '一定の品質でお客様にご提供いただくための研修をご用意します。'],
  ['案件の融通', '加盟店どうしで、手が足りないときに助け合える形をつくります。'],
  ['うまくいったやり方の共有', '成果の出た進め方を、加盟店の間で共有します。'],
  ['成果を出された方の表彰', '本部として、表に出してお伝えします。'],
];
cert.forEach(([t, b], i) => {
  const x = 0.75 + (i % 3) * 4.03;
  const y = 2.1 + Math.floor(i / 3) * 1.95;
  card(s, x, y, 3.78, 1.75, t, b);
});
note(s, '※ 認定の基準、品質の基準、更新の条件は、2026年11月時点で整理中です。内容が決まり次第ご案内します。');
s.addNotes('「自社ブランドを捨てなくていい」が刺さる相手（既存の法人）向け。');

/* ================= 12. 3つの形の違い ================= */
pres.addSection({ title: '他の形との違い' });
s = pres.addSlide({ masterName: 'CONTENT', sectionTitle: '他の形との違い' });
s.addText('加盟・OEM・紹介代理店の、ちがい', { placeholder: 'title' });
s.addText('当社と組んでいただく形は3つあります。どこまでご自身でやりたいかで決まります。', { placeholder: 'body' });
const vsRows = [
  [th(''), th('TRUSTEP GROW 加盟'), th('OEM提供'), th('紹介代理店')],
  ['何のための形か', '新しい事業の立ち上げ', 'いまの品ぞろえを増やす', 'お客様をつなぐ'],
  ['お客様の前に出る名前', '御社（認定の協力会社）', '御社', '当社'],
  ['商談をするのは', '加盟店（初回は本部が同席）', '御社', '当社'],
  ['つくるのは', '加盟店（本部のAIとノウハウで）', '当社', '当社'],
  ['お客様を集める支援', 'あります', '原則ありません', '要りません'],
  ['営業の教育', 'あります', '原則ありません', '要りません'],
  ['加盟店どうしのつながり', 'あります', 'ありません', 'ありません'],
  ['売上の立ち方', '加盟店の売上（毎月積み上がる）', '御社の売上', '紹介料（継続）'],
  ['始めるときの費用', '加盟金 0円（第1期5社）', 'お打ち合わせの場で', '0円'],
];
s.addTable(vsRows, { x: 0.75, y: 2.1, w: 11.8, colW: [3.0, 3.4, 2.7, 2.7],
  fontSize: 11.5, fontFace: F, color: NAVY, border: { type: 'solid', color: LINE, pt: 1 },
  rowH: 0.4, valign: 'middle', align: 'left', autoPage: false, objectName: 'table-vs' });
note(s, '※ どの形でも、システムを開発するのは当社（本部）です。迷われている場合は、いまのご状況からどれが合うかを一緒に整理します。');
s.addNotes('OEMと迷っている相手に。違いは「事業ごと渡すか、商品だけ渡すか」。');

/* ================= 13. 全国への広がり ================= */
pres.addSection({ title: '全国への広がり' });
s = pres.addSlide({ masterName: 'STAT_DARK', sectionTitle: '全国への広がり' });
s.addText('全国の加盟店が、つながる形を目指します', { placeholder: 'title' });
s.addText('加盟店が増えるほど、うまくいったやり方が集まり、手が足りないときに案件を融通し合えます。',
  { x: 1.4, y: 1.5, w: 10.5, h: 0.5, fontSize: 14, color: 'CFE1F6', fontFace: F,
    align: 'center', isTextBox: true });
const net = [
  ['2027年', '20社', '事業の形を固め、うまくいった進め方を積み上げます。'],
  ['2028年', '50社', '全国の主要なところへ広げます。'],
  ['2029年', '100社', '全国でのAI経営支援のつながりにします。'],
];
net.forEach(([y, n, b], i) => {
  const x = 0.9 + i * 3.95;
  s.addShape(pres.ShapeType.roundRect, { x, y: 2.4, w: 3.7, h: 2.7, rectRadius: 0.12,
    fill: { color: NAVY2 }, line: { color: i === 2 ? TQ : '1E4B86', width: i === 2 ? 1.5 : 1 },
    objectName: 'net-' + i });
  s.addText(y, { x: x + 0.25, y: 2.65, w: 3.2, h: 0.35, fontSize: 13, bold: true,
    color: TQL, fontFace: F, align: 'center', isTextBox: true, margin: 0 });
  s.addText(n, { x: x + 0.25, y: 3.0, w: 3.2, h: 1.0, fontSize: 46, bold: true,
    color: 'FFFFFF', fontFace: F, align: 'center', isTextBox: true, margin: 0 });
  s.addText(b, { x: x + 0.25, y: 4.05, w: 3.2, h: 0.85, fontSize: 11.5,
    color: 'CFE1F6', fontFace: F, align: 'center', isTextBox: true, margin: 0, valign: 'top' });
});
s.addText('※ 本部が掲げている目標であり、加盟店の数や、加盟された方の売上を確約するものではありません。',
  { x: 1.4, y: 5.5, w: 10.5, h: 0.5, fontSize: 11, color: '8FA8C6', fontFace: F,
    align: 'center', isTextBox: true });
s.addNotes('第1期に入る値打ち（先に地域を押さえられる）につなげる。');

/* ================= 14. 本部について ================= */
pres.addSection({ title: '本部' });
s = pres.addSlide({ masterName: 'CONTENT', sectionTitle: '本部' });
s.addText('本部について', { placeholder: 'title' });
s.addText('TRUSTEP JAPAN株式会社が本部として運営します。', { placeholder: 'body' });
const hqFacts = [['12年', '商社での営業経験'], ['7回', '年間優秀社員賞（6年連続）'], ['400社+', '経営支援の実績'], ['200社+', 'システム開発の実績']];
hqFacts.forEach(([v, l], i) => {
  const x = 0.75 + i * 3.02;
  s.addShape(pres.ShapeType.roundRect, { x, y: 2.1, w: 2.77, h: 1.4, rectRadius: 0.1,
    fill: { color: BG }, line: { color: LINE, width: 1 }, objectName: 'hqf-' + i });
  s.addText(v, { x: x + 0.25, y: 2.25, w: 3.28, h: 0.65, fontSize: 30, bold: true,
    color: BLUE, fontFace: F, isTextBox: true, margin: 0 });
  s.addText(l, { x: x + 0.25, y: 2.92, w: 3.28, h: 0.4, fontSize: 11.5,
    color: MUTED, fontFace: F, isTextBox: true, margin: 0 });
});
const hqTable = [
  [th('項目'), th('内容')],
  ['運営会社', 'TRUSTEP JAPAN株式会社'],
  ['代表者', '代表取締役 飛田 昌邦'],
  ['所在地', '〒102-0074 東京都千代田区九段南 1-5-6 りそな九段ビル 5F'],
  ['電話', '03-6869-5250（平日 9:00-18:00）'],
  ['事業内容', 'AIシステム開発・業務システム開発／経営コンサルティング／補助金申請支援／法人向け生成AI研修'],
  ['公式サイト', 'trustep-japan.co.jp'],
];
s.addTable(hqTable, { x: 0.75, y: 3.7, w: 11.8, colW: [2.3, 9.5],
  fontSize: 11.5, fontFace: F, color: NAVY, border: { type: 'solid', color: LINE, pt: 1 },
  rowH: 0.37, valign: 'middle', align: 'left', autoPage: false, objectName: 'table-hq' });
s.addNotes('経済産業省の認定経営革新等支援機関である点も、口頭で添える。');

/* ================= 15. よくあるご質問 ================= */
pres.addSection({ title: 'ご質問' });
/* ★2026-11-26：5問から10問に増やしたので、2ページに分けています。
     1ページに10問入れると字が小さくなり、商談で読めません。 */
const qaAll = [
  ['AIやシステムの知識がなくても始められますか。',
   '始められます。システムは加盟店ご自身が作りますが、本部のTRUSTEP AIを使うため、プログラムを書く必要はありません。作り方は本部がノウハウごとお渡しし、最初の案件は納品まで一緒に進めます。'],
  ['エンジニアを採用する必要はありますか。',
   'ありません。採用を前提としていないフランチャイズです。'],
  ['1ヶ月以内に売上が立ちますか。',
   '1ヶ月以内は、ご案内ページや集客の導線をつくる期間です。受注や売上が立つ時期を保証するものではありません。'],
  ['お客様が1社もない月でも、本部への費用はかかりますか。',
   'かかります。月額30万円（税別）は、ご契約のお客様が1社もない月でも発生します。これはパソコン1台（1ID）あたりの利用料で、2人目は月20万円、3人目以降は1人につき月15万円が加わります。'],
  ['契約期間はどのくらいですか。途中でやめられますか。',
   '契約期間は1年で、以降は1年ごとの自動更新です。3ヶ月前に書面でお知らせいただければ、期間の途中でもおやめになれます。長く縛る形にはしていません。'],
  /* ★2026-11-26 に追加した5問 */
  ['本部から案件をお回しいただいた場合、収入はどうなりますか。',
   '本部が受けている案件が重なったときに、加盟店へお回しすることがあります。その場合は、お客様からいただく月額を本部と加盟店で折半します（それぞれ月額15万円）。件数も受注も保証するものではありません。'],
  ['契約が終わったあとも、収入は残りますか。',
   '残ります。お納めしたシステム1つあたり、月額5万円の保守のご契約が続きます。うち1万円を本部へお支払いいただき、加盟店に残るのは月額4万円です。お納めしたものが増えるほど、土台が厚くなります。ただし保守を続けるかどうかは、お客様のご判断によります。'],
  ['お客様は、どうやって見つけるのですか。',
   '4つの道があります。①いまお持ちのお客様やお取引先にご提案する。これが最初の一歩で、一番早い道です。②お納めした企業が増えるほど、そこからご紹介が生まれます。③本部の集客の仕組みで、ご案内ページと広告からお問い合わせを集める。④本部から案件をお回しする場合があります。'],
  ['いまの仕事を続けながらでも、始められますか。',
   '始められます。ただし、お客様のお話を伺う時間と、本部との打ち合わせの時間は必要です。立ち上げの時期は、週に数日は動けるほうが進みが早くなります。'],
  ['最初の1社が決まるまで、どのくらいかかりますか。',
   '決まった期間はお約束できません。すでにお客様をお持ちの場合は早く、ゼロから集客を始める場合は時間がかかります。売上が立つ時期を保証するものではありません。'],
];
/* 5問ずつ、2ページに分けて並べます */
[0, 1].forEach((page) => {
  s = pres.addSlide({ masterName: 'CONTENT', sectionTitle: 'ご質問' });
  s.addText(page === 0 ? 'よくいただくご質問' : 'よくいただくご質問（つづき）', { placeholder: 'title' });
  qaAll.slice(page * 5, page * 5 + 5).forEach(([q, a], i) => {
    const y = 1.75 + i * 0.95;
    s.addShape(pres.ShapeType.ellipse, { x: 0.8, y: y + 0.05, w: 0.38, h: 0.38,
      fill: { color: BLUE }, line: { color: BLUE }, objectName: 'qa-' + page + '-' + i });
    s.addText('Q', { x: 0.8, y: y + 0.05, w: 0.38, h: 0.38, fontSize: 12, bold: true,
      color: 'FFFFFF', fontFace: F, align: 'center', valign: 'middle', isTextBox: true, margin: 0 });
    s.addText(q, { x: 1.4, y, w: 10.95, h: 0.4, fontSize: 14, bold: true, color: NAVY,
      fontFace: F, isTextBox: true, margin: 0 });
    s.addText(a, { x: 1.4, y: y + 0.4, w: 10.95, h: 0.52, fontSize: 10.5,
      color: MUTED, fontFace: F, isTextBox: true, margin: 0, valign: 'top' });
  });
  if (page === 1) {
    note(s, '※ このほかのご質問は trustep-japan.co.jp/grow/faq/ に16問まとめています。');
  }
  s.addNotes('答えにくい質問ほど先に出す。');
});

/* ================= 16. 次の一歩 ================= */
pres.addSection({ title: '次の一歩' });
s = pres.addSlide({ masterName: 'STAT_DARK', sectionTitle: '次の一歩' });
s.addText('次の一歩', { placeholder: 'title' });
s.addText('まずは45分の無料相談から', { x: 0.9, y: 1.6, w: 11.5, h: 0.9, fontSize: 36, bold: true,
  color: 'FFFFFF', fontFace: F, align: 'center', isTextBox: true });
s.addText('事業の中身・本部の支援・ご自身の事業との相性・費用と条件をご説明します。\nその場でご契約をお願いすることはありません。',
  { x: 2.4, y: 2.65, w: 8.5, h: 0.9, fontSize: 14, color: 'CFE1F6', fontFace: F,
    align: 'center', isTextBox: true });
const flow = [['01', '無料相談'], ['02', '条件確認・加盟手続き'], ['03', '立ち上げ準備'],
               ['04', '商談・初案件'], ['05', '改善・拡大']];
flow.forEach(([n, t], i) => {
  const x = 0.9 + i * 2.38;
  s.addShape(pres.ShapeType.roundRect, { x, y: 3.85, w: 2.18, h: 1.25, rectRadius: 0.1,
    fill: { color: i === 0 ? TQ : NAVY2 }, line: { color: i === 0 ? TQ : '1E4B86', width: 1 },
    objectName: 'flow-' + i });
  s.addText(n, { x: x + 0.15, y: 4.02, w: 1.88, h: 0.35, fontSize: 12, bold: true,
    color: i === 0 ? 'FFFFFF' : TQL, fontFace: F, align: 'center', isTextBox: true, margin: 0 });
  s.addText(t, { x: x + 0.1, y: 4.37, w: 1.98, h: 0.6, fontSize: 11, bold: true,
    color: 'FFFFFF', fontFace: F, align: 'center', valign: 'top', isTextBox: true, margin: 0 });
});
s.addText('TRUSTEP JAPAN株式会社　東京都千代田区九段南1-5-6 りそな九段ビル5F　TEL 03-6869-5250（平日 9:00-18:00）\ntrustep-japan.co.jp/grow/',
  { x: 0.9, y: 5.5, w: 11.5, h: 0.8, fontSize: 11, color: '8FA8C6', fontFace: F,
    align: 'center', isTextBox: true });
s.addNotes('申し込みはご案内ページのフォームから。第1期は5社限定。');

/* ---------- 書き出し ---------- */
(async () => {
  fs.mkdirSync(OUTDIR, { recursive: true });
  await pres.writeFile({ fileName: OUT });
  const applyThemePath = '/Users/tobitamasakuni/Library/Application Support/Claude/local-agent-mode-sessions/skills-plugin/b4dfc766-2a14-428a-9b05-afd6f1ccc12e/218b8d58-08aa-421b-8193-1ff422235211/skills/pptx/scripts/apply_theme.js';
  if (fs.existsSync(applyThemePath)) {
    const { applyTheme } = require(applyThemePath);
    await applyTheme(OUT, THEME);
  }
  console.log('作成しました:', OUT);
})();
