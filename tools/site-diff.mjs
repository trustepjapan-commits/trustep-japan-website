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
const run = async (p) => {
  const url = `${BASE}/${p}`;
  const local = readFileSync(p);
  try {
    const r = await fetch(url, { cache: 'no-store', headers: { 'Cache-Control': 'no-cache' } });
    if (!r.ok) return results.push({ p, state: r.status === 404 ? '本番にありません' : `取れません(${r.status})` });
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length !== local.length) {
      return results.push({ p, state: '大きさが違う', live: buf.length, mine: local.length });
    }
    if (isText(p) && !buf.equals(local)) {
      return results.push({ p, state: '大きさは同じだが中身が違う', live: buf.length, mine: local.length });
    }
    results.push({ p, state: 'ok' });
  } catch (e) {
    results.push({ p, state: `取れません(${e.message.slice(0, 30)})` });
  }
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
const ng = results.filter((r) => r.state !== 'ok');
const ok = results.length - ng.length;

L();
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
L(`  一致: ${ok}件　／ 食い違い: ${ng.length}件`);
L();
if (ng.length) process.exit(1);
