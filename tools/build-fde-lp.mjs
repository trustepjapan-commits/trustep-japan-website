/**
 * ============================================================================
 *  TRUSTEP JAPAN - FDE事業LPを組み立てる
 *  (tools/build-fde-lp.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  使い方:
 *    cd ~/Desktop/ホームページ
 *    node tools/build-fde-lp.mjs --dry   # 作った中身を確かめるだけ
 *    node tools/build-fde-lp.mjs         # fde-lp.html を書き出す
 *
 *  文章は tools/fde-lp-data.mjs にあります。言い回しを変えるときはそちらへ。
 *
 *  構成（お客様のご指定どおりの順番）:
 *    1 ファーストビュー（無料デモ・料金・AI業務効率化）
 *    2 よくある業務課題
 *    3 契約前に無料デモを確認できる強み
 *    4 実際に開発できるシステム
 *    5 開発実績
 *    6 料金・開発期間
 *    7 無料相談から契約までの流れ
 *    8 会社の信頼性
 *    9 よくある質問
 *    10 無料デモ問い合わせフォーム
 *
 *  安全のための決まり:
 *    ・書き換える前に控え（.bak-rebuild）を残す
 *    ・フォームの目印は apply（contact にすると締めくくりとぶつかる）
 *    ・相談ボタンの行き先は、すべて同じ目印にそろえる
 * ============================================================================
 */

import { readFileSync, writeFileSync, existsSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';
import {
  meta, hero, problems, demo, systems, cases,
  pricing, flow, company, faq, form, industries, keywords, quiz, doc, movie, whatfde, roi,
  interviews} from './fde-lp-data.mjs';
/* 操作動画の並び順の元。動画の出し順をここにそろえる（2026-11-24） */
import { targets as TARGETS } from './demo-video-targets.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const DRY = process.argv.includes('--dry');
const OUT = join(ROOT, 'fde-lp.html');

/* フォームの目印。contact にはしない（締めくくりの目印とぶつかるため） */
const FORM_ID = 'apply';
const CTA = hero.cta;

const esc = (s) => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

/* 相談ボタン（文言は1か所で決めて、全部同じにする） */
const btn = (cls = 'gold') =>
  `<a class="btn btn--${cls}" href="#${FORM_ID}" data-tj-jump>${esc(CTA)}<span class="ar">→</span></a>`;

/* ------------------------------------------------------------------ *
 *  デモ画面の写し
 *  tools/import-demo-shots.mjs が作った一覧を読みます。
 *  ★ width と height を必ず書く。書かないと、画像が届いた瞬間に
 *    文字が下へずれて、読んでいる人が行を見失う。
 * ------------------------------------------------------------------ */
/* 操作動画の一覧（tools/record-demo-video.mjs が作る） */
let VIDEOS = [];
const vidFile = join(__dirname, 'demo-videos.json');
if (existsSync(vidFile)) VIDEOS = JSON.parse(readFileSync(vidFile, 'utf8'));
else console.log('  注意: tools/demo-videos.json がありません。動画なしで組み立てます。\n');

/* ★2026-11-24 追加（飛田様のご指示「デモを上流のシステムに」）
   画面に出す順番を tools/demo-video-targets.mjs の並びにそろえる。
   なぜ必要か：
     これまでは撮った順（demo-videos.json の並び）で出していたため、
     在庫や請求書といった分かりやすいものが先に並び、
     いちばん見せたい「経営や判断に近い仕組み」が後ろに回っていた。
   並び替えは targets の1か所だけで決まる。
   撮り直しても順番が崩れないよう、ここで必ずそろえ直す。
   ★順番を変えたいときは demo-video-targets.mjs の並びを入れ替えること。
     demo-videos.json は撮影が作るファイルなので、手で並べ替えない。 */
{
  const order = new Map(TARGETS.map((t, i) => [t.id, i]));
  VIDEOS = VIDEOS.slice().sort((a, b) => {
    const ia = order.has(a.id) ? order.get(a.id) : 9999;
    const ib = order.has(b.id) ? order.get(b.id) : 9999;
    return ia - ib;
  });
}

let SHOTS = {};
const shotsFile = join(__dirname, 'demo-shots.json');
if (existsSync(shotsFile)) {
  SHOTS = JSON.parse(readFileSync(shotsFile, 'utf8'));
} else {
  console.log('  注意: tools/demo-shots.json がありません。画像なしで組み立てます。');
  console.log('        先に node tools/import-demo-shots.mjs を実行してください。\n');
}

/* ブラウザの枠で囲って見せる（実際の画面であることが一目で伝わる） */
function shot(key, { frame = true, w = null, cls = '', eager = false } = {}) {
  const s = SHOTS[key];
  if (!s) return '';
  const width = w || s.w;
  const height = Math.round(width * 0.625); /* 元の画像はすべて 16:10 */
  const img = `<img src="${s.file}" alt="${esc(s.alt)}" width="${width}" height="${height}"`
    + ` loading="${eager ? 'eager' : 'lazy'}" decoding="async"${eager ? ' fetchpriority="high"' : ''}>`;
  if (!frame) return cls ? `<div class="${cls}">${img}</div>` : img;
  return `<figure class="shot ${cls}">
          <span class="shot-bar" aria-hidden="true"><i></i><i></i><i></i></span>
          ${img}
        </figure>`;
}

/* ================================================================== *
 *  構造化データ（検索エンジンとAIに、何の会社の何のサービスかを伝える）
 * ================================================================== */
function jsonLd() {
  const org = {
    '@type': 'Organization',
    '@id': 'https://trustep-japan.co.jp/#organization',
    name: 'TRUSTEP JAPAN株式会社',
    alternateName: 'トラステップ ジャパン株式会社',
    url: 'https://trustep-japan.co.jp/',
    email: 'info@trustep-japan.co.jp',
    telephone: '+81-3-6869-5250',
    faxNumber: '+81-3-4216-7051',
    address: {
      '@type': 'PostalAddress',
      postalCode: '102-0074',
      addressCountry: 'JP',
      addressRegion: '東京都',
      addressLocality: '千代田区',
      streetAddress: '九段南1-5-6 りそな九段ビル5F'
    },
    founder: { '@type': 'Person', name: '飛田 昌邦', jobTitle: '代表取締役' },
    areaServed: { '@type': 'Country', name: '日本' },
    knowsAbout: keywords
  };

  const service = {
    '@type': 'Service',
    '@id': meta.url + '#service',
    name: 'AIシステム開発（次世代型FDE）',
    serviceType: 'AIシステム開発・業務システム開発',
    description:
      '中小企業向けのAIシステム開発。ご契約の前に、業務課題をうかがったうえで御社専用のデモシステムを無料で作成し、機能・費用・期間をご提示します。月額30万円（税別）から、初期費用0円、最低契約期間1ヶ月。全国オンライン対応。',
    provider: { '@id': 'https://trustep-japan.co.jp/#organization' },
    areaServed: { '@type': 'Country', name: '日本' },
    audience: { '@type': 'BusinessAudience', name: '中小企業' },
    offers: {
      '@type': 'Offer',
      name: 'AIシステム開発 月額プラン（1ヶ月から）',
      description: '初期費用0円・最低契約期間1ヶ月。ご契約前のデモシステムの作成は無料です。',
      priceCurrency: 'JPY',
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        price: 300000,
        priceCurrency: 'JPY',
        unitText: '月',
        valueAddedTaxIncluded: false
      },
      availability: 'https://schema.org/InStock',
      url: meta.url + '#' + FORM_ID
    },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'FDE支援でお引き受けできる仕事',
      itemListElement: systems.items.map((s) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: s.t, description: s.b }
      })).concat(shigotoOffers)
    }
  };

  const howTo = {
    '@type': 'HowTo',
    '@id': meta.url + '#howto',
    name: '無料デモの相談から契約までの流れ',
    description: flow.lead,
    totalTime: 'P3W',
    estimatedCost: { '@type': 'MonetaryAmount', currency: 'JPY', value: 0 },
    step: flow.steps.map((s, i) => ({
      '@type': 'HowToStep',
      position: i + 1,
      name: s.t,
      text: s.b
    }))
  };

  const faqPage = {
    '@type': 'FAQPage',
    '@id': meta.url + '#faq',
    inLanguage: 'ja',
    mainEntity: faq.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a }
    }))
  };

  const crumb = {
    '@type': 'BreadcrumbList',
    '@id': meta.url + '#breadcrumb',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'ホーム', item: 'https://trustep-japan.co.jp/' },
      { '@type': 'ListItem', position: 2, name: 'サービス', item: 'https://trustep-japan.co.jp/services.html' },
      { '@type': 'ListItem', position: 3, name: 'AIシステム開発（次世代型FDE）', item: meta.url }
    ]
  };

  const page = {
    '@type': 'WebPage',
    '@id': meta.url + '#webpage',
    url: meta.url,
    name: meta.title,
    description: meta.description,
    inLanguage: 'ja',
    isPartOf: { '@id': 'https://trustep-japan.co.jp/#organization' },
    dateModified: meta.updated,
    breadcrumb: { '@id': meta.url + '#breadcrumb' }
  };

  return JSON.stringify(
    { '@context': 'https://schema.org', '@graph': [org, service, howTo, faqPage, crumb, page] },
    null, 2
  );
}

/* ================================================================== *
 *  各セクション
 * ================================================================== */

/* 何も映らない1ピクセルの画像。
   画面が狭いときに背景の画面を読み込ませないために使う（picture の既定値）。 */
const BLANK_PX = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

function secHero() {
  return `
  <!-- ============ 1. ファーストビュー ============ -->
  <section class="hero" id="top">
    <!-- 背景は、実際に納めた画面を右側に置いている。
         ★図形だけの抽象的な背景は「どこかで見た自動生成の絵」に見えるため使わない。
         ★薄くして全面に敷かないこと。濃紺の上に白が透けて灰色の面になる。
         　灰色こそが「自動生成の絵」に見える原因だった（2026-11-20 ご指摘）。
         ★飾りなので読み上げには出さない（aria-hidden）。
         ★picture で幅981px以上のときだけ読み込む。
         　スマホでは置き場所が無く隠しているので、読み込ませない（約77KBの節約）。
         　loading="lazy" では隠していても読み込まれてしまうため、この書き方にしている。 -->
    <div class="hero-art" aria-hidden="true">
      <div class="ha ha1"><span class="ha-bar"><i></i><i></i><i></i></span><picture><source media="(min-width:981px)" srcset="/assets/images/demo/demo-kensetsu-dashboard.webp"><img src="${BLANK_PX}" alt="" data-deco width="1280" height="800" decoding="async" fetchpriority="low"></picture></div>
      <div class="ha ha2"><span class="ha-bar"><i></i><i></i><i></i></span><picture><source media="(min-width:981px)" srcset="/assets/images/demo/demo-zumen-takeoff.webp"><img src="${BLANK_PX}" alt="" data-deco width="1280" height="800" decoding="async" fetchpriority="low"></picture></div>
    </div>
    <div class="wrap hero-in">
      <p class="eyebrow">${esc(hero.eyebrow)}</p>
      <h1>${hero.h1}</h1>
      <p class="hero-sub">${esc(hero.sub)}</p>
      <p class="hero-lead">${esc(hero.lead)}</p>

      <ul class="hero-badges">
${hero.badges.map((b) => `        <li><b>${esc(b.big)}</b><span>${esc(b.small)}</span></li>`).join('\n')}
      </ul>

      <!-- ★2026-11-24 追加：最初の画面から費用対効果へ。
           箱を5つにすると2×2の並びが崩れるため、1行のリンクにしてある。 -->
      <div class="hero-roi">
        <p class="hero-roi-l">${hero.roiLink.leadHtml}</p>
        <a class="hero-roi-a" href="${esc(hero.roiLink.href)}">${esc(hero.roiLink.label)}<span class="ar">→</span></a>
      </div>

      <div class="hero-cta">
        ${btn('gold')}
        <a class="btn btn--ghost" href="tel:0368695250">☎ 03-6869-5250</a>
      </div>
      <p class="hero-note">${esc(hero.ctaNote)}</p>
    </div>

    <!-- 最初の画面で「本物のデモがある」ことを見せる -->
    <div class="hero-shot">
      <p class="hero-shot-tag">契約前にお見せしている実際の画面</p>
      ${shot('demo-kensetsu-dashboard', { w: 1100, eager: true })}
    </div>
  </section>`;
}

/* ブランド動画（2026-11-11 追加）
   ★自動で再生しない。音声が入っているため、勝手に鳴ると不快になる。
   ★押されるまで1バイトも読み込まない。
     src を最初から書かず、再生ボタンを押したときに入れている。
     62秒で3.2MBあるので、見ない方に読ませると表示が重くなる。 */
function secMovie() {
  return `
  <!-- ============ ブランド動画 ============ -->
  <section class="sec sec--light" id="movie">
    <div class="wrap wrap--narrow">
      <p class="eyebrow">Movie</p>
      <h2>${movie.h2}</h2>
      <p class="lead">${esc(movie.lead)}</p>
      <div class="movie tj-rv" data-tj-movie>
        <video data-tj-src="${movie.file}" poster="${movie.poster}"
          width="1280" height="720" playsinline preload="none"
          aria-label="${esc(movie.alt)}"></video>
        <button type="button" class="movie-play" data-tj-movie-play aria-label="動画を再生する（約${movie.sec}秒・音が出ます）">
          <span class="tri" aria-hidden="true"></span>
          <span class="txt">再生する<small>約${movie.sec}秒・音が出ます</small></span>
        </button>
      </div>
      <p class="movie-note">${esc(movie.note)}</p>
      <div class="sec-cta">${btn('gold')}</div>
    </div>
  </section>`;
}

/* ------------------------------------------------------------------ *
 *  FDE支援とは
 *  ★2026-11-11 追加。題名・見出しに「FDE」が無く、
 *    検索から「FDEのページ」に見えていなかったため。
 *    訪問者にとっても、言葉の説明として要る。
 * ------------------------------------------------------------------ */
function secWhatFde() {
  return `
  <!-- ============ 1.5 FDE支援とは ============ -->
  <section class="sec sec--light" id="what-fde">
    <div class="wrap">
      <p class="eyebrow">${esc(whatfde.eyebrow)}</p>
      <h2>${esc(whatfde.h2)}</h2>
      <p class="lead">${esc(whatfde.lead)}</p>
      <div class="grid grid-2">
${whatfde.rows.map((r) => `        <div class="card">
          <h3>${esc(r.t)}</h3>
          <p>${esc(r.b)}</p>
        </div>`).join('\n')}
      </div>
      <p class="lead" style="margin-top:26px;text-align:center;font-size:.95rem">${esc(whatfde.note)}<br>
        <a href="${esc(whatfde.linkHref)}" style="color:var(--gold-ink);text-decoration:underline;text-underline-offset:3px">${esc(whatfde.linkText)}</a>
        <br>
        <a href="${esc(whatfde.link2Href)}" style="color:var(--gold-ink);text-decoration:underline;text-underline-offset:3px">${esc(whatfde.link2Text)}</a>
      </p>
    </div>
  </section>`;
}

function secProblems() {
  return `
  <!-- ============ 2. よくある業務課題 ============ -->
  <section class="sec sec--light" id="problems">
    <div class="wrap">
      <p class="eyebrow">Issues</p>
      <h2>${esc(problems.h2)}</h2>
      <p class="lead">${esc(problems.lead)}</p>
      <div class="grid grid-3">
${problems.items.map((p) => `        <div class="card">
          <h3>${esc(p.t)}</h3>
          <p>${esc(p.b)}</p>
        </div>`).join('\n')}
      </div>
      <div class="sec-cta">${btn('navy')}</div>
    </div>
  </section>`;
}

function secDemo() {
  const rows = demo.compare.map((r, i) => {
    const tag = i === 0 ? 'th' : 'td';
    const cells = r.map((c, j) => {
      if (i === 0) return `<th scope="col"${j === 2 ? ' class="hl"' : ''}>${esc(c)}</th>`;
      if (j === 0) return `<th scope="row">${esc(c)}</th>`;
      return `<${tag}${j === 2 ? ' class="hl"' : ''}>${esc(c)}</${tag}>`;
    }).join('');
    return `          <tr>${cells}</tr>`;
  }).join('\n');

  return `
  <!-- ============ 3. 契約前に無料デモを確認できる強み（このページの核） ============ -->
  <section class="sec sec--dark" id="demo">
    <div class="wrap">
      <p class="eyebrow eyebrow--gold">Free Demo</p>
      <h2 class="h2--w">${esc(demo.h2)}</h2>
      <p class="lead lead--w">${esc(demo.lead)}</p>

      <ol class="steps">
${demo.steps.map((s) => `        <li>
          <span class="n">${esc(s.n)}</span>
          <h3>${esc(s.t)}</h3>
          <p>${esc(s.b)}</p>
        </li>`).join('\n')}
      </ol>

      <div class="know">
        <h3>${esc(demo.knowTitle)}</h3>
        <ul>
${demo.know.map((k) => `          <li>${esc(k)}</li>`).join('\n')}
        </ul>
      </div>

      <!-- 操作の様子（実際にデモへログインして撮ったもの）。
           業種の違う動画を、ボタンで切り替えて見せる。 -->
${VIDEOS.length ? `<div class="vid" data-tj-videos>
        <p class="vid-tag">実際のデモを操作している画面（音は出ません）</p>
        <!-- ★2026-11-24 追加：並びの意味を一言で伝える。
             順番は tools/demo-video-targets.mjs で決まる。
             前のほうほど、経営の判断やAIに近い仕組みを置いている。 -->
        <p class="vid-order">前にあるものほど、<b>経営の判断に近い仕組み・AIを使った仕組み</b>です。うしろへ行くほど、入力と集計が中心のものになります。</p>
        <div class="vid-tabs" role="tablist" aria-label="見たいデモを選ぶ">
${VIDEOS.map((v, i) => `          <button type="button" role="tab" id="vt-${v.id}" aria-controls="vp-${v.id}" aria-selected="${i === 0}" data-tj-vtab="${v.id}">${esc(v.industry)}<span>${esc(v.label)}</span></button>`).join('\n')}
        </div>
${VIDEOS.map((v, i) => `        <div class="vid-panel" id="vp-${v.id}" role="tabpanel" aria-labelledby="vt-${v.id}"${i === 0 ? '' : ' hidden'}>
          <figure class="shot">
            <span class="shot-bar" aria-hidden="true"><i></i><i></i><i></i></span>
            <!-- ★表紙(poster)は、最初に見えている1本だけに入れる。
                 全部に入れると、ブラウザが隠れている分まで先に読み込み、
                 表紙だけで350KBほど余計に通信していた（実測）。
                 残りは切り替えたときに入れる。 -->
            <video data-tj-video="${v.video}" ${i === 0 ? `poster="${v.poster}"` : `data-tj-poster="${v.poster}"`} width="1120" height="700"
              muted loop playsinline preload="none" aria-label="${esc(v.alt)}"></video>
          </figure>
          <p class="vid-note">${esc(v.caption)}<span class="vid-sec">${v.sec}秒</span></p>
        </div>`).join('\n')}
      </div>` : ''}

      <!-- 実際のデモ画面を並べる（このページで一番見せたいところ） -->
      <h3 class="cmp-h">${esc(demo.galleryTitle)}</h3>
      <p class="lead lead--w" style="margin-bottom:26px">${esc(demo.galleryLead)}</p>
      <div class="gal">
${demo.gallery.map((g) => `        <figure class="gal-item">
          ${shot(g.img, { frame: true, w: 1100 })}
          <figcaption>
            <h4>${esc(g.t)}</h4>
            <p>${esc(g.b)}</p>
          </figcaption>
        </figure>`).join('\n')}
      </div>

      <h3 class="cmp-h">${esc(demo.compareTitle)}</h3>
      <div class="tbl-wrap">
        <table class="cmp">
          <caption class="sr-only">一般的なシステム開発とTRUSTEPのFDEの比較</caption>
${rows}
        </table>
      </div>

      <div class="sec-cta">${btn('gold')}</div>
    </div>
  </section>`;
}

