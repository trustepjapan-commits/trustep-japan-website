/**
 * ============================================================================
 *  TRUSTEP JAPAN - 主要ページに追従CTAと計測を足す
 *  (tools/add-sticky-tracking.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 * ----------------------------------------------------------------------------
 *  対象:
 *    トップページ・会社概要・サービス・お問い合わせ・ブログ一覧・ニュース・採用
 *    （これらは独自のフォームや構成を持つため、相談フォームは足さず、
 *      画面下の相談ボタンとアクセス計測だけを入れる）
 *
 *  安全のための決まり:
 *    ・すでに入っているページは触らない（何度実行しても同じ結果）
 *    ・書き換える前に控え（.bak-sticky）を残す
 *    ・お問い合わせページは、そこが行き先なので相談ボタンを出さない
 * ============================================================================
 */

import { readFileSync, writeFileSync, existsSync, copyFileSync } from 'node:fs';
import { dirname, join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const DRY = process.argv.includes('--dry');

/* ページごとの設定。sticky:false は計測だけ入れる */
const TARGETS = [
  { file: 'index.html',   sticky: true,  label: '業務システムのご相談は、45分の無料相談から' },
  { file: 'about.html',   sticky: true,  label: '業務システムのご相談は、45分の無料相談から' },
  { file: 'services.html', sticky: true, label: '業務システムのご相談は、45分の無料相談から' },
  { file: 'blog.html',    sticky: true,  label: '記事の内容について、お気軽にご相談ください' },
  { file: 'news.html',    sticky: true,  label: '業務システムのご相談は、45分の無料相談から' },
  { file: 'recruit.html', sticky: false, label: '' },
  { file: 'contact.html', sticky: false, label: '' }
];

const cssLink = `<link rel="stylesheet" href="/assets/css/industry.css">`;
const jsLink  = `<script src="/assets/js/lead-form.js" defer></script>`;

function stickyHtml(label) {
  return `
<!-- 追従CTA（画面下に常に出る相談ボタン） -->
<div class="tj-sticky" data-tj-sticky>
  <div class="tj-sticky-in">
    <div class="tj-sticky-txt">
      <b>${label}</b>
      <span>全国オンライン対応／ご返信は原則1営業日以内／その場でのご契約はお願いしません</span>
    </div>
    <div class="tj-sticky-btns">
      <a class="s-tel" href="tel:0368695250">☎ 電話</a>
      <a class="s-form" href="/contact.html">無料で相談する</a>
    </div>
  </div>
</div>
`;
}

const results = [];

for (const t of TARGETS) {
  const path = join(ROOT, t.file);
  if (!existsSync(path)) { results.push({ f: t.file, s: 'なし' }); continue; }

  let html = readFileSync(path, 'utf8');
  const had = { css: html.includes('assets/css/industry.css'), js: html.includes('assets/js/lead-form.js'), sticky: html.includes('data-tj-sticky') };

  if (had.js && (!t.sticky || had.sticky)) { results.push({ f: t.file, s: 'すでに入っています' }); continue; }
  if (!html.includes('</head>') || !html.includes('</body>')) { results.push({ f: t.file, s: '差し込み位置が見つかりません' }); continue; }

  const before = html;

  if (t.sticky && !had.css) html = html.replace('</head>', `${cssLink}\n</head>`);
  if (t.sticky && !had.sticky) html = html.replace('</body>', `${stickyHtml(t.label)}</body>`);
  if (!had.js) html = html.replace('</body>', `${jsLink}\n</body>`);

  if (html === before) { results.push({ f: t.file, s: '変更なし' }); continue; }

  if (!DRY) {
    const bak = path + '.bak-sticky';
    if (!existsSync(bak)) copyFileSync(path, bak);
    writeFileSync(path, html, 'utf8');
  }
  results.push({ f: t.file, s: DRY ? '追加予定' : (t.sticky ? '追従CTA＋計測' : '計測のみ') });
}

console.log(DRY ? '  【確認のみ・書き換えていません】\n' : '');
for (const r of results) console.log(`  ${r.f.padEnd(16)} ${r.s}`);
if (!DRY) console.log('\n  控え: 各ファイルの .bak-sticky');
