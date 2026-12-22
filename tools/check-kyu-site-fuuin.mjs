#!/usr/bin/env node
/**
 * 旧サイト（/jigyoushien/ の WordPress）の封が外れていないかだけを見る関門。
 *
 * なぜ要るか:
 *   置き場のコンピューターには、2022年ごろの旧サイト（WordPress）が
 *   /jigyoushien/ の下にまるごと残っている。ファイル数で言うと
 *   置き場の 81%（13,663 / 16,824）がこれである。
 *   2026-12-18 にお客様が「このまま残す」と決められた。
 *
 *   残すと決めた以上、**外から開けない状態が保たれていること**が条件になる。
 *   いまそれを保っているのは .htaccess の転送の行だけで、
 *   しかもその一部は tools/build-blog-redirects.mjs が自動で書き換える場所にある。
 *   つまり**別の作業のついでに黙って消えうる**。消えれば、
 *   管理画面（/jigyoushien/wp-login.php）が表に出る。
 *
 *   2026-12-13 の不正アクセスの直後でもあり、
 *   「気をつける」ではなく「欠けたら公開が止まる」形にしておく。
 *
 * なぜ小さいか:
 *   止まる理由が多い関門は、やがて外される（この案件には実績がある）。
 *   ここは「旧サイトの封が .htaccess にあるか」の1点だけを見る。
 *   旧サイトのファイルそのものには触れない。中身の点検もしない。
 *
 * 何を見ているか:
 *   .htaccess の中に、次の3つが残っているか。
 *     ①受け皿        RedirectMatch 301 ^/jigyoushien(/.*)?$
 *     ②本線          RewriteRule    ^jigyoushien(/.*)?$
 *     ③仕組み化の例外 page_id=314 を記事へ送る行
 *   ①と②はどちらか欠けても封が弱くなるので、両方そろって合格とする。
 *   （②は mod_rewrite が効くとき、①は効かないときの受け皿。
 *     .htaccess の中にその旨が書いてある。）
 *
 * 使い方:
 *   node tools/check-kyu-site-fuuin.mjs        … 見るだけ（終了コード 1 で不合格）
 *   node tools/check-kyu-site-fuuin.mjs --live … 公開先にも実際に当てて確かめる
 *
 * ★ここが止まったときの直し方
 *   .htaccess に消えた行を書き戻す。中身は下の 必要な行 のとおり。
 *   自動生成の場所（「ここから下は build-blog-redirects.mjs が…」より下）に
 *   ①を書き戻す場合は、tools/build-blog-redirects.mjs 側の元にも入れること。
 *   そうしないと次の作り直しでまた消える。
 */

import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const HTACCESS = join(ROOT, ".htaccess");
const LIVE = process.argv.includes("--live");

