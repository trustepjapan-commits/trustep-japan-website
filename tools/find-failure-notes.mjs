/**
 * ============================================================================
 *  TRUSTEP JAPAN - 記事の中から「うまくいかないとき」の記述を探す
 *  (tools/find-failure-notes.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  ★なぜ要るか（2026-12-02）
 *    記事137本のうち86本で、一問一答に
 *    「うまくいかなかったらどうなるか」という問いがありません。
 *    買う前にいちばん不安なところが、どの記事でも空いています。
 *
 *    ただし答えは、記事に書いてあることだけで書かなければなりません。
 *    書いていないことを足すと、読んだ方が記事に戻って確かめられません。
 *    そこで、記事の中に「失敗」「つまずく」「続かない」といった
 *    記述があるかを先に探し、根拠のある記事だけに足します。
 *
 *  ★使い方
 *      node tools/find-failure-notes.mjs <記事名...>
 *      node tools/find-failure-notes.mjs --file <一覧ファイル>
 * ==========================================================================*/

import { readFileSync, existsSync } from 'node:fs';
import process from 'node:process';

const argv = process.argv.slice(2);
let names = [];
const fi = argv.indexOf('--file');
if (fi >= 0) {
  names = readFileSync(argv[fi + 1], 'utf8').split('\n').map((s) => s.trim()).filter(Boolean);
} else {
  names = argv.filter((a) => !a.startsWith('--'));
}
names = names.map((a) => a.replace(/^blog\//, '').replace(/\.html$/, ''));
if (!names.length) { console.error('記事名を指定してください'); process.exit(1); }

const decode = (s) =>
  s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
   .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ');

/* うまくいかないことに触れている言い回し */
const HIT = /失敗|つまず|うまくいか|続かな|使われな|定着しな|成果が出な|落とし穴|注意したい|気をつけ|陥り|ありがち|よくある誤解|勘違い|断られ|不採択|通らな|却下|やめ(る|た)|解約|途中で|遅れ|間に合わ|リスク|もめ|トラブル|形だけ|絵に描いた/;

/* 問いの中（一問一答）は除く。本文だけを見る */
for (const name of names) {
  const p = `blog/${name}.html`;
  if (!existsSync(p)) { console.log(`\n■ ${name}\n   （記事がありません）`); continue; }
  const s = readFileSync(p, 'utf8');

  const a0 = s.indexOf('<article');
  const a1 = s.indexOf('</article>');
  let body = a0 >= 0 && a1 > a0 ? s.slice(a0, a1) : s;
  body = body.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, '');
  /* 一問一答の節は落とす（答えの材料にならない） */
  const fq = body.search(/<h2[^>]*>[^<]*よくある(ご)?質問/);
  if (fq >= 0) body = body.slice(0, fq);

  const found = [];
  const re = /<(p|li|h2|h3)[^>]*>([\s\S]*?)<\/\1>/g;
  let m;
  while ((m = re.exec(body))) {
    const t = decode(m[2].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
    if (t.length < 24) continue;
    if (!HIT.test(t)) continue;
    found.push(t.slice(0, 190));
    if (found.length >= 4) break;
  }

  console.log(`\n■ ${name}`);
  if (!found.length) console.log('   ── 失敗に触れた記述が見つかりません（足さない）');
  else for (const f of found) console.log('   ・ ' + f);
}
console.log();
