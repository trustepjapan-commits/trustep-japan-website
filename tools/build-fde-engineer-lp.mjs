/**
 * ============================================================================
 *  TRUSTEP JAPAN - AI開発エンジニア（業務委託・FDEパートナー）募集ページを組み立てる
 *  (tools/build-fde-engineer-lp.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  何をするか:
 *    tools/fde-engineer-lp-data.mjs の中身から fde-engineer-lp.html を書き出します。
 *
 *  ★なぜこのページがあるか（2026-12-01 ご指示「urlにvercelを外したい」）
 *    募集の仕組み（ご登録・マイページ・社内管理）は別の置き場で動いていて、
 *    その住所には提供元の会社名が入ります。
 *    お配りする住所を trustep-japan.co.jp にするため、
 *    募集の内容はこのページでお見せし、ご登録の操作だけを仕組み側へお渡しします。
 *    ご登録の入口は fde-entry.html（転送だけのページ）に集めてあるので、
 *    仕組み側に独自の住所が付いたときは、そのページ1枚を直すだけで切り替わります。
 *
 *  使い方:
 *    node tools/build-fde-engineer-lp.mjs
 *
 *  ★見た目は AIシステム開発のご案内（fde-lp.html）から読み出し、
 *    OEM提供・紹介代理店のご案内と共通の部分は tools/lp-shared.mjs を使います。
 *    そのため fde-lp.html の見た目を直して作り直すと、見た目がそろったまま保たれます。
 *
 *  ★書き出したあと、自分で検査します（問題があれば書き出さずに止まります）
 *    ・報酬の金額が混ざっていないか（打診のときにお伝えする約束）
 *    ・ご登録の入口（応募ボタン）の行き先が、実際にこのサイトにあるか
 *    ・応募ボタンが1つも無い状態になっていないか
 *    ・h1が1つか／ページ内の飛び先がそろっているか
 *    ・見た目の読み出しに失敗していないか
 *    ・検索エンジン向けの情報が壊れていないか／タグの開きと閉じが合っているか
 * ============================================================================
 */

import { writeFileSync, copyFileSync, existsSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';
import {
  APPLY_HREF,
  meta,
  hero,
  facts,
  def,
  jobs,
  work,
  cond,
  flow,
  faq,
  read,
  apply
} from './fde-engineer-lp-data.mjs';
import { themeCss, aiNet, sharedCss, revealScript } from './lp-shared.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'fde-engineer-lp.html');
const THEME = themeCss();

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/* 文章中の <b> だけは残したいので、そのまま通す用 */
const raw = (s) => String(s);

/* 応募ボタン。行き先は1か所（データ側の APPLY_HREF）だけで決めます。 */
const applyBtn = (label, kind) =>
  `<a class="btn btn--${kind}" href="${esc(APPLY_HREF)}">${esc(label)}<span class="ar">→</span></a>`;

/* ------------------------------------------------------------------ *
 *  検索エンジンに渡す情報
 *
 *  ★求人情報（JobPosting）はここには入れていません。
 *    同じ募集に対して、募集の仕組み側のページが既に求人情報を出しています。
 *    同じ求人を2か所から出すと、検索側では重複として扱われ、
 *    どちらが採用されるかが分からなくなるためです。
 *    このページを検索の求人枠に出すかどうかは、
 *    どちらを正とするかを決めてから切り替えてください。
 * ------------------------------------------------------------------ */
const ld = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: meta.title,
    description: meta.description,
    url: meta.url,
    publisher: {
      '@type': 'Organization',
      name: 'TRUSTEP JAPAN株式会社',
      url: 'https://trustep-japan.co.jp',
      telephone: '+81-3-6869-5250',
      email: 'info@trustep-japan.co.jp',
      address: {
        '@type': 'PostalAddress',
        postalCode: '102-0074',
        addressRegion: '東京都',
        addressLocality: '千代田区',
        streetAddress: '九段南1-5-6 りそな九段ビル5F',
        addressCountry: 'JP'
      }
    }
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a }
    }))
  },
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'ホーム', item: 'https://trustep-japan.co.jp/' },
      { '@type': 'ListItem', position: 2, name: '採用情報', item: 'https://trustep-japan.co.jp/recruit.html' },
      { '@type': 'ListItem', position: 3, name: meta.crumb, item: meta.url }
    ]
  }
];

/* ------------------------------------------------------------------ *
 *  各区画（部品名は fde-lp.html / fde-partner-lp.html と同じ）
 * ------------------------------------------------------------------ */