/** 封をしている行。欠けたら公開を止める。 */
const 必要な行 = [
  {
    名前: "受け皿の転送（RedirectMatch）",
    さがす: /^\s*RedirectMatch\s+301\s+\^\/jigyoushien\(\/\.\*\)\?\$/m,
    書き戻す: "RedirectMatch 301 ^/jigyoushien(/.*)?$ /services.html",
    なぜ: "mod_rewrite が使えない置き場に移ったときの受け皿",
  },
  {
    名前: "本線の転送（RewriteRule）",
    さがす: /^\s*RewriteRule\s+\^jigyoushien\(\/\.\*\)\?\$/m,
    書き戻す: "RewriteRule ^jigyoushien(/.*)?$ /services.html? [R=301,L]",
    なぜ: "ふだん効いているのはこちら。「?」より後ろを落とす役も兼ねる",
  },
  {
    名前: "仕組み化の記事への例外（page_id=314）",
    さがす: /page_id=314/,
    書き戻す:
      "RewriteCond %{QUERY_STRING} (^|&)page_id=314(&|$)\n  RewriteRule ^jigyoushien/?$ /blog/2026-11-02-keiei-shikumika-houhou.html? [R=301,L]",
    なぜ: "月に数百回の表示がある旧住所。ここだけは記事へ送る",
  },
  // ★2026-12-18 追加。お客様のご指示「両方塞いで」。
  //   WordPress は2つある。上の3つは /jigyoushien/（①）の封。
  //   こちらは**入口直下（②・19,289ファイル）**の封で、別物。
  //   ②は 2026-12-18 まで塞がっておらず、wp-login.php が 200 で開いていた。
  {
    名前: "入口直下のWordPressの封",
    さがす: /^\s*RewriteRule\s+\^wp-\(admin\|includes\|content\|login\|config/m,
    書き戻す:
      "RewriteRule ^wp-(admin|includes|content|login|config|cron|signup|activate|mail|load|settings|blog-header|comments-post|links-opml|trackback)([/.].*)?$ - [R=404,L]",
    なぜ: "入口直下のWordPress。これが無いと wp-login.php が外から開く",
  },
  {
    名前: "xmlrpc.php の封",
    さがす: /^\s*RewriteRule\s+\^xmlrpc\\\.php\$/m,
    なぜ: "まとめてログインを試す攻撃の入口になりやすい",
    書き戻す: "RewriteRule ^xmlrpc\\.php$ - [R=404,L]",
  },
  {
    名前: "置き忘れた控えの封",
    さがす: /trustep-japan-upload\\?\.zip/,
    書き戻す: "RewriteRule ^trustep-japan-upload\\.zip$ - [R=404,L]",
    なぜ: "置き場からは消したが、置き直されても出ないようにする念押し",
  },
];

/** 公開先に実際に当てて、外から開けないことを見る住所 */
const 実際に当てる = [
  // ①/jigyoushien/ … 転送(3xx)されていれば合格
  "https://trustep-japan.co.jp/jigyoushien/wp-login.php",
  "https://trustep-japan.co.jp/jigyoushien/wp-admin/",
  "https://trustep-japan.co.jp/jigyoushien/wp-json/",
  // ②入口直下 … 404 になっていれば合格
  "https://trustep-japan.co.jp/wp-login.php",
  "https://trustep-japan.co.jp/wp-admin/",
  "https://trustep-japan.co.jp/xmlrpc.php",
  "https://trustep-japan.co.jp/trustep-japan-upload.zip",
];

const 不合格 = [];

if (!existsSync(HTACCESS)) {
  不合格.push(".htaccess が見つかりません");
} else {
  const 中身 = readFileSync(HTACCESS, "utf8");
  for (const r of 必要な行) {
    if (!r.さがす.test(中身)) {
      不合格.push(
        `旧サイトの封が欠けています: ${r.名前}\n      （${r.なぜ}）\n      書き戻す行: ${r.書き戻す}`
      );
    }
  }
}

if (LIVE && 不合格.length === 0) {
  for (const url of 実際に当てる) {
    let 応答 = "";
    try {
      const r = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(20000) });
      応答 = String(r.status);
      // 合格の形は2通りある。
      //   ①/jigyoushien/ は転送（3xx）。中身の合うページへ送るため。
      //   ②入口直下は 404。403だと「そこに何かある」と教えてしまうため。
      // どちらも「外から開けない」が目的なので、**200でなければ合格**とする。
      if (r.status === 200) {
        不合格.push(
          `公開先で開けてしまいます: ${url}（応答 200）\n      封が外れています。すぐ直してください。`
        );
      } else {
        const 形 = r.status >= 300 && r.status < 400 ? "転送されています" : "開けません";
        console.log(`    ✓ ${url} → ${応答}（${形}）`);
      }
    } catch (e) {
      // 取りに行けないだけでは落とさない（回線や相手側の都合で止まるため）
      console.log(`    － ${url} は確かめられませんでした（${e.message}）`);
    }
  }
}

if (不合格.length > 0) {
  console.log("");
  for (const p of 不合格) console.log(`  ✗ ${p}`);
  console.log("");
  process.exit(1);
}
console.log("  ✓ 旧サイト（/jigyoushien/）の封は外れていません");
process.exit(0);
