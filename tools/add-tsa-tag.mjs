/**
 * ============================================================================
 *  TRUSTEP JAPAN - 集客分析（TSA）の計測タグを、弊社の全ページに入れる
 *  (tools/add-tsa-tag.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  なぜ必要か（2026-11-26）:
 *    集客分析ツール（TRUSTEP JAPAN 集客分析）の画面に
 *    「計測タグ まだ届いていません」と出ていた。
 *    ホームページ側を全文で探しても、この計測タグはどのページにも
 *    入っていなかった。つまり、人が来ていても1件も数えていない状態だった。
 *
 *  この計測タグが数えるもの（タグ本体を読んで確認した内容）:
 *    ・ページの表示（どのページが何回見られたか・どこから来たか）
 *    ・押された場所（リンク／ボタン／電話／メール／LINE／資料のダウンロード／
 *      外部リンク／フォーム送信）
 *    ・Cookie は使わない。入力内容・個人情報は送らない。
 *    ・ブラウザの「追跡しない（GPC）」設定があるときは、何もしない。
 *
 *  アクセス解析（GA4）との違い:
 *    GA4 は「何人来たか」を数える。こちらは「どこが押されたか」まで数える。
 *    両方を入れても競合しない（どちらも後読み・非同期で動く）。
 *
 *  なぜページを作り直さずに、この道具で足すのか:
 *    ★記事やLPを作り直すと、相談フォームや画面下の追従ボタンが消えることがある。
 *      （別の道具が後から入れているため。2026-11-22 に実際に消えた記録がある）
 *    この道具は、ページの中身には一切触らず、
 *    </head> の直前に計測の1行を足すだけにしてある。
 *
 *  なぜ <head> の直後ではなく </head> の直前に入れるのか:
 *    文字化けを防ぐ指定（<meta charset>）は、ページの先頭 1024 バイト以内に
 *    なければならない。先頭に足し続けると、この指定がだんだん後ろへ押され、
 *    いつか 1024 バイトを超えて文字化けの原因になる。
 *    末尾に入れればこの心配がなく、表示の速さにも影響しない（非同期のため）。
 *
 *  使い方:
 *    cd ~/Desktop/ホームページ
 *    node tools/add-tsa-tag.mjs --dry     # 入れる先を見るだけ（書き換えない）
 *    node tools/add-tsa-tag.mjs           # 実際に入れる
 *    node tools/add-tsa-tag.mjs --check   # 抜けがないかだけ確かめる（公開前の点検用）
 *
 *  安全のための決まり:
 *    ・すでに入っているページには何もしない（二重に入れない）
 *    ・社内用・納品物・印刷用のページは対象から外す（下の除外の一覧）
 *    ・★お客様の会社のサイトには絶対に入れない（弊社の数字に他社の訪問者が
 *      混ざってしまうため）。フォルダ名と canonical の両方で確かめる。
 * ============================================================================
 */

import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const DRY = process.argv.includes('--dry');
const CHECK = process.argv.includes('--check');

/** 集客分析ツールの置き場と、弊社サイト（TRUSTEP JAPAN 自社）の計測の鍵。
 *  ★鍵はサイトごとに違う。他社サイト用のページにこの鍵を入れないこと。 */
const TSA_ORIGIN = 'https://tsa-analytics.vercel.app';
const TSA_KEY = '211148aba2b6680683c2a181';

/** お客様に見ていただくページではないもの。計測しない。
 *  （tools/add-ga4.mjs と同じ考え方・同じ一覧にそろえてある） */
const SKIP_FILES = [
  'admin.html',
  'review.html',
  'セキュリティ診断報告書.html',
  '品質証明書.html',
  'TRUSTEP_GROW_名刺.html',
  'TRUSTEP_GROW_事前予約台帳.html',
  'suguruma-flyer-a4.html',
  /* ★2026-12-01 追加。社内用の作業の記録（進み具合をまとめた表）です。
       本番には送っていないページなので、訪問者を数える必要がありません。
       ここに入れておかないと、公開のたびに
       「計測タグが入っていない」と出て、公開そのものが止まります。 */
  '段階別到達表.html',
];
const SKIP_PREFIX = ['_reference-', '_preview-', 'trustep-backup-'];

/** 丸ごと対象から外すフォルダ。
 *  ★araden / shirasaka / urbanlive / kazusaya / bungelingbay-reservation /
 *    pet-sitter-match は、お客様の会社のサイト（納品物・デモ）である。
 *    ここに弊社の計測の鍵を入れると、よそのサイトの訪問者が
 *    弊社の数字に混ざってしまう。絶対に入れない。 */
const SKIP_DIRS = [
  'tools', 'sales-tools', 'tests', 'docs', 'assets', 'access-log',
  'node_modules', '_preview-aix', '_proposal-trustep-ai', 'agent-evidence',
  '提案資料',
  // ここから下は、お客様の会社のサイト
  'araden', 'shirasaka', 'urbanlive', 'kazusaya',
  'bungelingbay-reservation', 'pet-sitter-match',
];

/** 弊社のサイトのページかどうかを、canonical の行で確かめる。
 *  ★よその会社さま向けに作ったページが、弊社のフォルダに置かれていることがある
 *    （例: suguruma-glass-restoration-lp.html は canonical が suguruma.co.jp）。
 *    フォルダ名だけでは見分けられないので、こちらでも確かめる。 */
