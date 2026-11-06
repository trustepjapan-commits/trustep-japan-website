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
  pricing, flow, company, faq, form, industries, keywords
} from './fde-lp-data.mjs';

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
      name: '開発できるシステムの例',
      itemListElement: systems.items.map((s) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: s.t, description: s.b }
      }))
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

function secHero() {
  return `
  <!-- ============ 1. ファーストビュー ============ -->
  <section class="hero" id="top">
    <div class="hero-art" aria-hidden="true"></div>
    <div class="wrap hero-in">
      <p class="eyebrow">${esc(hero.eyebrow)}</p>
      <h1>${hero.h1}</h1>
      <p class="hero-sub">${esc(hero.sub)}</p>
      <p class="hero-lead">${esc(hero.lead)}</p>

      <ul class="hero-badges">
${hero.badges.map((b) => `        <li><b>${esc(b.big)}</b><span>${esc(b.small)}</span></li>`).join('\n')}
      </ul>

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
        <div class="vid-tabs" role="tablist" aria-label="見たいデモを選ぶ">
${VIDEOS.map((v, i) => `          <button type="button" role="tab" id="vt-${v.id}" aria-controls="vp-${v.id}" aria-selected="${i === 0}" data-tj-vtab="${v.id}">${esc(v.industry)}<span>${esc(v.label)}</span></button>`).join('\n')}
        </div>
${VIDEOS.map((v, i) => `        <div class="vid-panel" id="vp-${v.id}" role="tabpanel" aria-labelledby="vt-${v.id}"${i === 0 ? '' : ' hidden'}>
          <figure class="shot">
            <span class="shot-bar" aria-hidden="true"><i></i><i></i><i></i></span>
            <video data-tj-video="${v.video}" poster="${v.poster}" width="1120" height="700"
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
          <dl class="case-n">
            <div><dt>画面数</dt><dd>${esc(c.screens)}</dd></div>
            <div><dt>一般的な開発なら</dt><dd>${esc(c.typical)}</dd></div>
            <div><dt>当社の納品期間</dt><dd class="hl">${esc(c.ours)}</dd></div>
          </dl>
        </article>`).join('\n')}
      </div>
      <p class="note">${esc(cases.note)}</p>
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
        <p class="price-v">${esc(pricing.main.price)}<small>${esc(pricing.main.tax)}</small></p>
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

      <div class="sec-cta">${btn('gold')}</div>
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
${company.stats.map((s) => `        <div class="stat"><b>${esc(s.v)}</b><span>${esc(s.l)}</span></div>`).join('\n')}
      </div>

      <div class="tbl-wrap">
        <table class="info">
          <caption class="sr-only">運営会社の情報</caption>
          <tbody>
${company.rows.map((r) => `            <tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td></tr>`).join('\n')}
          </tbody>
        </table>
      </div>

      <div class="ind-links">
        <p class="ind-h">業種ごとのご説明ページもご用意しています</p>
        <div class="ind-grid">
${industries.map(([slug, ic, name]) => `          <a href="/industries/${slug}.html"><i aria-hidden="true">${ic}</i><span>${esc(name)}</span></a>`).join('\n')}
        </div>
      </div>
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
              <p class="tjf-sched-note">ご記入いただくと、<b>1往復でお打ち合わせが決まります</b>。30分のオンライン（Google Meet 等）です。空欄の場合は、こちらから候補日をご返信します。</p>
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
    :root{
      --navy:#1a2f5e; --navy-deep:#0d1f3c; --navy-night:#050d1f;
      --gold:#b8963e; --gold-lt:#d4af50; --gold-glow:#e8c76a;
      /* ★明るい背景に文字として置く金。#b8963e は白地で 2.81 しかなく読みにくい。
         #8a6c14 なら白地 4.96・薄青 4.58・薄金 4.55 で基準を満たす。
         濃い背景の上では従来どおり --gold-glow を使う。 */
      --gold-ink:#8a6c14;
      --txt:#16202e; --muted:#5b6b7c;
      --bg:#ffffff; --bg-lt:#f3f6fb; --line:rgba(26,47,94,.12);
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
    /* 濃い背景の上の小見出しは明るい金で（濃い金だと 3.91 で足りない） */
    .hero .eyebrow{color:var(--gold-glow)}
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
        radial-gradient(900px 440px at 85% 0%, rgba(184,150,62,.16), transparent 62%),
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

    /* ---- 1. ファーストビュー ---- */
    .hero{
      position:relative;
      background:
        radial-gradient(1000px 520px at 78% 8%, rgba(184,150,62,.18), transparent 60%),
        linear-gradient(158deg, var(--navy-deep) 0%, var(--navy-night) 100%);
      color:#eaf0f8; padding:clamp(64px,10vw,116px) 0 clamp(52px,7vw,84px);
      overflow:hidden;
    }
    .hero-art{
      position:absolute;inset:0;
      background:url('/assets/images/fde-hero-bg.svg') center/cover no-repeat;
      opacity:.5;pointer-events:none;
    }
    /* ★ hero-in に position:relative を付けないこと。
       以前これを付けて、見出しが画面の外へ押し出された。 */
    .hero-in{position:relative;z-index:1}
    .hero h1{
      font-size:clamp(28px,5.4vw,52px);line-height:1.38;font-weight:900;
      margin:0 0 16px;color:#fff;letter-spacing:.005em;
    }
    .hero h1 em{font-style:normal;color:var(--gold-glow)}
    .hero-sub{font-size:clamp(16px,2.3vw,21px);font-weight:700;color:var(--gold-glow);margin:0 0 20px;line-height:1.6}
    .hero-lead{font-size:15px;color:rgba(234,240,248,.82);margin:0 0 30px;max-width:64ch}
    .hero-badges{
      list-style:none;padding:0;margin:0 0 32px;
      display:grid;grid-template-columns:repeat(4,1fr);gap:12px;max-width:820px;
    }
    .hero-badges li{
      background:rgba(255,255,255,.06);border:1px solid rgba(232,199,106,.3);
      border-radius:12px;padding:16px 12px;text-align:center;
    }
    .hero-badges b{display:block;font-size:clamp(15px,2vw,19px);font-weight:900;color:var(--gold-glow);line-height:1.4}
    .hero-badges span{display:block;font-size:11.5px;color:rgba(234,240,248,.7);margin-top:4px}
    .hero-cta{display:flex;flex-wrap:wrap;gap:14px;margin:0 0 14px}
    .hero-note{font-size:12.5px;color:rgba(234,240,248,.62);margin:0}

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
    .hero-shot .shot{transform:perspective(1600px) rotateX(3.2deg);transform-origin:top center}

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
    .ind-links{margin-top:40px}
    .ind-h{font-size:14px;font-weight:700;margin:0 0 14px}
    .ind-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
    .ind-grid a{
      display:flex;align-items:center;gap:10px;background:#fff;border:1px solid var(--line);
      border-radius:10px;padding:14px;min-height:46px;text-decoration:none;color:var(--txt);font-size:13.6px;
      transition:border-color .2s,transform .2s;
    }
    .ind-grid a:hover{border-color:var(--gold);transform:translateY(-1px)}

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

    /* ---- スマホ ---- */
    @media (max-width:980px){
      .gal{grid-template-columns:1fr;gap:22px}
      .hero-shot .shot{transform:none}
      .grid-4{grid-template-columns:repeat(2,1fr)}
      .grid-3{grid-template-columns:repeat(2,1fr)}
      .steps{grid-template-columns:repeat(2,1fr)}
      .stats{grid-template-columns:repeat(2,1fr)}
      .ind-grid{grid-template-columns:repeat(3,1fr)}
      .hero-badges{grid-template-columns:repeat(2,1fr)}
    }
    @media (max-width:640px){
      body{font-size:15.5px;line-height:1.8}
      .grid-3,.grid-4,.steps,.stats{grid-template-columns:1fr}
      .ind-grid{grid-template-columns:repeat(2,1fr)}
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
${secProblems()}
${secDemo()}
${secSystems()}
${secCases()}
${secPricing()}
${secFlow()}
${secCompany()}
${secFaq()}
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
        <a href="/about.html">会社概要</a>
        <a href="/contact.html">お問い合わせ</a>
        <a href="/privacy-policy.html">プライバシーポリシー</a>
      </nav>
      <p class="tj-foot-up">最終更新日：${esc(meta.updated)}</p>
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
<script src="/assets/js/lead-form.js" defer></script>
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
          if (on) play(v); else { try { v.pause(); } catch (e) {} }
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
  .tj-crumbs{background:var(--navy-night);padding:10px 0;font-size:12.5px}
  .tj-crumbs ol{list-style:none;display:flex;flex-wrap:wrap;gap:8px;margin:0;padding:0}
  .tj-crumbs a{color:rgba(234,240,248,.82);text-decoration:none;display:inline-block;padding:6px 2px}
  .tj-crumbs a:hover{color:var(--gold-glow);text-decoration:underline}
  .tj-crumbs li[aria-hidden]{color:rgba(234,240,248,.6)}
  .tj-crumbs span{color:var(--gold-glow)}
  .tj-foot{background:var(--navy-night);color:rgba(234,240,248,.72);padding:48px 0 36px;font-size:13px;text-align:center}
  .tj-foot p{margin:0 0 6px}
  .tj-foot-name{font-size:17px;font-weight:900;color:#fff;margin-bottom:10px}
  .tj-foot-links{display:flex;flex-wrap:wrap;gap:8px 20px;justify-content:center;margin:20px 0}
  .tj-foot-links a{color:rgba(234,240,248,.82);text-decoration:none;font-size:13px;display:inline-block;padding:10px 2px}
  .tj-foot-links a:hover{color:var(--gold-glow);text-decoration:underline}
  .tj-foot-up{font-size:12px;color:rgba(234,240,248,.5);margin-top:14px}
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
   縦横の指定が無いと、画像が届いた瞬間に文字が下へずれる。 */
const imgs = [...html.matchAll(/<img[^>]*>/g)].map((m) => m[0]);
const noAlt = imgs.filter((i) => !/alt="[^"]+"/.test(i)).length;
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
