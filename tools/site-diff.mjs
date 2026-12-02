/**
 * ============================================================================
 *  TRUSTEP JAPAN - 手元と本番を突き合わせて、届いていないものを見つける
 *  (tools/site-diff.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  ★なぜ要るか（2026-12-02）
 *    この日だけで、手元で直したのに本番へ一度も届いていなかった
 *    ファイルが2件見つかりました。
 *      ・blog/_blog-article.css … 記事137本すべての見た目を決める。
 *        公開の台本が blog/*.html しか送っていなかったため、
 *        どれだけ直しても本番には古い版が残り続けていた。
 *      ・assets/js/ai-assistant.js … スマホで相談ボタンが
 *        押せなくなる不具合の修正。直したまま公開されていなかった。
 *    どちらも、作業の途中でたまたま気づいただけです。
 *    同じ状態のものが他にもある前提で、全部を突き合わせます。
 *
 *  ★どう見るか
 *    ① まず大きさを比べる（速い）
 *    ② 文字でできたファイル（html・css・js・json・xml・txt）は
 *       大きさが同じでも中身を取り直して1バイトずつ比べる
 *       （印の文字列のように、長さが同じで中身だけ違う変化があるため）
 *    ③ 画像や動画は大きさだけで見る（取り直すと重いため）
 *
 *  ★読むだけで、何も送りません。
 *
 *  ★使い方
 *      node tools/site-diff.mjs            … 全部
 *      node tools/site-diff.mjs --text     … 文字のファイルだけ
 *      node tools/site-diff.mjs --ng       … 違うものだけ出す
 * ==========================================================================*/

import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import process from 'node:process';

const BASE = 'https://trustep-japan.co.jp';
const TEXT_ONLY = process.argv.includes('--text');
const ONLY_NG = process.argv.includes('--ng');
const L = (s = '') => console.log(s);

const isText = (p) => /\.(html|css|js|json|xml|txt|webmanifest|php)$/i.test(p);
const skip = (p) => /\.(bak[^/]*|DS_Store)$|\.bak-|~$/.test(p);

/* ★公開しないもの（2026-12-02 追加）
     deploy.sh の「ルートのページを自動で拾う」で除いているものと同じ並び。
     社内の書類・控え・参照用の古いページで、本番に無いのが正しい状態。
     これを数えてしまうと、正しく公開できているときでも必ず6件の
     食い違いが出て、公開の最後に自動で走らせたときに毎回赤くなる。
     deploy.sh の除外を増やしたときは、ここも同じように増やすこと。 */
const NOT_PUBLISHED = (p) => {
  if (p.includes('/')) return false;                 /* ルートのものだけ */
  if (/^_/.test(p)) return true;                     /* 参照用の控え */
  if (/^TRUSTEP_GROW_/.test(p)) return true;         /* 社内の台帳・名刺 */
  if (/^trustep-backup-/.test(p)) return true;       /* 控え */
  return ['品質証明書.html', '段階別到達表.html', 'セキュリティ診断報告書.html'].includes(p);
};

/* ---- 突き合わせる対象を集める ------------------------------------------ */
const targets = [];
const addDir = (dir, recurse = false) => {
  if (!existsSync(dir)) return;
  for (const f of readdirSync(dir)) {
    const p = dir === '.' ? f : `${dir}/${f}`;
    if (skip(p)) continue;
    const st = statSync(p);
    if (st.isDirectory()) { if (recurse) addDir(p, true); continue; }
    if (dir === '.' && !/\.(html|txt|xml|webmanifest)$/i.test(f)) continue;
    if (TEXT_ONLY && !isText(p)) continue;
    targets.push(p);
  }
};
addDir('.');
addDir('industries');
addDir('blog');
addDir('grow');
addDir('assets', true);

