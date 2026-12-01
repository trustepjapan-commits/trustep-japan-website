/**
 * ============================================================================
 *  TRUSTEP JAPAN - ページに「いつ直したか」を入れる
 *  (tools/add-datemod.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  ★なぜ要るか（2026-12-01）
 *    ChatGPT や Perplexity が答えを作るとき、同じことを書いた2つのページが
 *    あれば、新しいほうを選びます。いつ直したかが書いていないページは、
 *    「古いかもしれないもの」として後ろに回されます。
 *    2026-12-01 の点検では、178ページ中52ページに更新日がありませんでした。
 *
 *  ★日付をどこから取るか（ここが大事です）
 *    勝手に今日の日付を入れることはしません。嘘になります。
 *      ・記録(git)に最後に入った日 … それを使います
 *      ・まだ記録に入れていない直しがある … 今日の日付を使います
 *    つまり、書いてある日付は「本当に最後に直した日」です。
 *
 *  ★どこに入れるか
 *    記事（BlogPosting）には、その記事の記述に入れます。
 *    それ以外のページには WebPage という記述を足して、そこに入れます。
 *    WebPage は「このページ自体」を表す記述で、どのページにもあって自然です。
 *
 *  ★使い方
 *      node tools/add-datemod.mjs --dry   … 下見（書き換えない）
 *      node tools/add-datemod.mjs         … 書き換える
 *      node tools/add-datemod.mjs --check … 入っているかを見るだけ
 * ==========================================================================*/

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ARG = process.argv.slice(2);
const DRY = ARG.includes('--dry');
const CHECK = ARG.includes('--check');
const SITE = 'https://trustep-japan.co.jp';

/* ---------- 公開しているページの一覧（サイトマップから） ---------- */
const sm = readFileSync(join(ROOT, 'sitemap.xml'), 'utf8');
const pages = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => {
  const url = m[1].trim();
  let rel = url.replace(SITE, '').replace(/^\//, '');
  if (rel === '' || rel.endsWith('/')) rel += 'index.html';
  return { url, file: rel };
});

/* ---------- その1ファイルを最後に直した日 ---------- */
function lastTouched(rel) {
  const today = new Date().toISOString().slice(0, 10);
  try {
    const dirty = execFileSync('git', ['status', '--porcelain', '--', rel], { cwd: ROOT })
      .toString()
      .trim();
    if (dirty) return { date: today, from: 'まだ記録に入れていない直しがあるため今日' };
    const d = execFileSync('git', ['log', '-1', '--format=%ad', '--date=short', '--', rel], { cwd: ROOT })
      .toString()
      .trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(d)) return { date: d, from: '記録に最後に入った日' };
  } catch {
    /* 記録が無いときは下へ */
  }
  return { date: today, from: '記録が取れなかったため今日' };
}

/* ---------- 書き換え ---------- */
let done = 0;
let already = 0;
const notYet = [];
const failed = [];

for (const p of pages) {
  const f = join(ROOT, p.file);
  if (!existsSync(f)) continue;
  let s = readFileSync(f, 'utf8');

  if (/dateModified/.test(s)) {
    already += 1;
    continue;
  }

  const { date, from } = lastTouched(p.file);

  if (CHECK) {
    notYet.push(p.file);
    continue;
  }

  const blocks = [...s.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
  if (!blocks.length) {
    failed.push(`${p.file}: 構造化データがありません`);
    continue;
  }

  /* 記事なら、その記事の記述に足す。それ以外は WebPage を足す */
  let edited = false;
  for (const b of blocks) {
    let d;
    try {
      d = JSON.parse(b[1]);
    } catch (e) {
      failed.push(`${p.file}: 構造化データが読めません（${e.message}）`);
      edited = true; /* ほかの塊をいじらない */
      break;
    }
    const hasGraph = !Array.isArray(d) && d && d['@graph'];
    const nodes = hasGraph ? d['@graph'] : Array.isArray(d) ? d : [d];
    const post = nodes.find(
      (n) => n && /BlogPosting|Article|NewsArticle/.test(String(n['@type']))
    );
    if (post) {
      post.dateModified = date;
      if (!post.datePublished && post.dateCreated) post.datePublished = post.dateCreated;
    } else {
      /* このページ自体の記述を足す */
      nodes.push({
        '@type': 'WebPage',
        '@id': `${p.url}#webpage`,
        url: p.url,
        name: ((s.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '').trim().split('｜')[0].trim(),
        inLanguage: 'ja',
        dateModified: date,
        isPartOf: { '@type': 'WebSite', '@id': `${SITE}/#website` },
        publisher: { '@type': 'Organization', '@id': `${SITE}/#org` }
      });
    }
    const out = hasGraph ? { ...d, '@graph': nodes } : Array.isArray(d) ? nodes : nodes.length === 1 ? nodes[0] : { '@context': 'https://schema.org', '@graph': nodes };
    const text = `<script type="application/ld+json">\n${JSON.stringify(out, null, 1)}\n</script>`;
    s = s.slice(0, b.index) + text + s.slice(b.index + b[0].length);
    edited = true;
    break; /* 1ページに1か所だけ入れます */
  }

  if (!edited) {
    failed.push(`${p.file}: 入れる場所が見つかりません`);
    continue;
  }

  if (!DRY) writeFileSync(f, s, 'utf8');
  done += 1;
  console.log(`   ${DRY ? '下見' : '✓'} ${p.file}  ${date}（${from}）`);
}

console.log('');
if (CHECK) {
  if (notYet.length) {
    console.log(`✗ 更新日が入っていないページ ${notYet.length} 件`);
    for (const x of notYet.slice(0, 12)) console.log('   -', x);
    if (notYet.length > 12) console.log(`   …ほか ${notYet.length - 12} 件`);
    process.exit(1);
  }
  console.log(`✓ 公開している ${already} ページすべてに更新日が入っています`);
  process.exit(0);
}
console.log(`${DRY ? '下見：' : '✓ '}${done} ページに更新日を入れました（すでに済み ${already} ページ）`);
if (failed.length) {
  console.log(`△ 入れられなかったページ ${failed.length} 件`);
  for (const x of failed) console.log('   -', x);
  process.exit(1);
}
