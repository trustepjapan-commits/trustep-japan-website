/**
 * ============================================================================
 *  TRUSTEP JAPAN - よくあるご質問の「記し」を、画面の文に合わせ直す
 *  (tools/sync-faq-schema.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 * ----------------------------------------------------------------------------
 *
 *  ★「記し」とは
 *    ページの中に、人には見えない形で埋め込んである説明書きです
 *    （構造化データ／JSON-LD）。検索会社とAIは、これを読んで
 *    「このページには、この質問とこの答えが載っている」と判断します。
 *
 *  ★なぜ合わせる必要があるか（大事）
 *    検索会社は、記しに書いた質問と答えが、画面にもそのまま出ていることを
 *    求めています。食い違っていると、質問と答えを検索結果に出してもらえません。
 *    ひどい場合は、サイト全体に手作業の処分が下ることがあります。
 *
 *  ★2026-11-23 に見つかった食い違い
 *    service-subsidy-support-consulting.html で、記しの側だけ
 *    「補助金・助成金」が「補助金や助成金」に、「ご相談いただけます」が
 *    「相談いただけます」に書き換えられていました。質問1本・答え5本の
 *    合計6か所です。読みやすくしようとして直したものと思われますが、
 *    記しは画面とそろえる必要があります。
 *
 *  ★この道具がすること
 *    画面に出ている質問と答えをそのまま読み取り、記しを作り直します。
 *    画面の文は一切変えません。変えるのは記しだけです。
 *
 *  使い方:
 *    node tools/sync-faq-schema.mjs --dry   中身の確認だけ（書き換えない）
 *    node tools/sync-faq-schema.mjs         実際に書き換える
 *
 *  ★対象は下の PAGES に書いたページだけです。
 *    よくあるご質問の作り方はページごとに違うため、
 *    画面から読み取る目印（pattern）もページごとに書いてあります。
 *    ほかのページを足すときは、そのページの作りを見てから足してください。
 *    なお、自動で組み立てているページ（fde-lp / fde-oem-lp / grow など）は
 *    記しも画面も同じ元データから作っているので、食い違いません。対象外です。
 * ============================================================================
 */

import { readFileSync, writeFileSync, existsSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DRY = process.argv.includes('--dry');

const PAGES = [
  {
    file: 'service-subsidy-support-consulting.html',
    /* 画面のQ&Aの目印。「Q.」で始まる太字の行と、そのすぐ下の答えの行。 */
    pattern:
      /<p style="font-weight:700;color:#16202e;margin:0 0 8px;font-size:16px;">Q\.\s*([\s\S]*?)<\/p>\s*<p style="color:#44515f;margin:0;font-size:14\.5px;line-height:1\.9;">([\s\S]*?)<\/p>/g
  }
];

/* タグを外して、ふつうの文にする。
   ★答えの中にはリンクが入っています。リンクの文字は残し、タグだけ外します。 */
const toText = (s) =>
  s
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

let changed = 0;
let problems = 0;
console.log('');
console.log(DRY ? '  【確認のみ・書き換えていません】' : '  記しを、画面の文に合わせ直します');
console.log('');

for (const pg of PAGES) {
  const fp = join(ROOT, pg.file);
  if (!existsSync(fp)) {
    console.log(`  ✗ ${pg.file}  ファイルがありません`);
    problems++;
    continue;
  }
  let h = readFileSync(fp, 'utf8');

  /* ① 画面からQ&Aを読み取る */
  const pairs = [...h.matchAll(pg.pattern)].map((m) => ({ q: toText(m[1]), a: toText(m[2]) }));
  if (!pairs.length) {
    console.log(`  ✗ ${pg.file}  画面からQ&Aを読み取れませんでした（ページの作りが変わった可能性）`);
    problems++;
    continue;
  }

  /* ② いまの記しを探す */
  let found = null;
  for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    let data;
    try { data = JSON.parse(m[1]); } catch { continue; }
    const list = Array.isArray(data) ? data : [data];
    if (list.some((o) => o && o['@type'] === 'FAQPage')) found = { whole: m[0], body: m[1], data };
  }
  if (!found) {
    console.log(`  ✗ ${pg.file}  よくあるご質問の記しが見つかりません`);
    problems++;
    continue;
  }

  /* ③ 画面の文から、記しを作り直す */
  const rebuilt = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: pairs.map((p) => ({
      '@type': 'Question',
      name: p.q,
      acceptedAnswer: { '@type': 'Answer', text: p.a }
    }))
  };

  /* ④ どこがずれていたかを数える（お客様へのご報告用） */
  const old = (Array.isArray(found.data) ? found.data : [found.data]).find((o) => o['@type'] === 'FAQPage');
  const oldList = old.mainEntity || [];
  let diffQ = 0, diffA = 0;
  pairs.forEach((p, i) => {
    const o = oldList[i];
    if (!o) { diffQ++; diffA++; return; }
    if (o.name !== p.q) diffQ++;
    if ((o.acceptedAnswer || {}).text !== p.a) diffA++;
  });
  const countDiff = oldList.length !== pairs.length;

  console.log(`  ${pg.file}`);
  console.log(`      画面のQ&A: ${pairs.length}組 / 記しのQ&A: ${oldList.length}組${countDiff ? '　★数が違います' : ''}`);
  console.log(`      ずれ: 質問 ${diffQ}件 / 答え ${diffA}件`);
  if (!diffQ && !diffA && !countDiff) {
    console.log('      すでに一致しています。書き換えません。');
    continue;
  }

  const newBlock = `<script type="application/ld+json">\n${JSON.stringify(rebuilt, null, 2)}\n</script>`;
  h = h.replace(found.whole, newBlock);

  /* ⑤ 作り直したものが、ちゃんと読める形かを確かめてから書く */
  try {
    const check = JSON.parse(newBlock.replace(/^<script[^>]*>\n/, '').replace(/\n<\/script>$/, ''));
    if (check.mainEntity.length !== pairs.length) throw new Error('件数が合いません');
  } catch (e) {
    console.log(`  ✗ ${pg.file}  作り直した記しが壊れています: ${e.message}`);
    problems++;
    continue;
  }

  if (!DRY) {
    copyFileSync(fp, fp + '.bak-faq');
    writeFileSync(fp, h, 'utf8');
  }
  console.log(`      ✓ 記しを作り直しました（画面の文は変えていません）`);
  changed++;
}

console.log('');
console.log(`  直した: ${changed}件 / 直せなかった: ${problems}件`);
if (!DRY && changed) console.log('  控え: 各ファイルの .bak-faq');
console.log('');
if (problems) process.exit(1);
