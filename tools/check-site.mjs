/**
 * ============================================================================
 *  TRUSTEP JAPAN - 公開前のページ点検
 *  (tools/check-site.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  なぜ作ったか（2026-11-11）:
 *    記事14本の先頭に「>」が1文字出たまま公開されていた。
 *    タグの閉じ記号が二重になっていただけだが、公開するまで誰も気づかなかった。
 *    同じ取りこぼしを止めるため、公開の前に機械で測る。
 *
 *  ★調べ方の注意（ここで一度しくじっている）
 *    説明文などのタグは改行をはさんで書かれていることがある。
 *    行ごとに探すと「無い」と誤判定するので、必ずファイル全体で探すこと。
 *
 *  何を見るか:
 *    ① タグの閉じ記号が二重（">>"）になっていないか  ← 画面に文字が出る
 *    ② 題名・説明文が無い／長すぎないか              ← 検索結果で切れる
 *    ③ 大見出し(h1)が1つか
 *    ④ 正規のURL(canonical)の指定があるか
 *    ⑤ 検索エンジン向けの記しが壊れていないか
 *    ⑥ 記しにある質問が、画面にも書かれているか      ← 無いと記しごと無視される
 *    ⑦ サイト内リンクの行き先が実在するか
 *    ⑧ サイトマップに同じURLが二重に入っていないか
 *
 *  使い方:
 *    node tools/check-site.mjs            （全ページ）
 *    node tools/check-site.mjs blog/      （一部だけ）
 * ============================================================================
 */

import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { dirname, join, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ONLY = process.argv[2] || '';

/* ★見るのは御社のサイトのページだけ。
   この作業フォルダには別のお客様の案件（araden / kazusaya /
   bungelingbay-reservation など）や作業用の控えも同居しているため、
   見る場所を名指しで決めておく。増えたらここに足すこと。 */
const LOOK_IN = ['blog', 'industries', 'grow'];

/* 社内用・控え・参考用は見ない（公開していないため）
   ★google…html は Google の所有確認ファイル（2026-11-23 追加）
     中身は「google-site-verification: …」の1行だけと決まっており、
     Google から渡されたとおりに置くものです。題名も説明文も大見出しも
     入れてはいけません。入れると所有の確認が通らなくなります。
     直せないものを毎回「直してください」と出し続けると、
     本当に直すべきものが埋もれるため、見ないことにします。
   ★fde-entry.html は「転送だけのページ」です（2026-12-01 追加）
     中身は、ご登録の置き場へ送り出すだけの1枚で、
     サイトマップにも載せていません（検索に出す気のないページです）。
     検索に出さないページに正規のURLの指定を付ける意味がないため、
     見ないことにします。付け方を変えるときは
     tools/switch-fde-entry.mjs の側を直してください。
   ★段階別到達表.html は社内用の作業の記録です（2026-12-01 追加）
     品質証明書・セキュリティ診断報告書と同じ扱いで、本番には送っていません。
   ★top-seller-unlock-lp.html は転送だけの1枚です（2026-12-14 追加）
     中身は1,264バイトで、`noindex, follow` と、外部の置き場
     （top-seller-unlock-lp.vercel.app）への正規のURLの指定と、
     すぐ飛ばす指定だけが入っています。サイトマップにも説明書にも
     載せていません。検索に出さないページなので、説明文と大見出しが
     無いのは正しい状態です。これを見ていたため
     「説明文が無い1件・大見出しが1つでない1件」と出続けていました。
   ★外したページは、下で名前を出しています。黙って消えることはありません。 */
const SKIP =
  /(^|\/)(_|admin\.html|404\.html|google[0-9a-f]+\.html|fde-entry\.html|top-seller-unlock-lp\.html|段階別到達表|品質証明書|セキュリティ診断報告書|TRUSTEP_GROW_|suguruma-flyer)/;
const isBak = (f) => /\.bak|~\.html$|trustep-backup/.test(f);

/** 決めたフォルダの中だけ、.html を集める */
function collect(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    const rel = relative(ROOT, p);
    if (SKIP.test(rel)) continue;
    if (statSync(p).isDirectory()) collect(p, out);
    else if (e.endsWith('.html') && !isBak(rel)) out.push(rel);
  }
  return out;
}

