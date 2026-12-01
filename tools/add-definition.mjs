/**
 * ============================================================================
 *  TRUSTEP JAPAN - ページの先頭に「言い切りの定義文」を足す
 *  (tools/add-definition.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  ★なぜ要るか
 *    Googleの「AIによる概要」や ChatGPT は、答えをつくるときに
 *    「〇〇とは、……です。」という形の一文をそのまま抜き出して使います。
 *    この形が無いページは、中身が良くても引用されにくくなります。
 *    2026-11-28 の点検では、173ページ中138ページにこの形がありませんでした。
 *
 *  ★書くときの鉄則（2026-11-28）
 *    ページの本文に書いていないことを、定義文に書かないこと。
 *    引用されても中身が無ければ、読んだ人はすぐ離れます。逆効果です。
 *    下の DEFS には、そのページに実際に書いてあることだけを入れています。
 *
 *  ★使い方
 *      node tools/add-definition.mjs --dry   … 下見（書き換えない）
 *      node tools/add-definition.mjs         … 書き換える
 * ==========================================================================*/

import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DRY = process.argv.includes('--dry');
const MARK = '<!-- aio-def -->'; /* 二重に入れないための印 */

/* ------------------------------------------------------------------ *
 *  足す中身
 *    file   … 直すページ
 *    anchor … この文字列の「直前」に差し込みます
 *    lead   … 言い切りの一文（これがAIに抜き出されます）
 *    body   … 補いの1〜2文
 *    why    … なぜこの語で定義するのか（人が後から読むため）
 * ------------------------------------------------------------------ */
const DEFS = [
  {
    file: 'blog/2026-05-23-shagai-torishimariyaku-katsuyou.html',
    anchor: '<p>「社内に相談できる相手がいない」',
    lead: '社外取締役とは、その会社の業務執行に携わらない立場で取締役会に加わり、経営を監督し助言する取締役のことです。',
    body: '顧問とは、取締役にはならず、経営者に助言する立場で契約する役割を指します。どちらも、社内にはない視点を経営に入れるための仕組みです。中小企業では、社外取締役を置かずに顧問契約から始める例が多くあります。',
    why: '顧問系33語をひとりで抱え、表示1,900回でクリック9回。検索で最も見られているのに、冒頭に定義が無かった。'
  },
  {
    file: 'claude-training-lp.html',
    anchor: '<section id="empathy"',
    lead: '法人向け生成AI研修とは、社員が ChatGPT・Gemini・Claude・Claude Code といった生成AIを、実際の業務で使えるようになるための研修です。',
    body: 'TRUSTEP JAPAN の研修は全3回・各2日間で、受講料は1コースあたり400,000円（税込）／1名です。道具の使い方を覚えるだけでなく、自社の業務のどこに当てはめるかまでを扱います。',
    why: '表示622回・23語の受け皿。「claude code 研修 法人」157表示44位。定義が無く、AIの概要に拾われていない。'
  },
  {
    file: 'ai-komon.html',
    anchor: '<section class="tj-sec" id="who">',
    lead: 'AI顧問とは、「AIを使いたいが何から手をつければよいか分からない」という経営者に代わって、進め方を決め、実際に動く仕組みを作るところまで引き受ける顧問のことです。',
    body: '助言をして終わりにしない点が、ふつうのコンサルティングとの違いです。TRUSTEP JAPAN は全国オンラインで対応し、社内にシステム開発のエンジニアが在籍しています。',
    why: '顧問系の受け皿のひとつ。説明文には書いてあるのに、本文の冒頭に言い切りの定義が無かった。'
  }
];

/* ------------------------------------------------------------------ *
 *  2026-12-01 追加：台帳（data/page-definitions.json）からも読む
 *
 *  上の DEFS は手書きで、ページごとに目印を書いていました。
 *  ところが 2026-12-01 の点検で、定義文の無いページが135本あることが
 *  分かりました。135本ぶんの目印を手で書くのは現実的でないため、
 *  台帳に文章だけを書き、差し込む場所は「最初の中見出しの前」を
 *  既定にする形にしました。目印を指定したいページだけ anchor を書きます。
 *
 *  台帳の形:
 *    {
 *      "definitions": {
 *        "blog/xxx.html": { "lead": "…とは、…です。",
 *                           "body": "補いの1〜2文",
 *                           "why":  "なぜこの語で定義するのか",
 *                           "anchor": "（任意）この文字列の直前に入れる" }
 *      },
 *      "skipped": {
 *        "contact.html": "書かない理由（例：申込みの画面で、定義を置くと埋め草になる）"
 *      }
 *    }
 *
 *  「書かない」も台帳に残します。点検でずっと赤のまま残るページについて、
 *  見落としなのか、わざと置かないのかを、後から見分けられるようにするためです。
 * ------------------------------------------------------------------ */
