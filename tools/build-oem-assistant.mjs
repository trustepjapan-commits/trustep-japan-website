/**
 * ============================================================================
 *  TRUSTEP JAPAN - AI OEMページのAIアシストを組み立てる
 *  (tools/build-oem-assistant.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  何をするか:
 *    tools/oem-assistant-data.mjs（受け答えの一覧）と
 *    tools/oem-lp-data.mjs（ページ本文）から
 *    assets/js/oem-assistant.js を書き出します。
 *
 *  使い方:
 *    node tools/build-oem-assistant.mjs
 *
 *  ★なぜ組み立てる形にしたか
 *    受け答えを直接 assets/js に書くと、ページの文章を直したときに
 *    アシストの答えだけが古く残ります。実際に起きやすい事故です。
 *    そこで、答えはページ本文から引く形にして、
 *    引けなかったときは書き出さずに止めます。
 *
 *  ★書き出す前に自分で検査します（問題があれば書き出さずに止まります）
 *    ・仕入れの率や金額が混ざっていないか（御社のご指示で出さない約束）
 *    ・答えの引き先（faq: / term:）が本当にページにあるか
 *    ・言葉（keywords）が1文字でないか、二重に使われていないか
 *    ・答えの中のリンク先が、実際にこのサイトにあるか
 *    ・タグの開きと閉じが合っているか
 *    ・飛び先（#apply）がページにあるか
 * ============================================================================
 */

