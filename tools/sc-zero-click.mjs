#!/usr/bin/env node
/**
 * 1ページ目（10位以内）に出ているのにクリックが0の語を、塊ごとにまとめる。
 *
 * ★なぜ要るか（2026-11-30）
 *   5月の顧問記事を直したとき、1ページ目なのにクリックが0の語が
 *   その1記事だけで456表示あった。サイト全体で同じことが
 *   起きていないかを見るために作った。実測すると185語・1,176表示あった。
 *
 * ★数字の出どころ
 *   Search Console の実測値。推定は一切していない。
 *   取り方は sales-tools/search-console-log/README.md の「⑤」を見ること。
 *   入力は <日付>-1ページ目クリック0.tsv（語 / 表示 / 順位 のタブ区切り）。
 *
 * 使い方:
 *   node tools/sc-zero-click.mjs                 … 最新のTSVを読む
 *   node tools/sc-zero-click.mjs <TSVのパス>     … 指定したものを読む
 *   node tools/sc-zero-click.mjs --all           … 塊ごとに語を全部出す
 */
import fs from 'node:fs';
import path from 'node:path';

const LOG_DIR = 'sales-tools/search-console-log';

// 塊の定義。上から順に当てはめ、最初に当たったものに入れる（重複して数えない）。
const GROUPS = [
  {
    name: '社名の打ち間違い・よその会社さがし',
    actionable: false,
    why: '当社を探している語ではない。直しても押されない',
    test: q =>
      /^(いstp|えstp|tepcs|trustforge|trp|atp|etpts|sttp|ttjp|ttpp|tp|trsp|tstp|teppt|stepps|jpt|b-steep|teckstep|trupeer|transstep|topseller|astep jst|true step|trust deep|to株式会社|株式会社|thatstepsisem|claude\.aix|aix e|aix 募集|0to1|construction project)$/.test(q) ||
      /^(トランステップ|トランステップ株式会社|株式会社トラステル|ステップ|ステップジャパン|ステバイテップ|ジャパントラスト|トラストザプロセス|トレパレーション|トラジャパン|トラスプ|株式会社 ステップ|株式会社paystruct|jステップホールディングス)$/.test(q) ||
      /^\d{11}$/.test(q) ||
      /^(苗字は|上場|中小|企業|加盟主|金額はいくら|下期目標|どこのチームかわかる？|コンサルタント|経営コンサルタント|手間が大きい)$/.test(q),
  },
  {
    name: '顧問・社外取締役',
    actionable: true,
    why: '5月記事に集中。2026-11-30に説明文を直したばかり（12/21に確認）',
    test: q => /顧問|社外取締役/.test(q),
  },
  {
    name: 'ChatGPTとClaudeの使い分け',
    actionable: true,
    why: '2026-08-21の記事が受けている。説明文が未着手',
    test: q => /(chatgpt|claude|gemini)/.test(q) && /(使い分け|違い|比較)/.test(q),
  },
  {
    name: 'Claudeの研修・講座',
    actionable: true,
    why: 'claude-training-lp.html が受けている',
    test: q => /claude|生成ai|社内ai|議事録|自動文書|aix/.test(q),
  },
  {
    name: 'FDEという言葉',
    actionable: true,
    why: '「なるには」「単価」「年収」など、働く側が打つ語が多い',
    test: q => /fde|フォワード.?デプロイド/.test(q),
  },
  {
    name: '仕組み化',
    actionable: true,
    why: '旧WordPressのURL（/jigyoushien/?page_id=314）が受けている',
    test: q => /仕組み|体制作り/.test(q),
  },
  {
    name: 'TOP SELLER',
    actionable: true,
    why: 'top-seller-advance-lp.html が受けている',
    test: q => /^top.?seller$/.test(q),
  },
  {
    name: '補助金・認定支援機関',
    actionable: true,
    why: '地名付きで1位に出ている語がある',
    test: q => /補助金|助成金|給付金|認定支援機関|公募要領|持続化|経営革新|創意工夫|事業計画/.test(q),
  },
  {
    name: '人事評価制度',
    actionable: true,
    why: '記事はあるが押されていない',
    test: q => /人事|評価制度/.test(q),
  },
  {
    name: 'システム開発の値段・期間',
    actionable: true,
    why: '発注を考えている人の語。もっとも商談に近い',
    test: q => /システム|開発|受託|見積|費用|値段|料金|期間/.test(q),
  },
  {
    name: '業種別デモLP',
    actionable: true,
    why: 'デモLPが受けている。問い合わせ導線が弱い',
    test: q => /デモ|問診票|点検|物件台帳|資金繰り|決算書|bs pl/.test(q),
  },
  {
    name: '最低賃金・賃上げ',
    actionable: true,
    why: '2026-09-26の記事が受けている。説明文が未着手',
    test: q => /最低賃金|賃上げ/.test(q),
  },
  {
    name: 'AI伴走・コンサルさがし',
    actionable: true,
    why: '「伴走」で探している人がいる。当社の言葉と合っていない',
    test: q => /伴走|コンサル|poc|dx/.test(q),
  },
  {
    name: 'AIへの質問のような長い文',
    actionable: true,
    why: 'AIに聞いた人が検索に流れてきている。AIの概要に引かれる形が要る',
    test: q => q.length >= 20 && /[？?。]|ください|教えて|ますか|ませんか|おすすめ/.test(q),
  },
];

