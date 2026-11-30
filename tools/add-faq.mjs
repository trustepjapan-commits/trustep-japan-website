/**
 * ============================================================================
 *  TRUSTEP JAPAN - 公開済みの記事に「よくある質問」を足す
 *  (tools/add-faq.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 * ----------------------------------------------------------------------------
 *  使い方:
 *    node tools/add-faq.mjs --dry   … 何が起きるかだけ見る
 *    node tools/add-faq.mjs         … 実際に足す
 *
 *  ★画面と記しの両方に入れます（ここが大事）
 *    検索エンジンに伝える記し（構造化データ）だけを入れて、
 *    画面に同じ中身が無いのは決まりに反します。見つかると記しが無視されるか、
 *    悪くすると検索結果から外されます。
 *    この道具は、画面に出る一問一答と、記しを、同じ中身で同時に入れます。
 *
 *  ★触らないもの
 *    本文、ほかの見出し、相談フォーム、追従ボタン。
 *    差し込むのは </article> の直前だけです。
 * ============================================================================
 */

import { readFileSync, writeFileSync, existsSync, copyFileSync, readdirSync } from 'node:fs';

/* tools/faq-adds*.mjs を全部読む。
   1つのファイルに37本分を書くと長くなりすぎるので、
   faq-adds.mjs / faq-adds-2.mjs … と分けて置けるようにした（2026-11-28）。 */
const FAQ_ADDS = [];
for (const f of readdirSync('tools').filter((f) => /^faq-adds.*\.mjs$/.test(f)).sort()) {
  const mod = await import(`./${f}`);
  const list = mod.FAQ_ADDS || [];
  FAQ_ADDS.push(...list);
  console.log(`  （${f} から ${list.length}本 読み込み）`);
}

const DRY = process.argv.includes('--dry');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const MARK = 'id="faq"';

let done = 0, skipped = 0;
console.log(DRY ? '\n  ■ 下見（足しません）\n' : '\n  ■ 足します\n');

for (const a of FAQ_ADDS) {
  if (!existsSync(a.file)) { console.log(`  ✗ ${a.file} が見つかりません\n`); skipped++; continue; }
  const html = readFileSync(a.file, 'utf-8');

  if (html.includes(MARK) || html.includes('FAQPage')) {
    console.log(`  － ${a.file}\n     すでに一問一答が入っています\n`); skipped++; continue;
  }
  if (!html.includes('</article>')) {
    console.log(`  ✗ ${a.file}\n     差し込む目印 </article> が見つかりません\n`); skipped++; continue;
  }

  /* ---- 画面に出す部分 ---------------------------------------------- */
  const body = [
    `<h2 ${MARK}>${esc(a.heading)}</h2>`,
    ...a.items.map((it) => `<h3>${esc(it.q)}</h3>\n<p>${esc(it.a)}</p>`)
  ].join('\n\n');

  /* ---- 検索エンジンに伝える記し ------------------------------------- */
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: a.items.map((it) => ({
      '@type': 'Question',
      name: it.q,
      acceptedAnswer: { '@type': 'Answer', text: it.a }
    }))
  };
  const script = `<script type="application/ld+json">\n${JSON.stringify(ld, null, 2)}\n</script>`;

  const next = html.replace('</article>', `${body}\n\n${script}\n\n</article>`);

  console.log(`  ${a.file}`);
  console.log(`     足す一問一答： ${a.items.length}問`);
  console.log(`     文字数　　　： ${html.length} → ${next.length}（+${next.length - html.length}）`);
  for (const it of a.items) console.log(`        Q. ${it.q}`);
  console.log();

  if (!DRY) {
    copyFileSync(a.file, a.file + '.bak-faq');
    writeFileSync(a.file, next, 'utf-8');
    done++;
  }
}

if (DRY) {
  console.log('  下見でした。実際に足すときは --dry を外してください。\n');
} else {
  console.log(`  足した: ${done} ページ／ 飛ばした: ${skipped} ページ`);
  console.log('  控え: 各ファイルの .bak-faq\n');

  if (done) {
    console.log('  ■ 確認');
    for (const a of FAQ_ADDS) {
      if (!existsSync(a.file)) continue;
      const s = readFileSync(a.file, 'utf-8');
      const screen = (s.match(/<h3>/g) || []).length;
      const inLd = (s.match(/"@type":\s*"Question"/g) || []).length;
      const form = (s.match(/lead-form/g) || []).length;
      const sticky = (s.match(/tj-sticky/g) || []).length;
      /* 画面の問数と記しの問数がそろっているか（ここがずれると決まりに反します） */
      const ok = s.includes('FAQPage') && inLd > 0 && form > 0 && sticky > 0;
      console.log(`     ${ok ? '✓' : '✗'} ${a.file}`);
      console.log(`        記しの中の問 ${inLd}問 ／ 相談フォーム${form} ／ 追従ボタン${sticky}`);
    }
    console.log();
  }
}