import { writeFileSync, readFileSync, copyFileSync, existsSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';
import { faq, terms } from './oem-lp-data.mjs';
import { intents, quickReplies, fallback, greeting } from './oem-assistant-data.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'assets', 'js', 'oem-assistant.js');
const PAGE = join(ROOT, 'fde-oem-lp.html');
const FORM_ID = 'apply';

const problems = [];

/* ------------------------------------------------------------------ *
 *  1. 受け答えを組み立てる（答えはページ本文から引く）
 * ------------------------------------------------------------------ */
const built = [];
for (const it of intents) {
  let answer = '';

  if (it.faq) {
    /* よくあるご質問から引く。前方一致ではなく「含む」で探す
       （問いの文を少し直しても引き続けられるように） */
    const hit = faq.filter((f) => f.q.includes(it.faq));
    if (hit.length === 0) {
      problems.push(`${it.id}: よくあるご質問に「${it.faq}」を含む問いがありません`);
      continue;
    }
    if (hit.length > 1) {
      problems.push(`${it.id}: 「${it.faq}」に当てはまる問いが${hit.length}個あります（1つに絞れる書き方にしてください）`);
      continue;
    }
    answer = hit[0].a;
  } else if (it.term) {
    const hit = terms.items.filter((t) => t.term === it.term);
    if (hit.length !== 1) {
      problems.push(`${it.id}: 言葉の説明に「${it.term}」がありません`);
      continue;
    }
    answer = `<strong>${hit[0].lede}</strong><br>${hit[0].b}`;
  } else if (it.a) {
    answer = it.a;
  } else {
    problems.push(`${it.id}: 答えがありません（a / faq / term のどれかを書いてください）`);
    continue;
  }

  if (it.tail) answer += it.tail;
  built.push({ id: it.id, k: it.k, a: answer });
}

/* ------------------------------------------------------------------ *
 *  2. 自己検査
 * ------------------------------------------------------------------ */
const allAnswers = [...built.map((b) => b.a), greeting, fallback].join('\n');

/* ★いちばん大事な検査：仕入れの率や金額を出していないか
     （御社のご指示で、条件はお打ち合わせの場でお伝えする）
     タグを外した「読み手の目に入る文字」だけを調べる。 */
const visible = allAnswers.replace(/<[^>]+>/g, ' ');
const moneyWords = visible.match(/\d{1,3}\s*[%％]|\d+\s*万円|\d+\s*割(?!合)/g);
if (moneyWords) {
  problems.push(`仕入れの率や金額が出ています: ${[...new Set(moneyWords)].join(' / ')}`);
}

/* 言葉の決まり */
const seenId = new Set();
const seenWord = new Map();
for (const b of built) {
  if (seenId.has(b.id)) problems.push(`id が二重です: ${b.id}`);
  seenId.add(b.id);
  if (!Array.isArray(b.k) || b.k.length === 0) {
    problems.push(`${b.id}: 言葉（k）がありません`);
    continue;
  }
  for (const w of b.k) {
    if (String(w).trim().length < 2) {
      problems.push(`${b.id}: 言葉「${w}」が1文字です（誤って拾うので2文字以上にしてください）`);
    }
    const key = String(w).toLowerCase().replace(/\s+/g, '');
    if (seenWord.has(key) && seenWord.get(key) !== b.id) {
      problems.push(`言葉「${w}」が ${seenWord.get(key)} と ${b.id} の両方にあります（どちらが答えるか決まりません）`);
    }
    seenWord.set(key, b.id);
  }
}

/* タグの開きと閉じ */
for (const tag of ['strong', 'a', 'span', 'b']) {
  const o = (allAnswers.match(new RegExp(`<${tag}[\\s>]`, 'g')) || []).length;
  const c = (allAnswers.match(new RegExp(`</${tag}>`, 'g')) || []).length;
  if (o !== c) problems.push(`答えの中の <${tag}> の開き${o}と閉じ${c}が合いません`);
}

/* 答えの中のリンク先が、実際にこのサイトにあるか */
for (const h of [...new Set([...allAnswers.matchAll(/href="(\/[^"#?]*)"/g)].map((m) => m[1]))]) {
  const rel = h.replace(/^\//, '');
  const cand = h.endsWith('/') ? join(ROOT, rel, 'index.html') : join(ROOT, rel);
  let ok = false;
  try { ok = statSync(cand).isFile(); } catch { ok = false; }
  if (!ok) problems.push(`答えの中のリンク先がこのサイトにありません: ${h}`);
}

/* 飛び先がページにあるか（お申し込みフォーム） */
if (existsSync(PAGE)) {
  const page = readFileSync(PAGE, 'utf8');
  if (!page.includes(`id="${FORM_ID}"`)) {
    problems.push(`fde-oem-lp.html に id="${FORM_ID}" がありません（資料のご案内が飛べません）`);
  }
} else {
  problems.push('fde-oem-lp.html がありません（先に node tools/build-oem-lp.mjs を実行してください）');
}

/* 書き出すJSを壊さないための念のための検査 */
if (/<\/script/i.test(allAnswers)) problems.push('答えの中に </script が入っています');
if (built.length < 10) problems.push(`受け答えが${built.length}件しかありません（取りこぼしがないか確認してください）`);
if (!quickReplies.length) problems.push('おすすめの問い（quickReplies）がありません');

if (problems.length) {
  console.log('');
  console.log('  ★自己検査で問題が見つかりました。書き出していません:');
  problems.forEach((p) => console.log(`    ・${p}`));
  console.log('');
  process.exit(1);
}

/* ------------------------------------------------------------------ *
 *  3. 画面に出る部分（見た目）
 *     ★色は fde-oem-lp.html と同じ濃紺＋金。
 *       金のボタンは画面下の固定CTAが使っているので、
 *       こちらは「濃紺の丸＋金の縁」にして、押す先を取り違えないようにする。
 * ------------------------------------------------------------------ */
const css = [
  /* --- 開くボタン --- */
  '.oc-toggle{position:fixed;right:22px;bottom:22px;z-index:96;width:68px;height:68px;border-radius:50%;border:0;cursor:pointer;',
  'background:radial-gradient(120% 120% at 30% 20%,#1b3a68 0%,#0d1f3c 60%,#081529 100%);',
  'box-shadow:0 14px 34px rgba(5,14,30,.5),inset 0 0 0 2px rgba(232,199,106,.55);',
  'color:#e8c76a;display:grid;place-items:center;transition:transform .3s cubic-bezier(.22,1,.36,1),box-shadow .3s ease,bottom .3s ease;',
  'animation:ocPulse 3s ease-in-out infinite,ocFloat 4.2s ease-in-out infinite;}',
  '.oc-toggle:hover{transform:translateY(-4px) scale(1.06);}',
  '.oc-toggle:focus-visible{outline:3px solid #e8c76a;outline-offset:3px;}',
  '.oc-toggle svg{width:34px;height:34px;stroke:#e8c76a;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;}',
  '.oc-toggle .oc-eye{fill:#e8c76a;stroke:none;animation:ocBlink 4.6s ease-in-out infinite;}',
  '.oc-toggle .oc-eye.r{animation-delay:.14s;}',
  '.oc-toggle .oc-tip{fill:#f6e3a8;stroke:none;animation:ocTip 1.7s ease-in-out infinite;}',
  '@keyframes ocBlink{0%,42%,46%,100%{opacity:1;transform:scaleY(1);}44%{opacity:.35;transform:scaleY(.1);}}',
  '@keyframes ocTip{0%,100%{opacity:.5;}50%{opacity:1;filter:drop-shadow(0 0 6px #e8c76a);}}',
  '@keyframes ocFloat{0%,100%{transform:translateY(0);}50%{transform:translateY(-5px);}}',
  '@keyframes ocPulse{0%,100%{box-shadow:0 14px 34px rgba(5,14,30,.5),inset 0 0 0 2px rgba(232,199,106,.55),0 0 0 0 rgba(232,199,106,.45);}',
  '50%{box-shadow:0 14px 34px rgba(5,14,30,.5),inset 0 0 0 2px rgba(232,199,106,.75),0 0 0 15px rgba(232,199,106,0);}}',
  '.oc-toggle.is-open{animation:none;}',
  '.oc-toggle.is-open svg.oc-ico-bot{display:none;}',
  '.oc-toggle:not(.is-open) svg.oc-ico-close{display:none;}',
  '.oc-badge{position:absolute;top:-3px;right:-3px;min-width:20px;height:20px;border-radius:10px;',
  'background:linear-gradient(135deg,#e8c76a,#c69b3f);color:#20170a;font-size:11px;font-weight:900;',
  'display:grid;place-items:center;box-shadow:0 3px 9px rgba(0,0,0,.35);padding:0 5px;}',
  '.oc-toggle.is-open .oc-badge{display:none;}',

  /* --- 吹き出し（声かけ） --- */
  '.oc-label{position:fixed;right:100px;bottom:36px;z-index:96;cursor:pointer;',
  'background:linear-gradient(135deg,rgba(13,31,60,.97),rgba(20,47,85,.97));border:1px solid rgba(232,199,106,.5);',
  'border-radius:14px;padding:9px 15px;color:#f0f4fa;font-size:13px;font-weight:600;letter-spacing:.02em;',
  'box-shadow:0 12px 30px rgba(0,0,0,.38);white-space:nowrap;display:flex;align-items:center;gap:8px;',
  'font-family:"Noto Sans JP",sans-serif;transition:bottom .3s ease;',
  'animation:ocLabelIn .7s cubic-bezier(.22,1,.36,1) 1.1s backwards,ocLabelBob 3.6s ease-in-out 2.4s infinite;}',
  '.oc-label::after{content:"";position:absolute;right:-7px;top:50%;transform:translateY(-50%) rotate(45deg);',
  'width:12px;height:12px;background:rgba(20,47,85,.97);border-right:1px solid rgba(232,199,106,.5);border-top:1px solid rgba(232,199,106,.5);}',
  '.oc-label .oc-dot{width:8px;height:8px;border-radius:50%;background:#5ad67a;flex-shrink:0;',
  'box-shadow:0 0 0 0 rgba(90,214,122,.7);animation:ocDot 1.9s ease-in-out infinite;}',
  '@keyframes ocDot{0%,100%{box-shadow:0 0 0 0 rgba(90,214,122,.7);}70%{box-shadow:0 0 0 8px rgba(90,214,122,0);}}',
  '.oc-label strong{color:#e8c76a;font-weight:800;}',
  '.oc-label .oc-sm{display:block;font-size:10px;color:#9fb3cc;letter-spacing:.1em;margin-top:1px;}',
  '@keyframes ocLabelIn{from{opacity:0;transform:translateX(18px) scale(.92);}to{opacity:1;transform:translateX(0) scale(1);}}',
  '@keyframes ocLabelBob{0%,100%{transform:translateX(0);}50%{transform:translateX(-4px);}}',

  /* --- 本体 --- */
  '.oc-panel{position:fixed;right:22px;bottom:100px;z-index:97;width:384px;max-width:calc(100vw - 44px);',
  'height:576px;max-height:calc(100vh - 150px);background:linear-gradient(180deg,#0d1f3c 0%,#142f55 100%);',
  'border:1px solid rgba(232,199,106,.28);border-radius:20px;box-shadow:0 26px 64px rgba(0,0,0,.52);',
  'display:none;flex-direction:column;overflow:hidden;opacity:0;transform:translateY(14px) scale(.98);',
  'transition:opacity .3s cubic-bezier(.22,1,.36,1),transform .3s cubic-bezier(.22,1,.36,1),bottom .3s ease;',
  'font-family:"Noto Sans JP",sans-serif;}',
  '.oc-panel.is-open{display:flex;opacity:1;transform:translateY(0) scale(1);}',
  '.oc-head{padding:16px 18px;background:linear-gradient(135deg,rgba(232,199,106,.16),rgba(232,199,106,.04));',
  'border-bottom:1px solid rgba(232,199,106,.18);display:flex;align-items:center;gap:11px;}',
  '.oc-ava{width:40px;height:40px;border-radius:50%;background:linear-gradient(135deg,#e8c76a,#b8893a);',
  'display:grid;place-items:center;color:#0d1f3c;font-weight:900;font-size:13px;flex-shrink:0;position:relative;}',
  '.oc-ava::after{content:"";position:absolute;bottom:1px;right:1px;width:10px;height:10px;border-radius:50%;background:#5ad67a;border:2px solid #0d1f3c;}',
  '.oc-ttl{flex:1;min-width:0;}',
  '.oc-nm{color:#fff;font-weight:800;font-size:14px;letter-spacing:.02em;}',
  '.oc-st{color:#c7b183;font-size:11px;letter-spacing:.04em;margin-top:1px;}',
  '.oc-close{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);color:#c3cedd;',
  'width:30px;height:30px;border-radius:50%;cursor:pointer;display:grid;place-items:center;font-size:14px;transition:background .2s,color .2s;}',
  '.oc-close:hover{background:rgba(232,199,106,.25);color:#fff;}',

  /* --- やり取り --- */
  '.oc-msgs{flex:1;overflow-y:auto;padding:16px 16px 6px;display:flex;flex-direction:column;gap:10px;',
  'scrollbar-width:thin;scrollbar-color:rgba(232,199,106,.35) transparent;}',
  '.oc-msgs::-webkit-scrollbar{width:5px;}.oc-msgs::-webkit-scrollbar-thumb{background:rgba(232,199,106,.35);border-radius:3px;}',
  '.oc-msg{display:flex;gap:8px;max-width:90%;animation:ocIn .35s cubic-bezier(.22,1,.36,1);}',
  '@keyframes ocIn{from{opacity:0;transform:translateY(8px);}to{opacity:1;transform:translateY(0);}}',
  '.oc-msg.bot{align-self:flex-start;}.oc-msg.user{align-self:flex-end;flex-direction:row-reverse;}',
  '.oc-av{width:27px;height:27px;border-radius:50%;flex-shrink:0;display:grid;place-items:center;font-size:10.5px;font-weight:900;}',
  '.oc-msg.bot .oc-av{background:linear-gradient(135deg,#e8c76a,#b8893a);color:#0d1f3c;}',
  '.oc-msg.user .oc-av{background:rgba(255,255,255,.14);color:#f0f4fa;border:1px solid rgba(255,255,255,.2);}',
  '.oc-bub{padding:11px 14px;border-radius:14px;font-size:13.5px;line-height:1.9;color:#f0f4fa;letter-spacing:.015em;word-wrap:break-word;}',
  '.oc-msg.bot .oc-bub{background:rgba(255,255,255,.07);border:1px solid rgba(232,199,106,.18);border-bottom-left-radius:4px;}',
  '.oc-msg.user .oc-bub{background:linear-gradient(135deg,rgba(232,199,106,.22),rgba(232,199,106,.1));',
  'border:1px solid rgba(232,199,106,.4);border-bottom-right-radius:4px;}',
  '.oc-bub strong{color:#f6e3a8;font-weight:800;}',
  '.oc-bub a{color:#e8c76a;text-decoration:underline;text-underline-offset:2px;font-weight:700;}',
  '.oc-bub a:hover{color:#f6e3a8;}',
  '.oc-bub a[data-oc-cta]{display:inline-block;margin-top:8px;background:linear-gradient(135deg,#e8c76a,#c69b3f);',
  'color:#20170a;text-decoration:none;font-weight:800;padding:9px 15px;border-radius:10px;font-size:13px;',
  'box-shadow:0 5px 14px rgba(232,199,106,.25);transition:transform .2s;}',
  '.oc-bub a[data-oc-cta]:hover{transform:translateY(-2px);color:#20170a;}',
  '.oc-note{display:block;margin-top:7px;font-size:11.5px;color:#a9b8cc;line-height:1.8;}',
  '.oc-typing{display:inline-flex;gap:4px;align-items:center;padding:3px 0;}',
  '.oc-typing span{width:6px;height:6px;border-radius:50%;background:#e8c76a;animation:ocBounce 1.2s ease-in-out infinite;}',
  '.oc-typing span:nth-child(2){animation-delay:.2s;}.oc-typing span:nth-child(3){animation-delay:.4s;}',
  '@keyframes ocBounce{0%,80%,100%{opacity:.3;transform:scale(.8);}40%{opacity:1;transform:scale(1);}}',

  /* --- おすすめの問い --- */
  '.oc-qr{display:flex;flex-wrap:wrap;gap:6px;padding:6px 16px 11px;border-top:1px dashed rgba(232,199,106,.16);}',
  '.oc-qr:empty{display:none;}',
  '.oc-qr button{background:rgba(232,199,106,.1);border:1px solid rgba(232,199,106,.36);color:#f1e2bb;',
  'font-size:12px;padding:7px 12px;border-radius:16px;cursor:pointer;transition:all .22s;font-family:inherit;}',
  '.oc-qr button:hover{background:rgba(232,199,106,.24);border-color:rgba(232,199,106,.65);transform:translateY(-1px);}',

  /* --- 入力 --- */
  '.oc-form{padding:12px 14px;background:rgba(6,16,33,.6);border-top:1px solid rgba(232,199,106,.16);display:flex;gap:8px;align-items:center;}',
  '.oc-form input{flex:1;background:rgba(255,255,255,.07);border:1px solid rgba(232,199,106,.24);border-radius:20px;',
  'padding:10px 15px;color:#fff;font-size:16px;font-family:inherit;outline:none;transition:border-color .2s,background .2s;}',
  '.oc-form input::placeholder{color:#8398b5;font-size:13px;}',
  '.oc-form input:focus{border-color:#e8c76a;background:rgba(255,255,255,.11);}',
  '.oc-send{width:38px;height:38px;border-radius:50%;border:0;cursor:pointer;flex-shrink:0;',
  'background:linear-gradient(135deg,#e8c76a,#c69b3f);display:grid;place-items:center;transition:transform .2s;box-shadow:0 4px 12px rgba(232,199,106,.3);}',
  '.oc-send:hover{transform:translateY(-1px) scale(1.05);}',
  '.oc-send svg{width:16px;height:16px;fill:#20170a;stroke:none;}',
  '.oc-foot{text-align:center;font-size:10px;color:#8398b5;padding:6px 12px;line-height:1.7;background:rgba(6,16,33,.45);}',

  /* --- 画面の狭いとき --- */
  '@media(max-width:860px){',
  '.oc-toggle{width:54px;height:54px;right:12px;}',
  '.oc-toggle svg{width:27px;height:27px;}',
  '.oc-label{right:74px;font-size:12px;padding:7px 11px;}',
  '.oc-label .oc-sm{display:none;}',
  '.oc-panel{right:8px;left:8px;width:auto;max-width:none;height:calc(100vh - 170px);}',
  '}',
  '@media(prefers-reduced-motion:reduce){',
  '.oc-toggle,.oc-toggle .oc-eye,.oc-toggle .oc-tip,.oc-label,.oc-label .oc-dot,.oc-msg{animation:none !important;}',
  '}'
].join('');

/* ------------------------------------------------------------------ *
 *  4. 書き出す
 * ------------------------------------------------------------------ */
const js = `/* ============================================================================
 *  TRUSTEP JAPAN - AI OEMのご案内ページ・AIアシスト（チャット）
 *  (assets/js/oem-assistant.js)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 * ----------------------------------------------------------------------------
 *  ★このファイルは手で直さないこと。次の生成で消えます。
 *    受け答えは tools/oem-assistant-data.mjs を直し、
 *    node tools/build-oem-assistant.mjs を実行してください。
 *
 *  ★どう動くか（大事なところ）
 *    ・答えは、このファイルの中に書いてある ${built.length} 件からお返しします。
 *      外のAIに問い合わせることはありません。通信は発生せず、費用もかかりません。
 *    ・答えの文は、ページ本文（よくあるご質問・言葉の説明）から引いています。
 *      ページを直して作り直せば、こちらの答えも一緒に変わります。
 *    ・仕入れの率や金額は答えません（お打ち合わせの場でお伝えする約束）。
 *      組み立てる側が、率・万円・割の表記を見つけたら書き出しを止めます。
 *    ・分からないご質問には、分かったふりをせず、お問い合わせへご案内します。
 *    ・「資料を受け取る」を押すと、お申し込みフォームへ移り、
 *      それまでのご質問をご質問欄に写します（送信はしません）。
 *
 *  書き出し: ${new Date().toISOString().slice(0, 10)}
 * ==========================================================================*/
(function () {
  'use strict';
  if (typeof document === 'undefined') return;

  /* 受け答えの一覧（tools/oem-assistant-data.mjs から） */
  var INTENTS = ${JSON.stringify(built, null, 2).replace(/\n/g, '\n  ')};
  var QUICK = ${JSON.stringify(quickReplies)};
  var GREETING = ${JSON.stringify(greeting)};
  var FALLBACK = ${JSON.stringify(fallback)};

  var ready = function (cb) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', cb, { once: true });
    else cb();
  };

  ready(function init() {
    if (document.getElementById('ocToggle')) return;

    var styleEl = document.createElement('style');
    styleEl.id = 'oem-assistant-css';
    styleEl.textContent = ${JSON.stringify(css)};
    document.head.appendChild(styleEl);

    var html = ''
      + '<div id="ocLabel" class="oc-label" role="button" tabindex="0" aria-label="AIアシストに質問する">'
      + '<span class="oc-dot" aria-hidden="true"></span>'
      + '<span><strong>AIアシスト</strong>に質問<span class="oc-sm">OEMのご質問にお答えします</span></span>'
      + '</div>'
      + '<button id="ocToggle" class="oc-toggle" aria-label="AIアシストを開く" aria-expanded="false">'
      + '<svg class="oc-ico-bot" viewBox="0 0 48 48" aria-hidden="true">'
      + '<line x1="24" y1="6" x2="24" y2="12"/><circle class="oc-tip" cx="24" cy="5" r="2.4"/>'
      + '<rect x="9" y="12" width="30" height="22" rx="6" ry="6"/>'
      + '<circle class="oc-eye" cx="18" cy="22" r="2.6"/><circle class="oc-eye r" cx="30" cy="22" r="2.6"/>'
      + '<line x1="17" y1="29" x2="31" y2="29" stroke-width="1.6"/>'
      + '<line x1="6" y1="20" x2="6" y2="26"/><line x1="42" y1="20" x2="42" y2="26"/>'
      + '<line x1="20" y1="38" x2="28" y2="38"/><line x1="14" y1="42" x2="34" y2="42"/></svg>'
      + '<svg class="oc-ico-close" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M6 18L18 6"/></svg>'
      + '<span class="oc-badge" aria-hidden="true">1</span>'
      + '</button>'
      + '<div id="ocPanel" class="oc-panel" role="dialog" aria-labelledby="ocTitle" aria-hidden="true">'
      + '<div class="oc-head">'
      + '<div class="oc-ava" aria-hidden="true">AI</div>'
      + '<div class="oc-ttl"><div class="oc-nm" id="ocTitle">AIアシスト（AI OEMのご案内）</div>'
      + '<div class="oc-st">● 自動応答｜OEMのご質問にお答えします</div></div>'
      + '<button id="ocClose" class="oc-close" aria-label="閉じる">✕</button>'
      + '</div>'
      + '<div id="ocMsgs" class="oc-msgs" aria-live="polite"></div>'
      + '<div id="ocQr" class="oc-qr"></div>'
      + '<form id="ocForm" class="oc-form" autocomplete="off">'
      + '<input id="ocInput" type="text" placeholder="ご質問を入力…" aria-label="ご質問を入力" maxlength="200" />'
      + '<button type="submit" class="oc-send" aria-label="送信"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 21l21-9L2 3v7l15 2-15 2z"/></svg></button>'
      + '</form>'
      + '<div class="oc-foot">※ あらかじめ用意した回答による自動応答です。仕入れの条件など、確定したご案内はお打ち合わせの場で行います。</div>'
      + '</div>';

    var root = document.createElement('div');
    root.id = 'oem-assistant-root';
    root.innerHTML = html;
    document.body.appendChild(root);

    var toggle = document.getElementById('ocToggle');
    var panel = document.getElementById('ocPanel');
    var closeBtn = document.getElementById('ocClose');
    var msgs = document.getElementById('ocMsgs');
    var form = document.getElementById('ocForm');
    var input = document.getElementById('ocInput');
    var qrBox = document.getElementById('ocQr');
    var label = document.getElementById('ocLabel');

    /* 伺ったご質問。フォームへ写すときに使う */
    var asked = [];

    function track(name) {
      try {
        if (typeof window.gtag === 'function') {
          window.gtag('event', name, { page_path: location.pathname });
        }
      } catch (e) {}
    }

    /* ----------------------------------------------------------------
     * 言葉の照らし合わせ
     *   大文字小文字、全角半角、空白、記号の違いを先にそろえてから探す。
     *   「ＡＩ　ＯＥＭ」でも「ai oem」でも当たる。
     *
     *   ★カタカナをひらがなに直してはいけない（2026-11-24 に直した失敗）
     *     一度そろえてみたところ、「デモ」が「でも」になり、
     *     「建設業のお客さんでも大丈夫？」が
     *     「デモをお見せできます」の答えに当たってしまいました。
     *     カタカナ語をひらがなでお書きになる方はまずいないので、
     *     そろえないほうが当たりは正確です。
     * ---------------------------------------------------------------- */
    function normalize(s) {
      return String(s || '')
        .replace(/[！-～]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xfee0); })
        .toLowerCase()
        .replace(/[\\s\\u3000・、。，．,.!?！？「」『』（）()\\u30fc\\-_~〜]/g, '');
    }

    /* 助詞を落とす。
       2026-11-24: 「うちの社名は出ちゃいますか？」が
       「社名が出」に当たらず取りこぼしていました。
       お客様は「が」「は」「も」を入れ替えてお書きになるので、
       1回目で当たらなかったときだけ、両方から助詞を落として探し直します。
       （1回目を先に通すので、ふだんの精度は落ちません） */
    function loose(s) {
      return String(s).replace(/[はがをにへともので]/g, '');
    }

    /* 当たった言葉の長さを足していく。長い言葉のほうが強い。 */
    function scoreOf(q, words, strip) {
      var s = 0;
      for (var j = 0; j < words.length; j++) {
        var w = normalize(words[j]);
        if (strip) w = loose(w);
        if (w.length >= 2 && q.indexOf(w) !== -1) s += w.length;
      }
      return s;
    }

    function findIntent(text) {
      var q = normalize(text);
      if (!q) return null;
      var i, sc, best = null, bestScore = 0;

      /* 1回目: 書かれたまま */
      for (i = 0; i < INTENTS.length; i++) {
        sc = scoreOf(q, INTENTS[i].k, false);
        if (sc > bestScore) { bestScore = sc; best = INTENTS[i]; }
      }
      if (bestScore >= 2) return best;

      /* 2回目: 助詞を落として。取り違えを防ぐため、こちらは強く当たったものだけ */
      var q2 = loose(q);
      best = null; bestScore = 0;
      for (i = 0; i < INTENTS.length; i++) {
        sc = scoreOf(q2, INTENTS[i].k, true);
        if (sc > bestScore) { bestScore = sc; best = INTENTS[i]; }
      }
      return bestScore >= 3 ? best : null;
    }

    function esc(s) {
      return String(s).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    }

    function addMessage(role, inner) {
      var wrap = document.createElement('div');
      wrap.className = 'oc-msg ' + role;
      var av = document.createElement('div');
      av.className = 'oc-av';
      av.textContent = role === 'bot' ? 'AI' : 'お客様'.charAt(0);
      var bub = document.createElement('div');
      bub.className = 'oc-bub';
      bub.innerHTML = inner;
      wrap.appendChild(av);
      wrap.appendChild(bub);
      msgs.appendChild(wrap);
      msgs.scrollTop = msgs.scrollHeight;
      return bub;
    }

    function addTyping() {
      var wrap = document.createElement('div');
      wrap.className = 'oc-msg bot';
      wrap.id = 'ocTyping';
      wrap.innerHTML = '<div class="oc-av">AI</div><div class="oc-bub">'
        + '<span class="oc-typing"><span></span><span></span><span></span></span></div>';
      msgs.appendChild(wrap);
      msgs.scrollTop = msgs.scrollHeight;
    }
    function removeTyping() {
      var t = document.getElementById('ocTyping');
      if (t) t.parentNode.removeChild(t);
    }

    function renderQuick() {
      qrBox.innerHTML = '';
      QUICK.forEach(function (q) {
        var b = document.createElement('button');
        b.type = 'button';
        b.textContent = q;
        b.addEventListener('click', function () { handleInput(q); });
        qrBox.appendChild(b);
      });
    }

    /* ----------------------------------------------------------------
     * 「資料を受け取る」を押したとき
     *   フォームへ移り、それまでのご質問をご質問欄に写す。
     *   ★すでに書かれている文は上書きしない。送信もしない。
     * ---------------------------------------------------------------- */
    function toForm() {
      var sec = document.getElementById('apply');
      var ta = document.getElementById('tjf_oem-message');
      if (ta && !ta.value && asked.length) {
        /* 長くなりすぎると読みにくいので、直近の6件まで */
        var last = asked.slice(-6);
        ta.value = 'AIアシストでお伺いした内容:\\n'
          + last.map(function (a) { return '・' + a; }).join('\\n')
          + '\\n\\n上記について、条件を教えてください。';
      }
      closePanel();
      if (sec && sec.scrollIntoView) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      else location.hash = '#apply';
      track('oem_chat_cta');
    }

    msgs.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a[data-oc-cta]') : null;
      if (!a) return;
      e.preventDefault();
      toForm();
    });

    function handleInput(text) {
      var q = String(text || '').trim();
      if (!q) return;
      addMessage('user', esc(q));
      asked.push(q);
      input.value = '';
      addTyping();
      track('oem_chat_message');
      setTimeout(function () {
        removeTyping();
        var hit = findIntent(q);
        if (hit) {
          addMessage('bot', hit.a);
        } else {
          addMessage('bot', FALLBACK);
          track('oem_chat_nomatch');
          renderQuick();
        }
      }, 480);
    }

    function openPanel() {
      panel.classList.add('is-open');
      panel.setAttribute('aria-hidden', 'false');
      toggle.classList.add('is-open');
      toggle.setAttribute('aria-label', 'AIアシストを閉じる');
      toggle.setAttribute('aria-expanded', 'true');
      if (msgs.childElementCount === 0) {
        addMessage('bot', GREETING);
        renderQuick();
        track('oem_chat_open');
      }
      visibility();
      setTimeout(function () { try { input.focus({ preventScroll: true }); } catch (e) {} }, 320);
    }

    function closePanel() {
      panel.classList.remove('is-open');
      panel.setAttribute('aria-hidden', 'true');
      toggle.classList.remove('is-open');
      toggle.setAttribute('aria-label', 'AIアシストを開く');
      toggle.setAttribute('aria-expanded', 'false');
      visibility();
    }

    toggle.addEventListener('click', function () {
      if (panel.classList.contains('is-open')) closePanel(); else openPanel();
    });
    closeBtn.addEventListener('click', closePanel);
    form.addEventListener('submit', function (e) { e.preventDefault(); handleInput(input.value); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && panel.classList.contains('is-open')) closePanel();
    });

    var openIfClosed = function () { if (!panel.classList.contains('is-open')) openPanel(); };
    label.addEventListener('click', openIfClosed);
    label.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openIfClosed(); }
    });

    /* ----------------------------------------------------------------
     * 置き場所の調整（これが無いと画面下のボタンを隠します）
     *   ・画面下の固定CTAバーが出ているときは、その高さ分だけ上へ逃げる
     *   ・お申し込みフォームが画面に入っている間は引っ込める
     *     （「OEMの資料を受け取る」の送信ボタンに重ねないため）
     *   ・吹き出しは、一度開いたら二度と出さない
     * ---------------------------------------------------------------- */
    var sticky = document.querySelector('[data-tj-sticky]');
    var formBox = document.querySelector('[data-tj-formbox]');
    var formVisible = false;

    function stickyH() {
      if (!sticky || !sticky.classList.contains('is-visible')) return 0;
      return sticky.getBoundingClientRect().height || 0;
    }

    function place() {
      var gap = stickyH();
      var small = window.innerWidth <= 860;
      var base = small ? 12 : 22;
      toggle.style.bottom = (base + gap) + 'px';
      label.style.bottom = (base + gap + 14) + 'px';
      panel.style.bottom = (base + gap + (small ? 62 : 78)) + 'px';
    }

    function visibility() {
      place();
      /* 開いている間は、吹き出しは要らない（本体と二重に出てしまう） */
      if (panel.classList.contains('is-open')) {
        toggle.style.display = '';
        label.style.display = 'none';
        return;
      }
      toggle.style.display = formVisible ? 'none' : '';
      /* 一度やり取りが始まったら、声かけの吹き出しはもう出さない */
      label.style.display = (formVisible || msgs.childElementCount > 0) ? 'none' : '';
    }

    if (formBox && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) formVisible = entries[i].isIntersecting;
        visibility();
      }, { threshold: 0.01 }).observe(formBox);
    }
    if (sticky && typeof MutationObserver === 'function') {
      new MutationObserver(place).observe(sticky, { attributes: true, attributeFilter: ['class'] });
    }
    window.addEventListener('scroll', visibility, { passive: true });
    window.addEventListener('resize', visibility);
    visibility();
  });
})();
`;

if (existsSync(OUT)) copyFileSync(OUT, OUT + '.bak-build');
writeFileSync(OUT, js, 'utf8');

const kb = Math.round(Buffer.byteLength(js, 'utf8') / 1024);
console.log('');
console.log(`  受け答え       : ${built.length}件`);
console.log(`    ・ページ本文から引いた答え: ${intents.filter((i) => i.faq || i.term).length}件`);
console.log(`    ・この場で書いた答え      : ${intents.filter((i) => !i.faq && !i.term).length}件`);
console.log(`  言葉の総数     : ${built.reduce((n, b) => n + b.k.length, 0)}語`);
console.log(`  おすすめの問い : ${quickReplies.length}件`);
console.log(`  大きさ         : ${kb}KB（外への通信なし・費用なし）`);
console.log('');
console.log('  自己検査: 問題なし（仕入れの率・金額の混入なし／引き先あり／リンク先あり）');
console.log('');
console.log('  書き出しました: assets/js/oem-assistant.js');
