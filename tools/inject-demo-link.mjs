/**
 * ============================================================================
 *  TRUSTEP JAPAN - 業種ページに「デモをいますぐ触る」導線を入れる
 *  (tools/inject-demo-link.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  何をする道具か:
 *    業種ページの「契約の前に、実際に動く画面をご確認いただけます。」の節に、
 *    公開中のデモを新しいタブで開くボタンを足します。
 *    目印 <!-- demo-link:start --> 〜 <!-- demo-link:end --> で囲むので、
 *    何度走らせても二重になりません（既にあれば中身を入れ替えます）。
 *
 *  使い方:
 *    node tools/inject-demo-link.mjs --page nursing-care --page realestate
 *    node tools/inject-demo-link.mjs --all      … 公開先のある業種すべて
 *
 *  公開先は tools/demo-video-targets.mjs の publicUrl（無ければ url）を見ます。
 *  localhost のものは「公開していない」とみなして飛ばします。
 * ============================================================================
 */

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');

const { targets } = await import('./demo-video-targets.mjs');

const args = process.argv.slice(2);
const all = args.includes('--all');
const pages = [];
for (let i = 0; i < args.length; i++) if (args[i] === '--page') pages.push(args[i + 1]);

const START = '<!-- demo-link:start -->';
const END = '<!-- demo-link:end -->';

/* 既存の相談ボタンの入っている箱。ここの直後に足す */
const ANCHOR = /<div style="text-align:center;margin-top:30px">\s*<a class="tj-btn tj-btn--gold tj-btn--lg" href="#apply" data-tj-jump>[^<]*<\/a>\s*<\/div>/;

function block(t, url) {
  return `${START}
        <p style="margin:18px 0 0;text-align:center">
          <a class="tj-btn tj-btn--ghost" style="color:#eaf0f8;border-color:rgba(255,255,255,.42)" href="${url}" target="_blank" rel="noopener">この画面をいますぐ触ってみる（体験用）→</a>
        </p>
        <p style="margin:12px 0 0;text-align:center;font-size:13px;line-height:1.7;color:rgba(234,240,248,.78)">
          ログインに使う体験用のアカウントは、開いた画面にそのまま出ています。登録もお申し込みも要りません。<br>
          ${t.industry}の実務を想定して作ったデモで、中のデータはすべて架空のものです。
        </p>
        ${END}`;
}

let done = 0, skipped = [];
for (const t of targets) {
  if (!t.page) continue;
  if (!all && !pages.includes(t.page)) continue;
  const url = t.publicUrl || t.url;
  if (!/^https:\/\//.test(url)) { skipped.push(`${t.page}（公開していません）`); continue; }

  const file = join(ROOT, 'industries', t.page + '.html');
  if (!existsSync(file)) { skipped.push(`${t.page}（ページがありません）`); continue; }

  let html = readFileSync(file, 'utf8');
  const before = html;

  /* 既にあれば中身を入れ替える。無ければ相談ボタンの直後に足す */
  const already = new RegExp(START.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[\\s\\S]*?' + END.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (already.test(html)) {
    html = html.replace(already, block(t, url));
  } else {
    if (!ANCHOR.test(html)) { skipped.push(`${t.page}（入れる場所が見つかりません）`); continue; }
    html = html.replace(ANCHOR, (m) => m + '\n        ' + block(t, url));
  }

  if (html === before) { skipped.push(`${t.page}（変わりませんでした）`); continue; }
  writeFileSync(file, html);
  console.log(`  ✓ ${t.page} → ${url}`);
  done++;
}

console.log(`\n  入れたページ: ${done}件`);
if (skipped.length) console.log(`  入れなかったページ: ${skipped.length}件 … ${skipped.join(' / ')}`);