const LEDGER = join(ROOT, 'data', 'page-definitions.json');
let SKIPPED = {};
if (existsSync(LEDGER)) {
  const t = JSON.parse(readFileSync(LEDGER, 'utf8'));
  const defs = t.definitions || t;
  SKIPPED = t.skipped || {};
  for (const [file, v] of Object.entries(defs)) {
    if (DEFS.some((d) => d.file === file)) continue; /* 手書きが優先 */
    DEFS.push({ file, ...v });
  }
}

/* 入れる場所を決めます。
   目印が書いてあればその直前。無ければ「最初の中見出しの前」。 */
function insertAt(src, d) {
  if (d.anchor) {
    const i = src.indexOf(d.anchor);
    return i < 0 ? { i: -1, why: `目印が見つかりません（${d.anchor.slice(0, 30)}）` } : { i, why: '目印の直前' };
  }
  const m = src.match(/<h2[\s>]/);
  if (!m) return { i: -1, why: '中見出し（h2）が無いため、目印の指定が必要です' };
  return { i: m.index, why: '最初の中見出しの前' };
}

/* 差し込む見た目。ページごとに読み込んでいるCSSが違うため、
   どのページでも同じに見えるよう、その場に書く形にしています。 */
const END_MARK = '<!-- /aio-def -->';
const blockOf = (d) => `${MARK}
<div style="max-width:1120px;margin:28px auto;padding:0 20px;box-sizing:border-box;">
  <div style="padding:20px 22px;background:#f4f7fb;border:1px solid #dce3ec;border-left:4px solid #00a99d;border-radius:0 12px 12px 0;">
    <p style="margin:0 0 8px;font-size:16.5px;font-weight:700;line-height:1.85;color:#071a35;">${d.lead}</p>
    <p style="margin:0;font-size:14.4px;line-height:1.95;color:#3a4a60;">${d.body}</p>
  </div>
</div>
${END_MARK}
`;

let done = 0;
let skip = 0;
let fail = 0;
console.log('');
console.log('  言い切りの定義文を足す');
console.log('  ─────────────────────────────────────');

for (const d of DEFS) {
  const p = join(ROOT, d.file);
  if (!existsSync(p)) { console.log(`  ✗ ${d.file} … ページがありません`); fail++; continue; }
  const s = readFileSync(p, 'utf8');
  /* すでに入っている場合は、古い箱を外してから入れ直します
     （文章を直したら、もう一度走らせるだけで反映されます） */
  let base = s;
  let replaced = false;
  if (base.includes(MARK)) {
    const a = base.indexOf(MARK);
    const b = base.indexOf(END_MARK);
    if (b < 0) { console.log(`  ✗ ${d.file} … 古い箱の終わりの印が見つかりません（手で確認してください）`); fail++; continue; }
    base = base.slice(0, a) + base.slice(b + END_MARK.length).replace(/^\n/, '');
    replaced = true;
  }
  const s2 = base;
  const { i: at, why: where } = insertAt(s2, d);
  if (at < 0) { console.log(`  ✗ ${d.file} … ${where}`); fail++; continue; }

  const next = s2.slice(0, at) + blockOf(d) + s2.slice(at);

  /* 壊していないかの簡単な確認 */
  const formBefore = (s.match(/<form[\s>]/g) || []).length;
  const formAfter = (next.match(/<form[\s>]/g) || []).length;
  const h1Before = (s.match(/<h1[\s>]/g) || []).length;
  const h1After = (next.match(/<h1[\s>]/g) || []).length;
  if (formBefore !== formAfter || h1Before !== h1After) {
    console.log(`  ✗ ${d.file} … 入れると構成が変わります（中止）`); fail++; continue;
  }

  if (!DRY) writeFileSync(p, next, 'utf8');
  console.log(`  ${DRY ? '下見' : '○'} ${d.file}${replaced ? '（入れ直し）' : ''}`);
  console.log(`       ${d.lead.slice(0, 54)}…`);
  console.log(`       \x1b[2m理由: ${d.why}\x1b[0m`);
  done++;
}

const nSkip = Object.keys(SKIPPED).length;
if (nSkip) {
  console.log('');
  console.log(`  わざと置かないページ: ${nSkip} 件（data/page-definitions.json の skipped）`);
  for (const [f, why] of Object.entries(SKIPPED)) console.log(`     ・${f} … ${why}`);
}

console.log('');
console.log(`  足した: ${done}　すでに有り: ${skip}　できなかった: ${fail}`);
if (DRY) console.log('  下見だけで、書き換えていません（--dry）');
console.log('');
if (fail) process.exit(1);
