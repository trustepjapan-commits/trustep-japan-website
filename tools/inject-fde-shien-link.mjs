#!/usr/bin/env node
/**
 * ============================================================================
 *  TRUSTEP JAPAN - 「FDE支援の選び方」の記事へ、関連ページから案内を足す
 *  (tools/inject-fde-shien-link.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  ★なぜ要るか（2026-12-23 に分かったこと）
 *    「fde支援」で検索したとき、当社は9.1位（1ページ目の下のほう）で、
 *    14回表示されてクリックは0でした。受け皿の記事
 *    blog/2026-11-24-fde-shien-toha.html は48点満点で中身に問題はありません。
 *
 *    調べると、この記事はサイトの中で5ページからしか案内されていませんでした。
 *    （FDEのご案内ページ、記事3本、ブログ一覧だけ）
 *    中身が良くても、サイトの中で評価が集まらないと順位は上がりません。
 *
 *  ★何をするか
 *    話の流れとして自然につながるページの本文末尾に、1段落ずつ案内を足します。
 *    文面はページごとに変えてあります（同じ文を使い回すと、どのページでも
 *    同じことが書いてあるページになってしまうため）。
 *
 *  ★触らないもの
 *    FDEの職業側の記事（年収・なるには・求人・講座）には足しません。
 *    読む方が「頼む側」ではなく「なる側」なので、案内しても噛み合いません。
 *
 *  ★使い方
 *      node tools/inject-fde-shien-link.mjs --check    … 今の状態を見る
 *      node tools/inject-fde-shien-link.mjs --apply    … 足す（何度流しても二重にならない）
 *      node tools/inject-fde-shien-link.mjs --remove   … 消す
 * ==========================================================================*/

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// フォルダ名に日本語が入っているため、URL をそのまま使うと文字化けする。
// fileURLToPath を通して、本当の場所に直してから使う。
const ROOT = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const MARK_OPEN = "<!-- fde-shien-link -->";
const MARK_CLOSE = "<!-- /fde-shien-link -->";

const TARGETS = [
  {
    file: "blog/2026-11-11-fde-hiyou-to-kikan.html",
    text: "費用を比べる前に、そもそもどの型に頼むのが自社に合うのかを決めておくと、見積りの読み方が変わります。条件ごとにどの型がおすすめかを、<a href=\"/blog/2026-11-24-fde-shien-toha.html\">FDE支援とは、何を頼める仕組みなのか</a>にまとめています。"
  },
  {
    file: "blog/2026-11-23-shanai-fde.html",
    text: "社内に置くのではなく外に頼む場合、会社によって中身がかなり違います。どの型が自社におすすめかの見分け方は、<a href=\"/blog/2026-11-24-fde-shien-toha.html\">FDE支援とは、何を頼める仕組みなのか</a>でご説明しています。社内と外の併用を考える場合も、こちらが目安になります。"
  },
  {
    file: "blog/2026-11-23-fde-ni-naru-niwa.html",
    text: "なお、ご自分がなるのではなく「頼む相手を探している」という方は、<a href=\"/blog/2026-11-24-fde-shien-toha.html\">FDE支援とは、何を頼める仕組みなのか</a>のほうが近い内容です。会社の6つの型と、自社にはどれがおすすめかを分けて書いてあります。"
  },
  {
    file: "blog/2026-12-01-fde-oem-toha.html",
    text: "OEMで提供する前に、FDE支援そのものがどういう形で、どの型が選ばれているのかを押さえておくと、お客様への説明がしやすくなります。<a href=\"/blog/2026-11-24-fde-shien-toha.html\">FDE支援とは、何を頼める仕組みなのか</a>に、6つの型と条件ごとのおすすめをまとめています。"
  }
];

// 本文の終わりを示す目印。ページによって書き方が違うので、前から順に試す。
const ANCHORS = ["<h2>よくある質問</h2>", "よくある質問（FAQ）", "よくあるご質問"];

function findAnchorIndex(src) {
  for (const a of ANCHORS) {
    const i = src.indexOf(a);
    if (i < 0) continue;
    const lineStart = src.lastIndexOf("\n", i);
    return lineStart < 0 ? i : lineStart + 1;
  }
  return -1;
}

const mode = process.argv.includes("--apply")
  ? "apply"
  : process.argv.includes("--remove")
    ? "remove"
    : "check";

let done = 0;
let skipped = 0;
let failed = 0;

for (const t of TARGETS) {
  const abs = path.join(ROOT, t.file);
  if (!fs.existsSync(abs)) {
    console.log(`  × ${t.file} … ファイルが見つかりません`);
    failed++;
    continue;
  }
  let src = fs.readFileSync(abs, "utf8");
  const has = src.includes(MARK_OPEN);

  if (mode === "check") {
    console.log(`  ${has ? "○ 案内あり  " : "・案内なし  "} ${t.file}`);
    continue;
  }

  if (mode === "remove") {
    if (!has) {
      console.log(`  ・${t.file} … もともと入っていません`);
      skipped++;
      continue;
    }
    const s = src.indexOf(MARK_OPEN);
    const e = src.indexOf(MARK_CLOSE) + MARK_CLOSE.length;
    src = src.slice(0, s) + src.slice(e + (src[e] === "\n" ? 1 : 0));
    fs.writeFileSync(abs, src);
    console.log(`  ✓ ${t.file} … 消しました`);
    done++;
    continue;
  }

  // apply
  if (has) {
    console.log(`  ・${t.file} … すでに入っているので何もしません`);
    skipped++;
    continue;
  }
  const at = findAnchorIndex(src);
  if (at < 0) {
    console.log(`  × ${t.file} … 差し込む場所（よくある質問の見出し）が見つかりません`);
    failed++;
    continue;
  }
  const block = `${MARK_OPEN}\n<p>${t.text}</p>\n${MARK_CLOSE}\n\n`;
  src = src.slice(0, at) + block + src.slice(at);
  fs.writeFileSync(abs, src);
  console.log(`  ✓ ${t.file} … 入れました`);
  done++;
}

console.log("");
if (mode === "check") {
  console.log(`  対象 ${TARGETS.length} ページ（--apply で足します）`);
} else {
  console.log(`  直した: ${done}本 ／ 触らなかった: ${skipped}本 ／ できなかった: ${failed}本`);
}
