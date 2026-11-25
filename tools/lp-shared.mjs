/**
 * ============================================================================
 *  TRUSTEP JAPAN - ご案内ページ共通の見た目と部品
 *  (tools/lp-shared.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  何のためのファイルか:
 *    OEM提供のご案内（fde-oem-lp.html）と
 *    紹介代理店の募集（fde-partner-lp.html）は、同じ見た目にしています。
 *    同じ指定を2か所に書くと、片方を直したときにもう片方が置いていかれるため、
 *    共通の部分はこのファイルにまとめ、両方から読み込んでいます。
 *
 *  ここに入っているもの:
 *    themeCss()  … AIシステム開発のご案内（fde-lp.html）から色づかいと動きを読み出す
 *    aiNet()     … ファーストビューの「光の回路」の図
 *    sharedCss   … 2段組みのファーストビュー、濃紺の枠、各種の動き
 *
 *  ★色や動きを変えるときは、まず fde-lp.html 側（tools/build-fde-lp.mjs）を直し、
 *    そのあと両方のページを作り直してください。
 *      node tools/build-oem-lp.mjs
 *      node tools/build-partner-lp.mjs
 * ============================================================================
 */

import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const THEME_FROM = join(ROOT, 'fde-lp.html');

/* ------------------------------------------------------------------ *
 *  見た目を fde-lp.html から読み出す
 *  （書き写すと、片方を直したときにもう片方が置いていかれるため）
 * ------------------------------------------------------------------ */
