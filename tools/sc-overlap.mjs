/**
 * ============================================================================
 *  TRUSTEP JAPAN - 同じ言葉を、記事どうしで取り合っていないかを調べる
 *  (tools/sc-overlap.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  ★なぜ要るか（2026-11-28 に実際に起きていたこと）
 *    「仕組み化 とは」で8.3位に出ていたのは、本命の『経営の仕組み化』ではなく
 *    『営業新人育成』の記事でした。理由は、新人育成の記事の“題名”に
 *    「仕組み化」が入っていたからです（本文はわずか3回）。
 *    題名に入れた語は、本文の回数より強く効きます。
 *    そのため、本題でない記事が本命の邪魔をしていました。73表示が全部0クリック。
 *
 *    記事が118本もあると、この取り違えは手では見つけられません。
 *    この道具は、同じ語を題名に持つ記事が2本以上ないかを機械で洗い出します。
 *
 *  ★2つの見方で出します
 *    ① 検索されている語の取り合い … 実際に表示されている語で、候補が2本以上
 *    ② 題名どうしの重なり　　　　 … 検索データに出ていなくても、題名が重なる組
 *
 *  ★この仕組みが約束しないこと
 *    どちらが本命かは決めません。人が決めることです。
 *    また、どの記事が実際に表示されたかは Search Console の語別データには
 *    入っていないため、ここでの対応づけは「題名に入っているか」による推測です。
 *
 *  ★使い方
 *      node tools/sc-overlap.mjs
 *      node tools/sc-overlap.mjs --all   … 件数を絞らず全部出す
 * ==========================================================================*/

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LOG = join(ROOT, 'sales-tools', 'search-console-log');
const ALL = process.argv.includes('--all');

const C = {
  r: (s) => `\x1b[0;31m${s}\x1b[0m`,
  y: (s) => `\x1b[1;33m${s}\x1b[0m`,
  d: (s) => `\x1b[2m${s}\x1b[0m`,
  b: (s) => `\x1b[1m${s}\x1b[0m`
};
const L = (s = '') => console.log(s);

/* ---- 調べる対象のページを集める（記事＋主なご案内ページ） ---------------- */
const pages = [];
const pushPage = (rel) => {
  const p = join(ROOT, rel);
  if (!existsSync(p)) return;
  const s = readFileSync(p, 'utf-8');
  const m = s.match(/<title>([\s\S]*?)<\/title>/);
  if (!m) return;
  const title = m[1].replace(/\s*[|｜]\s*TRUSTEP JAPAN.*$/, '').replace(/\s*[|｜]\s*TRUSTEP GROW.*$/, '').trim();
  pages.push({ file: rel, title });
};
for (const f of readdirSync(join(ROOT, 'blog')).filter((f) => f.endsWith('.html'))) pushPage('blog/' + f);
const SKIP = /^(_|trustep-backup-|TRUSTEP_GROW_)/;
for (const f of readdirSync(ROOT).filter((f) => f.endsWith('.html') && !SKIP.test(f))) pushPage(f);

/* ---- どこにでも出てくる言葉は、取り合いの手がかりにならないので外す ------ */
const TOO_COMMON = /^(中小企業|経営|会社|方法|進め方|ガイド|とは|活用|支援|導入|対応|事業|業務|企業|サービス|ポイント|最新|解説|徹底|比較|選び方|理由|流れ|費用|相場|무)$/;

/* 題名から、手がかりになりそうな言葉を取り出す
   （日本語を正しく切り分ける道具は入れていないので、
     漢字・カタカナの続きを3〜8文字で拾う素朴なやり方にしています） */
const termsOf = (t) => {
  const out = new Set();
  for (const m of t.matchAll(/[一-龥ァ-ヴー]{3,10}/g)) {
    const w = m[0];
    for (let len = 3; len <= Math.min(8, w.length); len++) {
      for (let i = 0; i + len <= w.length; i++) {
        const s = w.slice(i, i + len);
        if (!TOO_COMMON.test(s)) out.add(s);
      }
    }
  }
  return out;
};

/* ---- ① 検索されている語の取り合い ---------------------------------------- */
let rows = [];
let asOf = '';
if (existsSync(LOG)) {
  const files = readdirSync(LOG).filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort().reverse();
  if (files.length) {
    const d = JSON.parse(readFileSync(join(LOG, files[0]), 'utf-8'));
    rows = d.rows || [];
    asOf = d.取得日 || files[0].replace('.json', '');
  }
}

