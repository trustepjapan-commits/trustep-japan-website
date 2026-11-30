/**
 * ============================================================================
 *  TRUSTEP JAPAN - 「FDEを知らない人が打つ言葉」の、受け皿を調べる
 *  (tools/sc-gaps.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 * ----------------------------------------------------------------------------
 *  なぜ要るか:
 *    「FDE」という言葉は、まだ地方では知られていない。
 *    知らない人は「FDE」とは打たない。打つのは自分の困りごとの言葉である。
 *      例：在庫の数が合わない／工事台帳 エクセル 限界／営業 属人化
 *    こういう言葉は地域に関係なく全国の中小企業が打つ。
 *    ここを押さえれば、地域ページを量産しなくても全国から来る。
 *
 *  使い方:
 *    node tools/sc-gaps.mjs
 *      → いちばん新しい検索データを読み、
 *        「困りごとの言葉」を取り出して、受け皿の記事があるかを照らす
 *
 *  判定のしかた:
 *    語に含まれる言葉を、記事の題名・ファイル名と突き合わせる。
 *    機械の判定なので外れることもある。最後は目で見て確かめること。
 * ============================================================================
 */

import { readFileSync, readdirSync, existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const LOG = 'sales-tools/search-console-log';
const BLOG = 'blog';
/* --json で書き出すときの置き場所。作業フォルダからの相対で足りる
   （この道具は作業フォルダの直下で実行する前提で、LOG/BLOG も相対） */
const ROOT = '.';

/* ---- 「FDEを知らない人が打つ言葉」の型 ----------------------------------
   社名・人名・FDE・Claude など、こちらを知っている人の言葉は外す。 */
const KNOWS_US = /trustep|トラステ|トランステップ|飛田|fde|フォワード|claude|top.?seller|trust ?forge|aix|ステップ/i;

const KINDS = [
  { name: '困りごと', re: /属人|合わない|限界|ミス|漏れ|二重|手書き|間に合わない|回らない|追いつか|わからない|分からない|できない|面倒|手間|遅い|ムダ|無駄/ },
  { name: 'お金', re: /相場|費用|いくら|見積|価格|料金|予算|単価/ },
  { name: 'やり方', re: /作り方|やり方|進め方|始め方|手順|方法|書き方|テンプレ|フォーマット|例|とは/ },
  { name: '現場の道具', re: /台帳|点検|配車|日報|在庫|勤怠|シフト|請求|受発注|カルテ|レセプト|物件|工事|問診/ },
  { name: '仕組み化', re: /仕組み|標準化|見える化|効率化|自動化/ },
  { name: '人・組織', re: /人手不足|採用|育成|評価|定着|離職|教育|研修/ },
  { name: '制度', re: /補助金|助成金|認定支援|税制|インボイス|電子帳簿/ }
];

/* ---- 読み込み ------------------------------------------------------------ */
if (!existsSync(LOG)) { console.log(`\n  ${LOG} がありません。\n`); process.exit(1); }
const files = readdirSync(LOG).filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort().reverse();
if (!files.length) { console.log('\n  検索データがありません。先に sc-parse.mjs を動かしてください。\n'); process.exit(1); }
const data = JSON.parse(readFileSync(join(LOG, files[0]), 'utf-8'));

/* ---- 記事の題名を集める -------------------------------------------------- */
const articles = [];
for (const f of readdirSync(BLOG).filter((f) => f.endsWith('.html'))) {
  const s = readFileSync(join(BLOG, f), 'utf-8');
  const m = s.match(/<title>([\s\S]*?)<\/title>/);
  articles.push({ file: f, title: m ? m[1].replace(/\s*[|｜]\s*TRUSTEP JAPAN.*$/, '').trim() : '' });
}

/* 語の「芯」になる部分を取り出して、題名に入っているかを見る */
const coreOf = (q) => q.split(/[\s　]+/).filter((w) => w.length >= 2 && !/^(とは|方法|中小企業|会社|やり方)$/.test(w));
const hasHome = (q) => {
  const cores = coreOf(q);
  if (!cores.length) return null;
  for (const a of articles) {
    if (cores.every((c) => a.title.includes(c))) return a;
  }
  /* 全部そろわなくても、いちばん長い語が題名にあれば受け皿とみなす */
  const longest = cores.sort((x, y) => y.length - x.length)[0];
  if (longest && longest.length >= 4) {
    const hit = articles.find((a) => a.title.includes(longest));
    if (hit) return hit;
  }
  return null;
};

/* ---- 仕分け --------------------------------------------------------------- */
const rows = data.rows.filter((r) => !KNOWS_US.test(r.query));
const buckets = new Map(KINDS.map((k) => [k.name, []]));
buckets.set('その他', []);

for (const r of rows) {
  const kind = KINDS.find((k) => k.re.test(r.query));
  const home = hasHome(r.query);
  buckets.get(kind ? kind.name : 'その他').push({ ...r, home });
}

const L = (s = '') => console.log(s);
const pad = (s, n) => {
  let w = 0;
  for (const ch of String(s)) w += /[　-鿿＀-￯]/.test(ch) ? 2 : 1;
  return String(s) + ' '.repeat(Math.max(1, n - w));
};

/* --json のときは、画面に出す代わりに機械で読める形で書き出す。
   毎月の点検（tools/seo-routine.mjs）が、ページ側の不足と
   突き合わせて「次にやること」を出すために使う。 */
if (process.argv.includes('--json')) {
  const out = [];
  for (const [name, list] of buckets) {
    for (const r of list) {
      out.push({
        kind: name,
        query: r.query,
        imps: r.imps,
        clicks: r.clicks,
        pos: r.pos,
        homeFile: r.home ? r.home.file : null,
        homeTitle: r.home ? r.home.title : null
      });
    }
  }
  out.sort((a, b) => b.imps - a.imps);
  const dest = join(ROOT, 'sales-tools', 'sc-gaps-latest.json');
  writeFileSync(
    dest,
    JSON.stringify({ 取得日: data.取得日, 語数: out.length, rows: out }, null, 2),
    'utf8'
  );
  console.log('書き出しました:', dest);
  process.exit(0);
}

L();
L('━'.repeat(76));
L(`  FDEを知らない人が打つ言葉と、その受け皿　　${data.取得日}`);
L('━'.repeat(76));
L();
L(`  読んだ語：${data.rows.length} 語（うち、こちらを知っている人の言葉を除いた ${rows.length} 語が対象）`);
L();

for (const [name, list] of buckets) {
  if (!list.length) continue;
  const noHome = list.filter((r) => !r.home);
  const imps = list.reduce((a, r) => a + r.imps, 0);
  const clicks = list.reduce((a, r) => a + r.clicks, 0);

  L('─'.repeat(76));
  L(`  ■ ${name}　　${list.length}語 ／ 表示${imps}回 ／ クリック${clicks}回 ／ 受け皿なし${noHome.length}語`);
  L('─'.repeat(76));

  /* 表示が多い順に、上から10語 */
  for (const r of list.sort((a, b) => b.imps - a.imps).slice(0, 10)) {
    const mark = r.home ? '○' : '●';
    const where = r.home ? r.home.title.slice(0, 26) : '★受け皿なし';
    L(`   ${mark} ${pad(r.query, 30)}${pad(r.pos.toFixed(1) + '位', 8)}${pad('表示' + r.imps, 9)}${pad('クリック' + r.clicks, 11)}${where}`);
  }
  L();
}

L('━'.repeat(76));
L('  読み方');
L('━'.repeat(76));
L('   ● ＝ 受け皿になる記事が見つからなかった語。書けば拾える見込みがあります。');
L('   ○ ＝ 受け皿はある語。順位が低いなら、記事の中身を足すほうが先です。');
L();
L('   ※ 判定は機械なので外れることがあります。書く前に、');
L('      似た記事がないか必ず目で確かめてください。');
L('   ※ ここに出る語は、地域に関係なく全国の中小企業が打つ言葉です。');
L('      地域名のページを県の数だけ作らなくても、全国から拾えます。');
L();
