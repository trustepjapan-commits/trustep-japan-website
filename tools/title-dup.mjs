/**
 * ============================================================================
 *  TRUSTEP JAPAN - 新しい記事の題名が、すでにある記事とかぶっていないか調べる
 *  (tools/title-dup.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  ★なぜ要るか（2026-11-28 に実際に起きていたこと）
 *    「社外取締役」を題名に持つ記事が6本、「取締役」も6本ありました。
 *    表示は249回あるのにクリックは0。順位が低いからではなく、
 *    検索会社がどれを出すか決めかね、票が割れていたためです。
 *    「仕組み化」でも同じことが起き、本題でない記事が本命の邪魔をしていました。
 *
 *    記事が118本あると、この取り違えは書く前に気づけません。
 *    だから、書き出す工程で機械に止めてもらいます。
 *
 *  ★使い方
 *      node tools/title-dup.mjs "新しい記事の題名"   … その場で調べる
 *      node tools/title-dup.mjs                      … これから出す記事を全部調べる
 *    tools/build-articles.mjs からも呼ばれ、かぶりが強いときは書き出しを止めます。
 * ==========================================================================*/

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

/* どこにでも出てくる言葉は、かぶりの手がかりにならないので外します */
const TOO_COMMON =
  /^(中小企業|経営|会社|方法|進め方|ガイド|とは|活用|支援|導入|対応|事業|業務|企業|サービス|ポイント|最新|解説|徹底|比較|選び方|理由|流れ|費用|相場|必要|場合|状態|仕組み|生成)$/;

/* 公開していないもの（控え・参照用）は、かぶりの相手に数えません */
const SKIP_FILE = /^(_|trustep-backup-|TRUSTEP_GROW_)/;

/** いま公開している記事とページの題名を集める */
export function collectTitles() {
  const pages = [];
  const push = (rel) => {
    const p = join(ROOT, rel);
    if (!existsSync(p)) return;
    const s = readFileSync(p, 'utf-8');
    const m = s.match(/<title>([\s\S]*?)<\/title>/);
    if (!m) return;
    const title = m[1]
      .replace(/\s*[|｜]\s*TRUSTEP JAPAN.*$/, '')
      .replace(/\s*[|｜]\s*TRUSTEP GROW.*$/, '')
      .trim();
    pages.push({ file: rel, title });
  };
  for (const f of readdirSync(join(ROOT, 'blog')).filter((f) => f.endsWith('.html') && !SKIP_FILE.test(f))) {
    push('blog/' + f);
  }
  for (const f of readdirSync(ROOT).filter((f) => f.endsWith('.html') && !SKIP_FILE.test(f))) push(f);
  return pages;
}

/* よくある語の「切れ端」も外します。
   「サービス」を外しても「サービ」が残ると、3本と出て止まってしまうためです
   （2026-11-30 に実際に起きました）。 */
const COMMON_PARTS = (() => {
  const words = String(TOO_COMMON).replace(/^\/\^\(|\)\$\/$/g, '').split('|');
  const set = new Set();
  for (const w of words) {
    for (let len = 3; len <= w.length; len++) {
      for (let i = 0; i + len <= w.length; i++) set.add(w.slice(i, i + len));
    }
  }
  return set;
})();

/** 題名から、かぶりの手がかりになる言葉を取り出す（漢字・カタカナの3〜8文字） */
export function termsOf(title) {
  /* ★ひらがなを間に含む言葉も拾うこと。
       「仕組み化」「使い分け」などは、漢字だけで切ると
       「仕組」と「化」に割れて見つかりません（2026-11-30 に実際に起きました）。
       そこで、始まりと終わりが漢字かカタカナであれば、間のひらがなは認めます。 */
  const body = String(title).replace(/[\s　｜|・、。「」（）()【】［］\[\]…—\-–—/／]+/g, '\n');
  const HEAD = /[一-龥ァ-ヴー]/;
  const out = new Set();
  for (const w of body.split('\n')) {
    for (let len = 3; len <= Math.min(8, w.length); len++) {
      for (let i = 0; i + len <= w.length; i++) {
        const t = w.slice(i, i + len);
        if (!HEAD.test(t[0]) || !HEAD.test(t[t.length - 1])) continue;
        /* 間がひらがなだらけのものは、言葉として意味を持ちません */
        const kanji = (t.match(/[一-龥ァ-ヴー]/g) || []).length;
        if (kanji < 2) continue;
        if (TOO_COMMON.test(t) || COMMON_PARTS.has(t)) continue;
        out.add(t);
      }
    }
  }
  return [...out];
}

/**
 * 新しい題名を調べる
 * @returns [{ term, pages:[{file,title}] }] … かぶっている語と、その相手
 */