/* ルート直下のページ＋決めたフォルダの中 */
const rootPages = readdirSync(ROOT).filter(
  (e) => e.endsWith('.html') && !SKIP.test(e) && !isBak(e)
);
/* 点検から外したページ。
   ★黙って外すと、誰も気づかないまま見張りの外に置かれてしまう。
     外した分は必ず名前を出して、目に触れるようにしておく。 */
const skippedRoot = readdirSync(ROOT)
  .filter((e) => e.endsWith('.html') && !isBak(e) && SKIP.test(e))
  .sort();

const files = [...rootPages, ...LOOK_IN.flatMap((d) => collect(join(ROOT, d)))]
  .filter((f) => !ONLY || f.startsWith(ONLY))
  .sort();

/** 改行をはさんでいても拾えるように、タグ全体から content を取り出す */
const metaOf = (h, name) => {
  const tag = h.match(new RegExp(`<meta\\b[^>]*\\bname\\s*=\\s*"${name}"[^>]*>`, 's'));
  if (!tag) return null;
  const c = tag[0].match(/content\s*=\s*"([^"]*)"/s);
  return c ? c[1].replace(/\s+/g, ' ').trim() : null;
};
/* ★記号を元に戻してから比べること（2026-11-28 追加）
     「M&A」は、HTMLの中では「M&amp;A」と書かれています。
     戻さずに比べると、記しの「M&A」が画面で見つからず、
     画面にちゃんと出ているのに「出ていない」と誤って止めてしまいます。
     記事にこの記号が出てきて、実際に誤判定しました。 */
const decodeEntities = (s) =>
  s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
   .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ');
const visibleText = (h) =>
  decodeEntities(
    h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, ' ')
      .replace(/<[^>]+>/g, ' ')
  ).replace(/\s+/g, '');

const found = [];
const add = (kind, file, detail) => found.push({ kind, file, detail });