/* ---- 突き合わせる -------------------------------------------------------- */
const results = [];
/* ★取り直し（2026-12-02 追加）
     1回だけ取って比べると、通信が途中で切れたものを「中身が違う」と
     数えてしまう。実際に industry.css が 40436 バイトなのに 37888 バイト
     しか届かず、本当は一致しているのに食い違いとして出た。
     公開の最後に自動で走らせる以上、嘘の警報は出してはいけない。
     そこで、違うと見えたときだけ、間をおいて最大3回取り直し、
     3回とも違ったものだけを食い違いとして数える。 */
const TRY = 3;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const run = async (p) => {
  const url = `${BASE}/${p}`;
  const local = readFileSync(p);
  const off = NOT_PUBLISHED(p);          /* 公開しないもの＝食い違いとして数えない */
  const add = (state, extra = {}) => results.push({ p, state, off, ...extra });
  let last = null;

  for (let i = 1; i <= TRY; i++) {
    if (i > 1) await wait(400 * i);
    try {
      const r = await fetch(`${url}${url.includes('?') ? '&' : '?'}sd=${Date.now()}${i}`,
                            { cache: 'no-store', headers: { 'Cache-Control': 'no-cache' } });
      if (!r.ok) {
        if (off) return add('ok');       /* 本番に無いのが正しい状態 */
        last = { state: r.status === 404 ? '本番にありません' : `取れません(${r.status})` };
        if (r.status === 404) break;     /* 無いものは取り直しても無い */
        continue;
      }
      if (off) return add('公開しない決まりですが、本番にあります');
      const buf = Buffer.from(await r.arrayBuffer());
      if (buf.length !== local.length) {
        last = { state: '大きさが違う', live: buf.length, mine: local.length };
        continue;
      }
      if (isText(p) && !buf.equals(local)) {
        last = { state: '大きさは同じだが中身が違う', live: buf.length, mine: local.length };
        continue;
      }
      return add('ok', i > 1 ? { tries: i } : {});
    } catch (e) {
      last = { state: `取れません(${e.message.slice(0, 30)})` };
    }
  }
  add(last.state, last);
};

L();
L(`  ■ 手元と本番を突き合わせます（${targets.length}件）`);
L('  ─────────────────────────────────────────────');

const CONC = 8;
for (let i = 0; i < targets.length; i += CONC) {
  await Promise.all(targets.slice(i, i + CONC).map(run));
  if (!ONLY_NG && i % 80 === 0 && i) L(`  …${i}件まで確かめました`);
}

/* ---- 結果 ---------------------------------------------------------------- */
const ng = results.filter((r) => r.state !== 'ok' && !r.off);
const notice = results.filter((r) => r.state !== 'ok' && r.off);
const ok = results.length - ng.length - notice.length;

L();
if (notice.length) {
  /* 公開しない決まりなのに本番にあるもの。消すのは元に戻せないので、
     ここでは数えずにお知らせだけ出す（どうするかはお客様の判断）。 */
  L('  ○ お知らせ（公開しない決まりですが、本番に残っています）');
  for (const r of notice.sort((a, b) => a.p.localeCompare(b.p))) L(`    ・ ${r.p}`);
  L();
}
if (ng.length) {
  L('  ★ 本番に届いていない、または食い違うもの');
  for (const r of ng.sort((a, b) => a.p.localeCompare(b.p))) {
    L(`    ✗ ${r.p}`);
    L(`         ${r.state}${r.live !== undefined ? `（本番 ${r.live}B / 手元 ${r.mine}B）` : ''}`);
  }
} else {
  L('  すべて一致しています。');
}
L();
L('  ─────────────────────────────────────────────');
L(`  一致: ${ok}件　／ 食い違い: ${ng.length}件${notice.length ? `　／ お知らせ: ${notice.length}件` : ''}`);
const retried = results.filter((r) => r.tries);
if (retried.length) {
  /* 1回目では違って見えたが、取り直したら一致したもの。
     通信が途中で切れただけなので直す必要は無いが、
     件数が多いときは本番が不安定な合図になるので出しておく。 */
  L(`  （うち ${retried.length}件は、取り直して一致しました）`);
}
L();
if (ng.length) process.exit(1);
