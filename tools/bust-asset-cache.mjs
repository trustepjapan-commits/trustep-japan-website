/**
 * ============================================================================
 *  TRUSTEP JAPAN - 読み込みファイルに版の印を付ける（キャッシュ対策）
 *  (tools/bust-asset-cache.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  なぜ必要か:
 *    サーバーの設定で、動きを決めるファイル(JavaScript)と見た目を決める
 *    ファイル(CSS)は 1週間ブラウザに保存される
 *    （.htaccess の「access plus 1 week」）。
 *    そのため、ファイルを直して公開しても、一度サイトを見たことがある方には
 *    最大1週間、古いファイルが使われ続ける。
 *    ページ本体(HTML)は毎回読み直される設定なので、ページ側の読み込み先に
 *    印を付ければ、別のファイルとみなされて新しいものが届く。
 *
 *  印の作り方（2026-11-22 に日付方式から変更）
 *    印は「ファイルの中身から計算した番号」にする。中身が1文字でも変われば
 *    必ず違う番号になり、中身が同じなら何度公開しても同じ番号になる。
 *
 *    ★なぜ日付方式をやめたか
 *      以前は印を「その日の日付」にしていた。そのため、同じ日に2回直して
 *      公開すると、2回目は印が変わらず、朝の古いファイルがブラウザに
 *      残り続けた。2026-11-10（紹介映像）と 2026-11-22（申込フォームの
 *      入力開始の記録）で、実際にこれが起きた。
 *      中身から作る番号にすれば、同じ日に何度直しても必ず切り替わる。
 *      逆に、中身を直していない日に公開しても印が動かないので、
 *      再訪問の方に無駄な読み込みをさせない。
 *
 *  対象の決め方（2026-11-22 に一覧方式から変更）
 *    以前は対象を手書きの一覧（lead-form.js と industry.css の2つ）で
 *    持っていた。そのため、印が付いていないファイルが6種類
 *    （meta-pixel.js / site.css / ai-assistant.js / site.js /
 *      chatbot.js / tailwind.min.css）残り、そちらは直しても
 *      最大1週間届かない状態だった。
 *    いまはページを読んで、参照されている JavaScript と CSS を
 *    すべて自動で見つける。新しく作ったファイルも、一覧に書き足さなくても
 *    自動で対象になる。
 *
 *  使い方:
 *    cd ~/Desktop/ホームページ
 *    node tools/bust-asset-cache.mjs --dry     # 確認だけ（書き換えない）
 *    node tools/bust-asset-cache.mjs           # 付け直す（公開時に自動実行）
 *    node tools/bust-asset-cache.mjs --check   # 印がずれていたら異常終了
 *
 *  安全のための決まり:
 *    ・付け替えるのは印だけで、ファイルの中身には触らない
 *    ・実ファイルが見つからない参照は、書き換えずに警告として報告する
 *    ・すでに正しい印が付いていれば何もしない（記録が汚れない）
 * ============================================================================
 */

import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const DRY = process.argv.includes('--dry');
const CHECK = process.argv.includes('--check');

/* ---------------------------------------------------------------------------
 * 1. ページを集める
 *
 *    対象は「本番へ公開しているページ」だけに絞る。
 *    この作業フォルダには、同じ場所に別のお客様のサイトの作りかけ
 *    （araden / kazusaya / shirasaka / urbanlive など）も入っている。
 *    それらは本番に公開しておらず、自分専用の assets を持っているため、
 *    まとめて書き換えると関係のないファイルを汚してしまう。
 *
 *    ・作業フォルダの直下にあるページ（index.html や各LP）
 *    ・blog/        ブログ記事
 *    ・industries/  業種別ページ
 *    ・grow/        GROWのページ（下の階層も含む）
 *
 *    フォルダ単位で指定しているので、この中に新しいページを足したときは
 *    一覧に書き足さなくても自動で対象になる。
 * ------------------------------------------------------------------------- */
const PAGE_DIRS = ['blog', 'industries', 'grow'];

function isPage(name) {
  if (name.startsWith('.') || name.includes('.bak')) return false;
  return name.endsWith('.html') || name.endsWith('.php');
}

/* 直下のページ（下の階層には降りない） */
function collectTopLevel(acc = []) {
  for (const name of readdirSync(ROOT)) {
    const p = join(ROOT, name);
    let st;
    try { st = statSync(p); } catch { continue; }
    if (st.isDirectory()) continue;
    if (isPage(name)) acc.push(p);
  }
  return acc;
}

