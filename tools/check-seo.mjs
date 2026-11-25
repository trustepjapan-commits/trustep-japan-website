/**
 * ============================================================================
 *  TRUSTEP JAPAN - 狙った言葉で検索に出る条件がそろっているかを確かめる
 *  (tools/check-seo.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 * ----------------------------------------------------------------------------
 *
 *  ★何をするか
 *    tools/seo-targets.mjs の台帳どおりに、狙った言葉が
 *    ページの中と、サイトの中のリンクに、きちんと置かれているかを確かめます。
 *    足りないところがあれば一覧で出し、エラー（終了コード1）で終わります。
 *
 *  ★いつ動くか
 *    ① ページを組み立てるとき（build-oem-lp.mjs が、ページの中だけを確かめます）
 *    ② 公開するとき（deploy.sh が、サイト全体を確かめます。欠けていたら公開を止めます）
 *
 *  ★一人で動かすとき
 *      node tools/check-seo.mjs
 *    直すべきところだけが出ます。問題がなければ「問題なし」と出ます。
 *
 *  ★この仕組みが約束しないこと（大事です）
 *    検索で1位になることは約束しません。順位を決めるのは検索会社です。
 *    約束するのは「1位を取りにいくための条件が、いつ見ても欠けていないこと」だけです。
 * ============================================================================
 */

import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';
import { targets, normalize, visibleText } from './seo-targets.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

/* 題名・説明文・見出しなど、調べたい場所を1か所で取り出す */
const pick = {
  title: (h) => (h.match(/<title>([\s\S]*?)<\/title>/i) || [, ''])[1],
  desc: (h) => (h.match(/name="description"\s+content="([^"]*)"/i) || [, ''])[1],
  h1: (h) => [...h.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => m[1]).join(' '),
  h2: (h) => [...h.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi)].map((m) => m[1]).join(' \u0001 '),
  /* よくあるご質問の問いの文。<summary> の中と、構造化データの Question の両方を見る */
  faqQ: (h) =>
    [...h.matchAll(/<summary[^>]*>([\s\S]*?)<\/summary>/gi)].map((m) => m[1]).join(' \u0001 '),
  /* 構造化データ（JSON-LD）をすべてつなげたもの */
  ld: (h) =>
    [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)]
      .map((m) => m[1])
      .join(' ')
};

const has = (hay, needle) => normalize(hay).includes(normalize(needle));

/* ------------------------------------------------------------------ *
 *  ページ1枚の中だけを確かめる
 *  （組み立てる側からも呼べるように、関数として外に出しています）
 * ------------------------------------------------------------------ */
export function checkOnPage(html, pageRel) {
  const problems = [];
  const mine = targets.filter((t) => t.page === pageRel);

  for (const t of mine) {
    const label = `「${t.q}」`;

    if (t.needTitle && !has(pick.title(html), t.q)) {
      problems.push(`${label} がページの題名（title）にありません。検索結果に出る文字です。いちばん効きます`);
    }
    if (t.needDesc && !has(pick.desc(html), t.q)) {
      problems.push(`${label} が説明文（description）にありません。検索結果の2行目に出る文字です`);
    }
    if (t.needH1 && !has(pick.h1(html), t.q)) {
      problems.push(`${label} が大見出し（h1）にありません`);
    }
    if (t.needH2 && !has(pick.h2(html), t.q)) {
      problems.push(`${label} が中見出し（h2）のどれにもありません`);
    }
    if (t.needFaqQuestion && !has(pick.faqQ(html), t.q)) {
      problems.push(`${label} が、よくあるご質問の問いの文にありません。検索された形そのままで1問置いてください`);
    }
    if (t.needDefinedTerm) {
      const ld = pick.ld(html);
      if (!/DefinedTerm/.test(ld) || !has(ld, t.q)) {
        problems.push(`${label} が、構造化データ（DefinedTerm）の言葉の定義にありません。AIの検索に意味が渡りません`);
      }
    }

    /* 本文に何回出ているか */
    const body = visibleText(html);
    const n = body.split(normalize(t.q)).length - 1;
    if (n < t.minVisible) {
      problems.push(`${label} が本文に ${n}回しかありません（${t.minVisible}回以上にすること）`);
    }
    /* 詰め込みすぎの歯止め。本文の文字数に対して多すぎると、かえって順位が下がります */
    const per1000 = (n / Math.max(body.length, 1)) * 1000;
    if (per1000 > 12) {
      problems.push(`${label} が本文に ${n}回出ていて、詰め込みすぎです（1000字あたり ${per1000.toFixed(1)}回）。減らしてください`);
    }
  }

  /* 題名の長さ。長すぎると検索結果で切られて、後ろが読まれません */
  const title = pick.title(html);
  if (title && title.length > 70) {
    problems.push(`ページの題名が ${title.length}字で長すぎます（70字まで）。前のほうに大事な言葉を置いてください`);
  }
  const desc = pick.desc(html);
  if (desc && (desc.length < 70 || desc.length > 200)) {
    problems.push(`説明文が ${desc.length}字です（70〜200字にすること）`);
  }

  return problems;
}

