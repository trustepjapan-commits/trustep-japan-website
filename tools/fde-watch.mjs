/**
 * ============================================================================
 *  TRUSTEP JAPAN - FDEの語で、いまどこにいるかを毎月見張る
 *  (tools/fde-watch.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 * ----------------------------------------------------------------------------
 *  なぜ要るか（2026-12-18 飛田様のご指示：FDEで圧倒的に検索されるように仕組み化）
 *
 *    2026年11月の記録には「FDEは検索されない」と残っていました。
 *    しかし12月18日に測り直すと、FDEの語は **772回表示・38クリック**で、
 *    サイト全体のクリックの4割を占める、いちばん強い鉱脈になっていました。
 *
 *    つまり、この分野は**動きが速く、思い込みがすぐ古くなります**。
 *    だから毎月、機械で測り直す必要があります。
 *
 *  何をするか
 *    ① Search Console の記録から、FDEに関わる語だけを抜き出す
 *    ② 4つの箱に仕分ける
 *         勝っている   … 5位以内で、押されている       → 守る
 *         惜しい       … 10位以内なのに、押されていない → 説明文と題名を直す
 *         届いていない … 11位より下                     → 中身・内部リンク・紹介
 *         消えた       … 前回はあったのに、今回は無い   → 原因を調べる
 *    ③ 前回の記録と比べて、順位が上がったか下がったかを出す
 *    ④ 読み物（.md）として sales-tools/ に書き出す
 *
 *  使い方
 *    node tools/fde-watch.mjs            … 画面に出す＋記録を書き出す
 *    node tools/fde-watch.mjs --quiet    … 書き出すだけ
 *
 *  語を足したいとき
 *    下の WATCH_WORDS に1行足してください。FDE以外の言い回し
 *    （フォワードデプロイドエンジニア等）も、ここで見張れます。
 * ============================================================================
 */
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
/* 数字の置き場は2つあります。
     search-console-log … 毎月28日の点検が作る「サイト全部」の記録
     fde-log            … 毎週の見張りが作る「FDEの語だけ」の記録
   どちらも日付順に並べて使います。FDEの語だけの記録は、
   サイト全体に占める割合が出せないので、その行だけ伏せます。 */
const LOGDIRS = [
  { dir: join(ROOT, 'sales-tools', 'search-console-log'), partial: false },
  { dir: join(ROOT, 'sales-tools', 'fde-log'), partial: true },
];
const QUIET = process.argv.includes('--quiet');

/* 見張る語。ここに1行足せば、その言い回しも数に入ります。
   小文字にして比べるので、大文字で書いても構いません。 */
const WATCH_WORDS = [
  'fde',
  'ｆｄｅ',
  'フォワードデプロイド',
  'フォワード・デプロイド',
  'forward deployed',
  '現場常駐 エンジニア',
  '伴走 エンジニア',
];

/* 当社が「職業として」受けている語か、「頼む側」として受けている語かの見分け。
   どちらが伸びているかを別々に見たいので分けています。 */
const SHOKUGYO = /スクール|講座|研修|なるには|なり方|年収|単価|未経験|資格|副業|求人|転職|業務委託|フリーランス|学習|勉強/;

/* ------------------------------------------------------------------ */

const loadLogs = () => {
  const out = [];
  for (const { dir, partial } of LOGDIRS) {
    if (!existsSync(dir)) continue;
    for (const f of readdirSync(dir).filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f))) {
      try {
        const j = JSON.parse(readFileSync(join(dir, f), 'utf-8'));
        const rows = Array.isArray(j) ? j : j.rows || [];
        if (!rows.length) continue;
        out.push({ date: f.replace('.json', ''), rows, partial: partial || j.partial === true });
      } catch {
        /* 読めない記録は飛ばします（手で直すまで止めない） */
      }
    }
  }
  /* 同じ日付が両方にあるときは、サイト全部の記録を優先します */
  const byDate = new Map();
  for (const l of out) {
    const prev = byDate.get(l.date);
    if (!prev || (prev.partial && !l.partial)) byDate.set(l.date, l);
  }
  return [...byDate.values()].sort((a, b) => (a.date < b.date ? -1 : 1));
};