/* 指定フォルダのページ（下の階層も含む） */
function collectUnder(dir, acc = []) {
  let names;
  try { names = readdirSync(dir); } catch { return acc; }
  for (const name of names) {
    if (name.startsWith('.') || name === 'node_modules') continue;
    const p = join(dir, name);
    let st;
    try { st = statSync(p); } catch { continue; }
    if (st.isDirectory()) { collectUnder(p, acc); continue; }
    if (isPage(name)) acc.push(p);
  }
  return acc;
}

function collectPages() {
  const acc = collectTopLevel();
  for (const d of PAGE_DIRS) collectUnder(join(ROOT, d), acc);
  return acc;
}

/* ---------------------------------------------------------------------------
 * 2. 読み込み先の書き方を見分ける
 *    次のどの書き方でも拾う:
 *      src="/assets/js/site.js"          （先頭スラッシュ）
 *      href="assets/css/site.css"        （同じ階層から）
 *      src="../assets/js/lead-form.js"   （blog/ などの下の階層から）
 *    印（?v=…）が付いていてもいなくても拾う。
 *    書かれているパスの形はそのまま残し、印の部分だけ入れ替える。
 * ------------------------------------------------------------------------- */
/* ★2026-11-28 修正：assets/ の下だけを見ていた。
   記事の見た目を決める blog/_blog-article.css は blog/ の下にあり、
   印が付かないまま1週間ブラウザに残っていた。
   実際に、記事へ表を足してCSSを更新したのに本番で枠線も背景も出ず、
   古いCSSが使われ続けていた。assets/ と blog/ の両方を見る。

   記事の参照は href="_blog-article.css" のようにフォルダ名が付かない
   書き方だった。パスの形で絞ると拾えないため、
   「よそのサイトではない参照」を広く拾い、
   行き先が assets/ か blog/ の中かどうかで判断する（下の toAssetRelPath）。 */
const REF_RE = /(src|href)=(["'])((?!https?:|\/\/|data:|mailto:|tel:|#)[^"'?<>\s]+?\.([A-Za-z0-9]+))(\?[^"'<>\s]*)?\2/g;

/* 印を付ける対象の拡張子。
   JavaScript と CSS は 1週間保存されるので必ず対象。
   それ以外（映像など）は、すでに印が付いているものだけ引き継いで管理する。 */
const ALWAYS = new Set(['js', 'css']);

/* ---------------------------------------------------------------------------
 * 3. 中身から印を作る（同じ中身なら同じ印）
 * ------------------------------------------------------------------------- */
const stampCache = new Map();
function stampFor(assetRelPath) {
  if (stampCache.has(assetRelPath)) return stampCache.get(assetRelPath);
  let stamp = null;
  try {
    const buf = readFileSync(join(ROOT, assetRelPath));
    stamp = createHash('sha256').update(buf).digest('hex').slice(0, 10);
  } catch {
    stamp = null; // 実ファイルが無い
  }
  stampCache.set(assetRelPath, stamp);
  return stamp;
}

/* 書かれているパスから、作業フォルダ内の実ファイルの場所を割り出す。
   書き方は3通りあるので、読んでいるページの場所を基準に解く。
     /assets/js/x.js    → 作業フォルダの一番上から見た場所
     assets/js/x.js     → そのページと同じ階層から見た場所
     ../assets/js/x.js  → ひとつ上の階層から見た場所（blog/ などの下のページ）
   解いた先が一番上の assets/ の中でなければ対象にしない
   （別サイトが自分専用に持っている assets を触らないため）。 */
function toAssetRelPath(writtenPath, pagePath) {
  const abs = writtenPath.startsWith('/')
    ? resolve(ROOT, '.' + writtenPath)
    : resolve(dirname(pagePath), writtenPath);
  const rel = relative(ROOT, abs);
  if (rel.startsWith('..')) return null;
  const unix = rel.split(sep).join('/');
  /* assets/ の下は従来どおり全部。
     blog/ の下は、見た目や動きを決めるファイル（css / js）だけを対象にする。
     記事のHTMLそのものに印を付けてしまわないため。 */
  if (unix.startsWith('assets/')) return unix;
  if (unix.startsWith('blog/') && /\.(css|js)$/i.test(unix)) return unix;
  return null;
}

/* ---------------------------------------------------------------------------
 * 4. 付け直す
 * ------------------------------------------------------------------------- */
const pages = collectPages();
const used = new Map();     // assets/... -> 印
const example = new Map();  // assets/... -> それを読んでいるページの一例（公開後の照合に使う）
const missing = new Map();  // 実ファイルが見つからない参照 -> それを書いているページ
const touched = [];
let changedPages = 0;
let samePages = 0;
let rewrittenRefs = 0;