/* 案内ページ（FDE支援の下にぶら下がるページ）。上の一覧と同じ順番 */
var shigotoOffers = [
  {
    "@type": "Offer",
    "itemOffered": {
      "@type": "Service",
      "name": "エクセル管理のシステム化",
      "description": "いまの表を、みんなで同時に使える画面に。",
      "url": "https://trustep-japan.co.jp/excel-system-ka.html"
    }
  },
  {
    "@type": "Offer",
    "itemOffered": {
      "@type": "Service",
      "name": "見積書・請求書の自動化",
      "description": "一度の入力で、見積書から請求書まで。",
      "url": "https://trustep-japan.co.jp/mitsumori-seikyu-jidoka.html"
    }
  },
  {
    "@type": "Offer",
    "itemOffered": {
      "@type": "Service",
      "name": "受注管理システムの開発",
      "description": "電話・FAX・メールの注文を、1つの画面に。",
      "url": "https://trustep-japan.co.jp/juchu-zaiko.html"
    }
  },
  {
    "@type": "Offer",
    "itemOffered": {
      "@type": "Service",
      "name": "営業管理システムの構築",
      "description": "担当が休んでも、続きから動ける一覧に。",
      "url": "https://trustep-japan.co.jp/eigyo-kanri.html"
    }
  },
  {
    "@type": "Offer",
    "itemOffered": {
      "@type": "Service",
      "name": "社内AIの構築",
      "description": "就業規則や手順書をもとに、出どころのページつきで答えます。",
      "url": "https://trustep-japan.co.jp/shanai-ai-kouchiku.html"
    }
  },
  {
    "@type": "Offer",
    "itemOffered": {
      "@type": "Service",
      "name": "システムの引き継ぎ・改修",
      "description": "作った会社に頼めなくなったシステムを、調べて直します。",
      "url": "https://trustep-japan.co.jp/system-hikitsugi.html"
    }
  },
  {
    "@type": "Offer",
    "itemOffered": {
      "@type": "Service",
      "name": "ホームページ制作・LP制作",
      "description": "会社サイトは15万円〜。届いた問い合わせの管理にもつなげられます。",
      "url": "https://trustep-japan.co.jp/homepage-seisaku.html"
    }
  },
  {
    "@type": "Offer",
    "itemOffered": {
      "@type": "Service",
      "name": "AI動画制作",
      "description": "撮影なしで、会社紹介・採用・サービス紹介の動画を作ります。",
      "url": "https://trustep-japan.co.jp/ai-douga-seisaku.html"
    }
  },
  {
    "@type": "Offer",
    "itemOffered": {
      "@type": "Service",
      "name": "社外Web担当",
      "description": "ホームページの更新・点検・改善を、毎月お引き受けします。",
      "url": "https://trustep-japan.co.jp/shagai-web-tantou.html"
    }
  },
  {
    "@type": "Offer",
    "itemOffered": {
      "@type": "Service",
      "name": "AI検索対策",
      "description": "ChatGPTやGeminiに御社が出るかを調べ、直す順番をお渡しします。",
      "url": "https://trustep-japan.co.jp/ai-kensaku-taisaku.html"
    }
  },
  {
    "@type": "Offer",
    "itemOffered": {
      "@type": "Service",
      "name": "点検アプリの開発",
      "description": "現場で値と写真を入れると、報告書がその場で仕上がります。",
      "url": "https://trustep-japan.co.jp/tenken-app.html"
    }
  },
  {
    "@type": "Offer",
    "itemOffered": {
      "@type": "Service",
      "name": "工事原価管理システムの開発",
      "description": "請求書を待たずに、工事が終わる前に残る額が分かります。",
      "url": "https://trustep-japan.co.jp/koji-genka.html"
    }
  },
  {
    "@type": "Offer",
    "itemOffered": {
      "@type": "Service",
      "name": "配車システムの構築",
      "description": "組んだその場で、拘束時間の無理と日報の下書きが出ます。",
      "url": "https://trustep-japan.co.jp/haisha-system.html"
    }
  },
  {
    "@type": "Offer",
    "itemOffered": {
      "@type": "Service",
      "name": "全国対応のシステム開発",
      "description": "近くに頼める会社がない方へ。相談から使い方の説明まで、オンラインで進めます。",
      "url": "https://trustep-japan.co.jp/zenkoku.html"
    }
  },
  {
    "@type": "Offer",
    "itemOffered": {
      "@type": "Service",
      "name": "省力化補助金でシステム開発",
      "description": "補助金の支援から、本格的な開発、社内への定着まで、窓口は1つです。",
      "url": "https://trustep-japan.co.jp/shoryokuka-hojokin.html"
    }
  },
  {
    "@type": "Offer",
    "itemOffered": {
      "@type": "Service",
      "name": "中小企業のAX支援",
      "description": "2027年の補助金に備えて、AIの導入から定着まで続けます。1つの業務なら10万円〜。",
      "url": "https://trustep-japan.co.jp/ax-shien.html"
    }
  },
  {
    "@type": "Offer",
    "itemOffered": {
      "@type": "Service",
      "name": "AIコンサル・AI顧問",
      "description": "使いどころを決めるところから、動く形にするところまで。助言だけで終わらせません。",
      "url": "https://trustep-japan.co.jp/ai-komon.html"
    }
  },
  {
    "@type": "Offer",
    "itemOffered": {
      "@type": "Service",
      "name": "AI業務改善",
      "description": "どの作業に月何時間かけているかを先に数え、効く場所だけを動く仕組みにします。",
      "url": "https://trustep-japan.co.jp/ai-gyomu-kaizen.html"
    }
  },
  {
    "@type": "Offer",
    "itemOffered": {
      "@type": "Service",
      "name": "AI新規事業",
      "description": "小さく試す工程を先に置き、構想の整理から売り方まで一緒に見ます。",
      "url": "https://trustep-japan.co.jp/ai-shinki-jigyo.html"
    }
  }
];

function secShigoto() {
  return `
  <!-- ============ FDE支援でお引き受けできる仕事 ============ -->
  <!-- ★2026-12-24 追加：各案内ページの親は、このページです（サービス一覧とトップには載せない。飛田様のご指示）。
       ページを増やすときは、下の一覧に1行足してください。リンクの文字の名前は消さないこと（tools/check-seo.mjs が見張っています）。 -->
  <section class="sec sec--light" id="shigoto">
    <div class="wrap">
      <p class="eyebrow">What We Do</p>
      <h2>FDE支援で、ここまでお引き受けできます。</h2>
      <p class="lead">どこから始めても、現場で使われるようになるまで当社が見ます。気になるものから、料金と進め方をご覧ください。</p>
      <div class="sg-grid">
        <div class="sg-col sg-col--wide">
          <h3>何から始めるか、一緒に決めたい</h3>
          <ul>
          <li><a href="/ai-komon.html"><b>AIコンサル・AI顧問</b><em>月30万円〜</em><span>使いどころを決めるところから、動く形にするところまで。助言だけで終わらせません。</span></a></li>
          <li><a href="/ai-gyomu-kaizen.html"><b>AI業務改善</b><em>月30万円〜</em><span>どの作業に月何時間かけているかを先に数え、効く場所だけを動く仕組みにします。</span></a></li>
          <li><a href="/ai-shinki-jigyo.html"><b>AI新規事業</b><em>月30万円〜</em><span>小さく試す工程を先に置き、構想の整理から売り方まで一緒に見ます。</span></a></li>
          <li><a href="/shoryokuka-hojokin.html"><b>省力化補助金でシステム開発</b><em>補助金の活用</em><span>補助金の支援から、本格的な開発、社内への定着まで、窓口は1つです。</span></a></li>
          <li><a href="/zenkoku.html"><b>全国対応のシステム開発</b><em>10万円〜</em><span>近くに頼める会社がない方へ。相談から使い方の説明まで、オンラインで進めます。</span></a></li>
          <li><a href="/system-iraisho.html"><b>システム開発の依頼書を作る</b><em>無料</em><span>何を頼むか決まっていない方へ。8つの質問で、開発会社に渡せる依頼書（RFP）ができます。</span></a></li>
          </ul>
        </div>
        <div class="sg-col">
          <h3>毎日の事務を、楽にしたい</h3>
          <ul>
          <li><a href="/excel-system-ka.html"><b>エクセル管理のシステム化</b><em>10万円〜</em><span>いまの表を、みんなで同時に使える画面に。</span></a></li>
          <li><a href="/mitsumori-seikyu-jidoka.html"><b>見積書・請求書の自動化</b><em>10万円〜</em><span>一度の入力で、見積書から請求書まで。</span></a></li>
          <li><a href="/juchu-zaiko.html"><b>受注管理システムの開発</b><em>10万円〜</em><span>電話・FAX・メールの注文を、1つの画面に。</span></a></li>
          <li><a href="/tenken-app.html"><b>点検アプリの開発</b><em>10万円〜</em><span>現場で値と写真を入れると、報告書がその場で仕上がります。</span></a></li>
          <li><a href="/haisha-system.html"><b>配車システムの構築</b><em>10万円〜</em><span>組んだその場で、拘束時間の無理と日報の下書きが出ます。</span></a></li>
          </ul>
        </div>
        <div class="sg-col">
          <h3>会社の情報を、使える形にしたい</h3>
          <ul>
          <li><a href="/eigyo-kanri.html"><b>営業管理システムの構築</b><em>10万円〜</em><span>担当が休んでも、続きから動ける一覧に。</span></a></li>
          <li><a href="/koji-genka.html"><b>工事原価管理システムの開発</b><em>10万円〜</em><span>請求書を待たずに、工事が終わる前に残る額が分かります。</span></a></li>
          <li><a href="/shanai-ai-kouchiku.html"><b>社内AIの構築</b><em>月30万円〜</em><span>就業規則や手順書をもとに、出どころのページつきで答えます。</span></a></li>
          <li><a href="/ax-shien.html"><b>中小企業のAX支援</b><em>月30万円〜</em><span>2027年の補助金に備えて、AIの導入から定着まで続けます。1つの業務なら10万円〜。</span></a></li>
          <li><a href="/system-hikitsugi.html"><b>システムの引き継ぎ・改修</b><em>10万円〜</em><span>作った会社に頼めなくなったシステムを、調べて直します。</span></a></li>
          </ul>
        </div>
        <div class="sg-col">
          <h3>お客様に、見つけてもらいたい</h3>
          <ul>
          <li><a href="/homepage-seisaku.html"><b>ホームページ制作・LP制作</b><em>LP10万円〜</em><span>会社サイトは15万円〜。届いた問い合わせの管理にもつなげられます。</span></a></li>
          <li><a href="/ai-douga-seisaku.html"><b>AI動画制作</b><em>5万円〜</em><span>撮影なしで、会社紹介・採用・サービス紹介の動画を作ります。</span></a></li>
          <li><a href="/shagai-web-tantou.html"><b>社外Web担当</b><em>月5万円〜</em><span>ホームページの更新・点検・改善を、毎月お引き受けします。</span></a></li>
          <li><a href="/ai-kensaku-taisaku.html"><b>AI検索対策</b><em>診断5万円〜</em><span>ChatGPTやGeminiに御社が出るかを調べ、直す順番をお渡しします。</span></a></li>
          </ul>
        </div>
      </div>
      <p class="note">料金はすべて税別です。1つだけのご依頼も、FDE支援（月額30万円〜）でまとめてのご依頼もお受けします。</p>
    </div>
  </section>
  <style>
  .sg-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px;align-items:start}
  .sg-col{background:#fff;border:1px solid var(--line);border-radius:14px;padding:22px 22px 8px}
  .sg-col h3{margin:0;padding-bottom:12px;border-bottom:2px solid var(--navy);color:var(--navy)}
  .sg-col ul{list-style:none;margin:0;padding:0}
  .sg-col li+li{border-top:1px solid var(--line)}
  .sg-col a{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:10px;row-gap:3px;padding:15px 0;color:var(--txt);text-decoration:none}
  .sg-col b{font-size:15.5px;line-height:1.55;font-weight:800;text-decoration:underline;text-decoration-color:rgba(26,47,94,.28);text-underline-offset:4px}
  .sg-col em{font-style:normal;font-size:13px;line-height:1.85;font-weight:700;color:var(--gold-ink);white-space:nowrap}
  .sg-col span{grid-column:1/-1;font-size:13.5px;line-height:1.7;color:var(--muted);text-wrap:pretty}
  .sg-col a:hover b{color:var(--navy);text-decoration-color:currentColor}
  .sg-col a:focus-visible{outline:2px solid var(--navy);outline-offset:3px;border-radius:4px}
  .sg-col--wide{grid-column:1/-1}
  .sg-col--wide ul{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));column-gap:28px}
  .sg-col--wide li+li{border-top:0}
  @media(max-width:900px){.sg-grid{grid-template-columns:1fr;gap:16px}}
  @media(max-width:900px){.sg-col--wide ul{grid-template-columns:1fr}.sg-col--wide li+li{border-top:1px solid var(--line)}}
  </style>
`;
}

function secSystems() {
  return `
  <!-- ============ 4. 実際に開発できるシステム ============ -->
  <section class="sec" id="systems">
    <div class="wrap">
      <p class="eyebrow">What We Build</p>
      <h2>${esc(systems.h2)}</h2>
      <p class="lead">${esc(systems.lead)}</p>
      <div class="grid grid-4">
${systems.items.map((s) => `        <div class="card card--shot">
          ${shot(s.img, { frame: false, cls: 'card-img' })}
          <div class="card-b">
            <span class="ic" aria-hidden="true">${s.icon}</span>
            <h3>${esc(s.t)}</h3>
            <p>${esc(s.b)}</p>
          </div>
        </div>`).join('\n')}
      </div>
      <div class="sec-cta">${btn('navy')}</div>
    </div>
  </section>`;
}

function secCases() {
  return `
  <!-- ============ 5. 開発実績 ============ -->
  <section class="sec sec--light" id="cases">
    <div class="wrap">
      <p class="eyebrow">Works</p>
      <h2>${esc(cases.h2)}</h2>
      <p class="lead">${esc(cases.lead)}</p>
      <div class="grid grid-3">
${cases.items.map((c) => `        <article class="case">
          ${shot(c.img, { frame: false, cls: 'case-img' })}
          <p class="case-ind">${esc(c.industry)}</p>
          <h3>${esc(c.name)}</h3>
          <p class="case-client">${esc(c.client)}</p>
          <p class="case-b">${esc(c.b)}</p>
${(c.detail || []).length ? `          <ul class="case-d">
${c.detail.map((d) => `            <li>${esc(d)}</li>`).join('\n')}
          </ul>` : ''}
          <dl class="case-n">
            <div><dt>画面数</dt><dd>${esc(c.screens)}</dd></div>
            <div><dt>一般的な開発なら</dt><dd>${esc(c.typical)}</dd></div>
            <div><dt>当社の納品期間</dt><dd class="hl">${esc(c.ours)}</dd></div>
          </dl>
        </article>`).join('\n')}
      </div>
      <p class="note">${esc(cases.note)}</p>

      <!-- ★2026-11-24 追加：作れるものの幅。
           納品実績は3件しか書けないため、「この程度のものしか作れない」
           と見えていた。実際に動くデモ10種類を、実績とは分けて並べる。
           ★ここは納品実績ではない。見出しでもはっきり分けること。 -->
      <div class="more-w">
        <h3 class="more-h">${esc(cases.moreTitle)}</h3>
        <p class="more-lead">${esc(cases.moreLead)}</p>
        <div class="more-g">
${cases.more.map((m) => `          <a class="more-c" href="${esc(m.href)}">
            <span class="more-ind">${esc(m.industry)}</span>
            <span class="more-n">${esc(m.name)}</span>
            <span class="more-f">${esc(m.flow)}</span>
          </a>`).join('\n')}
        </div>
        <p class="note">${esc(cases.moreNote)}</p>
      </div>
    </div>
  </section>`;
}

