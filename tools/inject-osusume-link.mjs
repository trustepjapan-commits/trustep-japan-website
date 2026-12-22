#!/usr/bin/env node
/**
 * ============================================================================
 *  TRUSTEP JAPAN - 「おすすめの選び方」の記事へ、関連ページから案内を足す
 *  (tools/inject-osusume-link.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  ★なぜ要るか（2026-12-23）
 *    「おすすめ」の受け皿にした3本が、サイトの中でほとんど案内されていませんでした。
 *      ・DXコンサル（80回表示・クリック0）… ブログ一覧からの1ページだけ
 *      ・研修会社（64回表示・クリック0）  … ブログ一覧からの1ページだけ
 *      ・営業コンサル（19回表示・クリック0）… 3ページだけ
 *    中身が48点満点でも、サイトの中で評価が集まらないと順位は上がりません。
 *    （同じ穴を 12/22 にAI顧問ページ、12/23 にFDE支援の記事でも見つけています）
 *
 *  ★何をするか
 *    話の流れとして自然につながるページの本文末尾に、1段落ずつ案内を足します。
 *    文面はページごとに変えてあります。
 *
 *  ★触らないもの
 *    12/14に題名を短くした21本と、顧問系のページ。
 *    どちらも効果を測っている最中なので、本文にも手を入れません。
 *
 *  ★使い方
 *      node tools/inject-osusume-link.mjs --check    … 今の状態を見る
 *      node tools/inject-osusume-link.mjs --apply    … 足す（何度流しても二重にならない）
 *      node tools/inject-osusume-link.mjs --remove   … 消す
 * ==========================================================================*/

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// フォルダ名に日本語が入っているため、URL をそのまま使うと文字化けする。
// fileURLToPath を通して、本当の場所に直してから使う。
const ROOT = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const MARK_OPEN = "<!-- osusume-link -->";
const MARK_CLOSE = "<!-- /osusume-link -->";

const TARGETS = [
  // ── DXコンサルのおすすめの選び方 へ ──
  {
    file: "blog/2026-12-11-dx-nintei-seido-toha.html",
    text: "認定を取るところまでを誰に手伝ってもらうかは、別の判断になります。助言型・伴走型・実装型のどれが自社におすすめかは、<a href=\"/blog/2026-11-04-dx-consul-erabikata.html\">DXコンサルのおすすめの選び方</a>にまとめています。"
  },
  {
    file: "blog/2026-09-03-chusho-dx-5step.html",
    text: "この5つを自社だけで進めるのが難しい場合、どこに頼むかで結果が変わります。条件ごとにどの型がおすすめかを、<a href=\"/blog/2026-11-04-dx-consul-erabikata.html\">DXコンサルのおすすめの選び方</a>でご説明しています。費用の見方も合わせて書いてあります。"
  },
  {
    file: "blog/2026-12-21-dx-soudan-ikura.html",
    text: "金額を比べる前に、そもそもどの型に頼むのが自社に合うのかを決めておくと、見積りの読み方が変わります。<a href=\"/blog/2026-11-04-dx-consul-erabikata.html\">DXコンサルのおすすめの選び方</a>に、状況ごとのおすすめを書いています。"
  },

  // ── 研修会社のおすすめの選び方 へ ──
  {
    file: "blog/2026-12-01-seisei-ai-tsukaikonasu-kenshu.html",
    text: "講座そのものではなく「どこに頼むか」から迷っている場合は、<a href=\"/blog/2026-11-28-jinzai-ikusei-gaibu-erabikata.html\">研修会社のおすすめの選び方</a>もあわせてご覧ください。研修会社・コンサル・AI研修で担う範囲が違うので、困りごとによっておすすめが変わります。"
  },
  {
    file: "blog/2026-11-04-claude-code-hojin-kenshu.html",
    text: "研修を頼む先を広く見比べたい場合は、<a href=\"/blog/2026-11-28-jinzai-ikusei-gaibu-erabikata.html\">研修会社のおすすめの選び方</a>をご覧ください。知識を入れたいのか、仕組みを変えたいのかで、おすすめする相手が変わります。"
  },

  // ── 営業コンサルのおすすめの選び方と費用 へ ──
  {
    file: "blog/2026-12-01-eigyo-zokujinka-nakusu.html",
    text: "自社だけで進めるのが難しいときに、どこへ頼むのがよいか。戦略・研修・代行・道具の導入では、頼む先がまったく違います。条件ごとのおすすめは<a href=\"/blog/2026-12-11-eigyo-consul-hiyou-erabikata.html\">営業コンサルのおすすめの選び方と費用</a>にまとめています。"
  },
  {
    file: "blog/2026-10-09-eigyo-kpi-kimekata.html",
    text: "数字の決め方から一緒に考えてくれる相手を探している場合は、<a href=\"/blog/2026-12-11-eigyo-consul-hiyou-erabikata.html\">営業コンサルのおすすめの選び方と費用</a>をご覧ください。料金の4つの形と、頼む前に確かめる6つの物差しを書いています。"
  }
];

// 本文の終わりを示す目印。ページによって書き方が違うので、前から順に試す。
const ANCHORS = [
  "<h2>よくある質問</h2>",
  "<h2>よくある質問（FAQ）</h2>",
  "よくある質問（FAQ）",
  "よくあるご質問"
];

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