export function themeCss() {
  if (!existsSync(THEME_FROM)) {
    console.error('\n  ★ fde-lp.html が見つかりません。');
    console.error('    先に node tools/build-fde-lp.mjs を実行してください。\n');
    process.exit(1);
  }
  const src = readFileSync(THEME_FROM, 'utf8');
  const blocks = [...src.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((m) => m[1]);
  if (blocks.length < 2) {
    console.error('\n  ★ fde-lp.html から見た目の指定を読み出せませんでした。\n');
    process.exit(1);
  }
  /* 1つ目＝ページ本体の見た目、最後＝パンくずとフッターの見た目 */
  return { base: blocks[0], chrome: blocks[blocks.length - 1] };
}

/* ------------------------------------------------------------------ *
 *  ファーストビューの飾り「光の回路」
 * ------------------------------------------------------------------ *
 *  ★何を描いているか
 *    左の3点（お客様の業務）→ まん中の3点（整理と設計）→ 右の2点（できあがり）
 *    をつないだ図です。線の上を金色の光が流れ、点は呼吸するように明滅します。
 *  ★なぜ入れるか（2026-11-20 ご指示「AI感がほしい」）
 *    文字だけでは「AIで作っている」ことが絵として伝わらないためです。
 *  ★守っていること
 *    ・ファーストビュー右の濃紺の枠の中に入れる（文字に重ねない）
 *    ・飾りなので読み上げには出さない
 *    ・動きを減らす設定の方には、光を止める
 * ------------------------------------------------------------------ */
export function aiNet() {
  const L1 = [[64, 96], [64, 208], [64, 320]];
  const L2 = [[262, 62], [262, 208], [262, 354]];
  const L3 = [[452, 134], [452, 282]];
  const links = [];
  L1.forEach((a) => L2.forEach((b) => links.push([a, b])));
  L2.forEach((a) => L3.forEach((b) => links.push([a, b])));
  const d = ([a, b]) => `M${a[0]} ${a[1]} L${b[0]} ${b[1]}`;
  const nodes = [...L1, ...L2, ...L3];

  return `
    <div class="ai-net" aria-hidden="true">
      <!-- ★viewBox は、点が実際にある範囲ぴったりに取ること。
           余裕を取りすぎると、図の周りに濃紺の空きができて間延びします。 -->
      <svg viewBox="36 34 444 348" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g class="ai-line">
${links.map((l) => `          <path d="${d(l)}" />`).join('\n')}
        </g>
        <g class="ai-flow">
${links.map((l, n) => `          <path d="${d(l)}" style="animation-delay:${(n * 0.34).toFixed(2)}s" />`).join('\n')}
        </g>
        <g class="ai-ring">
${nodes.map((p, n) => `          <circle cx="${p[0]}" cy="${p[1]}" r="12" style="animation-delay:${(n * 0.38).toFixed(2)}s" />`).join('\n')}
        </g>
        <g class="ai-dot">
${nodes.map((p, n) => `          <circle cx="${p[0]}" cy="${p[1]}" r="5" style="animation-delay:${(n * 0.38).toFixed(2)}s" />`).join('\n')}
        </g>
      </svg>
    </div>`;
}

/* ------------------------------------------------------------------ *
 *  2つのページで共通の見た目
 *  （土台は fde-lp.html から読み出したもの。ここは足りない分だけ）
 * ------------------------------------------------------------------ */
export const sharedCss = `
    /* ---- ファーストビューの箇条書き ----
       ★ファーストビューは白地（fde-lp.html が 2026-11-20 に濃紺から白地へ変更）。
         文字は濃い色、金は濃い金（--gold-ink）を使うこと。
         明るい金にすると、白地の上で文字が消える。 */
    .hero-pts{list-style:none;padding:0;margin:0 0 28px;display:grid;gap:9px;max-width:66ch}
    .hero-pts li{display:flex;gap:11px;font-size:14.8px;color:var(--txt);line-height:1.8}
    .hero-pts li > span{flex:1 1 auto;min-width:0}
    .hero-pts li::before{
      content:'✓';flex:0 0 20px;height:20px;margin-top:5px;
      display:grid;place-items:center;border-radius:50%;
      background:rgba(184,150,62,.16);color:var(--gold-ink);font-size:11px;font-weight:700;
    }
    .hero-pts b{color:var(--gold-ink)}

    /* ---- AIで作っていることを示す小さな札 ---- */
    .ai-chip{
      display:inline-flex;align-items:center;gap:9px;margin:0 0 14px;
      font-size:12.5px;font-weight:800;letter-spacing:.02em;color:var(--gold-ink);
      background:rgba(184,150,62,.1);border:1px solid rgba(184,150,62,.34);
      border-radius:999px;padding:7px 16px 7px 13px;
    }
    .ai-chip i{
      width:8px;height:8px;border-radius:50%;background:var(--gold);flex:0 0 8px;
      box-shadow:0 0 0 0 rgba(184,150,62,.6);animation:aiBeat 2.2s ease-out infinite;
    }
    @keyframes aiBeat{
      0%{box-shadow:0 0 0 0 rgba(184,150,62,.55)}
      70%{box-shadow:0 0 0 9px rgba(184,150,62,0)}
      100%{box-shadow:0 0 0 0 rgba(184,150,62,0)}
    }

    /* ---- ファーストビューを左右の2段組みにする ----
       ★左は文章、右は濃紺の枠。
         明るい地に濃紺を1枚置くことで、画面が締まり、
         文字の塊だけが重く見える状態を解消する。 */
    .hero-in--2col{
      display:grid;grid-template-columns:minmax(0,1fr) 404px;
      gap:clamp(36px,4.6vw,64px);align-items:center;
    }
    .hero-txt{min-width:0}
    .hero-txt .hero-lead{margin-bottom:26px}

    /* ---- 右の濃紺の枠 ---- */
    .hero-panel{
      position:relative;border-radius:20px;overflow:hidden;
      background:
        radial-gradient(620px 300px at 78% 0%, rgba(184,150,62,.2), transparent 64%),
        linear-gradient(158deg, var(--navy-deep) 0%, var(--navy-night) 100%);
      box-shadow:0 30px 70px rgba(13,31,60,.28), 0 0 0 1px rgba(232,199,106,.26);
      padding:22px 22px 0;
    }
    /* 枠の中にも、小さな光の粒を散らす（濃紺の節と同じ見せ方） */
    .hero-panel::before{
      content:'';position:absolute;inset:0;pointer-events:none;z-index:0;
      background-image:
        radial-gradient(1.5px 1.5px at 18% 16%, rgba(255,245,214,.8), transparent 60%),
        radial-gradient(1.2px 1.2px at 72% 9%, rgba(255,245,214,.65), transparent 60%),
        radial-gradient(1.6px 1.6px at 88% 46%, rgba(255,245,214,.7), transparent 60%),
        radial-gradient(1.2px 1.2px at 28% 62%, rgba(255,245,214,.55), transparent 60%);
      animation:tjTwinkle 4.2s ease-in-out infinite;
    }
    .hero-panel > *{position:relative;z-index:1}
    .hero-panel-h{
      display:flex;align-items:center;gap:9px;margin:0;
      font-size:11.5px;font-weight:800;letter-spacing:.1em;color:rgba(234,240,248,.72);
    }
    .hero-panel-h i{
      width:7px;height:7px;border-radius:50%;background:var(--gold-glow);flex:0 0 7px;
      box-shadow:0 0 0 0 rgba(232,199,106,.6);animation:aiBeat 2.2s ease-out infinite;
    }
    /* 枠の中の4つの数字 */
    .hero-panel-facts{
      list-style:none;margin:0 -22px;padding:0;
      display:grid;grid-template-columns:1fr 1fr;
      border-top:1px solid rgba(232,199,106,.22);
    }
    .hero-panel-facts li{
      padding:16px 18px;text-align:center;
      border-bottom:1px solid rgba(232,199,106,.14);
    }
    .hero-panel-facts li:nth-child(odd){border-right:1px solid rgba(232,199,106,.14)}
    .hero-panel-facts li:nth-last-child(-n+2){border-bottom:0}
    .hero-panel-facts b{
      display:block;font-size:clamp(17px,1.5vw,21px);font-weight:900;
      color:var(--gold-glow);line-height:1.35;
    }
    .hero-panel-facts span{display:block;font-size:11.5px;color:rgba(234,240,248,.68);margin-top:5px}

    /* ---- 枠の中の「光の回路」 ---- */
    .ai-net{margin:14px 0 18px;pointer-events:none}
    .ai-net svg{display:block;width:100%;height:auto;overflow:visible}
    .ai-line path{stroke:rgba(232,199,106,.26);stroke-width:1.1}
    .ai-flow path{
      stroke:var(--gold-glow);stroke-width:2.4;stroke-linecap:round;
      stroke-dasharray:18 1100;stroke-dashoffset:0;
      animation:aiFlow 5.2s linear infinite;
    }
    @keyframes aiFlow{from{stroke-dashoffset:0}to{stroke-dashoffset:-1118}}
    .ai-dot circle{fill:var(--gold-glow);animation:aiPulse 3.4s ease-in-out infinite}
    .ai-ring circle{
      fill:none;stroke:rgba(232,199,106,.55);stroke-width:1.2;
      transform-box:fill-box;transform-origin:center;
      animation:aiRing 3.4s ease-in-out infinite;
    }
    @keyframes aiPulse{0%,100%{opacity:.45}50%{opacity:1}}
    @keyframes aiRing{0%,100%{opacity:0;transform:scale(.6)}45%{opacity:.85;transform:scale(1)}70%{opacity:0;transform:scale(1.25)}}

    /* ---- 2列に並べる（fde-lp には3列と4列しかないため足す） ---- */
    .grid-2{grid-template-columns:repeat(2,1fr)}

    /* ---- 濃い背景の上の補足文 ---- */
    .note--w{color:rgba(234,240,248,.68)}

    /* ---- 立場を2枚並べて示す図 ---- */
    .oem-roles{
      display:grid;grid-template-columns:1fr auto 1fr;gap:16px;align-items:stretch;margin:0 0 30px;
    }
    .oem-role{
      border-radius:16px;padding:24px 26px;background:#fff;border:2px solid var(--gold-ink);
      display:flex;flex-direction:column;justify-content:center;
      box-shadow:0 2px 14px rgba(13,31,60,.05);
    }
    .oem-role--back{
      background:linear-gradient(160deg,var(--navy-deep),var(--navy-night));border:1px solid var(--navy-deep);
      box-shadow:0 14px 34px rgba(13,31,60,.22);
    }
    .oem-role-t{display:block;font-size:12.5px;font-weight:700;color:var(--muted);letter-spacing:.04em}
    .oem-role--back .oem-role-t{color:rgba(234,240,248,.72)}
    .oem-role b{display:block;font-size:clamp(22px,3.4vw,28px);font-weight:900;color:var(--navy);line-height:1.4;margin-top:6px}
    .oem-role--back b{color:var(--gold-glow)}
    /* 2枚の間を、光の粒が渡っていく線 */
    .oem-wire{position:relative;width:118px;display:grid;place-items:center}
    .oem-wire .w{
      position:absolute;left:8px;right:8px;top:50%;height:2px;border-radius:2px;
      background:linear-gradient(90deg,rgba(184,150,62,.15),rgba(184,150,62,.5),rgba(184,150,62,.15));
    }
    .oem-wire .p{
      position:absolute;top:50%;margin-top:-4px;width:8px;height:8px;border-radius:50%;
      background:var(--gold);box-shadow:0 0 10px rgba(184,150,62,.85);
      animation:oemWire 2.6s linear infinite;
    }
    .oem-wire .p2{animation-delay:.86s}
    .oem-wire .p3{animation-delay:1.72s}
    /* 右から左へ渡る（既定） */
    @keyframes oemWire{
      0%{left:calc(100% - 14px);opacity:0}
      12%{opacity:1}
      88%{opacity:1}
      100%{left:6px;opacity:0}
    }
    /* 左から右へ渡したいときは .oem-wire--rev を付ける */
    .oem-wire--rev .p{animation-name:oemWireRev}
    @keyframes oemWireRev{
      0%{left:6px;opacity:0}
      12%{opacity:1}
      88%{opacity:1}
      100%{left:calc(100% - 14px);opacity:0}
    }
    .oem-wire .ar{
      position:relative;z-index:1;font-size:15px;color:var(--gold-ink);
      background:var(--bg-lt);padding:0 6px;
    }

    /* ---- ひとことでの説明（AI検索にも、人にも、最初に読ませる箱） ---- */
    .oem-def{
      background:#fff;border:1px solid var(--line);border-left:6px solid var(--gold-ink);
      border-radius:0 16px 16px 0;padding:24px 28px;margin:0 0 30px;
      box-shadow:0 2px 14px rgba(13,31,60,.05);
    }
    .oem-def-h{
      margin:0 0 10px;font-size:12px;font-weight:800;letter-spacing:.14em;color:var(--gold-ink);
    }
    .oem-def-b{margin:0;font-size:15.2px;line-height:1.95;color:var(--txt)}
    .oem-def-b b{color:var(--navy-deep)}

    /* ---- 当社の側で進む順番（光が左から右へ走る） ---- */
    .oem-pipe{
      margin:0 0 30px;background:#fff;border:1px solid var(--line);border-radius:16px;
      padding:22px 24px 20px;box-shadow:0 2px 14px rgba(13,31,60,.04);
      position:relative;overflow:hidden;
    }
    .oem-pipe::after{
      content:'';position:absolute;left:-30%;top:0;width:28%;height:100%;pointer-events:none;
      background:linear-gradient(100deg,transparent,rgba(184,150,62,.16),transparent);
      transform:skewX(-16deg);animation:oemSweep 6s ease-in-out infinite;
    }
    @keyframes oemSweep{0%,58%{left:-30%}88%,100%{left:120%}}
    .oem-pipe-h{margin:0 0 16px;font-size:13px;font-weight:800;color:var(--gold-ink);letter-spacing:.04em}
    .oem-pipe-steps{
      list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(5,1fr);gap:10px;
      position:relative;
    }
    .oem-pipe-steps li{
      position:relative;font-size:12.8px;font-weight:700;line-height:1.6;color:var(--muted);
      padding-top:22px;text-align:center;
    }
    /* 工程と工程をつなぐ線 */
    .oem-pipe-steps li:not(:last-child)::after{
      content:'';position:absolute;top:5px;left:calc(50% + 9px);right:calc(-50% + 9px);
      height:2px;background:rgba(26,47,94,.12);
    }
    .oem-pipe-steps .d{
      position:absolute;top:0;left:50%;margin-left:-6px;width:12px;height:12px;border-radius:50%;
      background:#dfe6ee;border:2px solid #fff;box-shadow:0 0 0 1px rgba(26,47,94,.12);
      animation:oemStep 5s ease-in-out infinite;
    }
    .oem-pipe-steps li:nth-child(2) .d{animation-delay:.5s}
    .oem-pipe-steps li:nth-child(3) .d{animation-delay:1s}
    .oem-pipe-steps li:nth-child(4) .d{animation-delay:1.5s}
    .oem-pipe-steps li:nth-child(5) .d{animation-delay:2s}
    .oem-pipe-steps li:nth-child(6) .d{animation-delay:2.5s}
    @keyframes oemStep{
      0%,100%{background:#dfe6ee;box-shadow:0 0 0 1px rgba(26,47,94,.12)}
      14%,30%{background:var(--gold);box-shadow:0 0 0 1px rgba(184,150,62,.5),0 0 14px rgba(184,150,62,.7)}
      46%{background:#dfe6ee;box-shadow:0 0 0 1px rgba(26,47,94,.12)}
    }
    /* 工程が6つのとき */
    .oem-pipe-steps--6{grid-template-columns:repeat(6,1fr)}

    /* ---- 御社がすること／当社がすること（濃紺の上） ---- */
    .pt-split{display:grid;grid-template-columns:1fr 1fr;gap:22px;margin:26px 0 0}
    .pt-mine,.pt-ours{border-radius:16px;padding:26px 26px 22px}
    .pt-mine{background:rgba(232,199,106,.09);border:1px solid rgba(232,199,106,.42)}
    .pt-ours{background:rgba(255,255,255,.05);border:1px solid rgba(234,240,248,.16)}
    .pt-mine h3,.pt-ours h3{font-size:17px;font-weight:900;margin:0 0 14px}
    .pt-mine h3{color:var(--gold-glow)}
    .pt-ours h3{color:#fff}
    .pt-mine ul,.pt-ours ul{list-style:none;margin:0;padding:0}
    .pt-mine li,.pt-ours li{
      font-size:14.3px;line-height:1.85;padding-left:26px;position:relative;margin-bottom:10px;
      color:rgba(234,240,248,.88);
    }
    .pt-mine li::before{content:'✓';position:absolute;left:0;color:var(--gold-glow);font-weight:900}
    .pt-ours li::before{content:'●';position:absolute;left:3px;top:-1px;font-size:10px;color:rgba(234,240,248,.45)}
    /* 金色の枠のほうが、ほのかに光る（fde-lp の料金の枠と同じ動き） */
    .pt-mine{animation:tjGlow 5.2s ease-in-out infinite}

    /* ---- 比べる表（列が多いので、横に広く取る） ---- */
    .cmp--4{min-width:820px}
    .cmp--4 th[scope="row"]{width:19%}

    /* ---- 比べる表の下のリンク ---- */
    .oem-links{display:grid;gap:10px;margin:14px 0 0}
    .oem-links a{
      font-size:14.5px;font-weight:700;color:var(--gold-glow);
      text-decoration:underline;text-underline-offset:4px;
    }
    .oem-links a:hover{color:#fff}

    /* ---- 読んでおくと分かること ---- */
    .oem-read{list-style:none;margin:28px 0 0;padding:0;display:grid;gap:12px}
    .oem-read a{
      display:block;padding:19px 22px;border:1px solid var(--line);border-radius:14px;
      background:#fff;text-decoration:none;color:inherit;
      box-shadow:0 2px 14px rgba(13,31,60,.04);
      transition:transform .26s cubic-bezier(.22,1,.36,1),box-shadow .26s,border-color .26s;
    }
    .oem-read a:hover{
      transform:translateY(-3px);border-color:rgba(138,108,20,.4);
      box-shadow:0 14px 34px rgba(13,31,60,.1),0 0 0 1px rgba(184,150,62,.5);
    }
    .oem-read .t{display:block;font-weight:800;line-height:1.5;font-size:15px}
    .oem-read .b{display:block;margin-top:6px;font-size:13.6px;line-height:1.75;color:var(--muted)}

    /* ---- お申し込みボタンを横いっぱいに ---- */
    .tjf-submit-btn{width:100%}

    /* ---- 狭い画面 ---- */
    @media (max-width:980px){
      .grid-2{grid-template-columns:1fr}
      .pt-split{grid-template-columns:1fr}
    }
    /* ---- 濃紺の節に、ゆっくり流れる格子を敷く（データが流れている感じ） ----
       ★きらめき（光の粒）は fde-lp 側の指定が ::before を使っているので、
         こちらは ::after を使う。文字の下に敷く。 */
    .sec--dark::after{
      content:'';position:absolute;inset:0;pointer-events:none;z-index:0;opacity:.85;
      background-image:
        linear-gradient(rgba(232,199,106,.13) 1px, transparent 1px),
        linear-gradient(90deg, rgba(232,199,106,.13) 1px, transparent 1px);
      background-size:52px 52px;
      -webkit-mask-image:radial-gradient(760px 420px at 78% 12%, #000, transparent 72%);
      mask-image:radial-gradient(760px 420px at 78% 12%, #000, transparent 72%);
      animation:oemGrid 26s linear infinite;
    }
    @keyframes oemGrid{from{background-position:0 0, 0 0}to{background-position:0 52px, 52px 0}}

    /* ---- 流れの番号が、上から順に灯る ---- */
    .flow .n{animation:oemNum 6s ease-in-out infinite}
    .flow li:nth-child(2) .n{animation-delay:.45s}
    .flow li:nth-child(3) .n{animation-delay:.9s}
    .flow li:nth-child(4) .n{animation-delay:1.35s}
    .flow li:nth-child(5) .n{animation-delay:1.8s}
    .flow li:nth-child(6) .n{animation-delay:2.25s}
    @keyframes oemNum{0%,100%{opacity:.62;text-shadow:none}10%,20%{opacity:1;text-shadow:0 0 16px rgba(184,150,62,.6)}34%{opacity:.62;text-shadow:none}}

    /* ---- 立場の図が、出たときに光がなでる ---- */
    .js-on .oem-roles.is-in .oem-role{position:relative;overflow:hidden}
    .js-on .oem-roles.is-in .oem-role::after{
      content:'';position:absolute;inset:0;pointer-events:none;
      background:linear-gradient(100deg,transparent 42%,rgba(184,150,62,.22) 50%,transparent 58%);
      background-size:260% 100%;
      animation:oemScan 1.9s cubic-bezier(.4,0,.2,1) .2s 2;
    }
    @keyframes oemScan{from{background-position:160% 0}to{background-position:-60% 0}}

    /* ---- 狭くなったら、右の枠は文章の下へ ---- */
    @media (max-width:1080px){
      .hero-in--2col{grid-template-columns:1fr;gap:34px}
      .hero-panel{max-width:560px}
    }
    @media (max-width:980px){
      .oem-pipe-steps,.oem-pipe-steps--6{grid-template-columns:repeat(2,1fr);gap:16px 10px}
      .oem-pipe-steps li:not(:last-child)::after{display:none}
    }
    @media (max-width:860px){
      .oem-roles{grid-template-columns:1fr;gap:10px}
      /* 縦に並ぶので、光の粒も縦に渡す */
      .oem-wire{width:auto;height:46px}
      .oem-wire .w{left:50%;right:auto;top:6px;bottom:6px;width:2px;height:auto;margin-left:-1px;
        background:linear-gradient(180deg,rgba(184,150,62,.15),rgba(184,150,62,.5),rgba(184,150,62,.15))}
      .oem-wire .p{left:50%;margin-left:-4px;margin-top:0;animation-name:oemWireV}
      .oem-wire--rev .p{animation-name:oemWireVRev}
      .oem-wire .ar{transform:rotate(90deg)}
      @keyframes oemWireV{
        0%{top:calc(100% - 12px);opacity:0}
        12%{opacity:1}
        88%{opacity:1}
        100%{top:4px;opacity:0}
      }
      @keyframes oemWireVRev{
        0%{top:4px;opacity:0}
        12%{opacity:1}
        88%{opacity:1}
        100%{top:calc(100% - 12px);opacity:0}
      }
    }
    @media (max-width:640px){
      .hero-cta .btn{width:100%}
      .oem-pipe-steps,.oem-pipe-steps--6{grid-template-columns:1fr;gap:14px}
      .oem-pipe-steps li{text-align:left;padding-top:0;padding-left:26px}
      .oem-pipe-steps .d{top:5px;left:0;margin-left:0}
    }
    /* ★動きを減らす設定の方には、足した動きもすべて止める */
    @media (prefers-reduced-motion:reduce){
      .pt-mine,.ai-chip i,.ai-flow path,.ai-dot circle,.ai-ring circle,
      .oem-wire .p,.oem-pipe::after,.oem-pipe-steps .d,.sec--dark::after,.flow .n{animation:none}
      .js-on .oem-roles.is-in .oem-role::after{display:none}
      .ai-flow path{opacity:.55;stroke-dasharray:none;stroke-width:1.4}
      .ai-ring circle{opacity:.6;transform:none}
      .ai-dot circle{opacity:1}
      .oem-pipe-steps .d{background:var(--gold)}
      .oem-read a:hover{transform:none}
    }`;

/* ------------------------------------------------------------------ *
 *  画面に入った要素を順に出す動き（2つのページで共通）
 * ------------------------------------------------------------------ */
export const revealScript = `
  /* ==================================================================
     動き（AIシステム開発のご案内ページと同じ作り）
     ・中身はJSが無くても見える。JSが動いたときだけ .js-on を付け、
       そこで初めて「出てくる前は透明」という指定が効く。
     ・動きを減らす設定の方には、何もしない。
     ・画面に入った要素だけを動かし、一度動いたら観測をやめる（軽くする）。
     ================================================================== */
  (function () {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    document.documentElement.classList.add('js-on');

    /* --- 出てくる動きを付ける対象を選ぶ --- */
    var sel = '.sec > .wrap > *, .grid > *, .flow li, .faq details,'
            + ' .what-row, .varies, .tbl-wrap, .oem-roles, .pt-mine, .pt-ours, .oem-read li';
    var items = [];
    document.querySelectorAll(sel).forEach(function (el) {
      if (el.closest('.hero')) return;              /* ファーストビューは最初から見せる */
      if (el.closest('[data-tj-formbox]')) return;  /* 入力欄は動かさない（押しにくくなる） */
      el.classList.add('tj-rv');
      items.push(el);
    });

    /* ★見えなくなる事故を防ぐ作り
         (1) 読み込んだ直後に、すでに画面内にあるものを出す
         (2) 画面に入った合図で出す
         (3) スクロールのたびにも自分で確かめる
         (4) それでも残ったものは3秒後にすべて出す
         (5) 6秒たっても透明なものがあれば、動きそのものをやめて必ず見せる */
    function inView(el) {
      var r = el.getBoundingClientRect();
      return r.top < (window.innerHeight || 0) + 80 && r.bottom > -80;
    }
    function reveal(el) {
      if (el.classList.contains('is-in')) return;
      el.classList.add('is-in');
      if (io) io.unobserve(el);
    }
    function sweep() {
      for (var i = items.length - 1; i >= 0; i--) { if (inView(items[i])) reveal(items[i]); }
    }

    var io = null;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) reveal(e.target); });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 });
      items.forEach(function (el) { io.observe(el); });
    }

    sweep();
    var t = null;
    window.addEventListener('scroll', function () {
      if (t) return;
      t = setTimeout(function () { t = null; sweep(); }, 120);
    }, { passive: true });
    window.addEventListener('resize', sweep, { passive: true });
    setTimeout(function () {
      items.forEach(function (el) { el.classList.add('is-in'); });
      if (io) io.disconnect();
    }, 3000);
    setTimeout(function () {
      if (!window.getComputedStyle) return;
      for (var i = 0; i < items.length; i++) {
        var op = parseFloat(window.getComputedStyle(items[i]).opacity);
        if (op === op && op < 0.9) { document.documentElement.classList.add('rv-off'); return; }
      }
    }, 6000);
  })();`;