/* 1. ファーストビュー */
const secHero = () => `
  <section class="hero" id="top">
    <div class="wrap hero-in hero-in--2col">
      <div class="hero-txt">
        <p class="eyebrow">業務委託 ／ AI開発エンジニアの募集</p>
        <p class="ai-chip"><i aria-hidden="true"></i>AI × 社内エンジニアで開発します</p>
        <h1>${raw(hero.h1)}</h1>
        <p class="hero-sub">${esc(hero.sub)}</p>
        <p class="hero-lead">${esc(hero.lead)}</p>

        <ul class="hero-pts">
${hero.points.map((p) => `          <li><span>${raw(p)}</span></li>`).join('\n')}
        </ul>

        <div class="hero-cta">
          ${applyBtn(hero.cta, 'gold')}
          <a class="btn btn--ghost" href="#jobs">募集職種を見る</a>
        </div>
        <p class="hero-note">${esc(hero.note)}</p>
      </div>

      <div class="hero-panel">
        <p class="hero-panel-h"><i aria-hidden="true"></i>お引き受けいただく仕事</p>
${aiNet()}
        <ul class="hero-panel-facts">
${facts.map((f) => `          <li><b>${esc(f.v)}</b><span>${esc(f.t)}</span></li>`).join('\n')}
        </ul>
      </div>
    </div>
  </section>`;

/* 2. どういう形か（明るい節） */
const secWhat = () => `
  <section class="sec sec--light" id="what">
    <div class="wrap">
      <p class="eyebrow">How it works</p>
      <h2>営業は不要です。案件の獲得は当社が行います</h2>
      <p class="lead">ご登録いただいた方が、お客様を探す必要はありません。</p>

      <!-- ★そのまま引用できる短い定義文。
           AI検索（ChatGPT・Perplexity・Googleのaiによる概要 など）は
           ここを探します。人にとっても「結局どういう形か」が最初に分かります。 -->
      <div class="oem-def">
        <p class="oem-def-h">${esc(def.h)}</p>
        <p class="oem-def-b">${raw(def.b)}</p>
      </div>
    </div>
  </section>`;

/* 3. 募集職種（白い節） */
const secJobs = () => `
  <section class="sec" id="jobs">
    <div class="wrap">
      <p class="eyebrow">Positions</p>
      <h2>${esc(jobs.h2)}</h2>
      <p class="lead">${esc(jobs.lead)}</p>
      <div class="grid grid-3">
${jobs.items
  .map(
    (i) => `        <div class="card">
          <h3>${esc(i.t)}</h3>
          <p><b>${esc(i.s)}</b></p>
          <p>${esc(i.b)}</p>
        </div>`
  )
  .join('\n')}
      </div>
      <div class="sec-cta">
        ${applyBtn(hero.cta, 'navy')}
      </div>
    </div>
  </section>`;

/* 4. 役割の分かれ目（濃紺の節） */
const secWork = () => `
  <section class="sec sec--dark" id="work">
    <div class="wrap">
      <p class="eyebrow eyebrow--gold">Your part</p>
      <h2 class="h2--w">${esc(work.h2)}</h2>
      <p class="lead lead--w">${esc(work.lead)}</p>
      <div class="pt-split">
        <div class="pt-mine">
          <h3>${esc(work.mine.t)}</h3>
          <ul>
${work.mine.items.map((x) => `            <li>${esc(x)}</li>`).join('\n')}
          </ul>
        </div>
        <div class="pt-ours">
          <h3>${esc(work.ours.t)}</h3>
          <ul>
${work.ours.items.map((x) => `            <li>${esc(x)}</li>`).join('\n')}
          </ul>
        </div>
      </div>
      <p class="note note--w">${esc(work.note)}</p>
    </div>
  </section>`;

/* 5. 働き方と手間（白い節） */
const secCond = () => `
  <section class="sec" id="cond">
    <div class="wrap">
      <p class="eyebrow">Conditions</p>
      <h2>${esc(cond.h2)}</h2>
      <p class="lead">${esc(cond.lead)}</p>
      <div class="grid grid-2">
${cond.items
  .map(
    (i) => `        <div class="card">
          <h3>${esc(i.t)}</h3>
          <p>${esc(i.b)}</p>
        </div>`
  )
  .join('\n')}
      </div>
    </div>
  </section>`;