export function checkTitle(newTitle, pages, { self = null, selfSlug = null } = {}) {
  /* ★自分自身をかぶり相手に数えないこと。
       記事は日付を打ち直すとファイル名が変わるため、
       道の一致だけで外すと、同じ記事を「かぶっている」と誤って止めます
       （2026-11-30 に実際に起きました）。末尾の slug でも外します。 */
  const list = pages.filter(
    (p) => p.file !== self && !(selfSlug && p.file.endsWith(`-${selfSlug}.html`))
  );
  const hits = [];
  for (const t of termsOf(newTitle)) {
    const ps = list.filter((p) => p.title.includes(t));
    /* ★7本以上に出てくる語は、この会社のどの記事にも入っている言葉です
         （「中小企」など）。かぶりの手がかりにならないので外します。
         2026-11-30 に、これを入れないと44本と出て使い物になりませんでした。 */
    if (ps.length >= 1 && ps.length <= 6) hits.push({ term: t, pages: ps });
  }
  /* 短い語が長い語に含まれていて、相手も同じなら、長いほうだけ残す */
  const kept = hits.filter(
    (h) => !hits.some((o) => o !== h && o.term.includes(h.term) && o.term !== h.term && o.pages.length >= h.pages.length)
  );
  /* 相手が多い順。相手が2本以上なら「止めるべき」 */
  return kept.sort((a, b) => b.pages.length - a.pages.length || b.term.length - a.term.length);
}

/** 止めるべきかどうか（相手が2本以上の語が1つでもあれば止める） */
export const shouldStop = (hits) => hits.some((h) => h.pages.length >= 2);

/* ------------------------------------------------------------------ *
 *  一人で動かしたとき
 * ------------------------------------------------------------------ */
/* ★このファイルを直接動かしたときだけ、下を実行します。
     フォルダ名に日本語が入っていると file:// の比較が外れるため、
     パスに直してから比べています（2026-11-30 に実際に外れました）。 */
const isDirect = (() => {
  try { return fileURLToPath(import.meta.url) === (process.argv[1] ? join(process.argv[1]) : ''); }
  catch { return false; }
})();
if (isDirect) {
  const C = { r: (s) => `\x1b[0;31m${s}\x1b[0m`, y: (s) => `\x1b[1;33m${s}\x1b[0m`, d: (s) => `\x1b[2m${s}\x1b[0m`, b: (s) => `\x1b[1m${s}\x1b[0m` };
  const pages = collectTitles();
  const arg = process.argv[2];

  const report = (title, hits) => {
    console.log('');
    console.log(`  ${C.b(title)}`);
    if (!hits.length) { console.log(`    ${C.d('かぶっている語はありません。')}`); return; }
    for (const h of hits.slice(0, 6)) {
      const col = h.pages.length >= 2 ? C.r : C.y;
      console.log(`    ${col('「' + h.term + '」')} ${C.d(`すでに ${h.pages.length}本`)}`);
      for (const p of h.pages.slice(0, 4)) console.log(C.d(`        - ${p.file}`));
    }
    if (shouldStop(hits)) {
      console.log(`    ${C.r('★ この題名は、すでにある記事の邪魔をします。')}`);
      console.log(C.d('       どちらを本命にするか決めてから書いてください。'));
    }
  };

  if (arg) {
    report(arg, checkTitle(arg, pages));
  } else {
    /* これから出す記事（article-data）をまとめて調べる */
    const DATA = join(ROOT, 'tools', 'article-data');
    if (!existsSync(DATA)) { console.log('\n  tools/article-data がありません。\n'); process.exit(0); }
    const files = readdirSync(DATA).filter((f) => f.endsWith('.json'));
    console.log('');
    console.log(C.b('  これから出す記事の題名を、すでにある記事と照らします'));
    console.log(C.d('  ─────────────────────────────────────────────'));
    console.log(C.d(`  調べる記事: ${files.length}本　相手にするページ: ${pages.length}本`));
    let stop = 0;
    for (const f of files) {
      let d;
      try { d = JSON.parse(readFileSync(join(DATA, f), 'utf-8')); } catch { continue; }
      const t = d.seo_title || d.title || '';
      if (!t) continue;
      /* ★自分自身を相手に数えないこと（2026-12-14 に直した）
           ここで selfSlug を渡していなかったため、すでに公開済みの記事が
           「自分の公開ページとかぶっている」と判定され、
           引数なしで実行すると「止めたほうがよい記事: 66本」と出ていました。
           66本のうち、本当に別の記事とかぶっていたのはごく一部です。
           数が大きすぎて、本物のかぶりが埋もれていました。 */
      const hits = checkTitle(t, pages, { selfSlug: d.slug || null });
      if (!hits.length) continue;
      report(t, hits);
      if (shouldStop(hits)) stop++;
    }
    console.log('');
    console.log(stop ? C.r(`  止めたほうがよい記事: ${stop}本`) : C.b('  かぶりの強いものはありません。'));
    console.log('');
  }
}