// ★2026-12-09 追加：導入企業インタビュー。中身は fde-lp-data.mjs の interviews。
//   事例を足すときは data 側の items に { } を足すだけ。ここは触らなくてよい。
//   お客様の言葉は「」の中だけ。地の文を発言として書かないこと。
function secVoice() {
  const items = (interviews.items || []).map((it, i) => `
      <details class="iv"${i === 0 ? ' open' : ''}>
        <summary class="iv-head">
          <div class="iv-id">
            <p class="iv-ind">${esc(it.ind)}</p>
            <h3 class="iv-co">${esc(it.co)}</h3>
            <dl class="iv-facts">
${it.facts.map(([k, v]) => `              <div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('\n')}
            </dl>
          </div>
          <div class="iv-say">
            <p class="iv-pull">${it.pull.map(esc).join('<br>')}</p>
            <p class="iv-src">${esc(it.pullSrc)}</p>
            <span class="iv-tog" aria-hidden="true"></span>
          </div>
        </summary>

        <div class="iv-body">
          <div class="iv-ctx">
${it.ctx.map((c) => `            <p>${c.lead ? `<b>${esc(c.lead)}</b>` : ''}${esc(c.text)}</p>`).join('\n')}
          </div>
${it.qa.map((q, n) => `
          <div class="qa${n === 0 ? ' qa--first' : ''}">
            <p class="qa-q">${esc(q.q)}</p>
            <p class="qa-a">${esc(q.a)}</p>
            <p class="qa-note">${esc(q.note)}</p>${q.list ? `
            <ul class="qa-list">
${q.list.map((l) => `              <li>${esc(l)}</li>`).join('\n')}
            </ul>` : ''}
          </div>`).join('\n')}
        </div>

        <footer class="iv-foot">
          <h3>${esc(it.sumTitle)}</h3>
          <table class="iv-sum">
            <tbody>
${it.sum.map(([k, v]) => `              <tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('\n')}
            </tbody>
          </table>
        </footer>
      </details>`).join('\n');

  return `
  <!-- ============ 5b. 導入企業インタビュー（2026-12-09 追加）============ -->
  <section class="sec" id="voice">
    <div class="wrap">
      <p class="eyebrow">${esc(interviews.eyebrow)}</p>
      <h2>${esc(interviews.h2)}</h2>
      <p class="lead">${esc(interviews.lead)}</p>
${items}

      <p class="note">${esc(interviews.note)}</p>

      <div class="sec-cta"><a class="btn btn--gold" href="#apply" data-tj-jump>御社専用の無料デモを相談する<span class="ar">→</span></a></div>
    </div>
  </section>`;
}

function secPricing() {
  return `
  <!-- ============ 6. 料金・開発期間 ============ -->
  <section class="sec sec--dark" id="price">
    <div class="wrap">
      <p class="eyebrow eyebrow--gold">Price</p>
      <h2 class="h2--w">${esc(pricing.h2)}</h2>
      <p class="lead lead--w">${esc(pricing.lead)}</p>

      <div class="price-main">
        <p class="price-v">月額 <span data-tj-count="30" data-tj-suffix="万円">30万円</span><small>${esc(pricing.main.tax)}</small></p>
        <p class="price-u">${esc(pricing.main.unit)}</p>
      </div>

      <div class="grid grid-4 price-pts">
${pricing.points.map((p) => `        <div class="ppt">
          <p class="ppt-t">${esc(p.t)}</p>
          <p class="ppt-v">${esc(p.v)}</p>
          <p class="ppt-b">${esc(p.b)}</p>
        </div>`).join('\n')}
      </div>

      <h3 class="cmp-h">${esc(pricing.whatTitle)}</h3>
      <div class="what">
${pricing.what.map((w) => `        <div class="what-row">
          <p class="what-t">${esc(w.t)}</p>
          <p class="what-b">${esc(w.b)}</p>
        </div>`).join('\n')}
      </div>

      <div class="varies">
        <h3>${esc(pricing.variesTitle)}</h3>
        <p>${esc(pricing.varies)}</p>
      </div>

      <!-- ★2026-11-17 追加：もっと小さく始めたい方の受け皿。
           このページから10万円台の入口への行き先が1本も無かった。 -->
      <div class="varies" style="margin-top:16px">
        <h3>${esc(pricing.smallTitle)}</h3>
        <p>${esc(pricing.small)}</p>
        <p style="margin-top:12px">
          <a href="${esc(pricing.smallLink.href)}" style="color:var(--gold-a);text-decoration:underline;text-underline-offset:3px;font-weight:700">${esc(pricing.smallLink.label)} →</a>
        </p>
      </div>

      <!-- ★2026-11-11 追加：費用の記事への行き先。
           このページから記事への行き来が1本も無く、検索エンジンにもAIにも
           「この記事が大事だ」と伝わっていなかったため。 -->
      <p style="margin-top:22px;text-align:center;font-size:.95rem">
        <a href="/blog/2026-11-11-fde-hiyou-to-kikan.html" style="color:var(--gold-a);text-decoration:underline;text-underline-offset:3px">費用と期間を、実際に納めたものの画面数と期間で詳しく読む</a>
      </p>

      <div class="sec-cta">${btn('gold')}</div>
    </div>
  </section>`;
}

/* ------------------------------------------------------------------ *
 *  費用対効果（★2026-11-24 追加・飛田様のご指示）
 *  「契約の前に、いくら減るのかを数字で出して、納得してから契約」を
 *  このページの上で実際にできるようにする。
 *
 *  ★守ること（景品表示法）:
 *    ・画面に出る数字は、すべてお客様が入れた前提での計算結果。
 *      当社が約束する成果ではない。そう画面にも必ず書く。
 *    ・受託開発の「相場」は書かない。出どころが無いため。
 *  ★JSが動かなくても、入れる欄と説明は読める形にしてある。
 * ------------------------------------------------------------------ */
function secRoi() {
  return `
  <!-- ============ 7. 費用対効果（契約前に数字で出す） ============ -->
  <section class="sec" id="roi">
    <div class="wrap">
      <p class="eyebrow">Return on Investment</p>
      <h2>${esc(roi.h2)}</h2>
      <p class="lead">${esc(roi.lead)}</p>

      <div class="roi-box" data-tj-roi>
        <h3 class="roi-h">${esc(roi.calcTitle)}</h3>

        <div class="roi-in">
${roi.fields.map((f) => `          <label class="roi-f">
            <span class="roi-l">${esc(f.label)}</span>
            <span class="roi-w">
              <input type="number" data-roi="${esc(f.k)}" value="${f.v}" min="${f.min}" max="${f.max}" step="${f.step}" inputmode="numeric">
              <span class="roi-u">${esc(f.unit)}</span>
            </span>
          </label>`).join('\n')}
        </div>
        <p class="roi-help">${esc(roi.wageHelp)}</p>

        <div class="roi-out">
${roi.outs.map((o) => `          <div class="roi-o">
            <p class="roi-ol">${esc(o.label)}</p>
            <p class="roi-ov"><span data-roi-out="${esc(o.k)}">—</span><small>${esc(o.unit)}</small></p>
          </div>`).join('\n')}
        </div>
        <p class="roi-pb">${esc(roi.payback)}：<strong data-roi-out="payback">—</strong></p>

        <p class="roi-note">${esc(roi.calcNote)}</p>
        <p class="roi-note">${esc(roi.costNote)}</p>

        <div class="sec-cta">
          <a class="btn btn--gold" href="#${FORM_ID}" data-roi-go>この試算を添えて相談する<span class="ar">→</span></a>
        </div>
      </div>

      <!-- ★2026-11-24 追加：通常の開発（一括）と当社（月額）を並べる。
           ★相場の数字は使わない。お客様の見積り額を入れていただく形。
             空のままなら、比較の結果は出さない（0円の他社と比べない）。 -->
      <div class="roi-box roi-cmp" data-tj-cmp>
        <h3 class="roi-h">${esc(roi.cmpTitle)}</h3>
        <p class="roi-help" style="margin-top:0">${esc(roi.cmpLead)}</p>

        <div class="roi-in" style="margin-top:14px">
${roi.cmpFields.map((f) => `          <label class="roi-f">
            <span class="roi-l">${esc(f.label)}</span>
            <span class="roi-w">
              <input type="number" data-cmp="${esc(f.k)}" value="" placeholder="0" min="${f.min}" max="${f.max}" step="${f.step}" inputmode="numeric">
              <span class="roi-u">${esc(f.unit)}</span>
            </span>
          </label>`).join('\n')}
        </div>

        <div class="cmp-empty" data-cmp-empty>お見積りの金額を入れると、ここに比較が出ます。</div>

        <div class="cmp-res" data-cmp-res hidden>
          <div class="roi-out" style="border-top:none;padding-top:0">
${roi.cmpOuts.map((o) => `            <div class="roi-o${o.k.startsWith('u') ? ' is-ours' : ''}">
              <p class="roi-ol">${esc(o.label)}</p>
              <p class="roi-ov"><span data-cmp-out="${esc(o.k)}">—</span><small>円</small></p>
            </div>`).join('\n')}
          </div>
          <p class="roi-pb">初年度の差：<strong data-cmp-out="d1">—</strong>　／　3年間の差：<strong data-cmp-out="d3">—</strong></p>
        </div>

        <p class="roi-note">${esc(roi.cmpNote)}</p>
        <p class="roi-note">${esc(roi.compare)}</p>
      </div>

      <h3 class="cmp-h">${esc(roi.deliverTitle)}</h3>
      <div class="grid grid-4">
${roi.deliver.map((d) => `        <div class="ppt">
          <p class="ppt-t">${esc(d.t)}</p>
          <p class="ppt-b">${esc(d.b)}</p>
        </div>`).join('\n')}
      </div>

      <div class="varies" style="margin-top:22px">
        <h3>${esc(roi.neverTitle)}</h3>
        <ul class="roi-never">
${roi.never.map((n) => `          <li>${esc(n)}</li>`).join('\n')}
        </ul>
      </div>
    </div>
  </section>`;
}

/* ------------------------------------------------------------------ *
 *  30秒診断
 *  「何を作るべきか分からない」方の、最初の一歩にする。
 *  選んだ内容はフォームへ自動で引き継ぐ（入力の手間を減らすため）。
 * ------------------------------------------------------------------ */
function secQuiz() {
  return `
  <!-- ============ 30秒診断 ============ -->
  <section class="sec sec--dark" id="quiz">
    <div class="wrap wrap--narrow">
      <p class="eyebrow eyebrow--gold">Quick Check</p>
      <h2 class="h2--w">${quiz.h2}</h2>
      <p class="lead lead--w">${esc(quiz.lead)}</p>

      <div class="qz" data-tj-quiz>
${quiz.steps.map((st, i) => `        <div class="qz-step" data-qz-step="${i}"${i === 0 ? '' : ' hidden'}>
          <p class="qz-n">質問 ${i + 1} / ${quiz.steps.length}</p>
          <h3 class="qz-q">${esc(st.q)}</h3>
          <div class="qz-opts">
${st.opts.map((o) => `            <button type="button" data-qz-pick="${o.w}" data-qz-key="${st.key}" data-qz-val="${esc(o.v)}">${esc(o.v)}</button>`).join('\n')}
          </div>
        </div>`).join('\n')}

        <div class="qz-result" data-qz-result hidden>
          <p class="qz-n">御社の場合の目安</p>
          <h3 class="qz-label" data-qz-label></h3>
          <div class="qz-nums">
            <div><span>開発期間</span><b data-qz-months></b></div>
            <div><span>費用</span><b data-qz-price></b></div>
            <div><span>規模</span><b data-qz-screens></b></div>
          </div>
          <p class="qz-body" data-qz-body></p>
          <p class="qz-note">${esc(quiz.note)}</p>
          <div class="qz-cta">
            <a class="btn btn--gold" href="#${FORM_ID}" data-tj-jump data-qz-go>${esc(quiz.cta)}<span class="ar">→</span></a>
            <button type="button" class="qz-again" data-qz-again>もう一度やる</button>
          </div>
        </div>
      </div>
    </div>
  </section>`;
}

/* ------------------------------------------------------------------ *
 *  ご提案資料のお渡し
 * ------------------------------------------------------------------ */
function secDoc() {
  return `
  <!-- ============ ご提案資料 ============ -->
  <section class="sec sec--light" id="doc">
    <div class="wrap">
      <div class="doc">
        <div class="doc-b">
          <p class="eyebrow">Document</p>
          <h2>${esc(doc.h2)}</h2>
          <p class="lead">${esc(doc.lead)}</p>
          <ul class="doc-list">
${doc.items.map((d) => `            <li>${esc(d)}</li>`).join('\n')}
          </ul>
          ${doc.file
            ? `<div class="doc-btns">
            <a class="btn btn--navy" href="${doc.file}" target="_blank" rel="noopener">${esc(doc.btn)}<span class="ar">→</span></a>
            <a class="doc-sub" href="#${FORM_ID}" data-tj-jump data-tj-prefill="${esc(doc.prefill)}">${esc(doc.sub)}</a>
          </div>`
            : `<a class="btn btn--navy" href="#${FORM_ID}" data-tj-jump data-tj-prefill="${esc(doc.prefill)}">${esc(doc.btn)}<span class="ar">→</span></a>`}
        </div>
        <figure class="doc-shot">
          ${shot('demo-kensetsu-dashboard', { frame: true, w: 680 })}
        </figure>
      </div>
    </div>
  </section>`;
}

function secFlow() {
  return `
  <!-- ============ 7. 無料相談から契約までの流れ ============ -->
  <section class="sec" id="flow">
    <div class="wrap">
      <p class="eyebrow">Flow</p>
      <h2>${esc(flow.h2)}</h2>
      <p class="lead">${esc(flow.lead)}</p>
      <ol class="flow">
${flow.steps.map((s) => `        <li>
          <span class="n">${esc(s.n)}</span>
          <div class="flow-b">
            <h3>${esc(s.t)}<span class="when">${esc(s.when)}</span></h3>
            <p>${esc(s.b)}</p>
          </div>
        </li>`).join('\n')}
      </ol>
      <div class="sec-cta">${btn('navy')}</div>
    </div>
  </section>`;
}

function secCompany() {
  return `
  <!-- ============ 8. 会社の信頼性 ============ -->
  <section class="sec sec--light" id="company">
    <div class="wrap">
      <p class="eyebrow">Company</p>
      <h2>${esc(company.h2)}</h2>
      <p class="lead">${esc(company.lead)}</p>

      <div class="stats">
${company.stats.map((s) => {
  const m = String(s.v).match(/^([\d,]+)(.*)$/);
  const inner = m
    ? `<span data-tj-count="${m[1].replace(/,/g, '')}" data-tj-suffix="${esc(m[2])}">${esc(s.v)}</span>`
    : esc(s.v);
  return `        <div class="stat"><b>${inner}</b><span>${esc(s.l)}</span></div>`;
}).join('\n')}
      </div>

      <div class="tbl-wrap">
        <table class="info">
          <caption class="sr-only">運営会社の情報</caption>
          <tbody>
${company.rows.map((r) => `            <tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td></tr>`).join('\n')}
          </tbody>
        </table>
      </div>

      <div class="ind-links gb">
        <h3>御社の業種を選んでください</h3>
        <p class="gb-l">業種ごとに、よくある困りごとと、作れるシステムをまとめています。</p>
        <div class="gb-g gb-a"><p id="gb-a">つくる・建てる</p><ul aria-labelledby="gb-a"><li><a href="/industries/construction.html">建設業</a></li><li><a href="/industries/manufacturing.html">製造業</a></li><li><a href="/industries/food-manufacturing.html">食品製造業</a></li></ul></div>
        <div class="gb-g gb-b"><p id="gb-b">車・建物・警備</p><ul aria-labelledby="gb-b"><li><a href="/industries/logistics.html">運送・物流業</a></li><li><a href="/industries/auto-repair.html">自動車整備業</a></li><li><a href="/industries/building-maintenance.html">ビルメンテナンス</a></li><li><a href="/industries/maintenance.html">設備・保守点検業</a></li><li><a href="/industries/security-guard.html">警備業</a></li></ul></div>
        <div class="gb-g gb-c"><p id="gb-c">食・宿</p><ul aria-labelledby="gb-c"><li><a href="/industries/food-hospitality.html">飲食業</a></li><li><a href="/industries/hotel-ryokan.html">宿泊業</a></li></ul></div>
        <div class="gb-g gb-d"><p id="gb-d">お店・暮らし</p><ul aria-labelledby="gb-d"><li><a href="/industries/retail.html">小売・EC</a></li><li><a href="/industries/beauty-salon.html">美容室</a></li><li><a href="/industries/barber.html">理容室</a></li><li><a href="/industries/laundry.html">クリーニング店</a></li><li><a href="/industries/ceremonial.html">冠婚葬祭業</a></li></ul></div>
        <div class="gb-g gb-e"><p id="gb-e">医療・福祉・保育</p><ul aria-labelledby="gb-e"><li><a href="/industries/medical.html">医療・クリニック</a></li><li><a href="/industries/nursing-care.html">介護・福祉</a></li><li><a href="/industries/disability-welfare.html">障害福祉</a></li><li><a href="/industries/childcare.html">保育園</a></li></ul></div>
        <div class="gb-g gb-h"><p id="gb-h">商社・不動産・専門職</p><ul aria-labelledby="gb-h"><li><a href="/industries/wholesale.html">卸売・商社</a></li><li><a href="/industries/realestate.html">不動産・賃貸管理</a></li><li><a href="/industries/professional.html">士業・会計事務所</a></li><li><a href="/industries/staffing.html">人材・派遣・SES</a></li></ul></div>
        <div class="gb-g gb-f"><p id="gb-f">農林水産</p><ul aria-labelledby="gb-f"><li><a href="/industries/agriculture.html">農業・水産業</a></li></ul></div>
        <a class="gb-all" href="/industries/">業種の一覧を見る</a>
      </div>
    </div>
  </section>`;
}

/* ご紹介いただける方へのご案内（2026-11-07 追加）
   ★このサービスを一緒に広めてくださる方への入口。
     このページの本来の目的は「無料デモのご相談」なので、
     目立たせすぎて本来のお申し込みを食わないよう、細い帯にしてある。
     紹介料の率や金額は、ここにも代理店ページにも書かない。
     お問い合わせのうえ、お打ち合わせの場でお伝えする（御社のご指示）。 */
function secPartner() {
  return `
  <!-- ============ ご紹介いただける方へ ============ -->
  <section class="sec sec--light" id="partner">
    <div class="wrap">
      <div class="pt-band">
        <div class="pt-band-b">
          <p class="eyebrow">For partners</p>
          <h2 class="pt-band-h">このサービスを、<em>一緒に広めてくださる方</em>を募集しています。</h2>
          <p class="pt-band-p">
            お客様を引き合わせていただくだけの<b>紹介代理店</b>です。商談も、デモの作成も、ご契約も、開発も、納品後の保守も、すべて当社が行います。
            初期費用はかからず、ノルマもありません。紹介料は、ご契約が続く間ずっと毎月お支払いします。
          </p>
          <ul class="pt-band-ul">
            <li>士業・保険・広告・ITベンダー・コンサルタントの方に多くご相談いただいています</li>
            <li>契約前に紹介先専用の無料デモをお見せするので、ご紹介いただきやすい形です</li>
          </ul>
        </div>
        <div class="pt-band-cta">
          <a class="btn btn--navy" href="/fde-partner-lp.html">紹介代理店のご案内を見る<span class="ar">→</span></a>
          <p class="pt-band-note">条件のご説明は45分・オンライン。費用はかかりません。</p>
        </div>
      </div>

      <!-- ★2026-11-20 追加：OEM（御社の名前でお出しいただく形）への導線。
           紹介代理店は「表に出るのが当社」、OEMは「表に出るのが御社」で別物。
           どちらも募集しているので、同じ節に並べて置く。 -->
      <div class="pt-band pt-band--oem">
        <div class="pt-band-b">
          <p class="eyebrow">For OEM</p>
          <h2 class="pt-band-h">御社の名前で、<em>このサービスをお売りになる</em>形もあります。</h2>
          <p class="pt-band-p">
            当社の名前はお客様の前に出さず、<b>御社のブランドのまま</b>ご提供いただくOEMです。
            お客様とのご契約もご請求も御社の名前で。設計・開発・納品後の保守は当社が裏側で担当します。
            初期費用はかからず、最低件数もありません。
          </p>
          <ul class="pt-band-ul">
            <li>ITベンダー・Web制作・業務機器の販売店・コンサルティング会社の方に向いています</li>
            <li>社内に技術者を置いていただく必要はありません</li>
          </ul>
        </div>
        <div class="pt-band-cta">
          <!-- ★リンクの文字に「AI OEM」「FDE OEM」を入れてあります（2026-11-23）。
                 このページは当社サイトの中で FDE の中心のページです。ここから
                 その言葉でリンクしておくことが、OEMのページの順位にいちばん効きます。
                 短く戻すと tools/check-seo.mjs が公開を止めます。 -->
          <a class="btn btn--navy" href="/fde-oem-lp.html">AI OEM・FDE OEM提供のご案内を見る<span class="ar">→</span></a>
          <p class="pt-band-note">条件のご説明は45分・オンライン。費用はかかりません。</p>
        </div>
      </div>

      <!-- ★2026-11-22 追加：3つの形を比べるページへの導線。
           加盟・OEM・紹介代理店の比較表が3ページに散らばっていて、
           「自分はどれか」を決めたい方がページを行き来していた。
           決めきるための1枚をここから見ていただく。 -->
      <p class="pt-band-pick">
        <a href="/fde-compare.html">加盟・OEM・紹介代理店の3つを1枚で比べる（30秒の診断つき） →</a>
      </p>
    </div>
  </section>`;
}

function secFaq() {
  return `
  <!-- ============ 9. よくある質問 ============ -->
  <section class="sec" id="faq">
    <div class="wrap wrap--narrow">
      <p class="eyebrow">FAQ</p>
      <h2>よくあるご質問</h2>
      <div class="faq">
${faq.map((f) => `        <details>
          <summary><span>${esc(f.q)}</span></summary>
          <div class="faq-a"><p>${esc(f.a)}</p></div>
        </details>`).join('\n')}
      </div>
      <div class="sec-cta">${btn('navy')}</div>
    </div>
  </section>`;
}

function secForm() {
  const id = 'tjf_fde';
  return `
  <!-- ============ 10. 無料デモ問い合わせフォーム ============ -->
  <section class="tjf-sec" id="${FORM_ID}">
    <div class="tjf-in">
      <div class="tjf-pitch">
        <p class="tj-eyebrow">Free Demo</p>
        <h2>${esc(form.h2)}</h2>
        <p>${esc(form.lead)}</p>
        <ul>
${form.promises.map((p) => `          <li>${esc(p)}</li>`).join('\n')}
        </ul>
        <div class="tjf-contact-alt">
          <p style="margin:0 0 4px;">お急ぎの方はお電話ください</p>
          <a class="tjf-tel-big" href="tel:0368695250">03-6869-5250</a>
          <p style="margin:0;">平日 9:00〜18:00　／　メール: <a href="mailto:info@trustep-japan.co.jp">info@trustep-japan.co.jp</a></p>
        </div>
      </div>

      <div data-tj-formbox>
        <div class="tjf-box">
          <h3 class="tjf-box-head">無料デモ・無料相談のお申し込み</h3>
          <p class="tjf-box-sub">入力は<b>約30秒</b>。必須は4項目です。このままこの画面で送信いただけます。</p>

          <form id="${id}" data-tj-form action="/send-mail.php" method="POST" novalidate>
            <input type="hidden" name="topic" value="fde">
            <input type="hidden" name="source" value="lp/fde-lp">
            <input type="hidden" name="page" value="">
            <input type="hidden" name="referrer" value="">
            <div class="tjf-honey"><label>この欄は入力しないでください<input type="text" name="_honey" tabindex="-1" autocomplete="off"></label></div>

            <p style="font-size:12.8px;font-weight:700;margin:0 0 9px;">ご相談されたいこと<span class="tjf-opt">任意・複数選べます</span></p>
            <div class="tjf-chips">
${form.chips.map((c) => `              <button type="button" data-tj-chip="${esc(c)}" aria-pressed="false">${esc(c)}</button>`).join('\n')}
            </div>

            <div class="tjf-row">
              <div class="tjf-field" data-tj-field>
                <label for="${id}-company">会社名・屋号<span class="tjf-req">必須</span></label>
                <input type="text" id="${id}-company" name="company" autocomplete="organization" placeholder="株式会社トラステップ">
              </div>
              <div class="tjf-field" data-tj-field>
                <label for="${id}-name">ご担当者名<span class="tjf-req">必須</span></label>
                <input type="text" id="${id}-name" name="name" autocomplete="name" placeholder="山田 太郎">
              </div>
            </div>

            <div class="tjf-row">
              <div class="tjf-field" data-tj-field>
                <label for="${id}-email">メールアドレス<span class="tjf-req">必須</span></label>
                <input type="email" id="${id}-email" name="email" autocomplete="email" placeholder="you@example.co.jp">
              </div>
              <div class="tjf-field" data-tj-field>
                <label for="${id}-phone">電話番号<span class="tjf-opt">任意</span></label>
                <input type="tel" id="${id}-phone" name="phone" autocomplete="tel" placeholder="03-1234-5678">
              </div>
            </div>

            <div class="tjf-field" data-tj-field>
              <label for="${id}-industry">業種<span class="tjf-opt">任意</span></label>
              <select id="${id}-industry" name="industry"><option value="">選択してください</option></select>
            </div>

            <div class="tjf-field" data-tj-field>
              <label for="${id}-message">いま手間がかかっている業務<span class="tjf-req">必須</span></label>
              <textarea id="${id}-message" name="message" placeholder="${esc(form.placeholder)}"></textarea>
              <p class="tjf-hint">箇条書きでも、一行でも構いません。うまく言葉にできない場合は「相談したい」だけでも送信いただけます。</p>
            </div>

            <div class="tjf-sched">
              <p class="tjf-sched-head">オンライン相談のご希望日時<span class="tjf-opt">任意</span></p>
              <!-- ★2026-11-24：30分 → 45分（飛田様のご指示）。
                   このページの他の箇所（工程・無料相談の欄）とそろえること。 -->
              <p class="tjf-sched-note">ご記入いただくと、<b>1往復でお打ち合わせが決まります</b>。45分のオンライン（Google Meet 等）です。空欄の場合は、こちらから候補日をご返信します。</p>
              <div class="tjf-row">
                <div class="tjf-field" data-tj-field>
                  <label for="${id}-date1">第1希望日</label>
                  <input type="date" id="${id}-date1" name="date1">
                </div>
                <div class="tjf-field" data-tj-field>
                  <label for="${id}-time1">時間帯</label>
                  <select id="${id}-time1" name="time1">
                    <option value="">選択してください</option>
                    <option value="午前（9:00〜12:00）">午前（9:00〜12:00）</option>
                    <option value="午後前半（13:00〜15:00）">午後前半（13:00〜15:00）</option>
                    <option value="午後後半（15:00〜18:00）">午後後半（15:00〜18:00）</option>
                    <option value="18時以降">18時以降</option>
                    <option value="いつでも可">いつでも可</option>
                  </select>
                </div>
              </div>
            </div>

            <button type="submit" class="tj-btn tj-btn--gold tj-btn--lg" data-tj-submit>${esc(form.submit)}</button>
            <p class="tjf-result" data-tj-result></p>
            <p class="tjf-submit-note">
              送信いただいた内容は、ご相談への対応のみに使用します。<br>
              <a href="/privacy-policy.html">プライバシーポリシー</a>に同意のうえ送信してください。
            </p>
          </form>
        </div>
      </div>
    </div>
  </section>`;
}

/* ================================================================== *
 *  見た目（このページだけで使う指定）
 * ================================================================== */
const css = `
    /* ★2026-11-24：ページの地を青寄りにしました（飛田様のご指示）。
         変えたのは「地」と「にじみ」だけで、文字と金のボタンは触っていません。
           --bg      #ffffff → #f7faff（ほんのり青い白）
           --bg-lt   #f3f6fb → #eef5fe（明るい面を、はっきり青寄りに）
           最初の画面  白→ベージュ(#f7f4ec) を 白→青(#dfeaff) に
           にじみ     金 → 青（rgba(75,156,251,…)）
         ★戻すときは、この5か所を元の値に戻せば元どおりになります。
         ★文字の読みやすさは、変更後に測って確かめています。 */
    :root{
      --navy:#1a2f5e; --navy-deep:#0d1f3c; --navy-night:#050d1f;
      --gold:#b8963e; --gold-lt:#d4af50; --gold-glow:#e8c76a;
      /* ★明るい背景に文字として置く金。#b8963e は白地で 2.81 しかなく読みにくい。
         #8a6c14 なら白地 4.96・薄青 4.58・薄金 4.55 で基準を満たす。
         濃い背景の上では従来どおり --gold-glow を使う。 */
      --gold-ink:#8a6c14;
      --txt:#16202e; --muted:#5b6b7c;
      --bg:#f7faff; --bg-lt:#eef5fe; --line:rgba(26,47,94,.12);
      --fs:'Playfair Display',serif;
    }
    *{box-sizing:border-box}
    html{scroll-behavior:smooth}
    body{
      margin:0; font-family:'Noto Sans JP',sans-serif; color:var(--txt);
      background:var(--bg); line-height:1.85; font-size:16px;
      -webkit-font-smoothing:antialiased;
    }
    img{max-width:100%;height:auto}
    .sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
    .wrap{max-width:1120px;margin:0 auto;padding:0 20px}
    .wrap--narrow{max-width:860px}

    /* ---- 共通の見出し ---- */
    .eyebrow{
      font-family:var(--fs); font-size:12.5px; letter-spacing:.24em;
      text-transform:uppercase; color:var(--gold-ink); font-weight:700; margin:0 0 10px;
    }
    .eyebrow--gold{color:var(--gold-glow)}
    /* ★ファーストビューは白地なので、ここは濃い金のまま（既定の .eyebrow）。
       明るい金（--gold-glow）にすると白地で読めない。 */
    h2{
      font-size:clamp(23px,3.4vw,34px); line-height:1.5; font-weight:900;
      margin:0 0 18px; letter-spacing:.01em;
    }
    .h2--w{color:#fff}
    h3{font-size:17px;line-height:1.6;font-weight:800;margin:0 0 8px}
    .lead{font-size:15.5px;color:var(--muted);margin:0 0 34px;max-width:70ch}
    .lead--w{color:rgba(234,240,248,.85)}
    .note{font-size:12.8px;color:var(--muted);margin:22px 0 0}

    .sec{padding:clamp(56px,8vw,96px) 0}
    .sec--light{background:var(--bg-lt)}
    .sec--dark{
      background:
        radial-gradient(900px 440px at 85% 0%, rgba(75,156,251,.20), transparent 62%),
        linear-gradient(160deg, var(--navy-deep) 0%, var(--navy-night) 100%);
      color:#eaf0f8;
    }
    .sec-cta{margin-top:36px;text-align:center}

    /* ---- ボタン ---- */
    .btn{
      display:inline-flex;align-items:center;gap:10px;justify-content:center;
      padding:17px 32px;border-radius:12px;font-weight:800;font-size:15.5px;
      text-decoration:none;transition:transform .2s,box-shadow .2s;
      line-height:1.4;text-align:center;
    }
    .btn .ar{transition:transform .2s}
    .btn:hover .ar{transform:translateX(4px)}
    .btn--gold{background:linear-gradient(135deg,var(--gold),var(--gold-lt));color:#20170a;box-shadow:0 10px 26px rgba(184,150,62,.3)}
    .btn--gold:hover{transform:translateY(-2px);box-shadow:0 14px 32px rgba(184,150,62,.4)}
    .btn--navy{background:var(--navy);color:#fff;box-shadow:0 10px 26px rgba(26,47,94,.22)}
    .btn--navy:hover{transform:translateY(-2px)}
    .btn--ghost{background:transparent;color:#eaf0f8;border:1px solid rgba(234,240,248,.4)}
    .btn--ghost:hover{background:rgba(234,240,248,.08)}

    /* ---- 1. ファーストビュー（白地） ----
       ★2026-11-20 に濃紺をやめ、白地に変えた。
       　濃い地の上に明るい画面を置くと、どうしても灰色のもやが出る。
       　白地なら、実際の画面（白い画面）をそのまま明るく置ける。
       ★ここを濃い色に戻すときは、下の文字色・バッジ・パンくずも一緒に戻すこと。
       　地の色だけ戻すと、白い文字が白地に乗って読めなくなる。 */
    .hero{
      position:relative;
      background:
        radial-gradient(1000px 540px at 80% 6%, rgba(75,156,251,.22), transparent 62%),
        linear-gradient(168deg, #ffffff 0%, #dfeaff 100%);
      color:var(--txt); padding:clamp(64px,10vw,116px) 0 clamp(52px,7vw,84px);
      overflow:hidden;
      /* 次のセクションも明るいので、境目に細い線を入れる */
      border-bottom:1px solid var(--line);
      /* ★この中だけ金を濃くしている。
         既定の #8a6c14 は、地の色が淡い方の端（#f7f4ec）で 4.49 となり、
         小さな文字（FDE支援…の行）の基準 4.5 をわずかに下回るため。
         この値なら 5.48 で、どこに置いても足りる。 */
      --gold-ink:#7a6011;
    }
    /* ---- ファーストビューの背景（実際に納めた画面を右側に置く） ----
       ★薄くして全面に敷かないこと（2026-11-20 ご指摘）。
       　地の色の上に画面が透けて、灰色のもやになる。
       　画面ははっきり見せ、置き場所は文字の右だけにする。 */
    .hero-art{position:absolute;inset:0;overflow:hidden;pointer-events:none}
    .hero-art .ha{
      position:absolute;border-radius:12px;overflow:hidden;
      background:#eef1f6;border:1px solid rgba(26,47,94,.16);
      box-shadow:0 30px 70px rgba(26,47,94,.22), 0 4px 14px rgba(26,47,94,.1);
    }
    .hero-art .ha-bar{
      display:flex;gap:5px;align-items:center;
      padding:7px 10px;background:#16233c;border-bottom:1px solid rgba(255,255,255,.07);
    }
    .hero-art .ha-bar i{width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.22)}
    .hero-art .ha-bar i:first-child{background:#e8705f}
    .hero-art .ha-bar i:nth-child(2){background:#e8c76a}
    .hero-art .ha img{display:block;width:100%;height:auto}
    /* 画面の置き方。文字の右の空いているところだけに置く。
       ★横位置は中央からの距離で決めている（右端からではない）。
       　本文は幅1120pxの枠の中に収まるので、中央+280pxより右は必ず空く。
       　画面の幅に関わらず文字と重ならないのは、このため。
       ★上は420pxより上げないこと（見出しと重なる）。
       ★下は740pxより下げないこと（「契約前にお見せしている実際の画面」とぶつかる）。 */
    .hero-art .ha1{width:min(36vw,500px);left:calc(50% + 322px);top:400px;transform:rotate(-5deg);z-index:1}
    .hero-art .ha2{width:min(22vw,300px);left:calc(50% + 352px);top:318px;transform:rotate(6deg)}
    /* 画面が狭いときは置き場所が無い。地の色だけにする */
    @media (max-width:980px){
      .hero-art{display:none}
    }
    /* ★ hero-in に position:relative を付けないこと。
       以前これを付けて、見出しが画面の外へ押し出された。 */
    .hero-in{position:relative;z-index:1}
    .hero h1{
      font-size:clamp(28px,5.4vw,52px);line-height:1.38;font-weight:900;
      margin:0 0 16px;color:var(--navy-deep);letter-spacing:.005em;
    }
    /* 白地の上の金は、明るい金だと読めない。濃い金を使う（白地に対して約5.3:1）。
       ★--gold-glow に戻さないこと。白地では 1.6:1 しかなく、文字が消える。 */
    .hero h1 em{font-style:normal;color:var(--gold-ink)}
    .hero-sub{font-size:clamp(16px,2.3vw,21px);font-weight:700;color:var(--gold-ink);margin:0 0 20px;line-height:1.6}
    .hero-lead{font-size:15px;color:var(--muted);margin:0 0 30px;max-width:64ch}
    .hero-badges{
      list-style:none;padding:0;margin:0 0 32px;
      display:grid;grid-template-columns:repeat(4,1fr);gap:12px;max-width:820px;
    }
    .hero-badges li{
      background:#fff;border:1px solid var(--line);
      border-radius:12px;padding:16px 12px;text-align:center;
      box-shadow:0 6px 18px rgba(26,47,94,.07);
    }
    .hero-badges b{display:block;font-size:clamp(15px,2vw,19px);font-weight:900;color:var(--gold-ink);line-height:1.4}
    .hero-badges span{display:block;font-size:11.5px;color:var(--muted);margin-top:4px}
    .hero-cta{display:flex;flex-wrap:wrap;gap:14px;margin:0 0 14px}
    .hero-note{font-size:12.5px;color:var(--muted);margin:0}
    /* 白地なので、枠線のボタンは濃い色にする */
    .hero .btn--ghost{color:var(--navy-deep);border-color:rgba(26,47,94,.28);background:#fff}
    .hero .btn--ghost:hover{background:rgba(26,47,94,.05)}

    /* ---- デモ画面の見せ方 ----
       実際の画面であることが伝わるよう、ブラウザの枠で囲む。 */
    .shot{
      margin:0;border-radius:14px;overflow:hidden;background:#0b1526;
      border:1px solid rgba(232,199,106,.28);
      box-shadow:0 26px 60px rgba(0,0,0,.42);
    }
    .shot-bar{display:flex;gap:6px;align-items:center;padding:9px 13px;background:#16233c;border-bottom:1px solid rgba(255,255,255,.07)}
    .shot-bar i{width:9px;height:9px;border-radius:50%;background:rgba(255,255,255,.22)}
    .shot-bar i:first-child{background:#e8705f}
    .shot-bar i:nth-child(2){background:#e8c76a}
    .shot img{display:block;width:100%;height:auto}

    /* ファーストビューの画面。少し傾けて、奥行きを出す */
    .hero-shot{max-width:1100px;margin:44px auto 0;padding:0 20px;position:relative;z-index:1}
    .hero-shot-tag{
      display:inline-block;font-size:11.5px;font-weight:800;letter-spacing:.08em;
      color:#20170a;background:linear-gradient(135deg,var(--gold),var(--gold-lt));
      border-radius:999px;padding:5px 16px;margin:0 0 14px;
    }
    /* ★傾けない。
       以前 rotateX で奥行きを付けていたが、画面によっては
       画像が歪んで見え、不具合と受け取られた。
       奥行きは影と光の縁取りだけで出す。 */
    /* 白地なので、影は黒ではなく紺で落とす。黒い影は白地だと汚れて見える */
    .hero-shot .shot{
      border-color:rgba(26,47,94,.16);
      box-shadow:0 30px 70px rgba(26,47,94,.22), 0 6px 18px rgba(26,47,94,.1);
    }

    /* 操作の様子（動画） */
    .vid{max-width:1120px;margin:0 auto 48px}
    .vid-tag{
      display:inline-block;font-size:11.5px;font-weight:800;letter-spacing:.06em;
      color:#20170a;background:linear-gradient(135deg,var(--gold),var(--gold-lt));
      border-radius:999px;padding:5px 16px;margin:0 0 14px;
    }
    .vid video{display:block;width:100%;height:auto;background:#0b1526}
    .vid-note{font-size:13px;color:rgba(234,240,248,.82);margin:14px 0 0}
    .vid-sec{margin-left:10px;font-size:11.5px;color:rgba(234,240,248,.6)}
    /* 業種を切り替えるボタン */
    .vid-tabs{display:flex;flex-wrap:wrap;gap:10px;margin:0 0 18px}
    .vid-tabs button{
      flex:1 1 200px;min-height:56px;text-align:left;cursor:pointer;
      background:rgba(255,255,255,.05);border:1px solid rgba(232,199,106,.26);
      border-radius:12px;padding:11px 16px;color:rgba(234,240,248,.82);
      font-family:inherit;font-size:12.5px;font-weight:800;line-height:1.5;
      transition:border-color .2s,background .2s;
    }
    .vid-tabs button span{display:block;font-size:13.5px;font-weight:700;color:#fff;margin-top:3px}
    .vid-tabs button:hover{border-color:var(--gold-glow)}
    .vid-tabs button[aria-selected="true"]{
      background:rgba(232,199,106,.14);border-color:var(--gold-glow);color:var(--gold-glow);
    }
    .vid-panel[hidden]{display:none}
    /* 動きを減らす設定の方には、自動再生を止めて表紙だけ見せる */
    @media (prefers-reduced-motion:reduce){
      .vid video{animation:none}
    }

    /* デモ画面の並び */
    .gal{display:grid;grid-template-columns:repeat(2,1fr);gap:26px;margin:0 0 50px}
    .gal-item{margin:0}
    .gal-item figcaption{padding:16px 2px 0}
    .gal-item h4{font-size:16px;font-weight:900;color:var(--gold-glow);margin:0 0 6px;line-height:1.5}
    .gal-item figcaption p{font-size:13.6px;color:rgba(234,240,248,.8);margin:0}

    /* 8分野のカード：画像つき */
    .card--shot{padding:0;overflow:hidden;display:flex;flex-direction:column}
    .card-img{line-height:0;border-bottom:1px solid var(--line);background:#eef2f8}
    .card-img img{display:block;width:100%;height:auto}
    .card--shot .card-b{padding:20px 20px 24px;flex:1}
    .card--shot .ic{font-size:22px;display:block;margin-bottom:6px}

    /* 実績カード：画像つき */
    .case{overflow:hidden;padding:0}
    .case-img{line-height:0;border-bottom:1px solid var(--line);background:#eef2f8}
    .case-img img{display:block;width:100%;height:auto}
    .case>*:not(.case-img){margin-left:22px;margin-right:22px}
    .case-ind{margin-top:20px}
    .case-n{margin-bottom:24px}

    /* ---- 並べる ---- */
    .grid{display:grid;gap:18px}
    .grid-3{grid-template-columns:repeat(3,1fr)}
    .grid-4{grid-template-columns:repeat(4,1fr)}
    .card{
      background:#fff;border:1px solid var(--line);border-radius:14px;
      padding:24px 22px;box-shadow:0 2px 14px rgba(13,31,60,.04);
    }
    .card p{font-size:14px;color:var(--muted);margin:0}
    .card--ic .ic{font-size:26px;display:block;margin-bottom:10px}

    /* ---- 3. 無料デモ ---- */
    .steps{list-style:none;padding:0;margin:0 0 40px;display:grid;grid-template-columns:repeat(4,1fr);gap:16px;counter-reset:s}
    .steps li{background:rgba(255,255,255,.05);border:1px solid rgba(232,199,106,.22);border-radius:14px;padding:24px 20px}
    .steps .n{font-family:var(--fs);font-size:26px;font-weight:700;color:var(--gold-glow);display:block;margin-bottom:8px}
    .steps h3{color:#fff}
    .steps p{font-size:13.6px;color:rgba(234,240,248,.78);margin:0}
    .know{background:rgba(232,199,106,.09);border:1px solid rgba(232,199,106,.3);border-radius:14px;padding:26px;margin:0 0 44px}
    .know h3{color:var(--gold-glow);margin-bottom:12px}
    .know ul{margin:0;padding:0;list-style:none;display:grid;grid-template-columns:repeat(2,1fr);gap:10px}
    .know li{font-size:14.2px;color:#eaf0f8;padding-left:24px;position:relative}
    .know li::before{content:'✓';position:absolute;left:0;color:var(--gold-glow);font-weight:900}
    .cmp-h{font-size:19px;color:#fff;margin:0 0 16px;font-weight:900}
    .tbl-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch}
    .cmp{width:100%;border-collapse:collapse;font-size:14px;min-width:620px}
    .cmp th,.cmp td{padding:13px 14px;text-align:left;border-bottom:1px solid rgba(234,240,248,.14)}
    .cmp thead th,.cmp tr:first-child th{font-weight:800;color:rgba(234,240,248,.7);font-size:12.8px}
    .cmp th[scope="row"]{color:rgba(234,240,248,.72);font-weight:600;width:28%}
    .cmp td{color:rgba(234,240,248,.86)}
    .cmp .hl{background:rgba(232,199,106,.12);color:var(--gold-glow);font-weight:800}

    /* ---- 5. 実績 ---- */
    .case{background:#fff;border:1px solid var(--line);border-radius:14px;padding:26px 22px;box-shadow:0 2px 14px rgba(13,31,60,.05)}
    .case-ind{display:inline-block;font-size:12px;font-weight:800;color:var(--gold-ink);border:1px solid rgba(138,108,20,.45);border-radius:999px;padding:4px 13px;margin:0 0 12px}
    .case h3{font-size:18px;margin-bottom:4px}
    .case-client{font-size:12.8px;color:var(--muted);margin:0 0 12px}
    .case-b{font-size:14px;color:var(--muted);margin:0 0 18px}
    .case-n{margin:0;display:grid;gap:8px;border-top:1px solid var(--line);padding-top:16px}
    .case-n>div{display:flex;justify-content:space-between;gap:12px;align-items:baseline}
    .case-n dt{font-size:12.5px;color:var(--muted);margin:0}
    .case-n dd{margin:0;font-size:14px;font-weight:800;color:var(--navy)}
    .case-n dd.hl{color:var(--gold-ink)}

    /* ---- 5b. 導入企業インタビュー（2026-12-09 追加）----
       ★「」でくくった部分だけが、お客様のアンケートの原文。
         前後の地の文は当社の補足であり、お客様の発言として書かない。
         社名は、事例掲載のご許可をいただくまで伏せたままにすること。 */
    .iv{background:#fff;border:1px solid var(--line);border-radius:18px;overflow:hidden;box-shadow:0 4px 24px rgba(13,31,60,.07)}
    .iv+.iv{margin-top:18px}
    .iv>summary{cursor:pointer;list-style:none}
    .iv>summary::-webkit-details-marker{display:none}
    .iv>summary:focus-visible{outline:3px solid var(--gold-glow);outline-offset:-3px}
    .iv-head{display:grid;grid-template-columns:minmax(0,.95fr) minmax(0,1.2fr);gap:30px;align-items:center;padding:32px;background:linear-gradient(135deg,var(--navy-deep),var(--navy));color:#eaf0f8}
    .iv-ind{display:inline-block;font-size:12px;font-weight:800;color:var(--gold-glow);border:1px solid rgba(232,199,106,.5);border-radius:999px;padding:4px 13px;margin:0 0 13px}
    .iv-co{font-size:21px;margin:0 0 14px;color:#fff;line-height:1.5}
    .iv-facts{margin:0;display:grid;gap:7px}
    .iv-facts>div{display:flex;gap:10px;align-items:baseline;font-size:13.2px}
    .iv-facts dt{margin:0;color:rgba(234,240,248,.62);min-width:6.5em}
    .iv-facts dd{margin:0;font-weight:700;color:#fff}
    .iv-pull{font-family:var(--fs);font-size:clamp(21px,2.7vw,30px);line-height:1.55;font-weight:700;color:var(--gold-glow);margin:0}
    .iv-src{font-size:12.5px;font-weight:600;color:rgba(234,240,248,.6);margin:12px 0 0;letter-spacing:.04em}
    .iv-tog{display:inline-block;margin-top:16px;font-size:12.5px;font-weight:800;color:var(--gold-glow);border:1px solid rgba(232,199,106,.45);border-radius:999px;padding:6px 15px}
    .iv-tog::after{content:"▼ インタビューを読む"}
    .iv[open] .iv-tog::after{content:"▲ 閉じる"}
    .iv>summary:hover .iv-tog{background:rgba(232,199,106,.12)}
    .iv-body{padding:34px 32px 12px}
    .iv-ctx{margin:0 0 28px;padding:19px 21px;background:var(--bg-lt);border:1px solid var(--line);border-radius:12px;font-size:14.5px;color:var(--muted)}
    .iv-ctx b{color:var(--txt)}
    .iv-ctx p{margin:0 0 9px}
    .iv-ctx p:last-child{margin-bottom:0}
    .qa{border-top:1px solid var(--line);padding:24px 0}
    .qa--first{border-top:0;padding-top:0}
    .qa-q{display:flex;gap:11px;font-size:15.5px;font-weight:800;color:var(--navy);margin:0 0 14px;line-height:1.7}
    .qa-q::before{content:"Q";font-family:var(--fs);color:var(--gold-ink);font-size:18px;line-height:1.5;flex:none}
    .qa-a{margin:0;padding:17px 19px;background:var(--bg-lt);border-left:3px solid var(--gold-ink);border-radius:0 10px 10px 0;font-size:16.5px;font-weight:700;color:var(--txt);line-height:1.8}
    .qa-note{font-size:14px;color:var(--muted);margin:13px 0 0}
    .qa-list{margin:14px 0 0;padding:0;list-style:none;display:flex;flex-wrap:wrap;gap:8px}
    .qa-list li{font-size:13px;font-weight:700;color:var(--navy);background:var(--bg-lt);border:1px solid var(--line);border-radius:999px;padding:6px 14px}
    .iv-foot{border-top:1px solid var(--line);padding:26px 32px 30px;background:var(--bg)}
    .iv-foot h3{font-size:14.5px;margin:0 0 15px;color:var(--navy)}
    .iv-sum{width:100%;border-collapse:collapse;font-size:13.8px}
    .iv-sum th,.iv-sum td{text-align:left;padding:10px 12px;border-bottom:1px solid var(--line);vertical-align:top}
    .iv-sum tr:last-child th,.iv-sum tr:last-child td{border-bottom:0}
    .iv-sum th{width:30%;color:var(--muted);font-weight:600}
    .iv-sum td{color:var(--txt);font-weight:700}
    @media (max-width:860px){
      .iv-head{grid-template-columns:1fr;gap:20px;padding:26px 20px}
      .iv-body{padding:26px 20px 6px}
      .iv-foot{padding:22px 20px 26px}
      .iv-sum th{width:38%}
      .iv-facts dt{min-width:5.5em}
    }

    /* ---- 6. 料金 ---- */
    .price-main{text-align:center;margin:0 0 36px}
    .price-v{font-size:clamp(34px,6.6vw,62px);font-weight:900;color:var(--gold-glow);margin:0;line-height:1.2}
    .price-v small{font-size:.38em;font-weight:700;margin-left:8px;color:rgba(234,240,248,.7)}
    .price-u{font-size:15px;color:rgba(234,240,248,.8);margin:6px 0 0}
    .price-pts{margin-bottom:44px}
    .ppt{background:rgba(255,255,255,.05);border:1px solid rgba(232,199,106,.22);border-radius:14px;padding:20px 18px;text-align:center}
    .ppt-t{font-size:12.5px;color:rgba(234,240,248,.7);margin:0 0 6px}
    .ppt-v{font-size:21px;font-weight:900;color:var(--gold-glow);margin:0 0 8px}
    .ppt-b{font-size:12.5px;color:rgba(234,240,248,.72);margin:0}
    .what{display:grid;gap:12px;margin:0 0 40px}
    .what-row{background:rgba(255,255,255,.04);border-left:3px solid var(--gold);border-radius:0 12px 12px 0;padding:18px 20px}
    .what-t{font-weight:900;color:var(--gold-glow);margin:0 0 6px;font-size:15px}
    .what-b{font-size:14px;color:rgba(234,240,248,.82);margin:0}
    .varies{background:rgba(255,255,255,.05);border:1px solid rgba(234,240,248,.16);border-radius:14px;padding:24px}
    .varies h3{color:#fff}
    .varies p{font-size:14px;color:rgba(234,240,248,.8);margin:0}

    /* ---- 7. 流れ ---- */
    .flow{list-style:none;padding:0;margin:0;display:grid;gap:14px;counter-reset:f}
    .flow li{display:flex;gap:18px;background:#fff;border:1px solid var(--line);border-radius:14px;padding:22px 24px}
    .flow .n{font-family:var(--fs);font-size:26px;font-weight:700;color:var(--gold-ink);flex:0 0 auto;line-height:1.2}
    .flow h3{display:flex;flex-wrap:wrap;align-items:baseline;gap:12px;margin-bottom:6px}
    .flow .when{font-size:12px;font-weight:700;color:#6d5510;background:#fff;border:1px solid rgba(109,85,16,.3);border-radius:999px;padding:3px 12px}
    .flow p{font-size:14px;color:var(--muted);margin:0}

    /* ---- 8. 会社 ---- */
    .stats{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin:0 0 36px}
    .stat{background:#fff;border:1px solid var(--line);border-radius:14px;padding:22px 14px;text-align:center}
    .stat b{display:block;font-size:clamp(20px,3vw,28px);font-weight:900;color:var(--navy);line-height:1.3}
    .stat span{display:block;font-size:12.5px;color:var(--muted);margin-top:6px}
    .info{width:100%;border-collapse:collapse;font-size:14px;background:#fff;border-radius:14px;overflow:hidden;min-width:540px}
    .info th,.info td{padding:14px 18px;text-align:left;border-bottom:1px solid var(--line);vertical-align:top}
    .info th{width:28%;background:#fafbfe;font-weight:700;color:var(--navy);white-space:nowrap}
    .info td{color:var(--muted)}
    /* 業種の色分けボタン（業種ページと同じ見た目） */
    .ind-links{margin-top:56px}
    .gb h3{font-size:clamp(22px,2.5vw,30px);font-weight:900;line-height:1.45;margin:0;color:#13233d}
    .gb .gb-l{font-size:16px;line-height:1.9;color:#33445c;margin:6px 0 20px}
    .gb-a{--k:#1f4e8c}.gb-b{--k:#46546a}.gb-c{--k:#a43c1e}.gb-d{--k:#8a2f62}.gb-e{--k:#0f6b62}.gb-f{--k:#4a6b1c}.gb-h{--k:#6b4a12}
    .gb-g{display:grid;grid-template-columns:11em minmax(0,1fr);gap:8px 20px;align-items:start;padding:14px 0;border-top:1px solid #c6d3e3}
    .gb-g>p{margin:0;font-size:16px;font-weight:800;line-height:1.5;color:var(--k);padding-top:14px}
    .gb-g ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(206px,1fr));gap:10px}
    .gb-g li{margin:0;padding:0}
    .gb-g li a{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:54px;box-sizing:border-box;padding:10px 16px;border-radius:8px;border:2px solid var(--k);background:var(--k);color:#fff;font-size:16.5px;font-weight:800;line-height:1.35;text-decoration:none;transition:background-color .15s,color .15s}
    .gb-g li a::after{content:"";flex:none;width:8px;height:8px;border:solid currentColor;border-width:2.5px 2.5px 0 0;transform:rotate(45deg)}
    .gb-g li a:hover{background:#fff;color:var(--k)}
    .gb a:focus-visible{outline:3px solid #13233d;outline-offset:3px}
    .gb-all{display:inline-flex;align-items:center;min-height:50px;margin-top:14px;padding:8px 24px;border:2px solid #13233d;border-radius:8px;font-size:16px;font-weight:800;color:#13233d;background:#fff;text-decoration:none}
    .gb-all:hover{background:#13233d;color:#fff}
    @media (max-width:700px){.gb-g{grid-template-columns:minmax(0,1fr);padding:14px 0 16px}.gb-g>p{padding:0}.gb-g ul{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.gb-g li a{font-size:15px;padding:8px 12px;gap:6px;word-break:auto-phrase}}

    /* ---- 9. FAQ ---- */
    .faq{display:grid;gap:10px}
    .faq details{background:#fff;border:1px solid var(--line);border-radius:12px;overflow:hidden}
    .faq summary{
      cursor:pointer;list-style:none;padding:18px 52px 18px 22px;position:relative;
      font-weight:700;font-size:15px;line-height:1.6;
    }
    .faq summary::-webkit-details-marker{display:none}
    .faq summary::after{
      content:'+';position:absolute;right:20px;top:50%;transform:translateY(-50%);
      font-size:21px;color:var(--gold-ink);font-weight:700;
    }
    .faq details[open] summary::after{content:'−'}
    .faq-a{padding:0 22px 20px}
    .faq-a p{font-size:14.2px;color:var(--muted);margin:0}

    /* ---- 30秒診断 ---- */
    .qz{
      background:rgba(255,255,255,.06);border:1px solid rgba(232,199,106,.3);
      border-radius:16px;padding:30px 28px;min-height:338px;
    }
    .qz-n{font-size:12.5px;font-weight:800;letter-spacing:.14em;color:var(--gold-glow);margin:0 0 10px}
    .qz-q{font-size:21px;color:#fff;margin:0 0 20px;line-height:1.5}
    .qz-opts{display:grid;grid-template-columns:repeat(2,1fr);gap:11px}
    .qz-opts button{
      text-align:left;cursor:pointer;font-family:inherit;font-size:15px;font-weight:700;line-height:1.5;
      background:rgba(255,255,255,.07);border:1px solid rgba(234,240,248,.25);border-radius:12px;
      padding:16px 18px;color:#eaf0f8;min-height:58px;transition:background .18s,border-color .18s,transform .18s;
    }
    .qz-opts button:hover{background:rgba(232,199,106,.16);border-color:var(--gold-glow);transform:translateY(-2px)}
    .qz-label{font-size:25px;color:var(--gold-glow);margin:0 0 18px}
    .qz-nums{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:0 0 18px}
    .qz-nums div{background:rgba(255,255,255,.06);border:1px solid rgba(232,199,106,.24);border-radius:12px;padding:15px 12px;text-align:center}
    .qz-nums span{display:block;font-size:12px;color:rgba(234,240,248,.72);margin-bottom:5px}
    .qz-nums b{display:block;font-size:19px;font-weight:900;color:#fff;line-height:1.4}
    .qz-body{font-size:14.5px;color:rgba(234,240,248,.86);margin:0 0 12px;line-height:1.75}
    .qz-note{font-size:12.5px;color:rgba(234,240,248,.68);margin:0 0 20px;line-height:1.7}
    .qz-cta{display:flex;flex-wrap:wrap;gap:14px;align-items:center}
    .qz-again{
      background:none;border:1px solid rgba(234,240,248,.34);color:rgba(234,240,248,.85);
      border-radius:10px;padding:13px 20px;font-family:inherit;font-size:13.5px;font-weight:700;cursor:pointer;min-height:48px;
    }
    .qz-again:hover{border-color:var(--gold-glow);color:var(--gold-glow)}

    /* ---- ご提案資料 ---- */
    .doc{display:grid;grid-template-columns:1.05fr .95fr;gap:40px;align-items:center}
    .doc-list{list-style:none;padding:0;margin:0 0 26px;display:grid;gap:10px}
    .doc-list li{font-size:14.5px;color:var(--muted);padding-left:26px;position:relative;line-height:1.7}
    .doc-list li::before{content:'✓';position:absolute;left:0;color:var(--gold-ink);font-weight:900}
    /* 資料を開くボタンと、相談へ進む控えめな入口 */
    .doc-btns{display:flex;flex-wrap:wrap;align-items:center;gap:14px 20px}
    .doc-sub{
      font-size:14px;color:var(--gold-ink);font-weight:700;
      text-decoration:underline;text-underline-offset:4px;
    }
    .doc-sub:hover{color:var(--navy-deep)}
    .doc-shot{margin:0}

    /* ブランド動画（2026-11-11 追加） */
    .movie{
      position:relative;border-radius:18px;overflow:hidden;
      box-shadow:0 26px 60px rgba(13,31,60,.18), 0 0 0 1px rgba(184,150,62,.3);
      background:#0d1f3c;aspect-ratio:16/9;
    }
    .movie video{display:block;width:100%;height:100%;object-fit:cover}
    /* 再生ボタン。押されるまで動画は読み込まない */
    .movie-play{
      position:absolute;inset:0;width:100%;height:100%;border:0;cursor:pointer;
      display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;
      background:linear-gradient(180deg, rgba(13,31,60,.1), rgba(13,31,60,.55));
      font:inherit;color:#fff;
    }
    .movie-play .tri{
      width:84px;height:84px;border-radius:50%;
      background:var(--gold);box-shadow:0 10px 30px rgba(0,0,0,.35);
      display:grid;place-items:center;transition:transform .22s cubic-bezier(.22,1,.36,1);
    }
    .movie-play .tri::after{
      content:'';border-style:solid;border-width:15px 0 15px 25px;
      border-color:transparent transparent transparent #20170a;margin-left:6px;
    }
    .movie-play:hover .tri{transform:scale(1.07)}
    .movie-play .txt{font-size:15px;font-weight:900;text-shadow:0 2px 12px rgba(0,0,0,.6);line-height:1.6}
    .movie-play .txt small{display:block;font-size:12px;font-weight:700;opacity:.86;margin-top:2px}
    .movie-play.is-gone{display:none}
    .movie-note{font-size:12.5px;color:var(--muted);margin-top:14px;line-height:1.8}
    @media (max-width:860px){
      .movie-play .tri{width:64px;height:64px}
      .movie-play .tri::after{border-width:12px 0 12px 20px}
    }

    /* ご紹介いただける方への帯（細く、本来のお申し込みを食わないように） */
    .pt-band{
      display:grid;grid-template-columns:1fr 300px;gap:30px 40px;align-items:center;
      background:#fff;border:1px solid var(--line);border-left:6px solid var(--gold-ink);
      border-radius:18px;padding:34px 36px;
    }
    .pt-band-h{font-size:26px;line-height:1.5;margin:6px 0 14px}
    .pt-band-h em{font-style:normal;color:var(--gold-ink)}
    .pt-band-p{font-size:14.5px;line-height:1.95;color:var(--ink);margin:0 0 14px}
    .pt-band-ul{list-style:none;padding:0;margin:0;display:grid;gap:8px}
    .pt-band-ul li{
      font-size:13.5px;line-height:1.8;color:var(--muted);padding-left:22px;position:relative;
    }
    .pt-band-ul li::before{content:'✓';position:absolute;left:0;color:var(--gold-ink);font-weight:900}
    .pt-band-cta{text-align:center}
    .pt-band-cta .btn{width:100%}
    .pt-band-note{font-size:12px;line-height:1.75;color:var(--muted);margin:12px 0 0}
    /* 2つ目の帯（OEM）。1つ目との間を空ける */
    .pt-band--oem{margin-top:20px}
    /* 3つの形を比べるページへの一行（2026-11-22 追加） */
    /* ★この節は明るい地（sec--light）なので、金は濃い金（--gold-ink）を使うこと。
         明るい金にすると、白地の上で文字が読めなくなる。 */
    .pt-band-pick{margin:20px 0 0;text-align:center}
    .pt-band-pick a{
      font-size:14.5px;font-weight:800;color:var(--gold-ink);
      text-decoration:underline;text-underline-offset:5px;
    }
    .pt-band-pick a:hover{color:var(--navy-deep)}
    @media (max-width:860px){
      .pt-band{grid-template-columns:1fr;padding:26px 22px;gap:22px}
      .pt-band-h{font-size:21px}
    }

    /* ================================================================
       きらめき
       ★使うのは「光」だけで、位置や大きさは変えない。
         位置が動く飾りを足すと、文字がずれて読みにくくなるため。
       ================================================================ */

    /* 見出しの金文字に、ゆっくり光が流れる */
    .h2--w .accent-g, .price-v{
      background:linear-gradient(100deg,
        var(--gold) 0%, var(--gold-glow) 28%, #fff6d8 42%, var(--gold-glow) 56%, var(--gold) 80%);
      background-size:260% 100%;
      -webkit-background-clip:text;background-clip:text;
      -webkit-text-fill-color:transparent;color:transparent;
      animation:tjShine 6.5s linear infinite;
    }
    @keyframes tjShine{from{background-position:180% 0}to{background-position:-80% 0}}
    /* ★金文字の中の小さな添え書き（「（税別）」など）は光を流さない。
       光らせる指定は中の文字にも引き継がれるため、そのままでは
       小さな文字が金色の流れに溶けて読みにくくなる。 */
    .h2--w .accent-g small,.price-v small{
      background:none;-webkit-background-clip:border-box;background-clip:border-box;
      -webkit-text-fill-color:currentColor;animation:none;
    }

    /* 濃い背景の上の小さな光の粒 */
    .sec--dark, .hero{position:relative}
    .sec--dark::before{
      content:'';position:absolute;inset:0;pointer-events:none;z-index:0;
      background-image:
        radial-gradient(1.6px 1.6px at 14% 22%, rgba(255,245,214,.85), transparent 60%),
        radial-gradient(1.3px 1.3px at 68% 12%, rgba(255,245,214,.7), transparent 60%),
        radial-gradient(1.8px 1.8px at 86% 58%, rgba(255,245,214,.75), transparent 60%),
        radial-gradient(1.2px 1.2px at 31% 74%, rgba(255,245,214,.6), transparent 60%),
        radial-gradient(1.5px 1.5px at 54% 42%, rgba(255,245,214,.65), transparent 60%),
        radial-gradient(1.2px 1.2px at 92% 28%, rgba(255,245,214,.6), transparent 60%),
        radial-gradient(1.4px 1.4px at 8% 62%, rgba(255,245,214,.55), transparent 60%);
      animation:tjTwinkle 4.2s ease-in-out infinite;
    }
    .sec--dark > .wrap{position:relative;z-index:1}
    @keyframes tjTwinkle{0%,100%{opacity:.45}50%{opacity:1}}

    /* 金のボタンに光が走る */
    .btn--gold{position:relative;overflow:hidden}
    .btn--gold::after{
      content:'';position:absolute;top:0;left:-60%;width:40%;height:100%;pointer-events:none;
      background:linear-gradient(100deg, transparent, rgba(255,255,255,.55), transparent);
      transform:skewX(-18deg);
      animation:tjGlint 4.6s ease-in-out infinite;
    }
    @keyframes tjGlint{0%,62%{left:-60%}82%,100%{left:120%}}

    /* 料金の枠と、無料デモの手順の枠が、ほのかに光る */
    .pbox, .steps li{
      box-shadow:0 0 0 0 rgba(232,199,106,0);
      animation:tjGlow 5.2s ease-in-out infinite;
    }
    .steps li:nth-child(2),.pbox:nth-child(2){animation-delay:.5s}
    .steps li:nth-child(3),.pbox:nth-child(3){animation-delay:1s}
    .steps li:nth-child(4),.pbox:nth-child(4){animation-delay:1.5s}
    @keyframes tjGlow{
      0%,100%{box-shadow:0 0 0 0 rgba(232,199,106,0)}
      50%{box-shadow:0 0 26px -6px rgba(232,199,106,.32)}
    }

    /* ご紹介いただける方への帯を光らせる（2026-11-07 ご指示）
       ・金のふちがゆっくり明るくなったり落ち着いたりする
       ・ボタンの上を、たまに光がすっと走る
       ★大きさも位置も変えない。文字がずれると読みにくくなるため。 */
    .pt-band{position:relative;overflow:hidden;animation:tjBandGlow 5.6s ease-in-out infinite}
    .pt-band::before{
      content:'';position:absolute;inset:0;pointer-events:none;z-index:0;
      background:radial-gradient(520px 200px at 12% 0%, rgba(232,199,106,.16), transparent 70%);
    }
    .pt-band > *{position:relative;z-index:1}
    @keyframes tjBandGlow{
      0%,100%{box-shadow:0 0 0 0 rgba(232,199,106,0), 0 10px 28px rgba(13,31,60,.06)}
      50%{box-shadow:0 0 34px -4px rgba(232,199,106,.42), 0 10px 28px rgba(13,31,60,.08)}
    }
    .pt-band-cta .btn{position:relative;overflow:hidden}
    .pt-band-cta .btn::after{
      content:'';position:absolute;top:0;left:-60%;width:40%;height:100%;pointer-events:none;
      background:linear-gradient(100deg, transparent, rgba(255,255,255,.4), transparent);
      transform:skewX(-18deg);
      animation:tjGlint 4.6s ease-in-out infinite .9s;
    }

    /* 白いカードは、触れたときに縁が金に光る */
    .card:hover,.case:hover,.stat:hover{box-shadow:0 14px 34px rgba(13,31,60,.1), 0 0 0 1px rgba(184,150,62,.5)}

    /* ★動きを減らす設定の方には、きらめきも止める */
    @media (prefers-reduced-motion:reduce){
      .h2--w .accent-g,.price-v{animation:none;background:none;-webkit-text-fill-color:var(--gold-glow);color:var(--gold-glow)}
      .sec--dark::before,.btn--gold::after,.pbox,.steps li,.pt-band,.pt-band-cta .btn::after{animation:none}
    }

    /* ================================================================
       動き
       ★ずれ（CLS）を起こさないこと。
         大きさや位置が変わる動きは使わず、透明度とわずかな上下移動だけにする。
         移動量は12pxに抑え、要素の場所は最初から確定させている。
       ★JSが動かない場合も中身は見える。
         .tj-rv は「JSが動いたとき」だけ透明になる（下の .js-on 付き指定）。
       ================================================================ */
    .js-on .tj-rv{opacity:0;transform:translateY(12px)}
    .js-on .tj-rv.is-in{
      opacity:1;transform:none;
      transition:opacity .62s cubic-bezier(.22,1,.36,1), transform .62s cubic-bezier(.22,1,.36,1);
    }
    /* ★いちばん外側の保険
       「出す」指示を出したのに、ブラウザ側で動きが進まないまま
       止まってしまうことがある（画面が描かれていないときなど）。
       そのときは動きそのものをやめさせ、必ず中身を見せる。
       下のJSが、実際に透明のままのものが残っていたときだけ rv-off を付ける。 */
    .js-on.rv-off .tj-rv{opacity:1 !important;transform:none !important;transition:none !important}

    /* 並んだものは少しずつ遅らせる */
    .js-on .tj-rv.is-in:nth-child(2){transition-delay:.07s}
    .js-on .tj-rv.is-in:nth-child(3){transition-delay:.14s}
    .js-on .tj-rv.is-in:nth-child(4){transition-delay:.21s}
    .js-on .tj-rv.is-in:nth-child(5){transition-delay:.28s}
    .js-on .tj-rv.is-in:nth-child(6){transition-delay:.35s}
    .js-on .tj-rv.is-in:nth-child(7){transition-delay:.42s}
    .js-on .tj-rv.is-in:nth-child(8){transition-delay:.49s}

    /* カードに触れたときの浮き上がり */
    .card,.case,.ppt,.steps li,.flow li,.stat,.gal-item{
      transition:transform .26s cubic-bezier(.22,1,.36,1), box-shadow .26s, border-color .26s;
    }
    .card:hover,.case:hover,.stat:hover{transform:translateY(-3px);box-shadow:0 14px 34px rgba(13,31,60,.1);border-color:rgba(138,108,20,.4)}
    .ppt:hover,.steps li:hover{transform:translateY(-3px);border-color:rgba(232,199,106,.55)}

    /* 数字が増える動き（幅が変わらないよう、等幅の数字で表示する） */
    [data-tj-count]{font-variant-numeric:tabular-nums}

    /* デモ画面を読み取っている風の走査線（AIらしさ） */
    .shot{position:relative}
    .js-on .shot.is-in::after{
      content:'';position:absolute;left:0;right:0;top:0;height:120px;pointer-events:none;
      background:linear-gradient(180deg, rgba(232,199,106,0) 0%, rgba(232,199,106,.16) 55%, rgba(232,199,106,0) 100%);
      animation:tjScan 2.6s cubic-bezier(.4,0,.2,1) .25s 2;
    }
    @keyframes tjScan{from{transform:translateY(-120px)}to{transform:translateY(780px)}}

    /* 見出しの下に引かれる線 */
    .js-on h2.tj-rv.is-in::after{
      content:'';display:block;width:0;height:3px;margin-top:12px;border-radius:2px;
      background:linear-gradient(90deg,var(--gold),var(--gold-glow));
      animation:tjLine .7s cubic-bezier(.22,1,.36,1) .2s forwards;
    }
    @keyframes tjLine{to{width:78px}}

    /* ★動きを減らす設定の方には、いっさい動かさない */
    @media (prefers-reduced-motion:reduce){
      .js-on .tj-rv{opacity:1;transform:none;transition:none}
      .js-on .shot.is-in::after,.js-on h2.tj-rv.is-in::after{animation:none}
      .card:hover,.case:hover,.stat:hover,.ppt:hover,.steps li:hover{transform:none}
    }

    /* デモ動画の並びの説明（2026-11-24 追加）
       ★この節は濃い地（sec--dark）なので、明るい金（--gold-a）を使うこと。 */
    .vid-order{
      margin:10px 0 16px;font-size:13.5px;line-height:1.85;
      color:rgba(255,255,255,.72);text-align:center;
    }
    .vid-order b{color:var(--gold-a);font-weight:800}

    /* AIアシスト（チャット）の置き場所（2026-11-24 追加）
       ★このページは画面下に相談バーが出るため、既定の位置（下から22px）だと
         ボタンがバーに隠れる。バーの高さぶん持ち上げる。 */
    .chatbot-toggle{bottom:104px !important}
    .chatbot-panel{bottom:180px !important}
    .chatbot-label{bottom:120px !important}
    @media (max-width:760px){
      .chatbot-toggle{bottom:96px !important;right:16px !important}
      .chatbot-panel{bottom:168px !important;right:16px !important}
      /* スマホでは札が画面からはみ出すので出さない */
      .chatbot-label{display:none !important}
    }

    /* 最初の画面から費用対効果へ（2026-11-24 追加）
       ★ここは明るい地なので、金は濃い金（--gold-ink）を使うこと。
         明るい金にすると白地の上で読めなくなる。 */
    .hero-roi{
      /* ★下の余白は必ず残すこと。0にすると、下線が金のボタンに
           くっついて読めなくなる（2026-11-24 実機で確認）。 */
      margin:22px 0 24px;
      /* ★2026-11-24：この一文を強く見せたいとのご指示で、横並びをやめて
           縦積みにし、左に金の線を引いた。1行目を大きく見せるため。 */
      padding:14px 0 14px 16px;
      border-left:4px solid var(--gold-ink);
      background:linear-gradient(90deg,rgba(232,199,106,.14),rgba(232,199,106,0) 72%);
      border-radius:0 10px 10px 0;
    }
    .hero-roi-l{
      margin:0 0 8px;font-size:18px;font-weight:800;line-height:1.65;
      color:var(--navy-deep);letter-spacing:.01em;
    }
    /* 金の下線で、数字の話であることを目立たせる */
    .hero-roi-l em{
      font-style:normal;font-weight:900;color:var(--navy-deep);
      background:linear-gradient(transparent 62%, rgba(232,199,106,.55) 62%);
      padding:0 2px;
    }
    .hero-roi-a{
      display:inline-flex;align-items:center;gap:7px;
      font-size:14.5px;font-weight:800;color:var(--gold-ink);
      text-decoration:underline;text-underline-offset:5px;
    }
    .hero-roi-a:hover{color:var(--navy-deep)}
    .hero-roi-a .ar{transition:transform .2s}
    .hero-roi-a:hover .ar{transform:translateX(3px)}

    /* 開発実績の「中でやっていること」（2026-11-24 追加） */
    .case-d{margin:12px 0 0;padding:0 0 0 18px;list-style:none}
    .case-d li{
      position:relative;font-size:13.5px;line-height:1.85;color:var(--muted);
      padding:3px 0;
    }
    .case-d li::before{
      content:"";position:absolute;left:-14px;top:13px;
      width:6px;height:6px;border-radius:50%;background:var(--gold-ink);
    }

    /* 作れるものの幅（デモ10種類・2026-11-24 追加）
       ★ここは納品実績ではないので、見た目も実績カードと変える。 */
    .more-w{margin-top:46px;padding-top:34px;border-top:1px solid rgba(26,47,94,.14)}
    .more-h{font-size:19px;font-weight:800;color:var(--navy-deep);margin:0 0 8px}
    .more-lead{font-size:14.5px;line-height:1.95;color:var(--muted);margin:0 0 20px}
    .more-g{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}
    .more-c{
      display:block;padding:15px 17px;border-radius:12px;
      background:#fff;border:1px solid rgba(26,47,94,.12);
      transition:border-color .2s, transform .2s;
    }
    .more-c:hover{border-color:var(--gold-ink);transform:translateY(-2px)}
    .more-ind{display:block;font-size:11.5px;font-weight:800;letter-spacing:.08em;color:var(--gold-ink)}
    .more-n{display:block;font-size:15px;font-weight:800;color:var(--navy-deep);margin:4px 0 6px}
    .more-f{display:block;font-size:12.5px;line-height:1.75;color:var(--muted)}

    /* 費用対効果の試算（2026-11-24 追加） */
    .roi-box{
      margin-top:26px;padding:28px 26px;border-radius:16px;
      background:#fff;border:1px solid rgba(26,47,94,.14);
      box-shadow:0 18px 44px rgba(26,47,94,.07);
    }
    .roi-h{font-size:18px;font-weight:800;color:var(--navy-deep);margin:0 0 18px}
    .roi-in{display:grid;grid-template-columns:repeat(2,1fr);gap:14px 20px}
    .roi-f{display:block}
    .roi-l{display:block;font-size:13px;font-weight:700;color:var(--muted);margin-bottom:6px}
    .roi-w{display:flex;align-items:center;gap:8px}
    .roi-w input{
      flex:1;min-width:0;padding:11px 12px;font-size:16px;font-weight:700;
      color:var(--navy-deep);background:#fbfcfe;
      border:1px solid rgba(26,47,94,.2);border-radius:9px;
      font-variant-numeric:tabular-nums;
    }
    .roi-w input:focus{outline:none;border-color:var(--gold-ink);background:#fff}
    .roi-u{font-size:13px;font-weight:700;color:var(--muted);white-space:nowrap}
    .roi-help{margin:12px 0 0;font-size:12.5px;line-height:1.85;color:var(--muted)}
    .roi-out{
      display:grid;grid-template-columns:repeat(4,1fr);gap:12px;
      margin-top:22px;padding-top:22px;border-top:1px dashed rgba(26,47,94,.18);
    }
    .roi-o{text-align:center;padding:14px 8px;border-radius:12px;background:#f6f8fc}
    .roi-ol{margin:0 0 6px;font-size:12px;font-weight:700;color:var(--muted);line-height:1.5}
    .roi-ov{margin:0;font-size:24px;font-weight:900;color:var(--navy-deep);font-variant-numeric:tabular-nums;line-height:1.2}
    .roi-ov small{font-size:12px;font-weight:700;margin-left:3px;color:var(--muted)}
    /* 差引がマイナスのときは、赤にして分かるようにする（隠さない） */
    .roi-o.is-minus .roi-ov{color:#c0392b}
    .roi-pb{margin:16px 0 0;text-align:center;font-size:14px;color:var(--muted)}
    .roi-pb strong{color:var(--navy-deep);font-size:17px;font-weight:900}
    .roi-note{margin:14px 0 0;font-size:12px;line-height:1.85;color:var(--muted)}
    /* ★2026-11-24 修正：費用対効果の節は明るい地なのに、
         濃い地用の部品（.cmp-h / .ppt / .varies）をそのまま使っていたため、
         白い文字が白に近い地に乗って読めなくなっていた。
         （公開後に実機で測って気づいた。見出し2つとカード4枚が見えていなかった）
         この節の中だけ、明るい地用の色に上書きする。 */
    #roi .cmp-h{color:var(--navy-deep)}
    #roi .varies{
      background:#fff;border:1px solid rgba(26,47,94,.12);border-radius:14px;padding:20px 22px;
    }
    #roi .varies h3{color:var(--navy-deep)}
    #roi .varies p{color:var(--muted)}
    #roi .ppt{
      background:#fff;border:1px solid rgba(26,47,94,.12);border-radius:14px;padding:18px 18px;
    }
    #roi .ppt-t{color:var(--navy-deep);font-weight:800}
    #roi .ppt-b{color:var(--muted)}

    /* 通常の開発と並べる欄（2026-11-24 追加） */
    .roi-cmp{margin-top:22px}
    .roi-cmp .roi-o.is-ours{background:rgba(232,199,106,.16)}
    .cmp-empty{
      margin:18px 0 0;padding:16px;border-radius:10px;text-align:center;
      background:#f6f8fc;font-size:13px;color:var(--muted);
    }
    .cmp-res{margin-top:18px;padding-top:18px;border-top:1px dashed rgba(26,47,94,.18)}
    .cmp-res .roi-pb strong{font-size:15px}
    .roi-never{margin:10px 0 0;padding-left:20px}
    .roi-never li{font-size:14px;line-height:2;color:var(--muted)}

    /* ---- スマホ ---- */
    @media (max-width:980px){
      .more-g{grid-template-columns:1fr}
      .roi-in{grid-template-columns:1fr}
      .roi-out{grid-template-columns:repeat(2,1fr)}
      .gal{grid-template-columns:1fr;gap:22px}
      .grid-4{grid-template-columns:repeat(2,1fr)}
      .grid-3{grid-template-columns:repeat(2,1fr)}
      .steps{grid-template-columns:repeat(2,1fr)}
      .stats{grid-template-columns:repeat(2,1fr)}
      .hero-badges{grid-template-columns:repeat(2,1fr)}
      .doc{grid-template-columns:1fr;gap:26px}
    }
    @media (max-width:640px){
      body{font-size:15.5px;line-height:1.8}
      .grid-3,.grid-4,.steps,.stats{grid-template-columns:1fr}
      .qz-opts{grid-template-columns:1fr}
      .qz-nums{grid-template-columns:1fr}
      .doc{grid-template-columns:1fr;gap:26px}
      .qz-cta .btn{width:100%}
      .qz-again{width:100%}
      .know ul{grid-template-columns:1fr}
      .hero-cta .btn{width:100%}
      .flow li{flex-direction:column;gap:8px}
      .case-n>div{flex-direction:column;gap:2px}
      /* 画面下の固定ボタンに隠れないよう、下に余白を取る */
      body{padding-bottom:84px}
    }
`;

/* ================================================================== *
 *  ページ全体
 * ================================================================== */
function buildPage() {
  return `<!DOCTYPE html>
<html lang="ja">
<head>
<!--
  ============================================================================
   TRUSTEP JAPAN - AIシステム開発（次世代型FDE）
   このファイルは tools/build-fde-lp.mjs が作っています。
   直接ここを直すと、次に作り直したときに消えます。
   文章は tools/fde-lp-data.mjs、組み立ては tools/build-fde-lp.mjs を直してください。

   本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
   Generated with SoloptiLinkAI (c) SoloptiLink
   著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
  ============================================================================
-->
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(meta.title)}</title>
<meta name="description" content="${esc(meta.description)}">
<meta name="keywords" content="${esc(keywords.join(','))}">
<meta name="robots" content="index,follow,max-snippet:-1,max-image-preview:large">
<meta name="author" content="TRUSTEP JAPAN株式会社">
<link rel="canonical" href="${meta.url}">

<meta property="og:type" content="website">
<meta property="og:site_name" content="TRUSTEP JAPAN株式会社">
<meta property="og:locale" content="ja_JP">
<meta property="og:title" content="${esc(meta.ogTitle)}">
<meta property="og:description" content="${esc(meta.ogDescription)}">
<meta property="og:url" content="${meta.url}">
<!-- ★共有されたときに出る画像。無いと、LINEやSlackに貼られても
     文字だけになり、開いてもらえる割合が大きく下がる。
     WebP に対応していない所があるため JPEG を指定する。 -->
<meta property="og:image" content="https://trustep-japan.co.jp/assets/images/ogp-fde.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="契約前に、御社専用のAIシステムを無料で体験してから契約。月額30万円〜（税別）・初期費用0円・1ヶ月から。TRUSTEP JAPAN株式会社">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="https://trustep-japan.co.jp/assets/images/ogp-fde.jpg">
<meta name="twitter:title" content="${esc(meta.ogTitle)}">
<meta name="twitter:description" content="${esc(meta.ogDescription)}">

<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%230d1f3c'/%3E%3Cpath d='M16 20 L48 20 M16 32 L38 32 M16 44 L30 44' stroke='%23e8c76a' stroke-width='4' stroke-linecap='round'/%3E%3Ccircle cx='46' cy='44' r='6' fill='none' stroke='%23e8c76a' stroke-width='3'/%3E%3C/svg%3E">
<link rel="apple-touch-icon" href="/assets/images/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">

<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;700;900&family=Playfair+Display:wght@700&display=swap">
<!-- 読み込み指定の版番号（?v=…）は、公開時に tools/bust-asset-cache.mjs が自動で付けます -->
<link rel="stylesheet" href="/assets/css/industry.css">

<script type="application/ld+json">
${jsonLd()}
</script>

<!-- Google アナリティクス -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-EX5Q21DV8S"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-EX5Q21DV8S');
</script>

<style>${css}</style>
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
        <li><a href="/services.html">サービス</a></li>
        <li aria-hidden="true">/</li>
        <li><span aria-current="page">AIシステム開発（次世代型FDE）</span></li>
      </ol>
    </div>
  </nav>
${secHero()}
${secMovie()}
${secWhatFde()}
${secProblems()}
${secDemo()}
${secShigoto()}
${secSystems()}
${secCases()}
${secVoice()}
${secPricing()}
${secRoi()}
${secQuiz()}
${secFlow()}
${secDoc()}
${secCompany()}
${secPartner()}
${secFaq()}
  <!-- 他の展開モデルへの動線（FC / OEM） -->
  <section class="xm" aria-label="他の展開モデル">
    <div class="xm-in">
      <p class="xm-eyebrow">Other Models</p>
      <h2 class="xm-h">他の取り組み方も、ご用意しています。</h2>
      <p class="xm-lead">御社の体制やご希望に合わせて、関わり方をお選びいただけます。</p>
      <div class="xm-grid">
        <a class="xm-card" href="/grow/"><span class="xm-badge">フランチャイズ</span><span class="xm-ttl">AIフランチャイズ加盟（TRUSTEP GROW）</span><span class="xm-desc">当社の仕組みとブランドを使い、AIシステム開発を新規事業として始められます。</span><span class="xm-go">詳しく見る →</span></a>
        <a class="xm-card" href="/fde-oem-lp.html"><span class="xm-badge">OEM提供</span><span class="xm-ttl">AI OEM・FDE OEM提供</span><span class="xm-desc">当社が開発するAI業務システムを、御社のブランドでお客様にご提供いただけます。</span><span class="xm-go">詳しく見る →</span></a>
      </div>
    </div>
  </section>
  <style>
  .xm{background:linear-gradient(180deg,#0a1428,#070d1c);border-top:1px solid rgba(255,255,255,.06);padding:4.5rem 1.25rem}
  .xm-in{max-width:1000px;margin:0 auto;text-align:center}
  .xm-eyebrow{color:#e8c76a;font-size:.78rem;font-weight:700;letter-spacing:.18em;text-transform:uppercase;margin:0 0 .8rem}
  .xm-h{color:#fff;font-size:clamp(1.3rem,3vw,1.9rem);font-weight:800;margin:0 0 .7rem;line-height:1.5}
  .xm-lead{color:rgba(255,255,255,.72);font-size:.98rem;line-height:1.8;max-width:34em;margin:0 auto 2.2rem}
  .xm-grid{display:flex;flex-wrap:wrap;gap:16px;justify-content:center}
  .xm-card{display:flex;flex-direction:column;gap:7px;text-align:left;text-decoration:none;flex:1 1 260px;max-width:340px;padding:1.5rem 1.4rem;border:1px solid rgba(232,199,106,.3);border-radius:14px;background:rgba(255,255,255,.02);transition:transform .2s,border-color .2s,box-shadow .2s}
  .xm-card:hover{transform:translateY(-4px);border-color:rgba(232,199,106,.6);box-shadow:0 16px 40px rgba(0,0,0,.4)}
  .xm-badge{align-self:flex-start;color:#e8c76a;border:1px solid rgba(232,199,106,.5);border-radius:999px;padding:.25rem .8rem;font-size:.72rem;font-weight:700;letter-spacing:.05em}
  .xm-ttl{color:#fff;font-size:1.08rem;font-weight:700;line-height:1.5;margin-top:.3rem}
  .xm-desc{color:rgba(255,255,255,.66);font-size:.9rem;line-height:1.75}
  .xm-go{color:#e8c76a;font-size:.86rem;font-weight:700;margin-top:.4rem}
  @media(max-width:600px){.xm{padding:3.2rem 1rem}}
  </style>
${secForm()}

  <footer class="tj-foot">
    <div class="wrap">
      <p class="tj-foot-name">TRUSTEP JAPAN株式会社</p>
      <p>AIシステム開発・業務システム開発／経営コンサルティング／補助金申請支援／法人向け生成AI研修</p>
      <p>〒102-0074 東京都千代田区九段南1-5-6 りそな九段ビル5F ／ TEL 03-6869-5250 ／ info@trustep-japan.co.jp</p>
      <nav class="tj-foot-links" aria-label="フッターナビゲーション">
        <a href="/index.html">ホーム</a>
        <a href="/services.html">サービス</a>
        <a href="/industries/index.html">業種から探す</a>
        <a href="/case-studies.html">導入事例</a>
        <a href="/claude-training-lp.html">Claude研修プログラム</a>
        <a href="/fde-partner-lp.html">紹介代理店の募集</a>
        <a href="/about.html">会社概要</a>
        <a href="/contact.html">お問い合わせ</a>
        <a href="/privacy-policy.html">プライバシーポリシー</a>
      </nav>
      <p class="tj-foot-c">© TRUSTEP JAPAN Co., Ltd. All Rights Reserved.</p>
    </div>
  </footer>

<!-- 画面下に常に出る相談ボタン -->
<div class="tj-sticky" data-tj-sticky>
  <div class="tj-sticky-in">
    <div class="tj-sticky-txt">
      <b>契約前に、御社専用の無料デモをご確認いただけます</b>
      <span>月額30万円〜（税別）／初期費用0円／1ヶ月から／ご返信は原則1営業日以内</span>
    </div>
    <div class="tj-sticky-btns">
      <a class="s-tel" href="tel:0368695250">☎ 電話</a>
      <a class="s-form" href="#${FORM_ID}" data-tj-jump>無料デモを相談する</a>
    </div>
  </div>
</div>
<script>
  /* ブランド動画
     ★押されるまで読み込まない。62秒で3.2MBあるため、
       見ない方にまで読ませると、ページの表示が重くなる。
       src を最初から書かず、ここで初めて入れている。
     ★自動では再生しない。音声が入っているので、勝手に鳴ると不快になる。 */
  (function () {
    var box = document.querySelector('[data-tj-movie]');
    if (!box) return;
    var v = box.querySelector('video');
    var btn = box.querySelector('[data-tj-movie-play]');
    if (!v || !btn) return;
    btn.addEventListener('click', function () {
      if (!v.src) v.src = v.getAttribute('data-tj-src');
      /* 操作バーは、再生を始めてから出す。
         最初から出すと、押しても何も起きないボタンが二重に並ぶ。 */
      v.controls = true;
      btn.classList.add('is-gone');
      var p = v.play();
      if (p && p.catch) p.catch(function () { /* 再生できないときは操作ボタンを出したまま */ });
    });
  })();
</script>
<script src="/assets/js/lead-form.js" defer></script>
<!-- ★2026-11-24 追加：AIアシスト（チャット）。
     chatbot.js が本体、ai-assistant.js が横に出る吹き出しの札。
     ★外部のAIは呼んでいません。用意した受け答えから返す形なので、
       利用料はかかりません。FDEの受け答えは chatbot.js に足してあります。 -->
<script src="/assets/js/chatbot.js" defer></script>
<script src="/assets/js/ai-assistant.js" defer></script>
<script>
  /* ==================================================================
     「#apply」付きで来た方を、確実にフォームまで連れていく
     ★実際に起きていたこと
       ご案内メールや検索結果から fde-lp.html#apply で来ると、
       フォームではなくページの先頭に着いてしまっていた。
       ページが長いうえ、全体に「なめらかに動く」指定が入っているため、
       読み込みの途中で移動が打ち切られていた。
     ★直し方
       読み込みが終わってから、動きなしで一気にその場所へ移す。
       画像の読み込みで位置がずれることもあるので、少し後にもう一度合わせる。
     ================================================================== */
  (function () {
    var h = window.location.hash;
    if (!h || h.length < 2) return;
    function go() {
      var t = null;
      try { t = document.getElementById(h.slice(1)); } catch (e) { return; }
      if (!t) return;
      var y = t.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop || 0);
      try { window.scrollTo({ top: y, behavior: 'auto' }); }
      catch (e) { window.scrollTo(0, y); }
    }
    window.addEventListener('load', function () { go(); setTimeout(go, 500); });
  })();

  /* ==================================================================
     30秒診断
     ・3つ選ぶと、合計点から目安を出す
     ・選んだ内容は、相談フォームの本文へ自動で書き写す
       （「何を作るべきか分からない」方の入力の手間をなくすため）
     ・JSが動かない場合でも、質問と選択肢は読める（中身は隠していない）
     ================================================================== */
  (function () {
    var box = document.querySelector('[data-tj-quiz]');
    if (!box) return;
    var RESULTS = ${JSON.stringify(quiz.results)};
    var steps = [].slice.call(box.querySelectorAll('[data-qz-step]'));
    var result = box.querySelector('[data-qz-result]');
    var score = 0, picked = [], at = 0;

    function show(i) {
      steps.forEach(function (s, n) { s.hidden = n !== i; });
      result.hidden = true;
    }
    function finish() {
      var r = null;
      for (var i = 0; i < RESULTS.length; i++) { if (score <= RESULTS[i].max) { r = RESULTS[i]; break; } }
      if (!r) r = RESULTS[RESULTS.length - 1];
      steps.forEach(function (s) { s.hidden = true; });
      result.hidden = false;
      box.querySelector('[data-qz-label]').textContent = r.label;
      box.querySelector('[data-qz-months]').textContent = r.months;
      box.querySelector('[data-qz-price]').textContent = r.price;
      box.querySelector('[data-qz-screens]').textContent = r.screens;
      box.querySelector('[data-qz-body]').textContent = r.body;
    }

    box.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-qz-pick]');
      if (b) {
        score += parseInt(b.getAttribute('data-qz-pick'), 10) || 0;
        picked.push(b.getAttribute('data-qz-val'));
        at += 1;
        if (at >= steps.length) finish(); else show(at);
        return;
      }
      if (ev.target.closest('[data-qz-again]')) {
        score = 0; picked = []; at = 0; show(0);
        return;
      }
      /* 結果からフォームへ進むとき、選んだ内容を本文へ書き写す */
      if (ev.target.closest('[data-qz-go]')) {
        var ta = document.querySelector('form[data-tj-form] textarea[name="message"]');
        if (ta && !ta.value.trim() && picked.length) {
          var lbl = (box.querySelector('[data-qz-label]') || {}).textContent || '';
          var mo = (box.querySelector('[data-qz-months]') || {}).textContent || '';
          /* ★改行は join で作る。
             この部分はページを組み立てる側のテンプレートの中にあるため、
             文字列に書いた改行の指定がそのまま実際の改行になり、
             JavaScript が途中で切れて動かなくなっていた。 */
          ta.value = [
            '30秒診断の結果：' + lbl + '（目安 ' + mo + '）',
            '・手間がかかっている業務：' + (picked[0] || ''),
            '・使う人数：' + (picked[1] || ''),
            '・いまの管理方法：' + (picked[2] || '')
          ].join(String.fromCharCode(10));
          ta.dispatchEvent(new Event('input', { bubbles: true }));
        }
      }
    });
  })();

  /* ==================================================================
     費用対効果の試算（★2026-11-24 追加）
     ・入れた数字から、年間の削減時間・削減額・当社の費用・差引を出す
     ・何ヶ月で費用を上回るかは、月ごとに積み上げて最初に超える月を探す
       （開発中は月額30万円、終わったら保守5万円と、額が変わるため
         「年間の平均」で割ると実態とずれる）
     ・減らない前提を入れたときは、ごまかさず「減りません」と出す
     ・結果は相談フォームの本文へ書き写す（お客様の前提のまま届く）
     ★画面に出るのは、すべてお客様が入れた前提での計算結果。
       当社が約束する成果ではない旨を、画面にも書いてある。
     ================================================================== */
  (function () {
    var box = document.querySelector('[data-tj-roi]');
    if (!box) return;

    var MONTHLY = 300000;   /* 開発中の月額（税別） */
    var UPKEEP  = 50000;    /* 納品後の保守（税別・月） */
    var LIMIT   = 48;       /* 何ヶ月先まで探すか */

    function num(k) {
      var el = box.querySelector('[data-roi="' + k + '"]');
      var v = el ? parseFloat(el.value) : NaN;
      return isFinite(v) ? v : 0;
    }
    function put(k, text) {
      var el = box.querySelector('[data-roi-out="' + k + '"]');
      if (el) el.textContent = text;
    }
    function yen(n) { return Math.round(n).toLocaleString('ja-JP'); }

    var last = null;

    function calc() {
      var people = Math.max(0, num('people'));
      var before = Math.max(0, num('before'));
      var after  = Math.max(0, num('after'));
      var days   = Math.max(0, num('days'));
      var wage   = Math.max(0, num('wage'));
      var months = Math.min(12, Math.max(1, Math.round(num('months')) || 1));

      var cutMin = Math.max(0, before - after);                  /* 1人1日で減る分 */
      var hoursM = people * cutMin / 60 * days;                  /* 1ヶ月で減る時間 */
      var hoursY = hoursM * 12;
      var moneyM = hoursM * wage;
      var moneyY = moneyM * 12;
      var costY  = MONTHLY * months + UPKEEP * Math.max(0, 12 - months);
      var diff   = moneyY - costY;

      put('hours', hoursY ? yen(hoursY) : '0');
      put('money', yen(moneyY));
      put('cost',  yen(costY));
      put('diff',  (diff >= 0 ? '' : '−') + yen(Math.abs(diff)));

      /* 差引がマイナスのときは色を変える（良く見せない） */
      var diffBox = box.querySelector('[data-roi-out="diff"]');
      if (diffBox && diffBox.closest('.roi-o')) {
        diffBox.closest('.roi-o').classList.toggle('is-minus', diff < 0);
      }

      /* 何ヶ月で上回るか：月ごとに積み上げて最初に超える月を探す */
      var pb = '—';
      if (moneyM <= 0) {
        pb = '減る時間が0のため、計算できません';
      } else {
        var cum = 0, paid = 0, found = 0;
        for (var m = 1; m <= LIMIT; m++) {
          cum += moneyM;
          paid += (m <= months) ? MONTHLY : UPKEEP;
          if (cum >= paid) { found = m; break; }
        }
        pb = found ? (found + 'ヶ月目') : (LIMIT + 'ヶ月以内には上回りません');
      }
      put('payback', pb);

      last = {
        people: people, before: before, after: after, days: days,
        wage: wage, months: months,
        hoursY: hoursY, moneyY: moneyY, costY: costY, diff: diff, pb: pb
      };
    }

    /* ------------------------------------------------------------
       通常の開発（一括）と、当社（月額）を並べる
       ★相場は使わない。お客様が入れた見積り額だけで計算する。
       ★金額が入っていないときは、何も出さない（0円の他社と比べない）。
       ★開発にかける月数は、上の試算の欄と同じ値を使う。
       ------------------------------------------------------------ */
    var cmp = document.querySelector('[data-tj-cmp]');

    function compare() {
      if (!cmp) return;
      var res   = cmp.querySelector('[data-cmp-res]');
      var empty = cmp.querySelector('[data-cmp-empty]');
      var qEl = cmp.querySelector('[data-cmp="quote"]');
      var uEl = cmp.querySelector('[data-cmp="upkeep"]');
      var quote  = qEl ? parseFloat(qEl.value) : NaN;
      var upkeep = uEl ? parseFloat(uEl.value) : NaN;
      quote  = isFinite(quote)  ? Math.max(0, quote)  : 0;
      upkeep = isFinite(upkeep) ? Math.max(0, upkeep) : 0;

      if (quote <= 0) {
        if (res) res.hidden = true;
        if (empty) empty.hidden = false;
        return;
      }
      if (res) res.hidden = false;
      if (empty) empty.hidden = true;

      var months = Math.min(12, Math.max(1, Math.round(num('months')) || 1));
      var o1 = quote + upkeep * 12;
      var o3 = quote + upkeep * 36;
      var u1 = MONTHLY * months + UPKEEP * Math.max(0, 12 - months);
      var u3 = MONTHLY * months + UPKEEP * Math.max(0, 36 - months);

      function set(k, v) {
        var el = cmp.querySelector('[data-cmp-out="' + k + '"]');
        if (el) el.textContent = yen(v);
      }
      set('o1', o1); set('u1', u1); set('o3', o3); set('u3', u3);

      function diff(k, a, b) {
        var el = cmp.querySelector('[data-cmp-out="' + k + '"]');
        if (!el) return;
        var d = a - b;   /* プラス = 当社のほうが少ない */
        el.textContent = (d >= 0 ? '当社が ' : '当社が ') + yen(Math.abs(d)) + '円 ' + (d >= 0 ? '少ない' : '多い');
        el.style.color = (d >= 0) ? '' : '#c0392b';
      }
      diff('d1', o1, u1);
      diff('d3', o3, u3);
    }

    function all() { calc(); compare(); }

    box.addEventListener('input', all);
    box.addEventListener('change', all);
    if (cmp) {
      cmp.addEventListener('input', compare);
      cmp.addEventListener('change', compare);
    }
    all();

    /* 試算を相談フォームの本文へ書き写す。
       ★すでに書かれている内容は消さない（診断の結果などを残す）。 */
    box.addEventListener('click', function (ev) {
      if (!ev.target.closest('[data-roi-go]')) return;
      var ta = document.querySelector('form[data-tj-form] textarea[name="message"]');
      if (!ta || ta.value.trim() || !last) return;
      var NL = String.fromCharCode(10);
      ta.value = [
        ${JSON.stringify(roi.prefillHead)},
        '・この作業をしている人数：' + last.people + '人',
        '・1人あたり1日：' + last.before + '分 → ' + last.after + '分',
        '・月の稼働日数：' + last.days + '日／1時間あたりの人件費：' + yen(last.wage) + '円',
        '・開発にかける月数の見込み：' + last.months + 'ヶ月',
        '',
        '・減る時間（年間）：約' + yen(last.hoursY) + '時間',
        '・減る人件費（年間）：約' + yen(last.moneyY) + '円',
        '・当社費用（初年度）：' + yen(last.costY) + '円',
        '・差引（年間）：' + (last.diff >= 0 ? '' : '−') + yen(Math.abs(last.diff)) + '円',
        '・費用を上回るまで：' + last.pb,
        '',
        '※サイトの計算欄に入力した前提での試算です。'
      ].join(NL);
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    });
  })();

  /* ==================================================================
     ご用件をあらかじめ入れておく
     「提案資料を受け取る」など、何のためのお問い合わせかが
     はっきりしているボタンから来た方には、本文に用件を入れておく。
     打ち込む手間が減るほど、最後まで送っていただける。
     ★すでに書かれている内容は上書きしない（診断の結果などを消さない）。
     ================================================================== */
  (function () {
    document.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-tj-prefill]');
      if (!b) return;
      var ta = document.querySelector('form[data-tj-form] textarea[name="message"]');
      if (!ta || ta.value.trim()) return;
      ta.value = b.getAttribute('data-tj-prefill') || '';
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    });
  })();

  /* ==================================================================
     動き（このページだけ）
     ・中身はJSが無くても見える。JSが動いたときだけ .js-on を付け、
       そこで初めて「出てくる前は透明」という指定が効く。
     ・動きを減らす設定の方には、何もしない。
     ・画面に入った要素だけを動かし、一度動いたら観測をやめる（軽くする）。
     ================================================================== */
  (function () {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    document.documentElement.classList.add('js-on');

    /* --- 1. 出てくる動きを付ける対象を選ぶ --- */
    var sel = '.sec > .wrap > *, .hero-badges li, .grid > *, .steps li, .flow li, .stats .stat,'
            + ' .faq details, .gb-g, .what-row, .ppt, .gal-item, .shot, .vid, .know, .varies, .tbl-wrap';
    var items = [];
    document.querySelectorAll(sel).forEach(function (el) {
      if (el.closest('.hero')) return;              /* ファーストビューは最初から見せる */
      if (el.closest('[data-tj-formbox]')) return;  /* 入力欄は動かさない（押しにくくなる） */
      el.classList.add('tj-rv');
      items.push(el);
    });

    /* ★見えなくなる事故を防ぐ作り
       画面に入ったかの判定は、ブラウザや状況によって取りこぼすことがある。
       取りこぼすと「中身が透明のまま」になり、ページが白紙に見える。
       そこで次の3つで必ず出るようにしている。
         (1) 読み込んだ直後に、すでに画面内にあるものを出す
         (2) 画面に入った合図（IntersectionObserver）で出す
         (3) スクロールのたびにも自分で確かめる（取りこぼしの保険）
         (4) それでも残ったものは3秒後にすべて出す（最後の保険） */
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
      for (var i = items.length - 1; i >= 0; i--) {
        if (inView(items[i])) reveal(items[i]);
      }
    }

    var io = null;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) reveal(e.target); });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 });
      items.forEach(function (el) { io.observe(el); });
    }

    sweep();                                                   /* (1) */
    /* ★スクロールの合図は1か所にまとめる。
       以前は「出てくる動き」と「数字の動き」で別々に待ち時間を取り合い、
       片方が先に待ちを確保すると、もう片方が一度も動かなかった。 */
    var t = null;
    function onScroll() {
      if (t) return;
      t = setTimeout(function () { t = null; sweep(); if (window.__tjCount) window.__tjCount(); }, 120);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () { sweep(); if (window.__tjCount) window.__tjCount(); }, { passive: true });
    setTimeout(function () {                                   /* (4) */
      items.forEach(function (el) { el.classList.add('is-in'); });
      if (io) io.disconnect();
    }, 3000);
    /* (5) それでも透明のまま残っていたら、動きをやめて必ず見せる。
       「出す」指示は出ているのに、ブラウザ側で動きが進まず
       透明のまま止まることが実際にあった（画面が描かれていないとき）。
       ここは見え方の最後の砦なので、判定は実際の透明度を測って行う。
       ★6秒で見る理由：3秒の保険が出す指示を出したあと、
       いちばん遅いものでも 0.49秒待って 0.62秒かけて出終わる（4.2秒ごろ）。
       そこに余裕を足した時刻でないと、正常に動いている最中に
       「止まっている」と誤って判断し、動きを消してしまう。 */
    setTimeout(function () {
      if (!window.getComputedStyle) return;
      for (var i = 0; i < items.length; i++) {
        var op = parseFloat(window.getComputedStyle(items[i]).opacity);
        if (op === op && op < 0.9) {
          document.documentElement.classList.add('rv-off');
          return;
        }
      }
    }, 6000);

    /* --- 2. 数字が増える動き --- */
    var counters = [].slice.call(document.querySelectorAll('[data-tj-count]'));
    function runCount(el) {
      if (el.dataset.tjDone) return;
      el.dataset.tjDone = '1';
      var to = parseFloat(el.getAttribute('data-tj-count'));
      var suffix = el.getAttribute('data-tj-suffix') || '';
      var start = null, dur = 1100;
      function tick(t) {
        if (!start) start = t;
        var p = Math.min(1, (t - start) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(to * eased).toLocaleString('ja-JP') + suffix;
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
    function sweepCount() {
      counters.forEach(function (el) { if (inView(el)) runCount(el); });
    }
    window.__tjCount = sweepCount;
    sweepCount();
  })();
</script>
<script>
  /* 操作動画
     ・1本あたり700KB前後。見ない方に読み込ませないよう preload="none" にしている。
       この指定があると、src を入れただけでは通信は起きず、再生したときに初めて読む。
     ・画面に入ったら再生、外れたら止める（通信と電池を使わないため）
     ・業種のボタンで切り替える
     ・動きを減らす設定の方には自動再生せず、操作ボタンを出す

     ★観測器は切断しない。
       以前は一度画面に入った時点で観測をやめる作りにしていたが、
       読み込みの途中で一瞬だけ条件を満たして観測をやめてしまい、
       スクロールしても再生が始まらないことがあった。 */
  (function () {
    var box = document.querySelector('[data-tj-videos]');
    if (!box) return;
    var vids = [].slice.call(box.querySelectorAll('video'));
    if (!vids.length) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    vids.forEach(function (v) {
      if (!v.src) v.src = v.getAttribute('data-tj-video'); /* preload="none" なのでここでは通信しない */
      if (reduce) v.controls = true;
    });

    function shown() {
      var p = box.querySelector('.vid-panel:not([hidden])');
      return p ? p.querySelector('video') : null;
    }
    function play(v) {
      if (!v || reduce) return;
      var pr = v.play();
      if (pr && pr.catch) pr.catch(function () { v.controls = true; });
    }

    box.querySelectorAll('[data-tj-vtab]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-tj-vtab');
        box.querySelectorAll('[data-tj-vtab]').forEach(function (o) { o.setAttribute('aria-selected', String(o === b)); });
        box.querySelectorAll('.vid-panel').forEach(function (p) {
          var on = p.id === 'vp-' + id;
          p.hidden = !on;
          var v = p.querySelector('video');
          if (!v) return;
          if (on) {
            var ps = v.getAttribute('data-tj-poster');
            if (ps && !v.poster) { v.poster = ps; v.removeAttribute('data-tj-poster'); }
            play(v);
          } else { try { v.pause(); } catch (e) {} }
        });
      });
    });

    if (reduce) return;
    if (!('IntersectionObserver' in window)) { play(shown()); return; }
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = shown();
        if (!v) return;
        if (e.isIntersecting) play(v);
        else { try { v.pause(); } catch (err) {} }
      });
    }, { rootMargin: '200px', threshold: 0 }).observe(box);
  })();
</script>

<style>
  /* パンくずとフッター（このページだけの指定） */
  /* ★ファーストビューが白地なので、この帯も明るくしている。
     濃紺のままだと、すぐ下の白地との間に黒い線が入ったように見える。 */
  .tj-crumbs{background:var(--bg-lt);border-bottom:1px solid var(--line);padding:10px 0;font-size:12.5px}
  .tj-crumbs ol{list-style:none;display:flex;flex-wrap:wrap;gap:8px;margin:0;padding:0}
  .tj-crumbs a{color:var(--muted);text-decoration:none;display:inline-block;padding:6px 2px}
  .tj-crumbs a:hover{color:var(--gold-ink);text-decoration:underline}
  .tj-crumbs li[aria-hidden]{color:rgba(91,107,124,.6)}
  .tj-crumbs span{color:var(--txt);font-weight:700}
  .tj-foot{background:var(--navy-night);color:rgba(234,240,248,.72);padding:48px 0 36px;font-size:13px;text-align:center}
  .tj-foot p{margin:0 0 6px}
  .tj-foot-name{font-size:17px;font-weight:900;color:#fff;margin-bottom:10px}
  .tj-foot-links{display:flex;flex-wrap:wrap;gap:8px 20px;justify-content:center;margin:20px 0}
  .tj-foot-links a{color:rgba(234,240,248,.82);text-decoration:none;font-size:13px;display:inline-block;padding:10px 2px}
  .tj-foot-links a:hover{color:var(--gold-glow);text-decoration:underline}
  .tj-foot-c{font-size:12px;color:rgba(234,240,248,.62)}
</style>
</body>
</html>
`;
}

/* ================================================================== *
 *  実行
 * ================================================================== */
const html = buildPage();

/* 自分で検査する */
const problemsFound = [];
const count = (re) => (html.match(re) || []).length;

const idApply = count(/id="apply"/g);
if (idApply !== 1) problemsFound.push(`フォームの目印が ${idApply} 件（1が正解）`);
if (count(/id="contact"/g) !== 0) problemsFound.push('contact という目印が残っています');

const jumps = [...new Set([...html.matchAll(/href="(#[^"]+)" data-tj-jump/g)].map((m) => m[1]))];
if (jumps.length !== 1 || jumps[0] !== '#' + FORM_ID) {
  problemsFound.push(`相談ボタンの行き先がそろっていません: ${jumps.join(',')}`);
}

for (const t of ['section', 'div', 'form', 'footer', 'nav', 'ul', 'ol', 'li', 'table', 'details']) {
  const o = count(new RegExp(`<${t}[\\s>]`, 'g'));
  const c = count(new RegExp(`</${t}>`, 'g'));
  if (o !== c) problemsFound.push(`<${t}> の開始${o}件と終了${c}件が合いません`);
}

const h1 = count(/<h1[\s>]/g);
if (h1 !== 1) problemsFound.push(`h1 が ${h1} 件（1が正解）`);

const ld = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
try { JSON.parse(ld[1]); } catch (e) { problemsFound.push('構造化データが壊れています: ' + e.message); }

const desc = html.match(/<meta name="description" content="([^"]*)"/);
if (!desc) problemsFound.push('説明文がありません');
if (!/property="og:image"/.test(html)) problemsFound.push('共有されたときの画像(og:image)がありません');

/* 画像の確認：説明文（alt）と、縦横の指定が入っているか。
   縦横の指定が無いと、画像が届いた瞬間に文字が下へずれる。
   ★data-deco が付いた画像は飾り（aria-hidden の中）なので、説明文の確認から外す。
     飾りに説明文を付けると、読み上げで意味のない文が読まれてしまう。 */
const imgs = [...html.matchAll(/<img[^>]*>/g)].map((m) => m[0]);
const noAlt = imgs.filter((i) => !/data-deco/.test(i) && !/alt="[^"]+"/.test(i)).length;
const noSize = imgs.filter((i) => !/width="\d+"/.test(i) || !/height="\d+"/.test(i)).length;
if (noAlt) problemsFound.push(`説明文(alt)の無い画像が ${noAlt} 件`);
if (noSize) problemsFound.push(`縦横の指定が無い画像が ${noSize} 件`);

/* 操作動画の確認 */
const vids = [...html.matchAll(/<video[\s\S]*?<\/video>/g)].map((m) => m[0]);
for (const v of vids) {
  if (!/aria-label="[^"]+"/.test(v)) problemsFound.push('操作動画に説明文がありません');
  if (!/poster="[^"]+"/.test(v)) problemsFound.push('操作動画に表紙の画像がありません');
  if (!/width="\d+"[\s\S]*height="\d+"/.test(v)) problemsFound.push('操作動画に縦横の指定がありません');
  if (/\ssrc="/.test(v)) problemsFound.push('操作動画が最初から読み込まれます（画面に入ってから読む指定にしてください）');
}

/* 報告 */
console.log(DRY ? '  【確認のみ・書き出していません】\n' : '');
console.log(`  ページの大きさ : ${Math.round(Buffer.byteLength(html, 'utf8') / 1024)}KB`);
console.log(`  説明文         : ${desc ? desc[1].length + '文字' : '★なし'}`);
console.log(`  タイトル       : ${meta.title.length}文字`);
console.log(`  見出し         : h1 ${h1}件 / h2 ${count(/<h2[\s>]/g)}件 / h3 ${count(/<h3[\s>]/g)}件`);
console.log(`  相談ボタン     : ${count(/data-tj-jump/g)}か所（すべて #${FORM_ID}）`);
console.log(`  操作動画       : ${vids.length}本`);
console.log(`  デモ画面       : ${imgs.length}枚（説明文つき ${imgs.length - noAlt}枚 / 縦横指定つき ${imgs.length - noSize}枚）`);
console.log(`  よくある質問   : ${faq.length}問`);
console.log(`  開発実績       : ${cases.items.length}件`);
console.log(`  構造化データ   : ${ld ? JSON.parse(ld[1])['@graph'].map((g) => g['@type']).join(' / ') : '★なし'}`);

if (problemsFound.length) {
  console.log('\n  ★直すべきところ:');
  problemsFound.forEach((p) => console.log(`    ・${p}`));
  process.exit(1);
}
console.log('\n  自己検査: 問題なし');

if (!DRY) {
  const bak = OUT + '.bak-rebuild';
  if (existsSync(OUT) && !existsSync(bak)) copyFileSync(OUT, bak);
  writeFileSync(OUT, html, 'utf8');
  console.log(`\n  書き出しました: fde-lp.html`);
  console.log(`  控え          : fde-lp.html.bak-rebuild`);
}
