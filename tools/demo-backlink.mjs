#!/usr/bin/env node
/**
 * デモを触った方が、当社サイトのその業種のページへ戻れるようにする案内を
 * 12本のデモへ一括で入れる道具。
 *
 *   node tools/demo-backlink.mjs --check        … いま入っているか調べるだけ
 *   node tools/demo-backlink.mjs --all          … 12本すべてに入れる
 *   node tools/demo-backlink.mjs --id kensetsu  … 1本だけ入れる
 *   node tools/demo-backlink.mjs --all --remove … 入れたものを取り除く
 *   node tools/demo-backlink.mjs --all --deploy … まだ案内が出ていないデモだけ本番へ公開する
 *
 * ★Vercel は1日に100回までしか公開できません（無料枠）。上限に当たったら
 *   24時間おいて --deploy をもう一度流せば、残りだけが公開されます。
 *
 * やっていること（1本あたり）
 *   1. layout.tsx と同じ場所に trustep-backlink.tsx を書く（業種ページのURL入り）
 *   2. layout.tsx に読み込みの1行と、</body> の直前の1行を足す
 * データには一切触りません。何度流しても二重には入りません。
 */

import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execSync } from "node:child_process";

const HOME = os.homedir();
const SITE = "https://trustep-japan.co.jp";

/** デモ（公開名）と、戻り先の業種ページの対応 */
const DEMOS = [
  { id: "kensetsu",     dir: "Desktop/kensetsu-yojitsu",          page: "industries/construction.html"     },
  { id: "restaurant",   dir: "Desktop/新規デモ業界/restaurant-dx", page: "industries/food-hospitality.html" },
  { id: "haisha",       dir: "Desktop/haisha-navi",               page: "industries/logistics.html"        },
  { id: "shokunin",     dir: "Desktop/shokunin-care",             page: "industries/maintenance.html"      },
  { id: "zaiko",        dir: "Desktop/zaiko-navi",                page: "industries/manufacturing.html"    },
  { id: "clinic",       dir: "Desktop/clinic-navi",               page: "industries/medical.html"          },
  { id: "kaigo-kiroku", dir: "Desktop/kaigo-kiroku-navi",         page: "industries/nursing-care.html"     },
  { id: "keihi",        dir: "Desktop/keihi-navi",                page: "industries/professional.html"     },
  { id: "chintai",      dir: "Desktop/chintai-navi",              page: "industries/realestate.html"       },
  { id: "tenpo",        dir: "Desktop/tenpo-navi",                page: "industries/retail.html"           },
  { id: "kintai",       dir: "Desktop/kintai-navi",               page: "industries/staffing.html"         },
  { id: "promox",       dir: "Desktop/promox-navi",               page: "industries/wholesale.html"        },
];

const MARK = "trustep-backlink"; // 入っているかの目印
const PARTS = "trustep-backlink.tsx";

