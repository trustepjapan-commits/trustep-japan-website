/**
 * ============================================================================
 *  TRUSTEP JAPAN - 制度を扱う記事に「いつ時点の情報か」を書き添える
 *  (tools/add-source-note.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 * ----------------------------------------------------------------------------
 *  ★なぜ要るか（2026-12-01）
 *    補助金・助成金・税制・法令は、要件も補助率も公募の時期も変わります。
 *    いつ時点の話かが書いていないページは、読んだ方が古い条件で動いてしまう
 *    おそれがあります。これは検索うんぬん以前に、書き手の責任の問題です。
 *
 *    あわせて、ChatGPT や Perplexity は「いつの情報か」「どこから取ったか」が
 *    書いてあるページを、出典として選びやすくなります。
 *    2026-12-01 の点検では、183ページ中58ページに、この書き方がありませんでした。
 *
 *  ★書くときの約束
 *    「2026年12月1日時点で確認しました」とは書きません。確認していないからです。
 *    書くのは「その記事を公開した時点の制度にもとづいている」という事実だけです。
 *    日付は、そのページの構造化データにある公開日／更新日から取ります。
 *
 *  ★対象
 *    制度の語（補助金・助成金・税制・法）が本文に3回以上出てくるページのうち、
 *    まだ出どころの書き方が無いもの。会社案内やサービス紹介は対象にしません。
 *
 *  ★使い方
 *      node tools/add-source-note.mjs --dry   … 下見（書き換えない）
 *      node tools/add-source-note.mjs         … 書き換える
 *      node tools/add-source-note.mjs --check … 入っているかを見るだけ
 * ==========================================================================*/

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ARG = process.argv.slice(2);
const DRY = ARG.includes('--dry');
const CHECK = ARG.includes('--check');
const MARK = '<!-- aio-source-note -->';
const END = '<!-- /aio-source-note -->';

/* 制度の語。これが何度も出てくるページだけを対象にします */
const LAW_WORDS = /補助金|助成金|税制|控除|公募|認定支援機関|電子帳簿保存法|インボイス|改善基準告示|労働安全衛生|会社法/g;
const HAS_SOURCE = /出典|厚生労働省|経済産業省|中小企業庁|総務省|国税庁|によると|時点|調べ/;

const textOf = (s) =>
  s
    .replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ');