const isWatched = (q) => {
  const s = String(q).toLowerCase();
  return WATCH_WORDS.some((w) => s.includes(w.toLowerCase()));
};

const pick = (log) =>
  (log?.rows || [])
    .filter((r) => isWatched(r.query))
    .map((r) => ({
      query: r.query,
      imps: Number(r.imps) || 0,
      clicks: Number(r.clicks) || 0,
      pos: Number(r.pos) || 99,
    }));

const logs = loadLogs();
if (logs.length === 0) {
  console.log('\n  Search Console の記録が見つかりません。');
  console.log('  sales-tools/search-console-log/ に YYYY-MM-DD.json を置いてください。\n');
  process.exit(0);
}

const now = logs[logs.length - 1];
const prev = logs.length >= 2 ? logs[logs.length - 2] : null;
const cur = pick(now);
const old = pick(prev);
const oldBy = new Map(old.map((r) => [r.query, r]));
const curBy = new Map(cur.map((r) => [r.query, r]));

/* 4つの箱に仕分ける */
const won = [];      // 5位以内で押されている
const close = [];    // 10位以内なのに押されていない
const far = [];      // 11位より下
for (const r of cur) {
  if (r.pos <= 5 && r.clicks > 0) won.push(r);
  else if (r.pos <= 10 && r.clicks === 0) close.push(r);
  else if (r.pos > 10) far.push(r);
  else won.push(r); // 6〜10位で押されている
}
const gone = old.filter((r) => !curBy.has(r.query) && r.imps >= 3);
const born = cur.filter((r) => prev && !oldBy.has(r.query) && r.imps >= 3);

const by = (a, b) => b.imps - a.imps;
won.sort(by); close.sort(by); far.sort(by); gone.sort(by); born.sort(by);

const sum = (a, k) => a.reduce((x, r) => x + r[k], 0);
const totalAll = (now.rows || []).reduce((a, r) => a + (Number(r.imps) || 0), 0);
const clicksAll = (now.rows || []).reduce((a, r) => a + (Number(r.clicks) || 0), 0);

const delta = (r) => {
  const o = oldBy.get(r.query);
  if (!o) return '新';
  const d = o.pos - r.pos; // 正なら順位が上がった
  if (Math.abs(d) < 0.5) return '→';
  return (d > 0 ? '↑' : '↓') + Math.abs(d).toFixed(1);
};

const line = (r) =>
  `| ${r.query} | ${r.imps} | ${r.clicks} | ${r.pos.toFixed(1)}位 | ${delta(r)} | ${SHOKUGYO.test(r.query) ? '職業' : '頼む側'} |`;

const head = '| 検索された言葉 | 表示 | クリック | 順位 | 前回比 | どちら向き |\n|---|---|---|---|---|---|';