for (const f of files) {
  const h = readFileSync(join(ROOT, f), 'utf8');

  /* ① 閉じ記号の二重 */
  const stray = h.match(/<(?:link|meta)\b[^>]*>>/g);
  if (stray) add('タグの閉じ記号が二重（画面に文字が出ます）', f, `${stray.length}か所`);

  /* ② 題名・説明文 */
  const tm = h.match(/<title>([\s\S]*?)<\/title>/);
  const title = tm ? tm[1].replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim() : '';
  if (!title) add('題名が無い', f, '');
  else if (title.length > 70) add('題名が長い（検索結果で切れます）', f, `${title.length}字`);

  const desc = metaOf(h, 'description');
  if (!desc) add('説明文が無い', f, '');
  else if (desc.length > 160) add('説明文が長い（検索結果で切れます）', f, `${desc.length}字`);

  /* ③④ 大見出しと正規のURL */
  const h1 = (h.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) add('大見出しが1つでない', f, `${h1}個`);
  if (!/<link rel="canonical"/.test(h)) add('正規のURLの指定が無い', f, '');

  /* ⑤⑥ 検索エンジン向けの記し */
  const vis = visibleText(h);
  for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    let data;
    try {
      data = JSON.parse(m[1]);
    } catch (e) {
      add('検索エンジン向けの記しが壊れている', f, e.message.slice(0, 60));
      continue;
    }
    for (const o of Array.isArray(data) ? data : [data]) {
      if (o && o['@type'] === 'FAQPage') {
        for (const q of o.mainEntity || []) {
          if (!vis.includes(String(q.name).replace(/\s+/g, ''))) {
            add('記しにある質問が画面に無い', f, String(q.name).slice(0, 34));
          }
          /* ★2026-11-23 追加：答えの文も見る。
               それまで質問の文しか見ていなかったため、答えのずれが
               38組も素通りしていました（記しの側だけ「・」が「や」に
               書き換えられていた）。検索会社は、記しに書いた答えが
               画面にもそのまま出ていることを求めます。
               直すときは tools/sync-faq-answers.mjs を使ってください。 */
          const ans = String((q.acceptedAnswer || {}).text || '').replace(/\s+/g, '');
          if (ans && !vis.includes(ans)) {
            add('記しにある答えが画面に無い', f, String(q.name).slice(0, 34));
          }
        }
      }
    }
  }

  /* ⑦ サイト内リンクの行き先 */
  for (const m of h.matchAll(/href="([^"]+)"/g)) {
    const v = m[1];
    if (/^(https?:|mailto:|tel:|javascript:|data:|#)/.test(v)) continue;
    const [path] = v.split(/[#?]/);
    if (!path) continue;
    const target = path.startsWith('/')
      ? join(ROOT, path)
      : resolve(join(ROOT, dirname(f)), path);
    const ok = existsSync(target) || existsSync(join(target, 'index.html'));
    if (!ok) add('リンクの行き先が無い', f, v);
  }
}

/* ⑨ 裏付けの無い「採択率80%」（2026-12-24 追加）
     根拠の集計が無い数字なので、全ページから外しました（景品表示法の心配があるため）。
     数字と文字が別々のタグに分かれた書き方・動く数字（data-count）・
     構造化データ・チャットの答え・llms.txt も見ます。
     集計の裏付けがそろって載せ直すときは、この点検も一緒に外してください。 */
for (const f of [...files, 'llms.txt', 'assets/js/ai-assistant.js', 'assets/js/chatbot.js']) {
  if (!existsSync(join(ROOT, f))) continue;
  const flat = readFileSync(join(ROOT, f), 'utf8')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<[^>]*data-count="(\d+)"[^>]*>0(?=<)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, '');
  const m = flat.match(/採択率.{0,8}(?:80|８０)[%％]|(?:80|８０)[%％].{0,6}採択率/);
  if (m) add('裏付けの無い採択率の数字', f, m[0]);
}

/* ⑧ サイトマップの二重 */
const smPath = join(ROOT, 'sitemap.xml');
if (existsSync(smPath) && !ONLY) {
  const locs = [...readFileSync(smPath, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const seen = new Set();
  for (const u of locs) {
    if (seen.has(u)) add('サイトマップに同じURLが二重に入っている', 'sitemap.xml', u);
    seen.add(u);
  }
  console.log(`  サイトマップ: ${locs.length}件`);
}

/* ------------------------------------------------------------------ *
 *  ご報告
 * ------------------------------------------------------------------ */
console.log(`  調べたページ: ${files.length}本`);
if (skippedRoot.length) {
  console.log(`  点検から外したページ: ${skippedRoot.length}本（社内用・転送用・所有確認用のため）`);
  for (const f of skippedRoot) console.log(`     - ${f}`);
}
console.log('');
if (!found.length) {
  console.log('  見つかった不具合: ありません');
  process.exit(0);
}
const byKind = new Map();
for (const x of found) {
  if (!byKind.has(x.kind)) byKind.set(x.kind, []);
  byKind.get(x.kind).push(x);
}
for (const [kind, list] of [...byKind].sort((a, b) => b[1].length - a[1].length)) {
  console.log(`  ■ ${kind}: ${list.length}件`);
  for (const x of list.slice(0, 10)) console.log(`     - ${x.file}${x.detail ? '　' + x.detail : ''}`);
  if (list.length > 10) console.log(`     …ほか${list.length - 10}件`);
  console.log('');
}
console.log(`  合計 ${found.length}件`);

/* 公開を止めるもの。
   ★2026-11-23 に増やしました。
     それまでは「閉じ記号・リンク切れ・記しの壊れ・題名が無い」の4つだけでした。
     そのため、記しと画面の食い違い（検索会社の決まり違反）や、
     説明文が無いページが、止められずに本番へ出ていました。
     いま、この一覧のどれも0件です。0件のうちに関門へ入れておけば、
     あとから増えたときに必ず気づけます。
   ★記しにある質問が画面に無い … 検索会社は、記しに書いた質問と答えが
     画面にもそのまま出ていることを求めています。食い違うと、
     質問と答えを検索結果に出してもらえません。
     ひどい場合は、サイト全体に手作業の処分が下ることがあります。 */
const serious = found.filter((x) =>
  /閉じ記号|リンクの行き先が無い|記しが壊れている|題名が無い|記しにある質問が画面に無い|記しにある答えが画面に無い|説明文が無い|正規のURLの指定が無い|大見出しが1つでない|裏付けの無い採択率/.test(x.kind)
);
if (serious.length) {
  console.log('');
  console.log(`  ★このうち ${serious.length}件は、公開する前に直してください。`);
  process.exit(1);
}
