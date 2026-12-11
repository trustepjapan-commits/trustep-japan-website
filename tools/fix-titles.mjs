/**
 * ============================================================================
 *  TRUSTEP JAPAN - 題名と説明文だけを差し替える
 *  (tools/fix-titles.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 * ----------------------------------------------------------------------------
 *  使い方:
 *    node tools/fix-titles.mjs --dry    … 何が変わるかだけ見る（書き換えない）
 *    node tools/fix-titles.mjs          … 実際に書き換える
 *
 *  何をするか:
 *    tools/title-fixes.mjs に書いた中身で、
 *    <title> / description / og:title / og:description の4つだけを差し替える。
 *    本文も、見出しも、相談フォームも、追従ボタンも触らない。
 *
 *  ★作り直し（build-articles.mjs）を使わない理由:
 *    公開済みの記事を作り直すと、相談フォームと追従ボタンが消える。
 *    2026-11-22 に実際に3記事で消えて、控えから戻した。
 *    だから「その行だけ直す道具」を使う。
 * ============================================================================
 */

import { readFileSync, writeFileSync, existsSync, copyFileSync } from 'node:fs';
import { FIXES } from './title-fixes.mjs';

const DRY = process.argv.includes('--dry');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const SUFFIX = ' | TRUSTEP JAPAN';

/* ★2026-12-07 追加：--only で、直すページを選べるようにした。
 *
 *   node tools/fix-titles.mjs --only gaibu-komon-toha,shagai-torishimariyaku
 *
 *  なぜ要るか:
 *   この一覧には、公開中のページより「古い」中身が残っていることがある。
 *   実際この日、claude-training-lp.html は公開中のほうが新しく、
 *   検索語に合う題名になっていた（別の作業で直されていた）。
 *   選ばずに全部流していたら、その直しを黙って巻き戻していた。
 *   直したいページだけを名指しすること。
 *
 *  部分一致で見ます（ファイル名の一部でよい）。
 */
const onlyIdx = process.argv.indexOf('--only');
const ONLY = onlyIdx >= 0 && process.argv[onlyIdx + 1]
  ? process.argv[onlyIdx + 1].split(',').map((s) => s.trim()).filter(Boolean)
  : (process.argv.find((a) => a.startsWith('--only='))?.split('=')[1] || '')
      .split(',').map((s) => s.trim()).filter(Boolean);

let changed = 0;
let skipped = 0;

console.log(DRY ? '\n  ■ 下見（書き換えません）\n' : '\n  ■ 書き換えます\n');
if (ONLY.length) console.log(`  （対象を絞っています: ${ONLY.join(' / ')}）\n`);

