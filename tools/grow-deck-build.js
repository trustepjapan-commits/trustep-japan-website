/* TRUSTEP GROW ／ 加盟ご提案資料（金額の内訳） */
const pptxgen = require('pptxgenjs');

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
const LOGO = '/tmp/grow-pdf-extract/logo-000.png';   // 企画書から書き出したGROWロゴ（白背景）
const NAVY = '071A35', NAVY2 = '0B2D5C', BLUE = '0757C9', TQ = '00A99D',
      TQL = '19C7BA', MUTED = '5A6B7D', LINE = 'DCE3EC', BG = 'F4F7FB';

const pres = new pptxgen();
pres.layout = 'LAYOUT_WIDE';            // 13.3 × 7.5
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.author = 'TRUSTEP JAPAN';
pres.company = 'TRUSTEP JAPAN';
pres.title = 'TRUSTEP GROW 加盟ご提案資料';

const C = pres.SchemeColor;
const foot = (dark) => ([
  { text: { text: 'TRUSTEP GROW ／ 新FDE支援FC　事前予約 先着5社',
    options: { x: 0.75, y: 6.9, w: 8, h: 0.3, fontSize: 9,
      color: dark ? '8FA8C6' : MUTED, fontFace: F, align: 'left', isTextBox: true } } },
  { text: { text: 'TRUSTEP JAPAN株式会社',
    options: { x: 8.9, y: 6.9, w: 3.65, h: 0.3, fontSize: 9,
      color: dark ? '8FA8C6' : MUTED, fontFace: F, align: 'right', isTextBox: true } } },
]);