/** 案内そのもの。インラインの指定だけで出来ているので、各デモの見た目の作りに左右されません。 */
const part = (href) => `"use client";

/* デモを触った方が、当社サイトのその業種のページへ戻れるようにする小さな案内。
 * tools/demo-backlink.mjs が書き出しています。手で直すとき同じ道具で入れ直してください。
 * リンクの ?from= は、デモから何人戻ったかを数えるための目印です。 */

import { useEffect, useState } from "react";

const HREF = ${JSON.stringify(href)};
const KEY = "tsb-closed"; // 閉じたことを覚えておく名前（タブを閉じるまで）

const CSS = \`
[data-trustep-backlink]{position:fixed;right:14px;bottom:14px;z-index:2147483000;display:flex;align-items:stretch;border-radius:999px;overflow:hidden;box-shadow:0 4px 16px rgba(7,87,201,.25);font-family:system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif;opacity:.92;transition:opacity .15s}
[data-trustep-backlink]:hover{opacity:1}
[data-trustep-backlink] a{display:flex;align-items:center;gap:7px;background:linear-gradient(135deg,#0757c9,#2f7ce8);color:#fff;text-decoration:none;padding:8px 13px;font-size:12px;font-weight:700;line-height:1;white-space:nowrap}
[data-trustep-backlink] [data-tsb-brand]{font-size:9px;letter-spacing:.08em;opacity:.85;border-right:1px solid rgba(255,255,255,.35);padding-right:7px}
[data-trustep-backlink] button{background:#0b4ba8;color:rgba(255,255,255,.75);border:0;border-left:1px solid rgba(255,255,255,.25);padding:0 9px;font-size:13px;line-height:1;cursor:pointer}
[data-trustep-backlink] button:hover{color:#fff}
.tsb-hide [data-trustep-backlink]{display:none}
@media print{[data-trustep-backlink]{display:none!important}}
@media (max-width:480px){[data-trustep-backlink] [data-tsb-brand]{display:none}[data-trustep-backlink] a{padding:8px 11px}}
\`;

/* 前の画面で閉じていたら、描く前に消す（一瞬ちらつかないように） */
const EARLY = \`try{if(sessionStorage.getItem('\${KEY}')==='1')document.documentElement.classList.add('tsb-hide')}catch(e){}\`;

export default function TrustepBackLink() {
  const [closed, setClosed] = useState(false);
  useEffect(() => {
    try {
      if (sessionStorage.getItem(KEY) === "1") setClosed(true);
    } catch {}
  }, []);
  if (closed) return null;
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <script dangerouslySetInnerHTML={{ __html: EARLY }} />
      <div data-trustep-backlink>
        <a href={HREF} target="_blank" rel="noopener">
          <span data-tsb-brand>TRUSTEP</span>
          <span>自社向けに相談する</span>
          <span aria-hidden="true">→</span>
        </a>
        <button
          type="button"
          aria-label="この案内を閉じる"
          onClick={() => {
            try {
              sessionStorage.setItem(KEY, "1");
            } catch {}
            setClosed(true);
          }}
        >
          ×
        </button>
      </div>
    </>
  );
}
`;

function layoutOf(demoDir) {
  for (const p of ["src/app/layout.tsx", "app/layout.tsx"]) {
    const full = path.join(demoDir, p);
    if (fs.existsSync(full)) return full;
  }
  return null;
}

function apply(d, { remove }) {
  const demoDir = path.join(HOME, d.dir);
  if (!fs.existsSync(demoDir)) return { id: d.id, state: "フォルダが無い" };
  const layout = layoutOf(demoDir);
  if (!layout) return { id: d.id, state: "共通レイアウトが見つからない" };

  const partFile = path.join(path.dirname(layout), PARTS);
  let src = fs.readFileSync(layout, "utf8");
  const hasImport = src.includes(`from "./${MARK}"`);
  const hasUse = src.includes("<TrustepBackLink />");

  if (remove) {
    if (!hasImport && !hasUse) return { id: d.id, state: "もともと入っていない" };
    src = src
      .replace(/^import TrustepBackLink from "\.\/trustep-backlink";\n/m, "")
      .replace(/\n\s*<TrustepBackLink \/>/, "");
    fs.writeFileSync(layout, src);
    if (fs.existsSync(partFile)) fs.unlinkSync(partFile);
    return { id: d.id, state: "取り除いた" };
  }

  const href = `${SITE}/${d.page}?from=demo-${d.id}`;
  fs.writeFileSync(partFile, part(href));
  if (hasImport && hasUse) return { id: d.id, state: "入っていたので中身だけ更新", href };

  // 読み込みの1行を、globals.css の次に足す
  if (!hasImport) {
    if (/import .*globals\.css.*;\n/.test(src)) {
      src = src.replace(/(import .*globals\.css.*;\n)/, `$1import TrustepBackLink from "./trustep-backlink";\n`);
    } else {
      src = src.replace(/^(import [^\n]*\n)/m, `$1import TrustepBackLink from "./trustep-backlink";\n`);
    }
  }
  // 画面の一番下（</body> の直前）に置く。1行に詰めて書いてあるファイルもあるので、
  // 直前が改行のときだけ行を変える。
  if (!hasUse) {
    if (!src.includes("</body>")) return { id: d.id, state: "body が見つからないので手で入れる" };
    let done = false;
    src = src.replace(/(\n([ \t]*))?<\/body>/, (m, nl, indent) => {
      if (done) return m;
      done = true;
      return nl ? `\n${indent}  <TrustepBackLink />${nl}</body>` : `<TrustepBackLink /></body>`;
    });
  }

  fs.writeFileSync(layout, src);
  return { id: d.id, state: "入れた", href };
}