for (const fix of FIXES) {
  if (ONLY.length && !ONLY.some((o) => fix.file.includes(o))) {
    continue;
  }
  if (!existsSync(fix.file)) {
    console.log(`  ✗ ${fix.file} が見つかりません`);
    skipped++;
    continue;
  }

  let html = readFileSync(fix.file, 'utf-8');
  const before = html;
  const log = [];

  /* ---- <title> ---------------------------------------------------- */
  if (fix.title) {
    const m = html.match(/<title>([\s\S]*?)<\/title>/);
    if (m) {
      const old = m[1].trim();
      /* もとの題名が「〜 | TRUSTEP JAPAN」なら、その形を保つ */
      const next = old.includes(SUFFIX.trim()) ? esc(fix.title) + SUFFIX : esc(fix.title);
      if (old !== next) {
        html = html.replace(m[0], `<title>${next}</title>`);
        log.push(['題名', old, next]);
      }
    } else log.push(['題名', '（見つからない）', '']);
  }

  /* ---- meta description -------------------------------------------
     ★2026-11-28 に直した箇所：
       claude-training-lp.html には説明文がそもそも無かった。
       無いと、Googleが本文から勝手に抜き出して検索結果に出す。
       そこで「無ければ <title> の直後に足す」ようにした。 */
  if (fix.description) {
    const re = /(<meta\s+name=["']description["']\s+content=["'])([\s\S]*?)(["']\s*\/?>)/i;
    const m = html.match(re);
    if (m) {
      if (m[2] !== esc(fix.description)) {
        html = html.replace(re, `$1${esc(fix.description)}$3`);
        log.push(['説明文', m[2], esc(fix.description)]);
      }
    } else {
      const t = html.match(/<title>[\s\S]*?<\/title>/);
      if (t) {
        html = html.replace(t[0], `${t[0]}\n<meta name="description" content="${esc(fix.description)}">`);
        log.push(['説明文（新しく足した）', '（もともと無し）', esc(fix.description)]);
      } else log.push(['説明文', '（題名が見つからず足せません）', '']);
    }
  }

  /* ---- og:title ---------------------------------------------------- */
  if (fix.ogTitle) {
    const re = /(<meta\s+property=["']og:title["']\s+content=["'])([\s\S]*?)(["']\s*\/?>)/i;
    const m = html.match(re);
    if (m) {
      if (m[2] !== esc(fix.ogTitle)) {
        html = html.replace(re, `$1${esc(fix.ogTitle)}$3`);
        log.push(['SNS用の題名', m[2], esc(fix.ogTitle)]);
      }
    } else log.push(['SNS用の題名', '（見つからない）', '']);
  }

  /* ---- og:description ---------------------------------------------- */
  if (fix.ogDescription) {
    const re = /(<meta\s+property=["']og:description["']\s+content=["'])([\s\S]*?)(["']\s*\/?>)/i;
    const m = html.match(re);
    if (m) {
      if (m[2] !== esc(fix.ogDescription)) {
        html = html.replace(re, `$1${esc(fix.ogDescription)}$3`);
        log.push(['SNS用の説明文', m[2], esc(fix.ogDescription)]);
      }
    } else {
      /* 無ければ og:title の直後に足す */
      const ot = html.match(/<meta\s+property=["']og:title["'][^>]*>/i);
      if (ot) {
        html = html.replace(ot[0], `${ot[0]}\n<meta property="og:description" content="${esc(fix.ogDescription)}">`);
        log.push(['SNS用の説明文（新しく足した）', '（もともと無し）', esc(fix.ogDescription)]);
      } else log.push(['SNS用の説明文', '（足す場所が見つかりません）', '']);
    }
  }

  console.log(`  ${fix.file}`);
  if (!log.length) {
    console.log('     変わるところはありません\n');
    skipped++;
    continue;
  }
  for (const [what, oldV, newV] of log) {
    console.log(`     【${what}】`);
    console.log(`        前： ${oldV}`);
    console.log(`        後： ${newV || '（置き換えできませんでした）'}`);
  }
  console.log();

  if (!DRY && html !== before) {
    copyFileSync(fix.file, fix.file + '.bak-title');
    writeFileSync(fix.file, html, 'utf-8');
    changed++;
  }
}

if (DRY) {
  console.log('  下見でした。実際に書き換えるときは --dry を外してください。\n');
} else {
  console.log(`  書き換えた: ${changed} ページ／ 触らなかった: ${skipped} ページ`);
  console.log('  控え: 各ファイルの .bak-title\n');
}

/* 相談フォームと追従ボタンが残っているかを、念のため数える */
if (!DRY && changed) {
  console.log('  ■ 相談フォームと追従ボタンの確認');
  for (const fix of FIXES) {
    if (!existsSync(fix.file)) continue;
    const s = readFileSync(fix.file, 'utf-8');
    const form = (s.match(/lead-form/g) || []).length;
    const sticky = (s.match(/tj-sticky/g) || []).length;
    const ok = form > 0 && sticky > 0;
    console.log(`     ${ok ? '✓' : '✗'} ${fix.file}  相談フォーム${form}／追従ボタン${sticky}`);
  }
  console.log();
}