/* 6. 流れ（明るい節） */
const secFlow = () => `
  <section class="sec sec--light" id="flow">
    <div class="wrap">
      <p class="eyebrow">Process</p>
      <h2>${esc(flow.h2)}</h2>
      <ol class="flow">
${flow.steps
  .map(
    (s) => `        <li>
          <span class="n">${esc(s.n)}</span>
          <div>
            <h3>${esc(s.t)}<span class="when">${esc(s.when)}</span></h3>
            <p>${esc(s.b)}</p>
          </div>
        </li>`
  )
  .join('\n')}
      </ol>
    </div>
  </section>`;

/* 7. よくあるご質問（白い節） */
const secFaq = () => `
  <section class="sec" id="faq">
    <div class="wrap wrap--narrow">
      <p class="eyebrow">FAQ</p>
      <h2>よくあるご質問</h2>
      <div class="faq">
${faq
  .map(
    (f) => `        <details>
          <summary>${esc(f.q)}</summary>
          <div class="faq-a"><p>${esc(f.a)}</p></div>
        </details>`
  )
  .join('\n')}
      </div>
    </div>
  </section>`;

/* 8. あわせてご覧いただくページ（明るい節） */
const secRead = () => `
  <section class="sec sec--light" id="read">
    <div class="wrap wrap--narrow">
      <p class="eyebrow">${esc(read.eyebrow)}</p>
      <h2>${esc(read.h2)}</h2>
      <p class="lead">${esc(read.lead)}</p>
      <ul class="oem-read">
${read.items
  .map(
    (x) => `        <li><a href="${esc(x.href)}">
          <span class="t">${esc(x.t)}</span>
          <span class="b">${esc(x.b)}</span>
        </a></li>`
  )
  .join('\n')}
      </ul>
    </div>
  </section>`;

/* 9. ご登録（濃紺の節） */
const secApply = () => `
  <section class="sec sec--dark" id="apply">
    <div class="wrap wrap--narrow">
      <p class="eyebrow eyebrow--gold">Apply</p>
      <h2 class="h2--w">${esc(apply.h2)}</h2>
      <p class="lead lead--w">${esc(apply.lead)}</p>
      <!-- ★この枠（.varies）の中は段落だけを使うこと。
           濃紺の地に合わせた文字色が段落にしか付いていないため、
           箇条書きを入れると、濃紺の上に濃紺の文字が乗って読めなくなる。
           （注意書きの中にタグを書くと、開きと閉じの数を数える検査で
             引っかかるため、ここでは日本語で書いている） -->
      <div class="varies">
        <h3>お約束していること</h3>
${apply.promises.map((p) => `        <p style="margin:0 0 8px">・${esc(p)}</p>`).join('\n')}
      </div>
      <div class="sec-cta">
        ${applyBtn(hero.cta, 'gold')}
      </div>
      <p class="note note--w">
        ご不明な点は、お電話（<a href="tel:0368695250">03-6869-5250</a>／平日 9:00〜18:00）または
        メール（<a href="mailto:info@trustep-japan.co.jp">info@trustep-japan.co.jp</a>）でもお受けします。
      </p>
    </div>
  </section>`;

/* ------------------------------------------------------------------ *
 *  1枚に組み立てる
 * ------------------------------------------------------------------ */
