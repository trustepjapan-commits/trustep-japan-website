/**
 * ============================================================================
 *  TRUSTEP JAPAN - 手書きの記事に「比べる表」を差し込む
 *  (tools/add-html-tables.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  ★なぜ「公開済みの記事を作り直さない」のか（2026-12-01 に考え直した点）
 *    記事には2通りあります。
 *      ① 記事データ（tools/article-data/*.json）から作る記事
 *      ② 手書きの記事（記事データが無い）
 *    はじめ、①は記事データに足して build-articles.mjs で作り直すつもりでした。
 *    ところが build-articles.mjs のはじめに、次の警告があります。
 *      「すでに公開した記事を作り直さないこと（2026-11-22 に実際に壊した）」
 *      作り直すと、相談フォームと追従ボタンが丸ごと消える。
 *      公開済みの記事に何かを足したいときは、作り直すのではなく足す道具を作ること。
 *    そこで、①も②もこの道具でHTMLに直接足すことにしました。
 *
 *    ただし①は、記事データのほうにも同じ表を入れておきます
 *    （tools/add-data-tables.mjs）。入れておかないと、いつか記事を
 *    作り直したときに表だけ消えるためです。
 *    中身は tools/data-tables.mjs の1か所に書き、この道具と
 *    add-data-tables.mjs の両方が同じものを読みます。
 *
 *  ★表の体裁について
 *    すべての記事が blog/_blog-article.css を読んでいるので、
 *    体裁の指定を記事ごとに書く必要はありません。
 *    狭い画面では自動で縦積みになり、各マスに列名が出ます。
 *    そのために各マスへ data-th を入れています（省くと列名が消えます）。
 *
 *  ★使い方
 *      node tools/add-html-tables.mjs --dry   … 下見（書き換えない）
 *      node tools/add-html-tables.mjs         … 差し込む
 *    中身は tools/html-tables.mjs に書きます。
 *
 *  ★差し込む場所
 *    指定した見出しを探し、その直後にある最初の段落（</p>）のうしろ。
 *    見出しのすぐ下に表が来ると唐突なので、導入の一文を挟んだ形にします。
 *
 *  ★二重に足さない仕組み
 *    その節にすでに <table があれば、何もしません。
 *    何度流しても結果は同じです。
 * ==========================================================================*/

import { readFileSync, writeFileSync, existsSync, copyFileSync, readdirSync } from 'node:fs';
import process from 'node:process';
import { TABLES as HAND } from './html-tables.mjs';
import { TABLES as FROM_DATA } from './data-tables.mjs';

const DRY = process.argv.includes('--dry');

/* ---- 記事データ側の指定を、この道具の形にそろえる ----------------------
   data-tables.mjs は slug（日付の無い名前）で記事を指しています。
   実際のファイル名には日付が付くので、blog の中から探します。 */
const blogFiles = readdirSync('blog').filter((f) => /^\d{4}-\d{2}-\d{2}-.*\.html$/.test(f));
const fromData = [];
for (const j of FROM_DATA) {
  const f = blogFiles.find((f) => f.replace(/^\d{4}-\d{2}-\d{2}-/, '') === j.slug + '.html');
  if (!f) { console.log(`  ✗ ${j.slug} … blog の中に記事が見つかりません`); continue; }
  fromData.push({
    file: `blog/${f}`,
    heading: j.expect,          /* 見出しには番号が付くので、含まれる語で探す */
    why: j.why,
    caption: j.table.caption,
    head: j.table.head,
    rows: j.table.rows
  });
}
const TABLES = [...HAND, ...fromData];
const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const L = (s = '') => console.log(s);

/* ---- 表のHTMLを組み立てる ----------------------------------------------
   すでにある表（2026-05-23 の記事）と同じ書き方にそろえています。 */
const buildTable = (t) => {
  const head = t.head.map((h) => `<th scope="col">${esc(h)}</th>`).join('');
  const body = t.rows
    .map((r) => {
      const [label, ...cells] = r;
      const tds = cells
        .map((c, i) => `<td data-th="${esc(t.head[i + 1] || '')}">${esc(c)}</td>`)
        .join('');
      return `    <tr><th scope="row">${esc(label)}</th>${tds}</tr>`;
    })
    .join('\n');
  return (
    `\n<!-- 2026-12-01 追加：比べる表。${t.why}\n` +
    `     中身は、この節の本文に書かれていることだけを使っている。 -->\n` +
    `<div class="tbl-wrap">\n<table>\n` +
    `  <caption>${esc(t.caption)}</caption>\n` +
    `  <thead><tr>${head}</tr></thead>\n` +
    `  <tbody>\n${body}\n  </tbody>\n</table>\n</div>\n` +
    (t.note ? `<p class="note">${esc(t.note)}</p>\n` : '')
  );
};

