#!/usr/bin/env node
/**
 * 社内の書類が、会社サイトの公開の一覧に入っていないかだけを見る関門。
 *
 * なぜ要るか:
 *   2026-12-02 に deploy.sh は「フォルダにある .html を自動で拾う」形へ変わった。
 *   おかげで新しいページの書き足し忘れは無くなったが、**社内の書類を置くと黙って公開される**。
 *   いま置いてあるのは、当社の道具が自動で吐く点検結果で、弱点の一覧と
 *   社内の管理画面の住所が載っている。出てはいけない。
 *
 * なぜ小さいか:
 *   止まる理由が多い関門は、やがて外される（この案件には実績がある）。
 *   ここは「社内の書類が公開の一覧に入っていないか」の1点だけを見る。
 *
 * 何を見ているか:
 *   deploy.sh の中の、公開するページを選ぶ場所（for f in *.html … esac）を
 *   **その場で読み出して**、送らないと決めている名前の一覧を作る。
 *   台本が書き換わればここも自動で追う（控えを持たないので、ずれない）。
 *
 * 使い方:
 *   node tools/check-shanai-shorui.mjs          … 見るだけ（終了コード 1 で不合格）
 *   node tools/check-shanai-shorui.mjs --list   … 公開されるページの一覧も出す
 */

import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DEPLOY = join(ROOT, "deploy.sh");
const showList = process.argv.includes("--list");

/** 出てはいけない社内の書類（名前で持つ。増えたらここにも足す） */
const 社内の書類 = [
  "品質証明書.html",
  "段階別到達表.html",
  "セキュリティ診断報告書.html",
];

const problems = [];
console.log("  社内の書類が公開の一覧に入っていないか");

if (!existsSync(DEPLOY)) {
  console.log("    deploy.sh が見つからないので、この点検は飛ばします");
  process.exit(0);
}

const 台本 = readFileSync(DEPLOY, "utf8");

/* 公開するページを選ぶ場所を、台本の中から切り出す */
const 選ぶ場所 = 台本.match(/for f in \*\.html; do[\s\S]*?\ndone/);
if (!選ぶ場所) {
  problems.push(
    "deploy.sh の中に、ページを選ぶ場所（for f in *.html … done）が見つかりません。" +
      "台本の作りが変わった可能性があります。目で確かめてください。"
  );
} else {
  const 本文 = 選ぶ場所[0];

  /* case の中で continue と書かれている名前＝送らないもの */
  const 送らない = [];
  for (const 行 of 本文.split("\n")) {
    const m = 行.match(/^\s*([^\s)]+)\)\s*continue\s*;;/);
    if (m) 送らない.push(...m[1].split("|"));
  }

  const ページ = readdirSync(ROOT).filter((f) => f.endsWith(".html"));
  const 当てはまる = (名前, 型) =>
    型.endsWith("*")
      ? 名前.startsWith(型.slice(0, -1))
      : 型.startsWith("*")
        ? 名前.endsWith(型.slice(1))
        : 名前 === 型;

  const 公開される = ページ.filter(
    (f) => !送らない.some((型) => 当てはまる(f, 型))
  );

  for (const 書類 of 社内の書類) {
    if (!ページ.includes(書類)) continue; // 置かれていなければ何も言わない
    if (公開される.includes(書類)) {
      problems.push(
        `${書類} が公開の一覧に入っています。deploy.sh の「for f in *.html」の中の ` +
          `case に、この名前を足して continue させてください（社内の書類は公開しません）。`
      );
    }
  }

  const 置いてある = 社内の書類.filter((f) => ページ.includes(f));
  if (problems.length === 0) {
    console.log(
      `    公開されるページ ${公開される.length} 本 / フォルダの .html ${ページ.length} 本` +
        `（送らない ${ページ.length - 公開される.length} 本）`
    );
    console.log(
      置いてある.length
        ? `    社内の書類 ${置いてある.length} 本は、いずれも公開の一覧に入っていません`
        : "    社内の書類は置かれていません"
    );
  }
  if (showList) {
    console.log("    --- 公開されるページ ---");
    for (const f of 公開される) console.log(`      ${f}`);
    console.log("    --- 送らないページ ---");
    for (const f of ページ.filter((x) => !公開される.includes(x)))
      console.log(`      ${f}`);
  }
}

if (problems.length > 0) {
  console.log("");
  for (const p of problems) console.log(`  ✗ ${p}`);
  console.log("");
  process.exit(1);
}
console.log("  ✓ 社内の書類は公開されません");
process.exit(0);
