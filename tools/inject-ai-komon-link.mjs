#!/usr/bin/env node
// AIコンサル・AI顧問のページ（/ai-komon.html）へ、関連する記事の本文から案内を足す道具。
//
// なぜ要るか：
//   2026-12-22 の調べで、ai-komon.html はサイト内の 11 ページからしか繋がっていなかった
//   （顧問・経営コンサルのページは 223 ページ、FDEのLPは 259 ページ）。
//   そのため「ai顧問」35.2位・「ai 顧問」39.0位・「ai顧問サービス」42.5位と、
//   ページの中身は満点（48/48）なのに検索では3〜4ページ目に沈んでいる。
//   飛田様が 12/10 に名指しされた語（aiコンサル）の受け皿がこのページなので、
//   サイト内から評価が集まるように、関連の強い記事の本文末尾から案内を足す。
//
// 触らないもの：
//   ・題名（title）と説明文（description）── 12/28 の効果測定のため触らない
//   ・顧問系の記事 ── 同じく測定対象なので対象から外してある
//
// 使い方：
//   node tools/inject-ai-komon-link.mjs --check     どうなっているかだけ見る
//   node tools/inject-ai-komon-link.mjs --apply     足す（何度流しても二重にならない）
//   node tools/inject-ai-komon-link.mjs --remove    足したものを消す
//
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// フォルダ名に日本語が入っているため、URL をそのまま使うと文字化けする。
// fileURLToPath を通して、本当の場所に直してから使う。
const ROOT = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const MARK_OPEN = "<!-- ai-komon-link -->";
const MARK_CLOSE = "<!-- /ai-komon-link -->";

// 記事ごとに、その記事の話の続きとして自然な一文を書く。
// 同じ文を使い回すと、どの記事でも同じことが書いてあるページになってしまう。
const TARGETS = [
  {
    file: "blog/2026-11-22-ai-bansou-shien-toha.html",
    text: "助言で終わらせず、仕組みを作るところまで持つ形について、当社の進め方を<a href=\"/ai-komon.html\">AIコンサル・AI顧問</a>のページにまとめています。どこまで関わるのか、月額に何が含まれるのかを、先にご確認いただけます。",
  },
  {
    file: "blog/2026-11-22-ai-shien-4shurui.html",
    text: "4つのうち「コンサル」にあたる形を当社がどう行っているかは、<a href=\"/ai-komon.html\">AIコンサル・AI顧問</a>のページでご説明しています。助言だけで終わる形との違いを、工程で分けて書いてあります。",
  },
  {
    file: "blog/2026-11-04-dx-consul-erabikata.html",
    text: "使いどころを決めるところから、実際に動く仕組みを作るところまで一社で持つ形は、<a href=\"/ai-komon.html\">AIコンサル・AI顧問</a>のページでご覧いただけます。選ぶときの確認点と合わせてお読みください。",
  },
  {
    file: "blog/2026-10-16-ai-gyomu-tanaoroshi.html",
    text: "洗い出したあと、どの作業から仕組みにするかを一緒に決めていく形は、<a href=\"/ai-komon.html\">AIコンサル・AI顧問</a>のページにまとめています。洗い出しだけで止まってしまった会社にも、途中から入れます。",
  },
  {
    file: "blog/2026-11-26-ai-system-dounyu-hiyou.html",
    text: "どの形で入れるかを決めるところから、頼み先を一本にまとめたい場合は、<a href=\"/ai-komon.html\">AIコンサル・AI顧問</a>のページをご覧ください。相談・設計から開発・定着までを、月額の中で行う形です。",
  },
];

// 本文の終わりを示す目印。記事によって書き方が違うので、前から順に試す。
const ANCHORS = [
  "<h2>よくある質問</h2>",
  "よくある質問（FAQ）",
  "よくあるご質問",
];

const block = (text) =>
  `${MARK_OPEN}\n<p>${text}</p>\n${MARK_CLOSE}\n\n`;

function findAnchorIndex(src) {
  for (const a of ANCHORS) {
    const i = src.indexOf(a);
    if (i < 0) continue;
    // その目印を含む行の、行頭まで戻す（見出しタグの手前に置くため）
    const lineStart = src.lastIndexOf("\n", i);
    return lineStart < 0 ? i : lineStart + 1;
  }
  return -1;
}

function run(mode) {
  const rows = [];
  for (const t of TARGETS) {
    const abs = path.join(ROOT, t.file);
    if (!fs.existsSync(abs)) {
      rows.push({ file: t.file, state: "ファイルが見つかりません" });
      continue;
    }
    let src = fs.readFileSync(abs, "utf8");
    const has = src.includes(MARK_OPEN);

    if (mode === "check") {
      const linked = /href="\/?(\.\.\/)?ai-komon\.html"/.test(src);
      rows.push({
        file: t.file,
        state: has ? "案内あり（この道具で追加済み）" : linked ? "この道具以外の場所で既にリンクあり" : "案内なし",
      });
      continue;
    }

    if (mode === "remove") {
      if (!has) {
        rows.push({ file: t.file, state: "もともと無し" });
        continue;
      }
      src = src.replace(
        new RegExp(`${MARK_OPEN}[\\s\\S]*?${MARK_CLOSE}\\n*`, "g"),
        ""
      );
      fs.writeFileSync(abs, src);
      rows.push({ file: t.file, state: "消しました" });
      continue;
    }

    // apply
    if (has) {
      rows.push({ file: t.file, state: "すでに入っているので何もしません" });
      continue;
    }
    const at = findAnchorIndex(src);
    if (at < 0) {
      rows.push({ file: t.file, state: "本文の終わりが見つからないので手で入れてください" });
      continue;
    }
    src = src.slice(0, at) + block(t.text) + src.slice(at);
    fs.writeFileSync(abs, src);
    rows.push({ file: t.file, state: "入れました" });
  }
  return rows;
}

const arg = process.argv[2] || "--check";
const mode = arg === "--apply" ? "apply" : arg === "--remove" ? "remove" : "check";
const rows = run(mode);
const label = { check: "いまの状態", apply: "追加", remove: "削除" }[mode];
console.log(`■ AI顧問ページへの案内：${label}（対象 ${TARGETS.length} 本）`);
for (const r of rows) console.log(`  ${path.basename(r.file).padEnd(50)} ${r.state}`);