/* ---------- レイアウト ---------- */
pres.defineSlideMaster({
  title: 'TITLE_DARK', background: { color: NAVY },
  objects: [
    { rect: { x: 0, y: 0, w: 13.3, h: 7.5, fill: { color: NAVY } } },
    { rect: { x: 7.9, y: 0, w: 5.4, h: 7.5, fill: { color: NAVY2 } } },
    { placeholder: { options: { name: 'title', type: 'title', x: 0.9, y: 2.3, w: 6.6, h: 1.9,
        fontSize: 40, bold: true, color: 'FFFFFF', fontFace: F, valign: 'middle' }, text: '' } },
    { placeholder: { options: { name: 'body', type: 'body', x: 0.9, y: 4.3, w: 6.6, h: 1.5,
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

/* ---------- 部品 ---------- */
const money = (s, x, y, w, h, val, label, sub, accent) => {
  s.addShape(pres.ShapeType.roundRect, { x, y, w, h, rectRadius: 0.1,
    fill: { color: 'FFFFFF' }, line: { color: accent ? TQ : LINE, width: accent ? 1.5 : 1 },
    shadow: { type: 'outer', color: '071A35', opacity: 0.08, blur: 10, offset: 2, angle: 90 },
    objectName: 'card-' + label });
  s.addText(label, { x: x + 0.25, y: y + 0.18, w: w - 0.5, h: 0.32, fontSize: 12, bold: true,
    color: NAVY, fontFace: F, isTextBox: true, margin: 0 });
  s.addText([{ text: val, options: { fontSize: 30, bold: true, color: accent ? TQ : BLUE } },
             { text: ' 万円', options: { fontSize: 13, bold: true, color: MUTED } }],
    { x: x + 0.25, y: y + 0.52, w: w - 0.5, h: 0.52, fontFace: F, isTextBox: true, margin: 0 });
  s.addText(sub, { x: x + 0.25, y: y + 1.06, w: w - 0.5, h: h - 1.24, fontSize: 10.5,
    color: MUTED, fontFace: F, isTextBox: true, margin: 0, valign: 'top' });
};

/* ================= 1. 表紙 ================= */
pres.addSection({ title: 'はじめに' });
let s = pres.addSlide({ masterName: 'TITLE_DARK', sectionTitle: 'はじめに' });
s.addText('加盟いただく方が\n受け取るもの', { placeholder: 'title' });
s.addText('TRUSTEP GROW ／ 新FDE支援FC\n事前予約 先着5社｜2026年11月', { placeholder: 'body' });
// ロゴ（白背景のカードに載せる）
s.addShape(pres.ShapeType.roundRect, { x: 8.7, y: 2.05, w: 3.8, h: 1.5, rectRadius: 0.12,
  fill: { color: 'FFFFFF' }, line: { color: 'FFFFFF' }, objectName: 'cover-logo-card' });
s.addImage({ path: LOGO, x: 9.0, y: 2.33, w: 3.2, h: 0.94, objectName: 'cover-logo' });
// 事前予約のバッジ
s.addShape(pres.ShapeType.roundRect, { x: 8.7, y: 3.75, w: 3.8, h: 1.75, rectRadius: 0.12,
  fill: { color: TQ }, line: { color: TQ }, objectName: 'cover-badge' });
s.addText('事前予約', { x: 8.95, y: 3.98, w: 3.3, h: 0.35, fontSize: 13, bold: true,
  color: 'FFFFFF', fontFace: F, isTextBox: true, margin: 0 });
s.addText('先着 5 社', { x: 8.95, y: 4.3, w: 3.3, h: 0.78, fontSize: 34, bold: true,
  color: 'FFFFFF', fontFace: F, isTextBox: true, margin: 0 });
s.addText('加盟金0円・12の特典', { x: 8.95, y: 5.06, w: 3.3, h: 0.4, fontSize: 12,
  color: 'E6FAF8', fontFace: F, isTextBox: true, margin: 0 });
s.addNotes('加盟検討者に、無料相談の場でお見せする資料です。金額はLPには載せていません。');

/* ================= 2. 結論 ================= */
pres.addSection({ title: '結論' });
s = pres.addSlide({ masterName: 'STAT_DARK', sectionTitle: '結論' });
s.addText('自社で同じものを用意すると', { placeholder: 'title' });
s.addText([{ text: '総額 約', options: { fontSize: 40, bold: true, color: 'FFFFFF' } },
           { text: '1,290', options: { fontSize: 96, bold: true, color: TQL } },
           { text: ' 万円', options: { fontSize: 40, bold: true, color: 'FFFFFF' } }],
  { x: 0.9, y: 1.9, w: 11.5, h: 1.7, align: 'center', fontFace: F, isTextBox: true });
s.addShape(pres.ShapeType.roundRect, { x: 3.4, y: 3.95, w: 6.5, h: 1.25, rectRadius: 0.12,
  fill: { color: TQ }, line: { color: TQ }, objectName: 'zero-band' });
s.addText([{ text: '事前予約の先着5社は、これが ', options: { fontSize: 20, bold: true, color: 'FFFFFF' } },
           { text: '0円', options: { fontSize: 36, bold: true, color: 'FFFFFF' } }],
  { x: 3.4, y: 3.95, w: 6.5, h: 1.25, align: 'center', valign: 'middle', fontFace: F, isTextBox: true });
s.addText('金額は当社が開発・提供する場合の目安であり、過去の販売価格ではありません。実際の費用は内容・規模により変わります。',
  { x: 1.6, y: 5.5, w: 10.1, h: 0.5, fontSize: 11, color: '8FA8C6', fontFace: F,
    align: 'center', isTextBox: true });
s.addNotes('1,290万円は12項目の積み上げ。内訳は次のページ。');

/* ================= 3. 内訳の全体像 ================= */
pres.addSection({ title: '内訳' });
s = pres.addSlide({ masterName: 'CONTENT', sectionTitle: '内訳' });
s.addText('何にいくらかかるのか', { placeholder: 'title' });
s.addText('12の特典を、性質ごとに4つにまとめた内訳です。', { placeholder: 'body' });
money(s, 0.75, 2.05, 2.75, 1.95, '300', '加盟金', '本来いただく加盟金が0円', true);
money(s, 3.72, 2.05, 2.75, 1.95, '700', 'システム 3種', 'Meta広告運用支援／営業コパイロット／顧客・案件管理');
money(s, 6.69, 2.05, 2.75, 1.95, '180', '本部の伴走', '6ヶ月伴走／初回商談同席／初案件の納品伴走');
money(s, 9.66, 2.05, 2.75, 1.95, '110', '立ち上げ一式', '提案資料と契約書／自社LP／AIチャット／利用料6ヶ月');
s.addChart(pres.ChartType.bar, [{
  name: '金額（万円）', labels: ['加盟金', 'システム3種', '本部の伴走', '立ち上げ一式'],
  values: [300, 700, 180, 110],
}], {
  x: 0.75, y: 4.3, w: 11.8, h: 2.3, barDir: 'bar', barGrouping: 'clustered',
  chartColors: [BLUE], showLegend: false, showValue: true, dataLabelPosition: 'outEnd',
  dataLabelColor: NAVY, dataLabelFontSize: 12, dataLabelFontFace: '+mn-lt', dataLabelFontBold: true,
  catAxisLabelColor: NAVY, catAxisLabelFontSize: 12, catAxisLabelFontFace: '+mn-lt',
  valAxisLabelColor: MUTED, valAxisLabelFontSize: 10, valAxisLabelFontFace: '+mn-lt',
  valGridLine: { color: LINE, size: 1 }, catGridLine: { style: 'none' },
  valAxisMaxVal: 800, barGapWidthPct: 60, objectName: 'chart-breakdown',
});
s.addNotes('システム3種が700万円で最も大きい。開発するとそれだけかかるという説明。');

/* ================= 4. システム3種 ================= */
pres.addSection({ title: 'システム' });
s = pres.addSlide({ masterName: 'CONTENT', sectionTitle: 'システム' });
s.addText('使えるシステム 3種', { placeholder: 'title' });
s.addText('同じものを自社で開発すると、合わせて約700万円かかります。', { placeholder: 'body' });
const sys = [
  ['Meta広告運用支援システム', '300', 'LPと広告を組み合わせ、見込み客の獲得から問い合わせ・商談へ。広告運用に伴う作業と判断を支えます。'],
  ['営業コパイロット', '300', '商談中に次に聞くべきことを支援し、商談後は良かった点・改善点・次の行動を振り返ります。AIロールプレイで練習も重ねられます。'],
  ['顧客・案件管理システム', '100', '顧客情報、商談・案件の進捗、対応履歴、次のアクション、売上の予実までを一元管理します。'],
];
sys.forEach(([t, v, d], i) => {
  const x = 0.75 + i * 4.03;
  s.addShape(pres.ShapeType.roundRect, { x, y: 2.1, w: 3.78, h: 3.6, rectRadius: 0.1,
    fill: { color: BG }, line: { color: LINE, width: 1 }, objectName: 'sys-' + i });
  s.addShape(pres.ShapeType.ellipse, { x: x + 0.3, y: 2.4, w: 0.62, h: 0.62,
    fill: { color: BLUE }, line: { color: BLUE }, objectName: 'sysno-' + i });
  s.addText(String(i + 1), { x: x + 0.3, y: 2.4, w: 0.62, h: 0.62, fontSize: 18, bold: true,
    color: 'FFFFFF', fontFace: F, align: 'center', valign: 'middle', isTextBox: true, margin: 0 });
  s.addText(t, { x: x + 0.3, y: 3.15, w: 3.18, h: 0.75, fontSize: 15, bold: true,
    color: NAVY, fontFace: F, isTextBox: true, margin: 0, valign: 'top' });
  s.addText([{ text: v, options: { fontSize: 26, bold: true, color: BLUE } },
             { text: ' 万円相当', options: { fontSize: 11, bold: true, color: MUTED } }],
    { x: x + 0.3, y: 3.9, w: 3.18, h: 0.5, fontFace: F, isTextBox: true, margin: 0 });
  s.addText(d, { x: x + 0.3, y: 4.45, w: 3.18, h: 1.1, fontSize: 10.5, color: MUTED,
    fontFace: F, isTextBox: true, margin: 0, valign: 'top' });
});
s.addNotes('加盟店が毎日使う3つ。これを自前で用意するなら、開発費も運用も自分持ちになる。');

/* ================= 5. 本部の伴走 ================= */
pres.addSection({ title: '伴走' });
s = pres.addSlide({ masterName: 'CONTENT', sectionTitle: '伴走' });
s.addText('本部が一緒に動く部分', { placeholder: 'title' });
s.addText('人が動く支援です。合わせて約180万円かかります。', { placeholder: 'body' });
const walk = [
  ['加盟後6ヶ月間の本部伴走', '60', '営業と案件の進捗・課題を一緒に整理し、次の行動につなげます。', '月10万円 × 6ヶ月'],
  ['初回商談への本部同席', '30', '実際の商談を通じて、進め方を身につけられます。', '10万円 × 3回'],
  ['初案件の納品まで伴走', '90', '要望整理からシステム提供・納品まで支援します。', 'FDE単価 月30万円 × 平均3ヶ月'],
];
walk.forEach(([t, v, d, b], i) => {
  const y = 2.1 + i * 1.46;
  s.addShape(pres.ShapeType.roundRect, { x: 0.75, y, w: 11.8, h: 1.26, rectRadius: 0.08,
    fill: { color: 'FFFFFF' }, line: { color: LINE, width: 1 }, objectName: 'walk-' + i });
  s.addText([{ text: v, options: { fontSize: 28, bold: true, color: TQ } },
             { text: ' 万円', options: { fontSize: 11, bold: true, color: MUTED } }],
    { x: 1.05, y: y + 0.3, w: 2.1, h: 0.66, fontFace: F, isTextBox: true, margin: 0 });
  s.addText(t, { x: 3.3, y: y + 0.2, w: 5.2, h: 0.45, fontSize: 15, bold: true, color: NAVY,
    fontFace: F, isTextBox: true, margin: 0 });
  s.addText(d, { x: 3.3, y: y + 0.65, w: 5.2, h: 0.45, fontSize: 10.5, color: MUTED,
    fontFace: F, isTextBox: true, margin: 0 });
  s.addText('根拠：' + b, { x: 8.8, y: y + 0.42, w: 3.5, h: 0.45, fontSize: 10.5, color: MUTED,
    fontFace: F, align: 'right', isTextBox: true, margin: 0 });
});
s.addNotes('90万円だけは、FDEとして実際にお請けしている単価が根拠。');

/* ================= 6. 立ち上げ一式 ================= */
pres.addSection({ title: '立ち上げ' });
s = pres.addSlide({ masterName: 'CONTENT', sectionTitle: '立ち上げ' });
s.addText('立ち上げに要るもの一式', { placeholder: 'title' });
s.addText('ゼロから用意すると時間も費用もかかる部分です。合わせて約110万円。', { placeholder: 'body' });
const kit = [
  ['提案資料・契約書のひな形一式', '30', '書類をゼロから作る必要がありません'],
  ['自社LP・集客導線の構築', '50', '加盟後1ヶ月以内に、自分の看板をつくります'],
  ['AIチャット相談（12ヶ月）', '12', '日々の疑問をその場で解消できます'],
  ['システム利用料が6ヶ月間無料', '18', '最初の半年は、支援もシステムも費用ゼロ'],
];
kit.forEach(([t, v, d], i) => {
  const x = 0.75 + (i % 2) * 6.08, y = 2.15 + Math.floor(i / 2) * 1.9;
  money(s, x, y, 5.83, 1.65, v, t, d, false);
});
s.addText('※「自社LP・集客導線の構築」の1ヶ月以内は仕組みの構築期間です。受注や売上が発生する時期を保証するものではありません。',
  { x: 0.75, y: 6.1, w: 11.8, h: 0.45, fontSize: 10.5, color: MUTED, fontFace: F, isTextBox: true });
s.addNotes('システム利用料の6ヶ月無料は、事前予約の5社に限った条件。');

/* ================= 7. 一覧 ================= */
pres.addSection({ title: '一覧' });
s = pres.addSlide({ masterName: 'CONTENT', sectionTitle: '一覧' });
s.addText('12の特典と内訳', { placeholder: 'title' });
const head = (t) => ({ text: t, options: { bold: true, color: 'FFFFFF', fill: { color: NAVY }, fontSize: 11.5 } });
const rows = [
  [head(''), head('特典'), head('自社で用意すると'), head('金額の根拠')],
  ['01', '加盟金0円', '300万円', '本部設定（想定額・未確定）'],
  ['02', '加盟後6ヶ月間の本部伴走', '60万円', '月10万円 × 6ヶ月'],
  ['03', 'Meta広告運用支援システム', '300万円', '同等のシステムを開発した場合'],
  ['04', '営業コパイロット', '300万円', '同等のシステムを開発した場合'],
  ['05', '顧客・案件管理システム', '100万円', '同等のシステムを開発した場合'],
  ['06', '初回商談への本部同席', '30万円', '10万円 × 3回'],
  ['07', '初案件の納品まで本部が伴走', '90万円', 'FDE単価 月30万円 × 平均3ヶ月'],
  ['08', '提案資料・契約書のひな形一式', '30万円', '制作費相当'],
  ['09', '自社LP・集客導線の構築', '50万円', '制作費相当'],
  ['10', 'AIチャット相談', '12万円', '月1万円 × 12ヶ月'],
  ['11', '本部の導入事例を提案に使える', '—', '金額にしない'],
  ['12', 'システム利用料が6ヶ月間無料', '18万円', '月3万円 × 6ヶ月'],
  [{ text: '', options: { fill: { color: BG } } },
   { text: '合計', options: { bold: true, color: NAVY, fill: { color: BG }, fontSize: 12.5 } },
   { text: '1,290万円', options: { bold: true, color: TQ, fill: { color: BG }, fontSize: 13 } },
   { text: '', options: { fill: { color: BG } } }],
];
s.addTable(rows, { x: 0.75, y: 1.5, w: 11.8, colW: [0.6, 4.6, 2.2, 4.4],
  fontSize: 11, fontFace: F, color: NAVY, border: { type: 'solid', color: LINE, pt: 1 },
  rowH: 0.33, valign: 'middle', align: 'left', autoPage: false, objectName: 'table-all' });
s.addNotes('全12項目の一覧。相談の場でお渡しできる形。');

/* ================= 8. 根拠 ================= */
pres.addSection({ title: '根拠' });
s = pres.addSlide({ masterName: 'CONTENT', sectionTitle: '根拠' });
s.addText('金額の根拠について', { placeholder: 'title' });
const evid = [
  ['公開中の価格にもとづくもの', TQ,
   '「初案件の納品まで伴走」の90万円は、当社がFDEとしてお請けするときの単価 月30万円 ×\n平均3ヶ月です。この単価は当社サイトに掲載しています。'],
  ['当社が開発・提供する場合の目安', BLUE,
   'システム3種と、提案資料・自社LPの金額は、当社が同等のものを開発・提供する場合の目安です。\n過去にその価格で販売した実績ではありません。'],
  ['未確定のもの', MUTED,
   '加盟金300万円は想定額で、正式な決定も適用開始時期も未定です。本募集の開始時期が決まり\n次第、あらためてご案内します。'],
];
evid.forEach(([t, col, d], i) => {
  const y = 2.0 + i * 1.5;
  s.addShape(pres.ShapeType.ellipse, { x: 0.8, y: y + 0.08, w: 0.42, h: 0.42,
    fill: { color: col }, line: { color: col }, objectName: 'ev-' + i });
  s.addText(String(i + 1), { x: 0.8, y: y + 0.08, w: 0.42, h: 0.42, fontSize: 13, bold: true,
    color: 'FFFFFF', fontFace: F, align: 'center', valign: 'middle', isTextBox: true, margin: 0 });
  s.addText(t, { x: 1.45, y, w: 10.9, h: 0.45, fontSize: 16, bold: true, color: NAVY,
    fontFace: F, isTextBox: true, margin: 0 });
  s.addText(d, { x: 1.45, y: y + 0.5, w: 10.9, h: 0.8, fontSize: 11.5, color: MUTED,
    fontFace: F, isTextBox: true, margin: 0, valign: 'top' });
});
s.addText('いずれも売上・収益を保証するものではありません。各特典の適用条件・提供範囲・期間終了後の取り扱いは、無料相談で個別にご説明します。',
  { x: 0.75, y: 6.3, w: 11.8, h: 0.45, fontSize: 10.5, color: MUTED, fontFace: F, isTextBox: true });
s.addNotes('聞かれたら正直に。90万円以外は目安だと先に言う。');

/* ================= 9. 次の一歩 ================= */
pres.addSection({ title: '次の一歩' });
s = pres.addSlide({ masterName: 'STAT_DARK', sectionTitle: '次の一歩' });
s.addText('次の一歩', { placeholder: 'title' });
s.addText('まずは30分の無料相談から', { x: 0.9, y: 1.7, w: 11.5, h: 0.9, fontSize: 36, bold: true,
  color: 'FFFFFF', fontFace: F, align: 'center', isTextBox: true });
s.addText('事業の内容・本部の支援・ご自身の事業との相性・費用と条件をご説明します。\nその場でご契約をお願いすることはありません。',
  { x: 2.4, y: 2.75, w: 8.5, h: 0.9, fontSize: 14, color: 'CFE1F6', fontFace: F,
    align: 'center', isTextBox: true });
const steps = [['01', '無料相談'], ['02', '条件確認・加盟手続き'], ['03', '立ち上げ準備'],
               ['04', '商談・初案件'], ['05', '改善・拡大']];
steps.forEach(([n, t], i) => {
  const x = 0.9 + i * 2.38;
  s.addShape(pres.ShapeType.roundRect, { x, y: 3.95, w: 2.18, h: 1.25, rectRadius: 0.1,
    fill: { color: i === 0 ? TQ : NAVY2 }, line: { color: i === 0 ? TQ : '1E4B86', width: 1 },
    objectName: 'step-' + i });
  s.addText(n, { x: x + 0.15, y: 4.12, w: 1.88, h: 0.35, fontSize: 12, bold: true,
    color: i === 0 ? 'FFFFFF' : TQL, fontFace: F, align: 'center', isTextBox: true, margin: 0 });
  s.addText(t, { x: x + 0.1, y: 4.47, w: 1.98, h: 0.6, fontSize: 11, bold: true,
    color: 'FFFFFF', fontFace: F, align: 'center', valign: 'top', isTextBox: true, margin: 0 });
});
s.addText('TRUSTEP JAPAN株式会社　東京都千代田区九段南1-5-6 りそな九段ビル5F　TEL 03-6869-5250（平日 9:00-18:00）\ntrustep-japan.co.jp/grow/',
  { x: 0.9, y: 5.6, w: 11.5, h: 0.8, fontSize: 11, color: '8FA8C6', fontFace: F,
    align: 'center', isTextBox: true });
s.addNotes('相談の申し込みはLPのフォームから。事前予約は先着5社。');

/* ---------- 出力 ---------- */
(async () => {
  const out = '/tmp/grow-deck/TRUSTEP_GROW_加盟ご提案資料.pptx';
  await pres.writeFile({ fileName: out });
  const { applyTheme } = require('/Users/tobitamasakuni/Library/Application Support/Claude/local-agent-mode-sessions/skills-plugin/b4dfc766-2a14-428a-9b05-afd6f1ccc12e/218b8d58-08aa-421b-8193-1ff422235211/skills/pptx/scripts/apply_theme.js');
  await applyTheme(out, THEME);
  console.log('作成しました:', out);
})();
