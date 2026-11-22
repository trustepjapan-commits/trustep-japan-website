/**
 * ============================================================================
 *  TRUSTEP JAPAN - 計測タグ(GA4)の入れ忘れを埋める
 *  (tools/add-ga4.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  なぜ必要か（2026-11-22）:
 *    お客様に見ていただくページのうち 34ページで、計測タグが抜けていた。
 *    とくに業種別の13ページと、11月に公開した記事11本。
 *    どちらも検索から人が来ているページなので、
 *    「誰も来ていない」のではなく「来ていても数えていなかった」状態だった。
 *
 *  なぜ作り直し(build-articles.mjs)ではなく、この道具で足すのか:
 *    ★記事を作り直すと、相談フォームと画面下の追従ボタンが消える。
 *      これらは別の道具(inject-cta.mjs)が後から入れているため、
 *      記事を作り直すと、その分が無かったことになる。
 *      2026-11-22 に実際に消えて、控えから戻した。
 *    この道具は、ページの中身には一切触らず、
 *    <head> のすぐ後ろに計測の行を足すだけにしてある。
 *
 *  使い方:
 *    cd ~/Desktop/ホームページ
 *    node tools/add-ga4.mjs --dry    # 足す先を見るだけ（書き換えない）
 *    node tools/add-ga4.mjs          # 実際に足す
 *
 *  安全のための決まり:
 *    ・すでに計測タグが入っているページには何もしない（二重に入れない）
 *    ・社内用・納品物・控えのページは対象から外す（下の除外の一覧）
 *    ・足すのは <head> の直後の1ブロックだけで、他の場所には触らない
 * ============================================================================
 */

import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const DRY = process.argv.includes('--dry');

/** 測定ID。index.html と同じものを使う（サイト全体で1つに揃える） */
const GA4_ID = 'G-EX5Q21DV8S';

/** お客様に見ていただくページではないもの。計測しない。
 *  ・admin / _reference / _preview / backup : 社内の作業用
 *  ・セキュリティ診断報告書 / 品質証明書     : お客様にお渡しする書類
 *  ・名刺 / 事前予約台帳 / flyer             : 印刷して使うもの
 *  ・review                                  : 検索に出さない設定のページ */
const SKIP_FILES = [
  'admin.html',
  'review.html',
  'セキュリティ診断報告書.html',
  '品質証明書.html',
  'TRUSTEP_GROW_名刺.html',
  'TRUSTEP_GROW_事前予約台帳.html',
  'suguruma-flyer-a4.html',
];
const SKIP_PREFIX = ['_reference-', '_preview-', 'trustep-backup-'];
/** 丸ごと対象から外すフォルダ。
 *  ★araden / shirasaka / urbanlive / kazusaya / bungelingbay-reservation /
 *    pet-sitter-match は、お客様の会社のサイト（納品物・デモ）である。
 *    ここに当社の測定IDを入れると、よそのサイトの訪問者が
 *    当社の数字に混ざってしまう。絶対に入れない。 */
const SKIP_DIRS = [
  'tools', 'sales-tools', 'tests', 'docs', 'assets', 'access-log',
  'node_modules', '_preview-aix', '_proposal-trustep-ai', 'agent-evidence',
  // ここから下は、お客様の会社のサイト
  'araden', 'shirasaka', 'urbanlive', 'kazusaya',
  'bungelingbay-reservation', 'pet-sitter-match',
];

/** 当社のサイトのページかどうかを、canonical の行で確かめる。
 *  ★よその会社さま向けに作ったページが、当社のフォルダに置かれていることがある
 *    （例: suguruma-glass-restoration-lp.html は canonical が suguruma.co.jp）。
 *    フォルダ名だけでは見分けられないので、こちらでも確かめる。 */
const isOurPage = (html) => {
  const m = html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/);
  if (!m) return true; // canonical が無いページは、当社のものとして扱う
  return /^https?:\/\/(www\.)?trustep-japan\.co\.jp\//.test(m[1]);
};

/** 足す計測の行。index.html と同じ書き方に揃えている。 */
const block = (indent) => {
  const i = indent;
  return [
    `${i}<!-- Googleアナリティクス(GA4)。このページを何人が見たかを数えるために入れている。`,
    `${i}     ★消さないこと。消すと、このページの訪問者が1人も数えられなくなる。`,
    `${i}     　2026-11-22 に、ここが抜けていて数えられていなかったことが分かり、入れた。`,
    `${i}     ★測定IDは他のページと同じもの（index.html と揃えてある）。 -->`,
    `${i}<script async src="https://www.googletagmanager.com/gtag/js?id=${GA4_ID}"></script>`,
    `${i}<script>`,
    `${i}  window.dataLayer = window.dataLayer || [];`,
    `${i}  function gtag(){dataLayer.push(arguments);}`,
    `${i}  gtag('js', new Date());`,
    `${i}  gtag('config', '${GA4_ID}');`,
    `${i}</script>`,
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
const added = [];
const skipped = [];
const already = [];
const others = [];
const noHead = [];

for (const full of files) {
  const rel = relative(ROOT, full);
  const base = rel.split('/').pop();

  if (SKIP_FILES.includes(base) || SKIP_PREFIX.some((p) => base.startsWith(p))) {
    skipped.push(rel);
    continue;
  }

  const html = readFileSync(full, 'utf8');

  // よその会社さまのページには入れない
  if (!isOurPage(html)) {
    others.push(rel);
    continue;
  }

  // すでに入っていれば何もしない
  if (/googletagmanager\.com\/gtag\/js/.test(html)) {
    already.push(rel);
    continue;
  }

  // <head> を探す（前の空白をそのまま使って、見た目を崩さない）
  const m = html.match(/^([ \t]*)<head>[ \t]*$/m);
  if (!m) {
    noHead.push(rel);
    continue;
  }

  const indent = m[1];
  const next = html.replace(m[0], `${m[0]}\n${block(indent)}`);

  if (!DRY) writeFileSync(full, next, 'utf8');
  added.push(rel);
}

const pad = (s, n) => String(s).padStart(n);
console.log('');
if (DRY) console.log('  【確認のみ・書き換えていません】\n');
console.log(`  測定ID          : ${GA4_ID}`);
console.log(`  見たページ      : ${pad(files.length, 4)}`);
console.log(`  もともと入り済み: ${pad(already.length, 4)}`);
console.log(`  足した          : ${pad(added.length, 4)}`);
console.log(`  対象外(社内用等): ${pad(skipped.length, 4)}`);
console.log(`  よその会社さま  : ${pad(others.length, 4)}${others.length ? '  ' + others.join(', ') : ''}`);
if (noHead.length) console.log(`  head が無い     : ${pad(noHead.length, 4)}  ${noHead.join(', ')}`);
console.log('');
if (added.length) {
  console.log(DRY ? '  足す先:' : '  足したページ:');
  for (const r of added) console.log(`    ${r}`);
  console.log('');
}