/** 本番のデモに案内が出ているか、実物を見て確かめる */
function liveHas(id) {
  try {
    const out = execSync(
      `curl -sL --max-time 20 -A "Mozilla/5.0" "https://trustep-demo-${id}.vercel.app/"`,
      { encoding: "utf8", maxBuffer: 20 * 1024 * 1024 }
    );
    return out.includes("自社向けに相談する");
  } catch {
    return null; // 見に行けなかった
  }
}

/** まだ案内が出ていないデモだけ公開する。
 *  Vercel は1日100回までしか公開できないので、済んだものは飛ばす。 */
function deploy(list) {
  let done = 0, skip = 0, fail = 0;
  for (const d of list) {
    const live = liveHas(d.id);
    if (live === true) {
      console.log(`公開済み  ${d.id}`);
      skip++;
      continue;
    }
    if (live === null) console.log(`（本番を見に行けませんでした。公開を試します）${d.id}`);
    const dir = path.join(HOME, d.dir);
    try {
      execSync(`npx vercel --prod --yes`, { cwd: dir, stdio: ["ignore", "pipe", "pipe"] });
      // 反映まで少し待ってから実物で確かめる
      execSync("sleep 5");
      const ok = liveHas(d.id);
      console.log(`${ok === true ? "公開して確認できた" : "公開したが未確認"}  ${d.id}`);
      done++;
    } catch (e) {
      const msg = String(e.stderr || e.stdout || e.message);
      const limited = msg.includes("api-deployments-free-per-day");
      console.log(`公開できず  ${d.id}  ${limited ? "← 1日の公開回数の上限（100回）。24時間おいてやり直してください" : msg.split("\n").slice(-3).join(" ")}`);
      fail++;
      if (limited) {
        console.log(`\n上限に当たったのでここで止めます。残りは ${list.length - done - skip - fail} 本です。`);
        break;
      }
    }
  }
  console.log(`\n公開した ${done} 本 / もともと済み ${skip} 本 / できなかった ${fail} 本`);
}

const argv = process.argv.slice(2);
const only = argv.includes("--id") ? argv[argv.indexOf("--id") + 1] : null;
const remove = argv.includes("--remove");
const check = argv.includes("--check");
const doDeploy = argv.includes("--deploy");
const targets = only ? DEMOS.filter((d) => d.id === only) : DEMOS;

if (!targets.length) {
  console.error(`そのデモは一覧にありません: ${only}`);
  process.exit(1);
}

if (doDeploy) {
  deploy(targets);
  process.exit(0);
}

if (check) {
  for (const d of targets) {
    const demoDir = path.join(HOME, d.dir);
    const layout = layoutOf(demoDir);
    const has = layout && fs.readFileSync(layout, "utf8").includes(MARK);
    console.log(`${has ? "入っている  " : "入っていない"} ${d.id.padEnd(13)} → /${d.page}`);
  }
  process.exit(0);
}

if (!only && !argv.includes("--all")) {
  console.error("--all（12本すべて）か --id <名前>（1本だけ）を付けてください。--check で今の状態だけ見られます。");
  process.exit(1);
}

for (const d of targets) {
  const r = apply(d, { remove });
  console.log(`${r.state.padEnd(22)} ${r.id}${r.href ? "  → " + r.href : ""}`);
}