/* ------------------------------------------------------------------ *
 *  一人で動かしたとき：サイト全体を確かめる
 * ------------------------------------------------------------------ */
const isMain = process.argv[1] && process.argv[1].endsWith('check-seo.mjs');
if (isMain) {
  const problems = [];
  const notes = [];

  for (const t of targets) {
    const file = join(ROOT, t.page);
    if (!existsSync(file)) {
      problems.push(`「${t.q}」で狙うページがありません: ${t.page}`);
      continue;
    }
    const html = readFileSync(file, 'utf8');

    /* ページの中 */
    for (const p of checkOnPage(html, t.page)) problems.push(`[${t.page}] ${p}`);

    /* 置き場所の指定（canonical）が狙ったページ自身になっているか */
    const canon = (html.match(/rel="canonical"\s+href="([^"]*)"/i) || [, ''])[1];
    if (canon !== t.url) {
      problems.push(`[${t.page}] 置き場所の指定（canonical）が ${canon || '空'} になっています（${t.url} にすること）`);
    }

    /* 他のページが、同じ言葉を題名に入れて競い合っていないか（共食い） */
    for (const other of targets.map((x) => x.page).concat(['index.html', 'services.html', 'fde-lp.html', 'fde-partner-lp.html', 'fde-compare.html', 'grow/index.html'])) {
      if (other === t.page) continue;
      const of_ = join(ROOT, other);
      if (!existsSync(of_)) continue;
      const oh = readFileSync(of_, 'utf8');
      if (has(pick.title(oh), t.q)) {
        problems.push(`[${other}] の題名にも「${t.q}」が入っています。同じ言葉で2ページを狙うと、どちらも順位が落ちます（共食い）`);
      }
    }

    /* そのページへ、言葉を含むリンクの文字でつないであるか */
    for (const from of t.inboundFrom) {
      const ff = join(ROOT, from);
      if (!existsSync(ff)) {
        problems.push(`リンク元のページがありません: ${from}`);
        continue;
      }
      const fh = readFileSync(ff, 'utf8');
      /* ★先頭の / は付いていても付いていなくても同じリンクとして数えます。
           index.html など手で書いているページは / を付けずに書いてあります。 */
      const anchors = [...fh.matchAll(new RegExp(`<a[^>]+href="/?${t.page.replace(/\//g, '\\/')}(?:#[^"]*)?"[^>]*>([\\s\\S]*?)<\\/a>`, 'gi'))]
        .map((m) => m[1].replace(/<[^>]+>/g, ''));
      if (!anchors.length) {
        problems.push(`[${from}] から ${t.page} へのリンクがありません`);
      } else if (!anchors.some((a) => has(a, t.q))) {
        problems.push(`[${from}] の ${t.page} へのリンクの文字に「${t.q}」が入っていません（いまの文字: ${anchors.map((a) => a.trim().slice(0, 24)).join(' / ')}）`);
      }
    }

    /* サイトの地図（sitemap.xml）に載っているか */
    const smf = join(ROOT, 'sitemap.xml');
    if (existsSync(smf)) {
      const sm = readFileSync(smf, 'utf8');
      if (!sm.includes(t.url)) problems.push(`sitemap.xml に ${t.url} がありません`);
    }

    /* AI向けの案内（llms.txt）に載っているか */
    const lf = join(ROOT, 'llms.txt');
    if (existsSync(lf)) {
      const lt = readFileSync(lf, 'utf8');
      if (!has(lt, t.q)) problems.push(`llms.txt に「${t.q}」がありません（AIの検索に拾われにくくなります）`);
    }

    /* その言葉を題名に使っている記事（ブログ）を数える。
       ★これは止める検査ではありません。記事は、狙うページを支える側だからです。
         ただし、記事が増えすぎると検索会社がどれを出すか迷います。
         目安として3本までにし、どの記事からも狙うページへリンクしてください。 */
    const blogDir = join(ROOT, 'blog');
    let supporters = [];
    try {
      supporters = readdirSync(blogDir)
        .filter((f) => f.endsWith('.html'))
        .filter((f) => has(pick.title(readFileSync(join(blogDir, f), 'utf8')), t.q));
    } catch { /* blog/ が無いときは何もしない */ }
    if (supporters.length > 3) {
      problems.push(`「${t.q}」を題名に使っている記事が ${supporters.length}本あります（3本まで）。多すぎると検索会社がどれを出すか迷います: ${supporters.join(' / ')}`);
    }

    const body = visibleText(html);
    notes.push(
      `  ${t.q.padEnd(9)} → ${t.page}（本文に${body.split(normalize(t.q)).length - 1}回／リンク元${t.inboundFrom.length}ページ／支える記事${supporters.length}本）`
    );
  }

  /* ------------------------------------------------------------------ *
   *  検索に出すページ全部の、説明文の点検
   * ----------------------------------------------------------------------
   *  ★調べる範囲は sitemap.xml に載っているページです（2026-11-23）。
   *    最初は blog/ の中だけを見ていましたが、記事以外にも短いものが
   *    8本ありました。サイトマップに載せているということは、
   *    検索に出したいということなので、そこに合わせました。
   *    他社様のサイトや作業用の控えは、サイトマップに載っていないので
   *    自動的に対象から外れます。
   *
   *  ★4つを見ます
   *      ① 説明文が無い      … 検索会社が本文から勝手に抜き出します
   *      ② 長すぎる（160字超）… 検索結果で途中から切られます
   *      ③ 短すぎる（80字未満）… 使ってもらえず、本文から抜き出されます
   *      ④ 使い回し          … 別のページなのに同じ文だと、どちらを出すか迷われます
   *
   *  ★直し方
   *    tools/fix-long-descriptions.mjs に書き足して実行してください。
   *    記事なら tools/article-data/<記事>.json の seo_description を直します。
   * ------------------------------------------------------------------ */
  const DESC_MAX = 160;
  const DESC_MIN = 80;
  const smPath = join(ROOT, 'sitemap.xml');
  const descStat = { 調べた: 0, 無い: 0, 長い: 0, 短い: 0, 使い回し: 0 };
  if (existsSync(smPath)) {
    const locs = [...readFileSync(smPath, 'utf8').matchAll(/<loc>https:\/\/trustep-japan\.co\.jp\/([^<]*)<\/loc>/g)]
      .map((m) => m[1]);
    const seen = new Map();
    const tooLong = [], tooShort = [], noDesc = [];
    for (const u of locs) {
      const rel = u === '' || u.endsWith('/') ? `${u}index.html` : u;
      const fp = join(ROOT, rel);
      if (!existsSync(fp)) continue;
      descStat.調べた++;
      const d = pick.desc(readFileSync(fp, 'utf8')).trim();
      if (!d) { noDesc.push(rel); continue; }
      if (d.length > DESC_MAX) tooLong.push({ rel, n: d.length });
      else if (d.length < DESC_MIN) tooShort.push({ rel, n: d.length });
      if (!seen.has(d)) seen.set(d, []);
      seen.get(d).push(rel);
    }
    tooLong.sort((a, b) => b.n - a.n);
    tooShort.sort((a, b) => a.n - b.n);
    for (const f of noDesc) problems.push(`[${f}] 説明文（description）がありません`);
    for (const x of tooLong) problems.push(`[${x.rel}] 説明文が ${x.n}字で、検索結果で切られます。${x.n - DESC_MAX}字 減らしてください（上限${DESC_MAX}字）`);
    for (const x of tooShort) problems.push(`[${x.rel}] 説明文が ${x.n}字で短すぎます。あと ${DESC_MIN - x.n}字 足してください（下限${DESC_MIN}字）`);
    for (const [d, fs] of seen) {
      if (fs.length > 1) problems.push(`説明文の使い回しが ${fs.length}ページあります（${fs.join(' / ')}）: ${d.slice(0, 40)}…`);
    }
    descStat.無い = noDesc.length;
    descStat.長い = tooLong.length;
    descStat.短い = tooShort.length;
    descStat.使い回し = [...seen.values()].filter((v) => v.length > 1).length;
  }

  console.log('');
  console.log('  狙っている言葉と、狙うページ');
  notes.forEach((n) => console.log(n));
  console.log('');
  console.log('  説明文の点検（サイトマップに載っているページ）');
  console.log(`    調べた ${descStat.調べた}本 / 無い ${descStat.無い}件 / 長すぎ ${descStat.長い}件 / 短すぎ ${descStat.短い}件 / 使い回し ${descStat.使い回し}組`);
  console.log('');

  if (problems.length) {
    console.log('  ★検索対策の点検で、足りないところが見つかりました:');
    problems.forEach((p) => console.log(`    ・${p}`));
    console.log('');
    console.log(`  合計 ${problems.length}件`);
    console.log('');
    process.exit(1);
  }

  console.log('  検索対策の点検: 問題なし');
  console.log('  （順位そのものは検索会社が決めます。この点検は条件がそろっているかだけを見ます）');
  console.log('');
}