const html = `<!DOCTYPE html>
<html lang="ja">
<head>
<!--
  ============================================================================
   TRUSTEP JAPAN - AI開発エンジニア（業務委託・FDEパートナー）募集ページ
   (fde-engineer-lp.html)
  ----------------------------------------------------------------------------
   ★このファイルは手で直さないこと。次の生成で消えます。
     文章は tools/fde-engineer-lp-data.mjs を直し、
     node tools/build-fde-engineer-lp.mjs を実行してください。
   ★ご登録の入口は fde-entry.html（転送だけのページ）に集めています。
     募集の仕組みの住所が変わったときは、そのページ1枚を直してください。
   ★見た目は fde-lp.html から読み出し、共通の部分は tools/lp-shared.mjs です。
  ----------------------------------------------------------------------------
   本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
   Generated with SoloptiLinkAI (c) SoloptiLink
   著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
   当社のテンプレート等に相当する部分の権利は当社に留保されます。
  ============================================================================
-->
<meta charset="UTF-8" />
<!-- Google Analytics (GA4) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-EX5Q21DV8S"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-EX5Q21DV8S');
</script>
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(meta.title)}</title>
<meta name="description" content="${esc(meta.description)}" />
<meta name="keywords" content="${esc(meta.keywords)}" />
<meta name="robots" content="index, follow, max-image-preview:large" />
<link rel="canonical" href="${meta.url}" />
<meta name="theme-color" content="#0d1f3c" />
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%230d1f3c'/%3E%3Cpath d='M16 20 L48 20 M16 32 L38 32 M16 44 L30 44' stroke='%23e8c76a' stroke-width='4' stroke-linecap='round'/%3E%3Ccircle cx='46' cy='44' r='6' fill='none' stroke='%23e8c76a' stroke-width='3'/%3E%3C/svg%3E" />
<link rel="apple-touch-icon" href="/assets/images/apple-touch-icon.png" />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="TRUSTEP JAPAN株式会社" />
<meta property="og:title" content="${esc(meta.title)}" />
<meta property="og:description" content="${esc(meta.description)}" />
<meta property="og:url" content="${meta.url}" />
<meta property="og:image" content="https://trustep-japan.co.jp/assets/images/og-image.png" />
<meta property="og:locale" content="ja_JP" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;700;900&family=Playfair+Display:wght@700&display=swap" />
<!-- 版番号（?v=…）は公開時に tools/bust-asset-cache.mjs が自動で付けます -->
<link rel="stylesheet" href="/assets/css/industry.css" />
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<style>
    /* ================================================================
       ここから、AIシステム開発のご案内ページ（fde-lp.html）と同じ見た目。
       このページを作り直すたびに、あちらから読み出して入れています。
       ★ここを手で直しても、次の作り直しで消えます。
       ================================================================ */
${THEME.base}
${THEME.chrome}
    /* ================================================================
       ここから、OEM提供・紹介代理店のご案内と共通の見た目（tools/lp-shared.mjs）
       ================================================================ */
${sharedCss}
</style>
<!-- 広告の計測（Meta Pixel）。他の作業でサイト全体に入れているもの。
     ★このページは自動生成なので、ここに置かないと次の生成で消える。 -->
<script src="/assets/js/meta-pixel.js" defer></script>
</head>
<body>

  <!-- パンくず -->
  <nav class="tj-crumbs" aria-label="パンくずリスト">
    <div class="wrap">
      <ol>
        <li><a href="/index.html">ホーム</a></li>
        <li aria-hidden="true">/</li>
        <li><a href="/recruit.html">採用情報</a></li>
        <li aria-hidden="true">/</li>
        <li><span aria-current="page">${esc(meta.crumb)}</span></li>
      </ol>
    </div>
  </nav>

${secHero()}
${secWhat()}
${secJobs()}
${secWork()}
${secCond()}
${secFlow()}
${secFaq()}
${secRead()}
${secApply()}

  <footer class="tj-foot">
    <div class="wrap">
      <p class="tj-foot-name">TRUSTEP JAPAN株式会社</p>
      <p>AIシステム開発・業務システム開発／経営コンサルティング／補助金申請支援／法人向け生成AI研修</p>
      <p>〒102-0074 東京都千代田区九段南1-5-6 りそな九段ビル5F ／ TEL 03-6869-5250 ／ info@trustep-japan.co.jp</p>
      <nav class="tj-foot-links" aria-label="フッターナビゲーション">
        <a href="/index.html">ホーム</a>
        <a href="/services.html">サービス</a>
        <a href="/fde-lp.html">AIシステム開発</a>
        <a href="/fde-oem-lp.html">OEM提供のご案内</a>
        <a href="/fde-partner-lp.html">紹介代理店の募集</a>
        <a href="/recruit.html">採用情報</a>
        <a href="/case-studies.html">導入事例</a>
        <a href="/about.html">会社概要</a>
        <a href="/contact.html">お問い合わせ</a>
        <a href="/privacy-policy.html">プライバシーポリシー</a>
      </nav>
      <p class="tj-foot-c">© TRUSTEP JAPAN Co., Ltd. All Rights Reserved.</p>
    </div>
  </footer>

<script>${revealScript}
</script>
</body>
</html>
`;

/* ------------------------------------------------------------------ *
 *  自己検査
 * ------------------------------------------------------------------ */
const problems = [];

/* ★大事な検査：報酬の金額を出していないか
     （案件ごとに異なるため、打診のときにお伝えする約束）
     見た目の指定まで拾わないよう、読み手の目に入る文字だけを調べる。 */
const visible = html
  .replace(/<style[\s\S]*?<\/style>/g, ' ')
  .replace(/<script[\s\S]*?<\/script>/g, ' ')
  .replace(/<!--[\s\S]*?-->/g, ' ')
  .replace(/<[^>]+>/g, ' ');