function dateOf(s) {
  const m =
    s.match(/"dateModified"\s*:\s*"(\d{4})-(\d{2})-(\d{2})/) ||
    s.match(/"datePublished"\s*:\s*"(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return null;
  return `${m[1]}年${Number(m[2])}月${Number(m[3])}日`;
}

function note(d, kind) {
  const text =
    kind === 'hojokin'
      ? `この記事は、${d}に公開・更新した時点で公表されていた制度の内容にもとづいています。
    補助金・助成金・税制は、要件・補助率・公募の時期が変わることがあります。
    お申し込みの前に、各制度の公募要領や所管省庁の案内など、一次の資料を必ずご確認ください。`
      : `この記事は、${d}に公開・更新した時点の法令・制度の内容にもとづいています。
    法令や制度の取り扱いは変わることがあり、また個別の事情によって結論が変わります。
    実際に進められる前に、所管省庁の案内などの一次の資料と、顧問の専門家のご確認をお願いします。`;
  return `${MARK}
  <p class="aio-source-note" style="margin:28px 0 0;padding:14px 16px;border-left:3px solid #c9d3e0;background:#f6f8fb;font-size:13.5px;line-height:1.9;color:#45566e;">
    ${text}
  </p>
${END}
`;
}

/* 入れる場所：記事の終わり（</article> の直前）。無ければ質問欄の前 */
function insertAt(s) {
  const a = s.lastIndexOf('</article>');
  if (a >= 0) return a;
  const f = s.indexOf('<section class="article-faq">');
  if (f >= 0) return f;
  return -1;
}

const pages = [...readFileSync(join(ROOT, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map((m) => {
    let rel = m[1].replace('https://trustep-japan.co.jp', '').replace(/^\//, '');
    if (rel === '' || rel.endsWith('/')) rel += 'index.html';
    return rel;
  });

let done = 0;
let skipHas = 0;
let skipNotLaw = 0;
const notYet = [];
const failed = [];
const passed = []; /* 記事の形ではないため見送ったページ */

for (const rel of pages) {
  const f = join(ROOT, rel);
  if (!existsSync(f)) continue;
  let s = readFileSync(f, 'utf8');
  /* 前に入れた注記を外したかどうか。対象から外れたページでは、
     外したまま書き戻します（古い注記を残さないため） */
  let removed = false;

  if (s.includes(MARK)) {
    /* 文面を直したときに入れ直せるよう、いったん外します */
    const a = s.indexOf(MARK);
    const b = s.indexOf(END);
    if (b < 0) {
      failed.push(`${rel}: 前に入れた注記の終わりの印がありません`);
      continue;
    }
    if (CHECK) {
      skipHas += 1;
      continue;
    }
    s = s.slice(0, a) + s.slice(b + END.length).replace(/^\n/, '');
    removed = true;
  }

  /* 2026-12-01 修正：はじめは、ページ全体の文字を見ていました。
     ところが、どのページの下にも「補助金」という語を含む案内が入っているため、
     制度を扱っていない記事まで対象になっていました。
     記事の中（<article>）だけを見るようにします。 */
  const art = s.match(/<article[\s\S]*?<\/article>/);
  const body = textOf(art ? art[0] : s);
  if (HAS_SOURCE.test(textOf(s))) {
    skipHas += 1;
    if (removed && !DRY) writeFileSync(f, s, 'utf8');
    continue;
  }
  const hits = (body.match(LAW_WORDS) || []).length;
  if (hits < 3) {
    skipNotLaw += 1;
    if (removed) {
      if (!DRY) writeFileSync(f, s, 'utf8');
      console.log(`   ${DRY ? '下見' : '✓'} ${rel}  制度を扱っていないため、前に入れた注記を外しました`);
    }
    continue;
  }

  const d = dateOf(s);
  if (!d) {
    failed.push(`${rel}: 日付が分かりません（構造化データに公開日・更新日がありません）`);
    continue;
  }
  const at = insertAt(s);
  if (CHECK) {
    if (at < 0) passed.push(rel);
    else notYet.push(`${rel}（制度の語 ${hits} 回）`);
    continue;
  }
  if (at < 0) {
    /* 会社案内・サービス紹介のページは記事の形をしていません。
       制度そのものを説明するページではないため、見送ります。 */
    passed.push(rel);
    continue;
  }
  const kind = /補助金|助成金|公募/.test(body) ? 'hojokin' : 'horei';
  s = s.slice(0, at) + note(d, kind) + s.slice(at);
  if (!DRY) writeFileSync(f, s, 'utf8');
  done += 1;
  console.log(`   ${DRY ? '下見' : '✓'} ${rel}  ${d}時点（制度の語 ${hits} 回）`);
}

console.log('');
if (CHECK) {
  if (notYet.length) {
    console.log(`✗ 出どころの書き方が無い、制度を扱うページ ${notYet.length} 件`);
    for (const x of notYet) console.log('   -', x);
    process.exit(1);
  }
  console.log(`✓ 制度を扱うページには、いつ時点かが書いてあります（すでに有り ${skipHas} ページ）`);
  process.exit(0);
}
console.log(`${DRY ? '下見：' : '✓ '}${done} ページに注記を入れました`);
console.log(`   もともと出どころの書き方があった: ${skipHas} ページ`);
console.log(`   制度を扱っていないため対象外: ${skipNotLaw} ページ`);
if (passed.length) {
  console.log(`   記事の形ではないため見送り: ${passed.length} ページ`);
  for (const x of passed) console.log(`      ・${x}`);
}
if (failed.length) {
  console.log(`△ できなかった ${failed.length} 件`);
  for (const x of failed) console.log('   -', x);
  process.exit(1);
}