const md = [
  `# FDEの語の見張り（${now.date} 時点）`,
  '',
  prev ? `前回の記録は ${prev.date} です。「前回比」の ↑ は順位が上がったことを指します。` : '比べる前回の記録がまだありません。',
  '',
  '## まとめ',
  '',
  `- FDEに関わる語は **${cur.length}語**。合わせて **${sum(cur, 'imps')}回表示・${sum(cur, 'clicks')}クリック**`,
  now.partial
    ? '- この回はFDEの語だけを取った記録なので、サイト全体に占める割合は出せません'
    : `- サイト全体は ${totalAll}回表示・${clicksAll}クリック。つまりFDEの語が **表示の${(sum(cur, 'imps') / Math.max(totalAll, 1) * 100).toFixed(1)}%・クリックの${(sum(cur, 'clicks') / Math.max(clicksAll, 1) * 100).toFixed(1)}%** を占めています`,
  `- 勝っている ${won.length}語 ／ 惜しい ${close.length}語 ／ 届いていない ${far.length}語`,
  '',
  `## ① 勝っている（${won.length}語・${sum(won, 'imps')}表示・${sum(won, 'clicks')}クリック）`,
  '',
  'ここは**触らないこと**。題名や説明文を変えると順位が動きます。',
  '',
  won.length ? head : '（該当なし）',
  ...won.map(line),
  '',
  `## ② 惜しい（${close.length}語・${sum(close, 'imps')}表示・クリック0）`,
  '',
  '**1ページ目に出ているのに、一度も押されていない語です。**',
  '順位の問題ではありません。検索結果に出る題名と説明文が、',
  '打った人の知りたいことと合っていない、という意味です。ここが一番安く直せます。',
  '',
  close.length ? head : '（該当なし）',
  ...close.map(line),
  '',
  `## ③ 届いていない（${far.length}語・${sum(far, 'imps')}表示）`,
  '',
  '11位より下です。題名や説明文を直しても上がりません。',
  '中身の厚み・サイト内のリンク・よそのサイトからの紹介が要ります。',
  '**大手の情報サイトが上位を占めている語は、記事の出来では抜けません。**',
  '',
  far.length ? head : '（該当なし）',
  ...far.map(line),
  '',
  `## ④ 前回あって、今回消えた語（${gone.length}語）`,
  '',
  gone.length ? '検索結果に出なくなった語です。原因を調べてください。' : '（該当なし）',
  ...gone.map((r) => `- ${r.query}（前回 ${r.imps}表示・${r.pos.toFixed(1)}位）`),
  '',
  `## ⑤ 今回から出てきた語（${born.length}語）`,
  '',
  born.length ? '新しく検索結果に出るようになった語です。' : '（該当なし）',
  ...born.map((r) => `- ${r.query}（${r.imps}表示・${r.pos.toFixed(1)}位）`),
  '',
  '---',
  '',
  '## 読み方',
  '',
  '- **②が一番おいしい。**順位はもうあるので、言葉を直すだけでクリックが増えます。',
  '- **③は時間がかかる。**よそのサイトから紹介されない限り、上がりません。',
  '- **①は触らない。**良くしようとして壊すのが、いちばん多い失敗です。',
  '- 「職業」向きの語（スクール・講座・年収など）と「頼む側」の語（支援・費用・社内など）は、',
  '  打つ人がまったく別です。同じページで両方を狙うと、どちらも弱まります。',
  '',
  `（この記録は tools/fde-watch.mjs が作りました。${new Date().toISOString().slice(0, 10)}）`,
].join('\n');

const outMd = join(ROOT, 'sales-tools', `fde-watch-${now.date}.md`);
writeFileSync(outMd, md, 'utf-8');

if (!QUIET) {
  console.log('');
  console.log(`  FDEの語の見張り（${now.date} 時点）`);
  console.log('  ─────────────────────────────────────────');
  console.log('');
  console.log(`  FDEに関わる語 ${cur.length}語 … ${sum(cur, 'imps')}表示 / ${sum(cur, 'clicks')}クリック`);
  console.log(
    now.partial
      ? '  （この回はFDEの語だけの記録なので、サイト全体に占める割合は出せません）'
      : `  サイト全体に占める割合 … 表示の${(sum(cur, 'imps') / Math.max(totalAll, 1) * 100).toFixed(1)}% / クリックの${(sum(cur, 'clicks') / Math.max(clicksAll, 1) * 100).toFixed(1)}%`,
  );
  console.log('');
  console.log(`  ① 勝っている   ${String(won.length).padStart(2)}語  ${String(sum(won, 'imps')).padStart(4)}表示  ${sum(won, 'clicks')}クリック`);
  console.log(`  ② 惜しい       ${String(close.length).padStart(2)}語  ${String(sum(close, 'imps')).padStart(4)}表示  0クリック  ← ここが一番安い`);
  console.log(`  ③ 届いていない ${String(far.length).padStart(2)}語  ${String(sum(far, 'imps')).padStart(4)}表示`);
  if (gone.length) console.log(`  ④ 消えた       ${String(gone.length).padStart(2)}語`);
  if (born.length) console.log(`  ⑤ 出てきた     ${String(born.length).padStart(2)}語`);
  console.log('');
  if (close.length) {
    console.log('  ② 惜しい語（1ページ目なのにクリック0）');
    for (const r of close.slice(0, 12)) {
      console.log(`     ${String(r.imps).padStart(4)}表示 ${r.pos.toFixed(1).padStart(5)}位 ${delta(r).padStart(5)}  ${r.query}`);
    }
    console.log('');
  }
  console.log(`  書き出しました: sales-tools/fde-watch-${now.date}.md`);
  console.log('');
}