const moneyWords = visible.match(/\d+\s*万円|\d+\s*円|\d{1,3}\s*[%％]/g);
if (moneyWords) problems.push(`報酬の金額が出ています: ${[...new Set(moneyWords)].join(' / ')}`);

const count = (re) => (html.match(re) || []).length;
if (count(/<h1[\s>]/g) !== 1) problems.push(`h1が${count(/<h1[\s>]/g)}個あります（1個にすること）`);

/* ★ご登録の入口が消えていないか。
     ここが0になると、読んだ方が応募できないページになる。 */
const applyLinks = count(new RegExp(`href="${APPLY_HREF.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`, 'g'));
if (applyLinks < 2) problems.push(`応募ボタンが${applyLinks}か所しかありません（2か所以上にすること）`);

/* ★提供元の会社名が入った住所を、このページに書いていないか。
     それを消すために作ったページなので、混ざったら止める。 */
if (/vercel\.app/.test(html)) {
  problems.push('vercel.app の住所がページに入っています（fde-entry.html 経由にすること）');
}

/* 見た目が本当に入ったか（読み出しに失敗して空のまま出さないため） */
if (!/--navy-deep:/.test(html)) problems.push('fde-lp.html の色づかいが入っていません');
if (!/@keyframes tjShine/.test(html)) problems.push('fde-lp.html の動きの指定が入っていません');
if (!/@keyframes aiFlow/.test(html)) problems.push('共通の動きの指定が入っていません');

/* ページ内リンクの先があるか */
for (const a of [...new Set([...html.matchAll(/href="(#[a-z][a-z0-9-]*)"/g)].map((m) => m[1]))]) {
  if (!html.includes(`id="${a.slice(1)}"`)) problems.push(`ページ内リンクの先がありません: ${a}`);
}

/* ★サイトの中へのリンクが、実際にこのサイトにあるか。
     ご登録の入口（fde-entry.html）も、ここで一緒に確かめている。 */
for (const h of [...new Set([...html.matchAll(/href="(\/[^"#?]*)"/g)].map((m) => m[1]))]) {
  const rel = h.replace(/^\//, '');
  const cand = h.endsWith('/') ? join(ROOT, rel, 'index.html') : join(ROOT, rel);
  let ok = false;
  try { ok = statSync(cand).isFile(); } catch { ok = false; }
  if (!ok) problems.push(`リンク先がこのサイトにありません: ${h}`);
}

try { JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]); }
catch (e) { problems.push('検索エンジン向けの情報が壊れています: ' + e.message); }

for (const tag of ['section', 'div', 'ul', 'ol', 'table', 'form', 'details']) {
  const o = count(new RegExp(`<${tag}[\\s>]`, 'g'));
  const c = count(new RegExp(`</${tag}>`, 'g'));
  if (o !== c) problems.push(`<${tag}> の開き${o}と閉じ${c}が合いません`);
}
if (!/name="description"/.test(html)) problems.push('説明文がありません');

/* ★不備があるときは書き出さない（壊れたページを公開に出さないため） */
if (problems.length) {
  console.log('');
  console.log('  ★自己検査で問題が見つかりました。書き出していません:');
  problems.forEach((p) => console.log(`    ・${p}`));
  console.log('');
  process.exit(1);
}

if (existsSync(OUT)) copyFileSync(OUT, OUT + '.bak-build');
writeFileSync(OUT, html, 'utf8');

const kb = Math.round(Buffer.byteLength(html, 'utf8') / 1024);
console.log('');
console.log(`  ページの大きさ : ${kb}KB`);
console.log(`  見出し         : h1 ${count(/<h1[\s>]/g)}件 / h2 ${count(/<h2[\s>]/g)}件 / h3 ${count(/<h3[\s>]/g)}件`);
console.log(`  応募ボタン     : ${applyLinks}か所（すべて ${APPLY_HREF}）`);
console.log(`  濃紺の節       : ${count(/class="sec sec--dark"/g)}か所 / 明るい節 ${count(/class="sec sec--light"/g)}か所`);
console.log(`  募集職種       : ${jobs.items.length}職種`);
console.log(`  よくある質問   : ${faq.length}問`);
console.log(`  見た目         : fde-lp.html ＋ tools/lp-shared.mjs`);
console.log(`  構造化データ   : ${ld.map((x) => x['@type']).join(' / ')}`);
console.log('');
console.log('  自己検査: 問題なし');
console.log('');
console.log('  書き出しました: fde-engineer-lp.html');