for (const p of pages) {
  const before = readFileSync(p, 'utf8');

  const after = before.replace(REF_RE, (whole, attr, q, writtenPath, ext, oldQuery) => {
    const already = typeof oldQuery === 'string' && oldQuery.startsWith('?v=');
    // JavaScript / CSS 以外は、すでに印が付いているものだけ面倒を見る
    if (!ALWAYS.has(ext.toLowerCase()) && !already) return whole;
    // ?v= 以外のクエリが付いている参照には触らない（意味があって付いている）
    if (typeof oldQuery === 'string' && oldQuery !== '' && !already) return whole;

    const rel = toAssetRelPath(writtenPath, p);
    if (!rel) return whole;

    const stamp = stampFor(rel);
    if (!stamp) {
      if (!missing.has(rel)) missing.set(rel, []);
      missing.get(rel).push(relative(ROOT, p));
      return whole; // 見つからないものは書き換えない
    }

    used.set(rel, stamp);
    /* 公開後の照合に使う見本のページ。
       トップページなど、確実に公開されている浅い場所を優先して覚える。 */
    const pageRel = relative(ROOT, p).split(sep).join('/');
    /* 404.html は見本にしない。開いても「見つかりません」の扱いで返るため、
       照合のときに通信の失敗と区別しづらい。 */
    if (pageRel.endsWith('.html') && pageRel !== '404.html') {
      const prev = example.get(rel);
      if (!prev || pageRel.split('/').length < prev.split('/').length) {
        example.set(rel, pageRel);
      }
    }
    const next = `${attr}=${q}${writtenPath}?v=${stamp}${q}`;
    if (next !== whole) rewrittenRefs++;
    return next;
  });

  if (after === before) { samePages++; continue; }
  changedPages++;
  touched.push(relative(ROOT, p));
  if (!DRY && !CHECK) writeFileSync(p, after, 'utf8');
}

/* ---------------------------------------------------------------------------
 * 5. 報告
 * ------------------------------------------------------------------------- */
const label = CHECK ? '  【照合のみ】' : DRY ? '  【確認のみ・書き換えていません】' : '';
if (label) console.log(label);

console.log(`  読んだページ: ${pages.length}`);
console.log(`  印を付けたファイル: ${used.size}種類`);
for (const [rel, stamp] of [...used.entries()].sort()) {
  console.log(`    ・${rel}  →  ?v=${stamp}`);
}

if (missing.size) {
  console.log('');
  console.log('  ⚠ 実ファイルが見つからない読み込み先があります（書き換えていません）:');
  for (const [rel, pagesList] of missing.entries()) {
    console.log(`    ・${rel}  （例: ${pagesList[0]} ほか${pagesList.length - 1}件）`);
  }
}

console.log('');
if (CHECK) {
  if (changedPages === 0) {
    console.log('  印はすべて中身と一致しています。');
  } else {
    console.log(`  ✗ 印がずれているページ: ${changedPages}件`);
    touched.slice(0, 10).forEach((t) => console.log(`    ・${t}`));
    if (touched.length > 10) console.log(`    …ほか${touched.length - 10}件`);
  }
} else {
  console.log(`  付け直したページ: ${changedPages}（うち書き換えた読み込み先 ${rewrittenRefs}箇所）`);
  console.log(`  もともと正しかったページ: ${samePages}`);
  if (touched.length && touched.length <= 8) touched.forEach((t) => console.log(`    ・${t}`));
}

/* 公開の仕組みが結果を判定できるようにする。
   印がずれたまま公開すると「直したのに直らない」が起きるため、
   --check のときは異常終了で知らせる。 */
if (CHECK && changedPages > 0) process.exit(2);
if (missing.size > 0) process.exit(3);

/* 公開後の照合に使えるよう、印の一覧を書き出す（記録(git)の対象外のフォルダへ）。
   1行につき「印 / ファイル / それを読んでいる見本のページ」。
   deploy.sh がこれを読んで、本番のページに同じ印が入っているか、
   その印で取り出したファイルの中身が手元と同じかを確かめる。 */
if (!DRY && !CHECK) {
  try {
    const out = [...used.entries()]
      .sort()
      .map(([rel, stamp]) => `${stamp} ${rel} ${example.get(rel) || '-'}`)
      .join('\n');
    writeFileSync(join(ROOT, 'access-log', '.asset-stamps'), out + '\n', 'utf8');
  } catch { /* 書けなくても公開は続ける */ }
}