const isOurPage = (html) => {
  const m = html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/);
  if (!m) return true; // canonical が無いページは、弊社のものとして扱う
  return /^https?:\/\/(www\.)?trustep-japan\.co\.jp\//.test(m[1]);
};

/** すでに計測タグが入っているか */
const hasTag = (html) => html.includes(`${TSA_ORIGIN}/t.js`);

/** 入れる計測の行 */
const block = (indent) => {
  const i = indent;
  return [
    `${i}<!-- 集客分析（TRUSTEP JAPAN 集客分析）の計測タグ。`,
    `${i}     このページが何回見られ、どのボタン・リンク・電話・フォームが`,
    `${i}     押されたかを数えるために入れている。`,
    `${i}     ★消さないこと。消すと、このページの動きが1件も数えられなくなる。`,
    `${i}     ・Cookie は使わない。入力内容・個人情報は送らない。`,
    `${i}     ・ブラウザの「追跡しない（GPC）」設定があるときは何もしない。`,
    `${i}     ・鍵は弊社サイト専用。お客様の会社のサイトには入れない。`,
    `${i}     ・入れ直すとき: node tools/add-tsa-tag.mjs -->`,
    `${i}<script async src="${TSA_ORIGIN}/t.js" data-key="${TSA_KEY}"></script>`,
    '',
  ].join('\n');
};

/** HTML を集める（除外フォルダには入らない） */
const collect = (dir, out = []) => {
  for (const name of readdirSync(dir)) {
    if (name.startsWith('.')) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      if (SKIP_DIRS.includes(name)) continue;
      collect(full, out);
    } else if (name.endsWith('.html')) {
      out.push(full);
    }
  }
  return out;
};

const files = collect(ROOT).sort();
const added = [];     // 入れた（--check では「抜けている」）
const skipped = [];   // 社内用・印刷用など
const already = [];   // もともと入っていた
const others = [];    // お客様の会社のページ
const noHead = [];    // <head> はあるのに </head> が見つからない（ページが壊れている）

for (const full of files) {
  const rel = relative(ROOT, full);
  const base = rel.split('/').pop();

  if (SKIP_FILES.includes(base) || SKIP_PREFIX.some((p) => base.startsWith(p))) {
    skipped.push(rel);
    continue;
  }

  const html = readFileSync(full, 'utf8');

  // 見ていただくページではないもの（<head> が無いファイル）は対象外。
  // 例: googled4445c48140b6f75.html は、検索の管理画面に
  //     「このサイトは自社のものです」と示すためだけの確認用ファイル。
  //     中身は1行で、人が見るページではない。
  if (!/<head[\s>]/i.test(html)) {
    skipped.push(rel);
    continue;
  }

  // よその会社さまのページには入れない
  if (!isOurPage(html)) {
    others.push(rel);
    continue;
  }

  // すでに入っていれば何もしない
  if (hasTag(html)) {
    already.push(rel);
    continue;
  }

  // </head> を探す（前の空白をそのまま使って、見た目を崩さない）
  const m = html.match(/^([ \t]*)<\/head>/m);
  if (!m) {
    noHead.push(rel);
    continue;
  }

  if (!DRY && !CHECK) {
    const indent = m[1];
    const next = html.replace(m[0], `${block(indent)}${m[0]}`);
    writeFileSync(full, next, 'utf8');
  }
  added.push(rel);
}

/* ------------------------------------------------------------------ */
/* 公開前の点検として呼ばれたとき: 抜けがあれば止める                  */
/* ------------------------------------------------------------------ */
if (CHECK) {
  if (added.length === 0 && noHead.length === 0) {
    console.log(`  集客分析の計測タグ: 問題なし（${already.length}ページに入っています）`);
    process.exit(0);
  }
  console.log('');
  console.log('  集客分析の計測タグが入っていないページがあります。');
  console.log('  このまま公開すると、このページの訪問者は1人も数えられません。');
  console.log('');
  for (const r of added) console.log(`    抜けている : ${r}`);
  for (const r of noHead) console.log(`    閉じタグが壊れている: ${r}`);
  console.log('');
  console.log('  直し方:  node tools/add-tsa-tag.mjs');
  console.log('');
  process.exit(1);
}

/* ------------------------------------------------------------------ */
/* ふだんの実行                                                        */
/* ------------------------------------------------------------------ */
const pad = (s, n) => String(s).padStart(n);
console.log('');
if (DRY) console.log('  【確認のみ・書き換えていません】\n');
console.log(`  計測の鍵        : ${TSA_KEY}`);
console.log(`  見たページ      : ${pad(files.length, 4)}`);
console.log(`  もともと入り済み: ${pad(already.length, 4)}`);
console.log(`  入れた          : ${pad(added.length, 4)}`);
console.log(`  対象外(社内用等): ${pad(skipped.length, 4)}`);
console.log(`  よその会社さま  : ${pad(others.length, 4)}${others.length ? '  ' + others.join(', ') : ''}`);
if (noHead.length) console.log(`  閉じタグが壊れている: ${pad(noHead.length, 4)}  ${noHead.join(", ")}`);
console.log('');
if (added.length) {
  console.log(DRY ? '  入れる先:' : '  入れたページ:');
  for (const r of added) console.log(`    ${r}`);
  console.log('');
}
