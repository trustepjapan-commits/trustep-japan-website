/**
 * ============================================================================
 *  TRUSTEP JAPAN - 書いた問が、実際に記事へ入ったかを照合する
 *  (tools/faq-added-check.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  ★なぜ要るか（2026-12-02）
 *    faq-append.mjs は、既にある問と重なる問を自動で見送ります。
 *    見送りは正しい動きですが、足したあとに下見を流し直すと
 *    「自分が足した問」と重なるため、全部が見送り扱いで表示され、
 *    どれが入ってどれが入らなかったのかが読めなくなります。
 *    この道具は、書いた問の文そのもので照合します。
 *
 *  ★使い方
 *      node tools/faq-added-check.mjs tools/faq-adds-7.mjs
 * ==========================================================================*/

import { readFileSync, existsSync } from 'node:fs';
import process from 'node:process';

const src = process.argv[2];
if (!src) { console.error('照合するデータを指定してください'); process.exit(1); }

const mod = await import(`../${src}`.replace('../tools/', './'));
const list = mod.FAQ_ADDS || [];

const L = (s = '') => console.log(s);
L();
L('  ■ 書いた問が、記事に入っているか');
L('  ─────────────────────────────────────────────');

let inn = 0, out = 0;
const missing = [];
for (const x of list) {
  if (!existsSync(x.file)) { L(`  ✗ ${x.file} … 記事がありません`); continue; }
  const s = readFileSync(x.file, 'utf8');
  for (const it of x.items) {
    /* 画面と記しの両方に入っているのが正しい */
    const n = s.split(it.q).length - 1;
    if (n >= 2) inn++;
    else { out++; missing.push({ f: x.file.replace('blog/', ''), q: it.q, n }); }
  }
}

for (const m of missing) {
  L(`  ✗ ${m.f}`);
  L(`       入っていません（${m.n}か所）: ${m.q}`);
}
L();
L(`  入った問: ${inn}　／ 入らなかった問: ${out}`);
L('  ※ 入らなかった問は、既にある問と重なると判定されたものです。');
L();