const coreOf = (q) =>
  q.split(/[\s　]+/).filter((w) => w.length >= 3 && !TOO_COMMON.test(w)).sort((a, b) => b.length - a.length);

const splits = [];
for (const r of rows) {
  const cores = coreOf(r.query);
  if (!cores.length) continue;
  const core = cores[0];
  const hits = pages.filter((p) => p.title.includes(core));
  if (hits.length >= 2) splits.push({ ...r, core, hits });
}
/* 同じ芯の語をまとめる */
const byCore = new Map();
for (const s of splits) {
  if (!byCore.has(s.core)) byCore.set(s.core, { core: s.core, hits: s.hits, qs: [], imp: 0, clicks: 0 });
  const g = byCore.get(s.core);
  g.qs.push(s);
  g.imp += Number(s.imps || 0);
  g.clicks += Number(s.clicks || 0);
}
const groups = [...byCore.values()].sort((a, b) => b.imp - a.imp);

L('');
L(C.b('  同じ言葉の取り合い（題名のかぶり）'));
L(C.d('  ════════════════════════════════════════════════════'));
L(`  調べたページ: ${pages.length}本${asOf ? `　検索データ: ${asOf}` : ''}`);
L('');
L(C.b('  ① 検索されている語で、候補が2本以上ある'));
L(C.d('  ────────────────────────────────────────────────────'));
if (!groups.length) {
  L('    ありません。');
} else {
  for (const g of (ALL ? groups : groups.slice(0, 8))) {
    const col = g.imp >= 100 ? C.r : g.imp >= 30 ? C.y : C.d;
    L(`  ${col('「' + g.core + '」')} ${C.d(`表示${g.imp}回 / クリック${g.clicks}回 / ${g.qs.length}語`)}`);
    for (const q of g.qs.slice(0, 4)) {
      L(C.d(`      ・${q.query}（${q.pos}位 / 表示${q.imps}）`));
    }
    L(`      ${C.b('題名にこの語を含む記事:')}`);
    for (const h of g.hits) L(`        - ${h.file}`);
    L(C.d(`          ${h0(g.hits)}`));
    L('');
  }
}

function h0(hits) {
  return hits.map((h) => h.title.slice(0, 34)).join(' ／ ');
}

/* ---- ② 題名どうしの重なり（検索データが無くても分かる） ------------------- */
const termPages = new Map();
for (const p of pages) {
  for (const t of termsOf(p.title)) {
    if (!termPages.has(t)) termPages.set(t, []);
    termPages.get(t).push(p);
  }
}
/* 2〜4本で重なるものだけ。5本以上はその語がただの共通語なので外す */
const dup = [...termPages.entries()]
  .filter(([t, ps]) => ps.length >= 2 && ps.length <= 4 && t.length >= 4)
  .map(([t, ps]) => ({ t, ps }));

/* 短い語が長い語に含まれている場合は、長いほうだけ残す */
const kept = dup.filter(
  (d) => !dup.some((o) => o !== d && o.t.includes(d.t) && o.ps.length === d.ps.length)
);
kept.sort((a, b) => b.t.length - a.t.length || a.t.localeCompare(b.t));

L(C.b('  ② 題名どうしが重なっている組（検索データに出ていないものも含む）'));
L(C.d('  ────────────────────────────────────────────────────'));
const show = ALL ? kept : kept.slice(0, 14);
if (!show.length) L('    ありません。');
for (const d of show) {
  L(`  ${C.y('「' + d.t + '」')} ${C.d(d.ps.length + '本')}`);
  for (const p of d.ps) L(C.d(`      - ${p.file}`));
}
if (!ALL && kept.length > show.length) L(C.d(`\n  （ほかに ${kept.length - show.length}組。全部見るには --all）`));

L('');
L(C.b('  読み方'));
L(C.d('  ────────────────────────────────────────────────────'));
L('   ・①は、いま実際に表示されている語です。表示が多いものから手を打ちます。');
L('   ・直し方は「どちらが本命かを決め、本命でないほうの題名からその語を外す」。');
L('     そのうえで、本命でないほうから本命へ案内のリンクを1本張ります。');
L('   ・題名から語を外すときは、代わりに入れる語が' + C.b('その記事の本文にあるか'));
L('     必ず数えてください。本文に無い語を題名に入れると、来た人がすぐ離れます。');
L('   ・②は候補です。別の話題なら重なっていても困りません。目で見て判断してください。');
L('');