let done = 0, skipped = 0, fail = 0;

L();
L(DRY ? '  ■ 下見（書き換えません）' : '  ■ 比べる表を差し込みます');
L('  ─────────────────────────────────────');

/* 同じファイルに2つ足すことがあるので、ファイルごとにまとめて処理する */
const byFile = new Map();
for (const t of TABLES) byFile.set(t.file, (byFile.get(t.file) || []).concat(t));

for (const [file, jobs] of byFile) {
  if (!existsSync(file)) { L(`  ✗ ${file} … ページがありません`); fail++; continue; }
  const before = readFileSync(file, 'utf8');
  let s = before;
  const added = [];

  for (const t of jobs) {
    /* ---- 見出しを探す -------------------------------------------------
       ★ただの文字列として探さないこと。本文や目次に同じ言い回しがあると、
         見出しではない場所を節の先頭と取り違えます。
         必ず <h2> の中で探します。見出しには番号（「2. 」など）が
         付くので、指定した語が含まれていれば当たりとします。 */
    const esc2 = t.heading.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const hm = new RegExp(`<h2[^>]*>[^<]*${esc2}[^<]*</h2>`).exec(s);
    if (!hm) {
      L(`  ✗ ${file.replace('blog/', '')}`);
      L(`     見出しが見つかりません: ${t.heading}`);
      fail++; continue;
    }
    const hAt = hm.index;

    /* ---- その節の終わり（次の h2 まで）を出す ------------------------- */
    const nextH2 = s.indexOf('<h2', hAt + hm[0].length);
    const sectionEnd = nextH2 < 0 ? s.length : nextH2;

    /* すでに表があれば触らない */
    if (/<table[\s>]/.test(s.slice(hAt, sectionEnd))) {
      L(`  － ${file.replace('blog/', '')} … この節にはすでに表があります`);
      skipped++; continue;
    }

    /* ---- 差し込む位置：見出しの後にある最初の段落のうしろ -------------- */
    const pEnd = s.indexOf('</p>', hAt);
    if (pEnd < 0 || pEnd > sectionEnd) {
      L(`  ✗ ${file.replace('blog/', '')}`);
      L(`     この節に段落が見つかりません: ${t.heading}`);
      fail++; continue;
    }
    const at = pEnd + '</p>'.length;
    s = s.slice(0, at) + buildTable(t) + s.slice(at);
    added.push(t);
  }

  if (!added.length) continue;

  /* ---- 壊していないかを数えて確かめる --------------------------------- */
  const count = (t, re) => (t.match(re) || []).length;
  const guards = [
    ['大見出し', /<h1[\s>]/g],
    ['中見出し', /<h2[\s>]/g],
    ['相談フォーム', /lead-form/g],
    ['追従ボタン', /tj-sticky/g],
    ['記しの問の数', /"@type":\s*"Question"/g],
    ['節の数', /<\/section>/g]
  ];
  const broken = guards.filter(([, re]) => count(before, re) !== count(s, re)).map(([n]) => n);
  if (broken.length) {
    L(`  ✗ ${file.replace('blog/', '')} … ${broken.join('・')} の数が変わります（中止）`);
    fail++; continue;
  }

  /* 表がねらいどおり増えたか */
  const grew = count(s, /<table[\s>]/g) - count(before, /<table[\s>]/g);
  if (grew !== added.length) {
    L(`  ✗ ${file.replace('blog/', '')} … 表が${grew}個しか増えません（ねらいは${added.length}個・中止）`);
    fail++; continue;
  }

  if (!DRY) { copyFileSync(file, file + '.bak-table'); writeFileSync(file, s, 'utf8'); }
  L(`  ${DRY ? '下見' : '○'} ${file.replace('blog/', '')}　表を${added.length}個`);
  for (const t of added) {
    L(`     ${t.caption}（${t.heading}）`);
    L(`       ${t.head.length}列 × ${t.rows.length}行　理由: ${t.why}`);
  }
  done++;
}

L();
L(`  足した記事: ${done}本　／ すでに表があり触らなかった節: ${skipped}　／ できなかった: ${fail}`);
if (DRY) L('  下見だけで、書き換えていません（--dry）');
else if (done) L('  控え: 各ファイルの .bak-table');
L();
if (fail) process.exit(1);
