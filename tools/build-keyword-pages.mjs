/**
 * ============================================================================
 *  TRUSTEP JAPAN - 検索語ごとの「受け皿ページ」を作る
 *  (tools/build-keyword-pages.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  ★なぜ要るか（2026-12-10）
 *    探されている語に対して、当社サイトに行き先が無いものがありました。
 *    ページが無ければ検索結果に出ず、順位も上がりません。
 *    語ごとに1枚ずつ、きちんとした受け皿を置くための道具です。
 *
 *  ★使い方
 *    1) tools/keyword-pages-data.mjs に語と中身を書く
 *    2) node tools/build-keyword-pages.mjs
 *    3) bash deploy-selected.sh <出来たファイル名> ... で公開
 *
 *  ★作りの決まり
 *    ・見た目は AI顧問のページ（ai-komon.html）と同じ土台を使う
 *      （/assets/css/industry.css の tj- / tjf- の作り）
 *    ・計測（GA4・広告の計測・集客分析）は必ず入れる。抜けると
 *      そのページの訪問者が1人も数えられない（2026-11-22 に実際に起きた）
 *    ・AIの検索（AIO/LLMO）向けに、定義の1文・FAQの本文・
 *      構造化データ（WebPage / Service / FAQPage / BreadcrumbList）を必ず出す
 * ============================================================================
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, PAGES } from './keyword-pages-data.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/* HTML に出してよい形に直す（＜ や ＆ をそのまま出さない） */
const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/* 構造化データ・meta に入れる文字（<br> などの印は外す） */
const plain = (s) =>
  String(s ?? '')
    .replace(/<br\s*\/?>/g, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();

/* ────────────────────────────────────────────────────────────────────────────
 *  ページの共通部分
 * ──────────────────────────────────────────────────────────────────────────── */

const GA4 = `<!-- Googleアナリティクス(GA4)。このページを何人が見たかを数えるために入れている。
     ★消さないこと。消すと、このページの訪問者が1人も数えられなくなる。
     ★測定IDは他のページと同じもの（index.html と揃えてある）。 -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-EX5Q21DV8S"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-EX5Q21DV8S');
</script>`;

const PAGE_STYLE = `<style>
    /* 数字で見る条件（ファーストビューの右側） */
    .pt-facts{display:grid;grid-template-columns:1fr 1fr;gap:14px}
    .pt-fact{
      background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);
      border-radius:14px;padding:18px 18px 16px;
    }
    .pt-fact .t{display:block;font-size:11.5px;font-weight:700;letter-spacing:.1em;color:#e8c76a}
    .pt-fact b{display:block;font-size:24px;font-weight:900;color:#fff;line-height:1.3;margin:6px 0 7px}
    .pt-fact .b{display:block;font-size:12.5px;line-height:1.75;color:rgba(234,240,248,.78)}

    /* 並べて見せる箱 */
    .pt-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:18px;margin-top:26px}
    .pt-card{background:#fff;border:1px solid #dfe6ee;border-radius:16px;padding:24px 24px 20px}
    .pt-card h3{font-size:16px;font-weight:900;margin:0 0 10px;color:#13233d;line-height:1.6}
    .pt-card p{margin:0;font-size:14.2px;line-height:1.9;color:#45566b}

    /* 流れ */
    .pt-steps{list-style:none;margin:26px 0 0;padding:0;counter-reset:st}
    .pt-steps li{
      counter-increment:st;position:relative;padding:0 0 26px 58px;
      border-left:2px solid #e3e9f0;margin-left:16px;
    }
    .pt-steps li:last-child{border-left-color:transparent;padding-bottom:0}
    .pt-steps li::before{
      content:counter(st);position:absolute;left:-18px;top:-2px;width:34px;height:34px;
      border-radius:50%;background:#13233d;color:#e8c76a;font-weight:900;font-size:15px;
      display:flex;align-items:center;justify-content:center;
    }
    .pt-steps h3{font-size:16.5px;font-weight:900;margin:0 0 8px;color:#13233d}
    .pt-steps p{margin:0;font-size:14.2px;line-height:1.9;color:#45566b}
    .pt-when{
      display:inline-block;margin-left:10px;font-size:11.5px;font-weight:700;
      color:#8a6c14;background:#fdf6e3;border-radius:999px;padding:3px 10px;vertical-align:middle;
    }

    /* 比べる表 */
    .pt-tablewrap{overflow-x:auto;margin-top:24px}
    .pt-table{width:100%;border-collapse:collapse;min-width:620px;background:#fff}
    .pt-table th,.pt-table td{
      font-size:14px;line-height:1.75;text-align:left;padding:14px 16px;border-bottom:1px solid #e3e9f0;vertical-align:top;
    }
    .pt-table thead th{background:#f3f6fa;font-weight:900;color:#13233d;font-size:13.5px}
    .pt-table thead th.us{background:#13233d;color:#fff}
    .pt-table tbody th{width:22%;font-weight:700;color:#13233d;background:#f8fafc}
    .pt-table td.us{background:#fdf9ee;font-weight:700;color:#13233d}

    /* よくあるご質問 */
    .pt-faq{margin-top:26px;border-top:1px solid #e3e9f0}
    .pt-faq details{border-bottom:1px solid #e3e9f0}
    .pt-faq summary{
      cursor:pointer;list-style:none;padding:20px 44px 20px 0;position:relative;
      font-size:16px;font-weight:800;color:#13233d;line-height:1.7;
    }
    .pt-faq summary::-webkit-details-marker{display:none}
    .pt-faq summary::after{
      content:'＋';position:absolute;right:8px;top:19px;color:#8a6c14;font-weight:900;font-size:18px;
    }
    .pt-faq details[open] summary::after{content:'−'}
    .pt-faq summary h3{display:inline;font:inherit;color:inherit;margin:0;letter-spacing:inherit}
    .pt-faq .a{margin:0;padding:0 8px 22px 0;font-size:14.4px;line-height:2;color:#45566b}

    /* 関連するページ */
    .pt-rel{display:flex;flex-wrap:wrap;gap:12px;margin-top:22px}
    .pt-rel a{
      display:inline-block;background:#fff;border:1px solid #dfe6ee;border-radius:999px;
      padding:11px 20px;font-size:14px;font-weight:700;color:#13233d;text-decoration:none;
    }
    .pt-rel a:hover{border-color:#8a6c14;color:#8a6c14}

    @media (max-width:860px){
      .pt-facts{grid-template-columns:1fr 1fr}
    }
.qa summary h3,.tj-faq summary h3{display:inline;font:inherit;color:inherit;margin:0;letter-spacing:inherit}

    /* ★消さないこと（2026-12-10）
       body に tj-ind の印を付けると「リンクは紺色」という決まりが効き、
       濃い地の上のボタンや脚部のリンクまで紺色になって読めなくなる。
       下の3行で、それぞれ本来の色に戻している。 */
    body.tj-ind .tj-btn--ghost{color:#eaf0f8}
    body.tj-ind .tj-foot a{color:rgba(234,240,248,.78)}
    body.tj-ind .tj-foot a:hover{color:#e8c76a}
</style>`;

const HEADER = `<header class="tj-head">
  <div class="tj-head-in">
    <a class="tj-logo" href="/">
      <span class="mk">T</span>
      <span>TRUSTEP JAPAN<br /><small style="font-weight:500;font-size:10.5px;color:#61707f;">業務システム開発</small></span>
    </a>
    <nav class="tj-head-nav">
      <a href="/fde-lp.html">AIシステム開発</a>
      <a href="/grow/">フランチャイズ加盟</a>
      <a href="/industries/">業種から探す</a>
      <a class="tj-head-tel" href="tel:0368695250">☎ 03-6869-5250</a>
      <a class="tj-head-cta" href="#apply" data-tj-jump>無料で相談する</a>
    </nav>
  </div>
</header>`;

/* 脚部は /assets/css/industry.css が形を持っている印（tj-foot-in /
   tj-foot-top / tj-foot-brand / tj-foot-nav / tj-foot-bottom）を使う。
   別の印を使うと、リンクが1行に続いてしまい読みにくくなる。 */
const FOOTER = `<footer class="tj-foot">
  <div class="tj-foot-in">
    <div class="tj-foot-top">
      <div class="tj-foot-brand">
        <b>TRUSTEP JAPAN株式会社</b>
        <span>AIシステム開発・業務システム開発／経営コンサルティング／補助金申請支援／法人向け生成AI研修</span>
        <span>〒102-0074 東京都千代田区九段南1-5-6 りそな九段ビル5F</span>
        <span>TEL 03-6869-5250 ／ info@trustep-japan.co.jp</span>
      </div>
      <nav class="tj-foot-nav" aria-label="フッターナビゲーション">
        <a href="/index.html">ホーム</a>
        <a href="/services.html">サービス</a>
        <a href="/fde-lp.html">AIシステム開発（FDE支援）</a>
        <a href="/ai-gyomu-kaizen.html">AI業務改善</a>
        <a href="/ai-shinki-jigyo.html">AI新規事業</a>
        <a href="/ai-komon.html">AIコンサル・AI顧問</a>
        <a href="/homepage-seisaku.html">ホームページ制作・LP制作</a>
        <a href="/ai-douga-seisaku.html">AI動画制作</a>
        <a href="/mitsumori-seikyu-jidoka.html">見積書・請求書の自動化</a>
        <a href="/shagai-web-tantou.html">社外Web担当</a>
        <a href="/ai-kensaku-taisaku.html">AI検索対策</a>
        <a href="/excel-system-ka.html">エクセル管理のシステム化</a>
        <a href="/system-hikitsugi.html">システムの引き継ぎ・改修</a>
        <a href="/shanai-ai-kouchiku.html">社内AIの構築</a>
        <a href="/juchu-zaiko.html">受注管理システムの開発</a>
        <a href="/eigyo-kanri.html">営業管理システムの構築</a>
        <a href="/tenken-app.html">点検アプリの開発</a>
        <a href="/koji-genka.html">工事原価管理システムの開発</a>
        <a href="/haisha-system.html">配車システムの構築</a>
        <a href="/zenkoku.html">全国対応のシステム開発</a>
        <a href="/system-iraisho.html">システム開発の依頼書を作る</a>
        <a href="/shoryokuka-hojokin.html">省力化補助金でシステム開発</a>
        <a href="/ax-shien.html">中小企業のAX支援</a>
        <a href="/grow/">フランチャイズ加盟</a>
        <a href="/about.html">会社概要</a>
        <a href="/contact.html">お問い合わせ</a>
        <a href="/privacy-policy.html">プライバシーポリシー</a>
      </nav>
    </div>
    <div class="tj-foot-bottom">
      <p>© TRUSTEP JAPAN Co., Ltd. All Rights Reserved.</p>
    </div>
  </div>
</footer>`;

const REVEAL_SCRIPT = `<script>
  /* 画面に入った要素を少し持ち上げる（業種ページと同じ動き）
     ★中身が見えなくなる事故を防ぐため、保険を重ねてある。 */
  (function () {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var items = [].slice.call(document.querySelectorAll('.tj-rv'));
    if (!items.length) return;
    var io = null;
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
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) reveal(e.target); });
      }, { threshold: 0.08 });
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
        if (op === op && op < 0.9) { document.documentElement.classList.remove('js-rv'); return; }
      }
    }, 6000);
  })();
</script>`;

/* ────────────────────────────────────────────────────────────────────────────
 *  部品
 * ──────────────────────────────────────────────────────────────────────────── */

function jsonLd(p) {
  const url = `${SITE}/${p.file}`;
  const blocks = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: plain(p.title),
      description: plain(p.desc),
      url,
      inLanguage: 'ja',
      isPartOf: { '@type': 'WebSite', name: 'TRUSTEP JAPAN株式会社', url: `${SITE}/` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: p.crumb,
      serviceType: p.crumb,
      description: plain(p.def.lead),
      url,
      areaServed: { '@type': 'Country', name: '日本' },
      availableChannel: {
        '@type': 'ServiceChannel',
        serviceUrl: url,
        servicePhone: { '@type': 'ContactPoint', telephone: '+81-3-6869-5250', contactType: 'customer support' },
      },
      provider: {
        '@type': 'Organization',
        name: 'TRUSTEP JAPAN株式会社',
        url: `${SITE}/`,
        telephone: '+81-3-6869-5250',
        email: 'info@trustep-japan.co.jp',
        address: {
          '@type': 'PostalAddress',
          postalCode: '102-0074',
          addressCountry: 'JP',
          addressRegion: '東京都',
          addressLocality: '千代田区',
          streetAddress: '九段南1-5-6 りそな九段ビル5F',
        },
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: p.faq.map((f) => ({
        '@type': 'Question',
        name: plain(f.q),
        acceptedAnswer: { '@type': 'Answer', text: plain(f.a) },
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'ホーム', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: p.parent?.name ?? 'サービス', item: `${SITE}${p.parent?.url ?? '/services.html'}` },
        { '@type': 'ListItem', position: 3, name: p.crumb, item: url },
      ],
    },
  ];
  return `<script type="application/ld+json">\n${JSON.stringify(blocks, null, 1)}\n</script>`;
}

function hero(p) {
  return `    <section class="tj-hero">
      <div class="tj-wrap tj-hero-in">
        <div>
          <p class="tj-hero-badge">${esc(p.badge)}</p>
          <h1>${p.h1}</h1>
          <p class="tj-hero-sub">${esc(p.heroSub)}</p>
          <ul class="tj-hero-points">
${p.heroPoints.map((x) => `            <li>${x}</li>`).join('\n')}
          </ul>
          <div class="tj-hero-cta">
            <a class="tj-btn tj-btn--gold" href="#apply" data-tj-jump>${esc(p.ctaLabel)} →</a>
            <a class="tj-btn tj-btn--ghost" href="#${esc(p.sections[0].id)}">やることを見る</a>
          </div>
          <p class="tj-hero-note">ご相談は無料です。その場でのご契約はお願いしません。</p>
        </div>
        <div>
          <div class="pt-facts">
${p.facts
  .map(
    (f) => `            <div class="pt-fact">
              <span class="t">${esc(f.t)}</span>
              <b>${esc(f.b)}</b>
              <span class="b">${esc(f.d)}</span>
            </div>`
  )
  .join('\n')}
          </div>
        </div>
      </div>
    </section>`;
}

/* AIの検索（AIO/LLMO）が拾う定義の1文。他のページと同じ見た目にしてある。 */
function defBox(p) {
  return `    <!-- aio-def -->
<div style="max-width:1120px;margin:28px auto;padding:0 20px;box-sizing:border-box;">
  <div style="padding:20px 22px;background:#f4f7fb;border:1px solid #dce3ec;border-left:4px solid #00a99d;border-radius:0 12px 12px 0;">
    <p style="margin:0 0 8px;font-size:16.5px;font-weight:700;line-height:1.85;color:#071a35;">${esc(p.def.lead)}</p>
    <p style="margin:0;font-size:14.4px;line-height:1.95;color:#3a4a60;">${esc(p.def.sub)}</p>
  </div>
</div>
<!-- /aio-def -->`;
}

function section(s, i) {
  const soft = i % 2 === 1 ? ' tj-sec--soft' : '';
  let body = '';

  if (s.kind === 'cards') {
    body = `        <div class="pt-cards">
${s.items
  .map(
    (it) => `          <div class="pt-card tj-rv">
            <h3>${esc(it.h)}</h3>
            <p>${esc(it.b)}</p>
          </div>`
  )
  .join('\n')}
        </div>`;
  } else if (s.kind === 'steps') {
    body = `        <ol class="pt-steps">
${s.items
  .map(
    (it) => `          <li class="tj-rv">
            <h3>${esc(it.h)}<span class="pt-when">${esc(it.when)}</span></h3>
            <p>${esc(it.b)}</p>
          </li>`
  )
  .join('\n')}
        </ol>`;
  } else if (s.kind === 'table') {
    const last = s.head.length - 1;
    body = `        <div class="pt-tablewrap">
          <table class="pt-table">
            <thead><tr>${s.head
              .map((h, j) => `<th${j === last ? ' class="us"' : ''}>${esc(h)}</th>`)
              .join('')}</tr></thead>
            <tbody>
${s.rows
  .map(
    (r) =>
      `              <tr><th>${esc(r[0])}</th>${r
        .slice(1)
        .map((c, j) => `<td${j === last - 1 ? ' class="us"' : ''}>${esc(c)}</td>`)
        .join('')}</tr>`
  )
  .join('\n')}
            </tbody>
          </table>
        </div>`;
  }

  return `    <section class="tj-sec${soft}" id="${esc(s.id)}">
      <div class="tj-wrap">
        <p class="tj-eyebrow">${esc(s.eyebrow)}</p>
        <h2 class="tj-h2">${esc(s.h2)}</h2>
${s.lead ? `        <p class="tj-lead">${esc(s.lead)}</p>\n` : ''}${body}
      </div>
    </section>`;
}

function faqSection(p, soft) {
  return `    <section class="tj-sec${soft ? ' tj-sec--soft' : ''}" id="faq">
      <div class="tj-wrap">
        <p class="tj-eyebrow">FAQ</p>
        <h2 class="tj-h2">よくあるご質問</h2>
        <p class="tj-lead">ご相談の前に、よく伺うことをまとめました。</p>
        <div class="pt-faq">
${p.faq
  .map(
    (f) => `          <details>
            <summary><h3>${esc(f.q)}</h3></summary>
            <p class="a">${esc(f.a)}</p>
          </details>`
  )
  .join('\n')}
        </div>
      </div>
    </section>`;
}

function relatedSection(p, soft) {
  return `    <section class="tj-sec${soft ? ' tj-sec--soft' : ''}" id="related">
      <div class="tj-wrap">
        <p class="tj-eyebrow">Related</p>
        <h2 class="tj-h2">関連するご案内</h2>
        <p class="tj-lead">お探しのものが別のページの場合があります。</p>
        <div class="pt-rel">
${p.related.map((r) => `          <a href="${esc(r.href)}">${esc(r.label)}</a>`).join('\n')}
        </div>
      </div>
    </section>`;
}

function formSection(p) {
  const fid = 'tjf_kw';
  return `    <section class="tjf-sec" id="apply">
      <div class="tjf-in">
        <div class="tjf-pitch">
          <p class="tj-eyebrow">Apply</p>
          <h2>${esc(p.pitchH2)}</h2>
          <p>${esc(p.pitchSub)}</p>
          <ul>
            <li>ご相談は無料です</li>
            <li>その場でのご契約はお願いしません</li>
            <li>ご返信は原則1営業日以内</li>
          </ul>
          <div class="tjf-contact-alt">
            <p style="margin:0 0 4px;">お急ぎの方はお電話ください</p>
            <a class="tjf-tel-big" href="tel:0368695250">03-6869-5250</a>
            <p style="margin:0;">平日 9:00〜18:00　／　メール: <a href="mailto:info@trustep-japan.co.jp">info@trustep-japan.co.jp</a></p>
          </div>
        </div>

        <div data-tj-formbox>
          <div class="tjf-box">
            <h3 class="tjf-box-head">${esc(p.formHead)}</h3>
            <p class="tjf-box-sub">入力は<b>約30秒</b>。必須は4項目です。このままこの画面で送信いただけます。</p>

            <form id="${fid}" data-tj-form action="/send-mail.php" method="POST" novalidate>
              <input type="hidden" name="topic" value="${esc(p.topic)}">
              <input type="hidden" name="source" value="lp/${esc(p.topic)}">
              <input type="hidden" name="page" value="">
              <input type="hidden" name="referrer" value="">
              <div class="tjf-honey"><label>この欄は入力しないでください<input type="text" name="_honey" tabindex="-1" autocomplete="off"></label></div>

              <p style="font-size:12.8px;font-weight:700;margin:0 0 9px;">ご関心のあること<span class="tjf-opt">任意・複数選べます</span></p>
              <div class="tjf-chips">
${p.chips
  .map((c) => `                <button type="button" data-tj-chip="${esc(c)}" aria-pressed="false">${esc(c)}</button>`)
  .join('\n')}
              </div>

              <div class="tjf-row">
                <div class="tjf-field" data-tj-field>
                  <label for="${fid}-company">会社名・屋号<span class="tjf-req">必須</span></label>
                  <input type="text" id="${fid}-company" name="company" autocomplete="organization" placeholder="株式会社トラステップ">
                </div>
                <div class="tjf-field" data-tj-field>
                  <label for="${fid}-name">ご担当者名<span class="tjf-req">必須</span></label>
                  <input type="text" id="${fid}-name" name="name" autocomplete="name" placeholder="山田 太郎">
                </div>
              </div>

              <div class="tjf-row">
                <div class="tjf-field" data-tj-field>
                  <label for="${fid}-email">メールアドレス<span class="tjf-req">必須</span></label>
                  <input type="email" id="${fid}-email" name="email" autocomplete="email" placeholder="you@example.co.jp">
                </div>
                <div class="tjf-field" data-tj-field>
                  <label for="${fid}-phone">電話番号<span class="tjf-opt">任意</span></label>
                  <input type="tel" id="${fid}-phone" name="phone" autocomplete="tel" placeholder="03-1234-5678">
                </div>
              </div>

              <div class="tjf-field" data-tj-field>
                <label for="${fid}-industry">ご本業<span class="tjf-opt">任意</span></label>
                <select id="${fid}-industry" name="industry"><option value="">選択してください</option></select>
              </div>

              <div class="tjf-field" data-tj-field>
                <label for="${fid}-message">ご質問・ご状況<span class="tjf-req">必須</span></label>
                <textarea id="${fid}-message" name="message" placeholder="${esc(p.placeholder)}"></textarea>
                <p class="tjf-hint">一行でも構いません。「まず費用感を知りたい」だけでも送信いただけます。</p>
              </div>

              <div class="tjf-sched">
                <p class="tjf-sched-head">オンラインでのご説明の希望日時<span class="tjf-opt">任意</span></p>
                <p class="tjf-sched-note">ご記入いただくと、<b>1往復でお打ち合わせが決まります</b>。45分のオンライン（Google Meet 等）です。空欄の場合は、こちらから候補日をご返信します。</p>
                <div class="tjf-row">
                  <div class="tjf-field" data-tj-field>
                    <label for="${fid}-date1">第1希望日</label>
                    <input type="date" id="${fid}-date1" name="date1">
                  </div>
                  <div class="tjf-field" data-tj-field>
                    <label for="${fid}-time1">時間帯</label>
                    <select id="${fid}-time1" name="time1">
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

              <button type="submit" class="tj-btn tj-btn--gold tj-btn--lg" data-tj-submit>${esc(p.ctaLabel)}</button>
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

/* ────────────────────────────────────────────────────────────────────────────
 *  1枚を組み立てる
 * ──────────────────────────────────────────────────────────────────────────── */

function build(p) {
  const url = `${SITE}/${p.file}`;
  const secs = p.sections.map((s, i) => section(s, i)).join('\n\n');
  const nSoft = p.sections.length % 2 === 1;

  return `<!DOCTYPE html>
<html lang="ja">
<head>
${GA4}
<!--
  ============================================================================
   TRUSTEP JAPAN - ${p.crumb}のご案内ページ
   (${p.file})
  ----------------------------------------------------------------------------
   ★このファイルは手で直さないこと。次の生成で消えます。
     文章は tools/keyword-pages-data.mjs を直し、
     node tools/build-keyword-pages.mjs を実行してください。
  ----------------------------------------------------------------------------
   本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
   Generated with SoloptiLinkAI (c) SoloptiLink
   著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
   当社のテンプレート等に相当する部分の権利は当社に留保されます。
  ============================================================================
-->
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<!-- ★消さないこと（2026-12-10）
     背景色の指定が無いと、端末を「暗い配色（ダークモード）」にしている方の
     画面で、背景だけが黒くなり文字が黒いまま残って読めなくなります。
     AI顧問のページで実際にこの状態になっていました。
     ・この1行で、暗い配色でも明るい地色で表示されます
     ・body の tj-ind は /assets/css/industry.css の地色と文字色を効かせる印です -->
<meta name="color-scheme" content="light" />
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.desc)}" />
<meta name="keywords" content="${esc(p.keywords)}" />
<meta name="robots" content="index, follow, max-image-preview:large" />
<link rel="canonical" href="${url}" />
<meta name="theme-color" content="#1a2f5e" />
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='12' fill='%231a2f5e'/%3E%3Cpath d='M20 14 L44 14 L44 22 L36 22 L36 50 L28 50 L28 22 L20 22 Z' fill='%23e8c76a'/%3E%3C/svg%3E" />
<link rel="apple-touch-icon" href="/assets/images/apple-touch-icon.png" />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="TRUSTEP JAPAN株式会社" />
<meta property="og:title" content="${esc(p.title)}" />
<meta property="og:description" content="${esc(p.desc)}" />
<meta property="og:url" content="${url}" />
<meta property="og:image" content="${SITE}/assets/images/og-image.png" />
<meta property="og:locale" content="ja_JP" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@300;400;500;700;900&family=Playfair+Display:wght@400;700;900&display=swap" rel="stylesheet" />
<!-- 版番号（?v=…）は公開時に tools/bust-asset-cache.mjs が自動で付けます -->
<link rel="stylesheet" href="/assets/css/industry.css" />
${PAGE_STYLE}
<!-- JavaScript が動く環境でだけ、画面に入った要素を持ち上げる。
     動かない環境ではこの1行が実行されず、本文は最初から全部見える。 -->
<script>document.documentElement.className += ' js-rv';</script>
${jsonLd(p)}
<!-- 広告の計測（Meta Pixel）。サイト全体に入れているもの。
     ★このページは自動生成なので、ここに置かないと次の生成で消える。 -->
<script src="/assets/js/meta-pixel.js" defer></script>
<!-- 集客分析（TRUSTEP JAPAN 集客分析）の計測タグ。
     ★消さないこと。消すと、このページの動きが1件も数えられなくなる。
     ・入れ直すとき: node tools/add-tsa-tag.mjs -->
<script async src="https://tsa-analytics.vercel.app/t.js" data-key="211148aba2b6680683c2a181"></script>
</head>
<body class="tj-ind">

${HEADER}

<!-- パンくず -->
<nav class="tj-crumb" aria-label="現在の位置">
  <ol><li><a href="/">ホーム</a></li><li><a href="${p.parent?.url ?? '/services.html'}">${p.parent?.name ?? 'サービス'}</a></li><li aria-current="page">${esc(p.crumb)}</li></ol>
</nav>

<main>

${hero(p)}

${defBox(p)}

${secs}

${faqSection(p, nSoft)}

${relatedSection(p, !nSoft)}

${formSection(p)}
</main>

${FOOTER}

<!-- 画面下に常に出るボタン -->
<div class="tj-sticky" data-tj-sticky>
  <div class="tj-sticky-in">
    <div class="tj-sticky-txt">
      <b>${esc(p.stickyTitle)}</b>
      <span>${esc(p.stickySub)}</span>
    </div>
    <div class="tj-sticky-btns">
      <a class="s-tel" href="tel:0368695250">☎ 電話</a>
      <a class="s-form" href="#apply" data-tj-jump>${esc(p.ctaLabel)}</a>
    </div>
  </div>
</div>
<script src="/assets/js/lead-form.js" defer></script>
${REVEAL_SCRIPT}
</body>
</html>
`;
}

/* ────────────────────────────────────────────────────────────────────────────
 *  実行
 * ──────────────────────────────────────────────────────────────────────────── */

let ok = 0;
for (const p of PAGES) {
  const html = build(p);
  const out = path.join(ROOT, p.file);
  fs.writeFileSync(out, html, 'utf8');
  const kb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
  console.log(`  作りました  ${p.file}  (${kb} KB / FAQ ${p.faq.length}問)`);
  ok++;
}
console.log('');
console.log(`  ${ok} 枚できました。`);
console.log('  次: sitemap.xml と llms.txt に行を足し、deploy-selected.sh で公開してください。');
