/**
 * ============================================================================
 *  TRUSTEP JAPAN - 古い記事に「よくあるご質問」を足す（画面と記しの両方に）
 *  (tools/add-article-faq.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 * ----------------------------------------------------------------------------
 *
 *  ★なぜ必要か（2026-11-28）
 *    記事37本に「よくあるご質問」の記しがありませんでした。
 *    AIの検索は、問いと答えの形になっている文を好んで引用します。
 *    記しが無いと、せっかくの中身が引用の候補に挙がりません。
 *
 *  ★ここを間違えないこと（いちばん大事）
 *    記しだけを足してはいけません。
 *    検索会社は「記しに書いた問いと答えが、画面にもそのまま出ていること」を
 *    求めています。食い違うと、問答を検索結果に出してもらえません。
 *    ひどい場合はサイト全体に手作業の処分が下ります。
 *    そのためこの道具は、画面の文と記しを「同じ1つのデータ」から作ります。
 *    別々に持たないので、ずれようがありません。
 *
 *  ★新しい記事との書き方の違い
 *    2026-11以降の記事は、中見出しそのものを問いの文にしています
 *    （例「1. AI OEMとは何ですか」）。記しはその見出しを使っています。
 *    古い記事の見出しは問いの形ではないので、同じやり方は使えません。
 *    そこで、記事の最後に問答の節を足す形にしています。
 *
 *  ★文章は tools/article-faq/<記事名>.json に書きます
 *    答えは記事の中身に基づいて書くこと。記事に書いていないことを
 *    足さないでください。読んだ人が記事に戻って確かめられる形にします。
 *
 *  使い方:
 *    node tools/add-article-faq.mjs --dry   足すものを見るだけ
 *    node tools/add-article-faq.mjs         実際に足す
 * ============================================================================
 */

import { readFileSync, writeFileSync, existsSync, copyFileSync, readdirSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DATA = join(ROOT, 'tools', 'article-faq');
const DRY = process.argv.includes('--dry');

if (!existsSync(DATA)) mkdirSync(DATA, { recursive: true });

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/* ★記号を元に戻してから比べること（2026-11-28 に一度しくじりました）
     「M&A」は、HTMLの中では「M&amp;A」と書かれます。
     戻さずに比べると、画面に出ているのに「出ていない」と判定され、
     書き出しが止まります。 */
const decode = (s) =>
  s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
   .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ');
const visibleText = (h) =>
  decode(
    h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, ' ')
      .replace(/<[^>]+>/g, ' ')
  ).replace(/\s+/g, '');

const files = readdirSync(DATA).filter((f) => f.endsWith('.json')).sort();
if (!files.length) {
  console.log('');
  console.log('  tools/article-faq/ に文章がありません。');
  console.log('  <記事名>.json を置いてから、もう一度実行してください。');
  console.log('');
  process.exit(0);
}

const problems = [];
let nPages = 0, nQa = 0, nSkip = 0;
const lines = [];

for (const jf of files) {
  const slug = jf.replace(/\.json$/, '');
  const target = join(ROOT, 'blog', `${slug}.html`);
  if (!existsSync(target)) { problems.push(`${slug}: blog/${slug}.html がありません`); continue; }

  let data;
  try { data = JSON.parse(readFileSync(join(DATA, jf), 'utf8')); }
  catch (e) { problems.push(`${slug}: 文章が読めません（${e.message}）`); continue; }

  const faq = data.faq || [];
  if (faq.length < 3) { problems.push(`${slug}: 問いが${faq.length}個です（3個以上にしてください）`); continue; }

  /* ★ここに「率や金額を書かない」という検査は入れません（2026-11-28）。
       その決まりは OEM・紹介代理店・比較のページだけのものです。
       補助金や融資の記事は、金額や率そのものが主題です。
       同じ決まりを持ち込むと、いちばん知りたい数字を答えられなくなります。
       OEMを扱う記事を足すときは、そのときだけ手で確かめてください。 */
  for (const f of faq) {
    if (!f.q || !f.a) { problems.push(`${slug}: 問いか答えが空です`); break; }
    if (f.q.length > 60) problems.push(`${slug}: 問いが長すぎます（${f.q.length}字）「${f.q.slice(0, 24)}…」`);
    if (f.a.length < 40) problems.push(`${slug}: 答えが短すぎます（${f.a.length}字）「${f.q.slice(0, 24)}」`);
  }

  let html = readFileSync(target, 'utf8');

  /* すでに記しがあるなら触らない */
  let has = false;
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const d = JSON.parse(m[1]);
      for (const o of (d['@graph'] || (Array.isArray(d) ? d : [d]))) if (o && o['@type'] === 'FAQPage') has = true;
    } catch { /* 壊れている記しは別の道具が見ます */ }
  }
  if (has) { nSkip++; continue; }

  /* --- ① 画面に出す節。記事の最後（</article> の直前）に置く --- */
  const section =
    '\n<section class="article-faq">\n' +
    '  <h2>よくあるご質問</h2>\n' +
    faq.map((f) => `  <h3>${esc(f.q)}</h3>\n  <p>${esc(f.a)}</p>`).join('\n') +
    '\n</section>\n';

  if (!/<\/article>/.test(html)) { problems.push(`${slug}: 記事の終わり（</article>）が見つかりません`); continue; }
  let next = html.replace('</article>', `${section}</article>`);

  /* --- ② 記し。①と同じデータから作るので、ずれません --- */
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a }
    }))
  };
  const tag = `<script type="application/ld+json">${JSON.stringify(ld)}</script>\n`;
  const headM = next.match(/^([ \t]*)<\/head>/m);
  if (!headM) { problems.push(`${slug}: </head> が見つかりません`); continue; }
  next = next.replace(headM[0], `${headM[1]}${tag}${headM[0]}`);

  /* --- ③ 書き出す前に、記しの文が本当に画面に出ているか確かめる --- */
  const vis = visibleText(next);
  for (const f of faq) {
    if (!vis.includes(f.q.replace(/\s+/g, ''))) problems.push(`${slug}: 問いが画面に出ていません「${f.q.slice(0, 20)}」`);
    if (!vis.includes(f.a.replace(/\s+/g, ''))) problems.push(`${slug}: 答えが画面に出ていません「${f.q.slice(0, 20)}」`);
  }

  nPages++;
  nQa += faq.length;
  lines.push(`  ✓ blog/${slug}.html　${faq.length}問`);

  if (!DRY && !problems.length) {
    copyFileSync(target, target + '.bak-faq');
    writeFileSync(target, next, 'utf8');
  } else if (!DRY) {
    /* 問題が1つでもあれば、1本も書き換えない（中途半端な状態を作らない） */
  }
}

console.log('');
if (problems.length) {
  console.log('  ★問題が見つかりました。1本も書き換えていません:');
  problems.forEach((p) => console.log(`    ・${p}`));
  console.log('');
  process.exit(1);
}
console.log(DRY ? '  【確認のみ・書き換えていません】' : '  記事に「よくあるご質問」を足しました');
console.log('');
lines.forEach((l) => console.log(l));
console.log('');
console.log(`  足した: ${nQa}問（${nPages}本） / すでに記しがある: ${nSkip}本`);
if (!DRY && nPages) console.log('  控え: 各ファイルの .bak-faq');
console.log('');
