/**
 * ============================================================================
 *  TRUSTEP JAPAN - 記事の「前の住所」から「いまの住所」へ送る転送を作る
 *  (tools/build-blog-redirects.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 * ----------------------------------------------------------------------------
 *
 *  ★なぜ要るか（2026-12-04 に Search Console で判明）
 *    Googleには、この会社のサイトのページが
 *      インデックス登録済み : 160ページ
 *      未登録             : 281ページ
 *    と記録されていて、未登録のうち 245ページ が
 *    「見つかりませんでした（404）」でした。
 *
 *    中身を見ると、記事の住所が変わったものが多数ありました。
 *      例) Googleが持っている blog/2026-11-07-haken-teishokubi-kanri.html → 404
 *          同じ記事が        blog/2026-10-27-haken-teishokubi-kanri.html → 生きている
 *    日付の部分だけが違います。作り直すときに違う日付を渡したためです。
 *    検索会社が積み上げた評価は住所に付くので、変わるたびに捨てていました。
 *
 *  ★この台本がすること
 *    blog/ にある記事を全部見て、記事ごとに
 *      「日付が何であっても、その記事の正しい住所へ送る」
 *    という転送の規則を1本ずつ作り、.htaccess の決まった場所に書き込みます。
 *
 *    Googleが持っている404の一覧を取り寄せなくても、
 *    日付違いの住所は全部まとめて拾えます。
 *
 *    いま存在する住所は転送しません（条件に「ファイルが無いとき」を付けています）。
 *
 *  ★使い方
 *      node tools/build-blog-redirects.mjs --dry   … 下見（書き換えない）
 *      node tools/build-blog-redirects.mjs         … .htaccess に書き込む
 *
 *    書き込んだあとは、.htaccess を公開してください。
 *      bash deploy-selected.sh .htaccess
 * ==========================================================================*/

import { readFileSync, writeFileSync, readdirSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DRY = process.argv.includes('--dry');
const BEGIN = '  # ここから下は tools/build-blog-redirects.mjs が自動で書き換えます。手で直さないでください';
const END = '  # 自動で書き換えるのはここまで';

/* いまある記事を、slug → 正しいファイル名 で集める */
const files = readdirSync(join(ROOT, 'blog')).filter((f) =>
  /^\d{4}-\d{2}-\d{2}-.+\.html$/.test(f)
);
const bySlug = new Map();
for (const f of files) {
  const m = f.match(/^(\d{4}-\d{2}-\d{2})-(.+)\.html$/);
  if (!m) continue;
  const [, date, slug] = m;
  /* 同じ slug が複数の日付であるときは、新しいほうを正とする */
  const cur = bySlug.get(slug);
  if (!cur || cur.date < date) bySlug.set(slug, { date, file: f });
}

const slugs = [...bySlug.keys()].sort();

/* 正規表現で使う文字を逃がす */
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const lines = [];
lines.push(BEGIN);
lines.push('  #');
lines.push('  # 記事の住所は blog/<日付>-<名前>.html です。');
lines.push('  # 作り直すときに違う日付を渡すと住所が変わり、前の住所が');
lines.push('  # 「見つかりません」になります。2026-12-04 時点で、Googleには');
lines.push('  # 404 として 245ページ が記録されていました。');
lines.push('  #');
lines.push('  # 下の規則は「日付が何であっても、その記事のいまの住所へ送る」ものです。');
lines.push('  # いま開ける住所は転送しません（ファイルが無いときだけ効きます）。');
lines.push('  #');
lines.push(`  # 記事の本数: ${slugs.length}本（${new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10)} 時点）`);
lines.push('  #');
lines.push('  RewriteCond %{REQUEST_FILENAME} !-f');
lines.push('  RewriteCond %{REQUEST_FILENAME} !-d');
for (const slug of slugs) {
  const { file } = bySlug.get(slug);
  lines.push(
    `  RewriteRule ^blog/\\d{4}-\\d{2}-\\d{2}-${esc(slug)}\\.html$ /blog/${file} [R=301,L]`
  );
  /* 2本目以降も同じ条件が要るため、規則ごとに条件を置き直す */
  if (slug !== slugs[slugs.length - 1]) {
    lines.push('  RewriteCond %{REQUEST_FILENAME} !-f');
    lines.push('  RewriteCond %{REQUEST_FILENAME} !-d');
  }
}
lines.push(END);
const block = lines.join('\n');

const p = join(ROOT, '.htaccess');
const cur = readFileSync(p, 'utf8');
let next;
if (cur.includes(BEGIN) && cur.includes(END)) {
  const a = cur.indexOf(BEGIN);
  const b = cur.indexOf(END) + END.length;
  next = cur.slice(0, a) + block + cur.slice(b);
} else {
  /* mod_rewrite の囲みの中、いちばん最後に入れる */
  const close = cur.lastIndexOf('</IfModule>', cur.indexOf('RewriteRule ^jigyoushien'));
  const at = cur.indexOf('</IfModule>', cur.indexOf('RewriteRule ^jigyoushien'));
  if (at < 0) {
    console.log('\n  ★ mod_rewrite の囲みが見つかりませんでした。何も変えていません。\n');
    process.exit(1);
  }
  next = cur.slice(0, at) + block + '\n' + cur.slice(at);
  void close;
}

console.log('');
console.log('  記事の前の住所を拾う転送');
console.log('  ─────────────────────────────────────');
console.log(`  記事の本数 : ${slugs.length}本`);
console.log(`  規則の行数 : ${(block.match(/RewriteRule/g) || []).length}行`);
console.log(`  .htaccess  : ${cur.length} → ${next.length} 文字`);
if (DRY) {
  console.log('\n  下見だけで、書き換えていません（--dry）\n');
} else {
  copyFileSync(p, p + '.bak-blog-redirect');
  writeFileSync(p, next, 'utf8');
  console.log('\n  書き込みました: .htaccess（控え: .htaccess.bak-blog-redirect）');
  console.log('  公開するには: bash deploy-selected.sh .htaccess\n');
}