const OTHER = { name: 'その他', actionable: true, why: '個別に見る', test: () => true };

function latestTsv() {
  const files = fs
    .readdirSync(LOG_DIR)
    .filter(f => f.endsWith('-1ページ目クリック0.tsv'))
    .sort();
  if (!files.length) {
    console.error(`${LOG_DIR} に「<日付>-1ページ目クリック0.tsv」がありません。`);
    console.error('取り方は sales-tools/search-console-log/README.md の「⑤」を見てください。');
    process.exit(1);
  }
  return path.join(LOG_DIR, files[files.length - 1]);
}

const args = process.argv.slice(2);
const showAll = args.includes('--all');
const file = args.find(a => !a.startsWith('--')) || latestTsv();

const rows = fs
  .readFileSync(file, 'utf8')
  .split('\n')
  .filter(l => l && !l.startsWith('#'))
  .map(l => {
    const [q, i, p] = l.split('\t');
    return { q, i: Number(i), p: Number(p) };
  });

const buckets = new Map([...GROUPS, OTHER].map(g => [g.name, { g, rows: [] }]));
for (const r of rows) {
  const g = GROUPS.find(g => g.test(r.q)) || OTHER;
  buckets.get(g.name).rows.push(r);
}

const totalImps = rows.reduce((s, r) => s + r.i, 0);
console.log(`\n${file}`);
console.log(`1ページ目（10位以内）なのにクリック0：${rows.length}語・表示 ${totalImps.toLocaleString()}回\n`);

const list = [...buckets.values()].filter(b => b.rows.length).sort((a, b) => sum(b.rows) - sum(a.rows));
function sum(rs) {
  return rs.reduce((s, r) => s + r.i, 0);
}

const pad = (s, n) => s + ' '.repeat(Math.max(0, n - [...s].reduce((w, c) => w + (c.charCodeAt(0) > 255 ? 2 : 1), 0)));
console.log(pad('塊', 36) + pad('表示', 8) + pad('語数', 6) + '直せるか');
console.log('-'.repeat(70));
for (const b of list) {
  console.log(
    pad(b.g.name, 36) +
      pad(String(sum(b.rows)), 8) +
      pad(String(b.rows.length), 6) +
      (b.g.actionable ? '○ ' + b.g.why : '× ' + b.g.why)
  );
}

const act = list.filter(b => b.g.actionable);
console.log('-'.repeat(70));
console.log(`直せる塊の合計：${act.reduce((s, b) => s + sum(b.rows), 0)}表示 / ${act.reduce((s, b) => s + b.rows.length, 0)}語`);

if (showAll) {
  for (const b of list) {
    console.log(`\n■ ${b.g.name}（${sum(b.rows)}表示・${b.rows.length}語）`);
    for (const r of b.rows.sort((a, b) => b.i - a.i)) {
      console.log(`   ${pad(r.q, 60)} ${pad(String(r.i), 6)}${r.p}位`);
    }
  }
}
console.log('');
