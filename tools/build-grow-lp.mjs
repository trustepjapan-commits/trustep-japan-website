/**
 * ============================================================================
 *  TRUSTEP JAPAN - TRUSTEP GROW（フランチャイズ加盟募集）を組み立てる
 *  (tools/build-grow-lp.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  何をするか:
 *    tools/grow-lp-data.mjs の中身から grow/index.html を書き出します。
 *
 *  ★★ 実行する前に必ず読んでください（2026-12-10 追加）★★
 *    公開中の grow/index.html には、この生成元が書き出さない手当てが
 *    入っています。何も考えずに実行すると、次の4つが消えます。
 *      ・集客分析の計測タグ（tsa-analytics）… 消すと動きが1件も数えられません
 *      ・Meta Pixel（meta-pixel.js）
 *      ・ご相談の受け付け役（grow-assistant.js）
 *      ・見た目の版番号（industry.css?v=…）… 消すと古い見た目が配信されます
 *    実行すると grow/index.html.bak-build に直前の中身が残ります。
 *    うっかり実行してしまったら、それを戻してから作業し直してください。
 *      cp grow/index.html.bak-build grow/index.html
 *    ふだんは生成元を動かさず、grow/index.html を直接直して、
 *    同じ内容をこの生成元にも書き写す形にしてください。
 *
 *  ★見た目について（2026-11-22 ご指示「TRUSTEP GROWのページも同じにして」）
 *    AIシステム開発のご案内（fde-lp.html）／OEM提供のご案内（fde-oem-lp.html）／
 *    紹介代理店の募集（fde-partner-lp.html）と同じ見た目・同じ動きにしています。
 *    色づかいと動きは fde-lp.html から読み出し、
 *    3ページで共通の部分は tools/lp-shared.mjs にまとめてあります。
 *    そのため、fde-lp.html を直して4ページを作り直すと、見た目がそろったまま保たれます。
 *
 *    このページだけの飾り（GROWのロゴ、画面イメージ、12の特典の番号、
 *    代表のご紹介、売上の試算、お申し込みフォーム）は、
 *    下の growCss にまとめています。
 *
 *  使い方:
 *    node tools/build-grow-lp.mjs
 *
 *  ★書き出したあと、自分で検査します（問題があれば書き出さずに止まります）
 *    ・景品表示法で欠かせない4つの断りが残っているか
 *      （売上は保証でない／1ヶ月は仕組みの期間／案件紹介は受注を保証しない／
 *        特典は事前予約の先着5社に限る）
 *    ・AIアシスタントとフォームが探している名前（id）が残っているか
 *    ・h1が1つか／ページ内の飛び先がそろっているか
 *    ・ページの外へのリンク先が、実際にこのサイトにあるか
 *    ・検索エンジン向けの情報が壊れていないか
 *    ・タグの開きと閉じが合っているか
 * ============================================================================
 */

import { writeFileSync, readFileSync, copyFileSync, existsSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';
import {
  meta, hero, facts, movie, about, who, market, what, fde, bizflow, systems,
  model, support, bonus, benefits, platform, cases, certified, roadmap,
  terms, nationwide, vs, steps, hq, faq, read, final, form, chrome
} from './grow-lp-data.mjs';
import { themeCss, aiNet, sharedCss, revealScript } from './lp-shared.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'grow', 'index.html');
const FORM_ID = 'contact'; /* ★広告とメールから /grow/#contact で来るので変えないこと */
const TOPIC = 'grow'; /* send-mail.php のご相談区分 */
const THEME = themeCss();

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/* 文章中の <b> <br> <a> だけは残したいので、そのまま通す用 */
const raw = (s) => String(s);

/* ------------------------------------------------------------------ *
 *  絵（線だけの小さな絵）
 * ------------------------------------------------------------------ */
const ICON = {
  chart: '<path d="M3 17l6-6 4 4 8-8"/><path d="M21 7v6h-6"/>',
  plus: '<circle cx="12" cy="12" r="9"/><path d="M8 12h8M12 8v8"/>',
  people: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/>',
  coach: '<path d="M3 21v-2a4 4 0 0 1 4-4h4"/><circle cx="9" cy="7" r="3"/><path d="M16 11l2 2 4-4"/>',
  box: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.3 7L12 12l8.7-5M12 22V12"/>',
  chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8M8 13h5"/>',
  doc: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M9 13h6M9 17h6"/>',
  star: '<path d="M12 2l3 6.3 6.9 1-5 4.9 1.2 6.9L12 17.8 5.9 21l1.2-6.9-5-4.9 6.9-1z"/>',
  loop: '<path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
  cup: '<path d="M6 4l6 8 6-8"/><path d="M8 13h8M8 17h8M12 12v8"/>',
  speaker: '<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M16 9a4 4 0 0 1 0 6"/><path d="M19 6a8 8 0 0 1 0 12"/>',
  db: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  rocket: '<path d="M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2a2.8 2.8 0 0 0-3-3z"/><path d="M12 15l-3-3a12 12 0 0 1 7-9 12 12 0 0 1 2 9 12 12 0 0 1-6 3z"/><circle cx="14.5" cy="9.5" r="1.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
};
const ico = (name) =>
  `<span class="ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[name] || ICON.star}</svg></span>`;

/* ------------------------------------------------------------------ *
 *  検索エンジンとAI検索に渡す情報
 *  ★他の3ページと同じ種類をそろえています。
 *    Service と HowTo は、AI検索（ChatGPT・Perplexity・Googleのaiによる概要 など）に
 *    「これは何の募集で、どう始めるのか」を機械が読める形で渡すためのものです。
 * ------------------------------------------------------------------ */
const ORG = 'https://trustep-japan.co.jp/#organization';
const ld = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': ORG,
      name: 'TRUSTEP JAPAN株式会社',
      url: 'https://trustep-japan.co.jp/',
      logo: 'https://trustep-japan.co.jp/assets/images/trustep-japan-logo.png',
      telephone: '+81-3-6869-5250',
      email: 'info@trustep-japan.co.jp',
      address: {
        '@type': 'PostalAddress',
        postalCode: '102-0074',
        addressRegion: '東京都',
        addressLocality: '千代田区',
        streetAddress: '九段南1-5-6 りそな九段ビル5F',
        addressCountry: 'JP'
      },
      founder: { '@type': 'Person', name: '飛田 昌邦' }
    },
    {
      '@type': 'WebSite',
      '@id': 'https://trustep-japan.co.jp/#website',
      url: 'https://trustep-japan.co.jp/',
      name: 'TRUSTEP JAPAN',
      inLanguage: 'ja',
      publisher: { '@id': ORG }
    },
    {
      '@type': 'WebPage',
      '@id': meta.url + '#webpage',
      url: meta.url,
      name: meta.title,
      description: meta.description,
      inLanguage: 'ja',
      datePublished: meta.datePublished,
      isPartOf: { '@id': 'https://trustep-japan.co.jp/#website' },
      about: { '@id': ORG },
      publisher: { '@id': ORG },
      author: { '@id': ORG }
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'TRUSTEP JAPAN', item: 'https://trustep-japan.co.jp/' },
        { '@type': 'ListItem', position: 2, name: 'サービス', item: 'https://trustep-japan.co.jp/services.html' },
        { '@type': 'ListItem', position: 3, name: meta.crumb, item: meta.url }
      ]
    },
    {
      '@type': 'FAQPage',
      mainEntity: faq.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a }
      }))
    },
    {
      '@type': 'Service',
      name: 'TRUSTEP GROW／次世代型AI経営支援フランチャイズ（新FDE支援FC）の加盟募集',
      serviceType: 'AI経営支援フランチャイズの加盟募集・新規事業の立ち上げ支援',
      description:
        'TRUSTEP JAPAN株式会社が本部として運営する、次世代型AI経営支援フランチャイズです。本部が集客システム・営業コパイロット・TRUSTEP AI・顧客案件管理という4つの事業運営基盤を提供し、加盟された方は企業の業務を聞き、課題を整理し、AIやシステムで改善する事業を行います。収益は月額の継続契約として積み上がります。システムの構築は本部のTRUSTEP AIが担うため、加盟者自身がエンジニアを採用する必要はありません。第1期創業パートナーとして事前予約の先着5社は加盟金0円で、加盟後6ヶ月間の本部コンサルとシステム利用料の無料期間が付きます。売上や収益を保証するものではありません。',
      provider: { '@id': ORG },
      areaServed: { '@type': 'Country', name: '日本' },
      audience: {
        '@type': 'BusinessAudience',
        name: '一人社長・小規模事業者、新規事業を検討する中小企業、営業やコンサルティングの経験がある方'
      },
      url: meta.url,
      termsOfService: 'https://trustep-japan.co.jp/privacy-policy.html'
    },
    /* ★2026-11-24 追加：AIの検索（ChatGPT・Perplexity・Googleのaiによる概要 など）に、
         このページで使っている言葉の意味を機械が読める形で渡します。
         OEMのご案内ページと同じ作りです。 */
    {
      '@type': 'DefinedTermSet',
      name: 'TRUSTEP GROW で使う言葉',
      description: 'AI経営支援フランチャイズの加盟募集で使う言葉の定義です。',
      url: meta.url + '#about',
      hasDefinedTerm: [
        {
          '@type': 'DefinedTerm',
          name: 'AI経営支援フランチャイズ',
          description:
            'AI経営支援フランチャイズとは、AIを使って中小企業の業務改善・販路開拓・新規事業・人材育成を支援する事業を、本部の仕組みを使って始められるフランチャイズのことです。TRUSTEP GROWの場合、本部が集客システム・営業コパイロット・TRUSTEP AI・顧客案件管理という4つの基盤を提供します。加盟された方は、商談からシステムの制作、納品までを担います。システムは本部のTRUSTEP AIを使って作るため、プログラムを書く必要も、エンジニアを採用する必要もありません。本部は仕組みとノウハウを渡し、案件の管理と品質の確認を行います。',
          inDefinedTermSet: meta.url + '#about',
          url: meta.url + '#about'
        },
        {
          '@type': 'DefinedTerm',
          name: 'ストック型の収益',
          description:
            'ストック型の収益とは、1件ごとの受注で終わらず、月額の継続契約として売上が積み上がっていく形のことです。業務の仕組みは一度導入すると入れ替えに手間がかかるため、契約が続きやすい性質があります。ただし解約が起きれば減るため、継続や解約のない状態を保証するものではありません。',
          inDefinedTermSet: meta.url + '#about',
          url: meta.url + '#model'
        },
        {
          '@type': 'DefinedTerm',
          name: 'GROW認定パートナー',
          description:
            'GROW認定パートナーとは、ご自身の会社名・ブランドを残したまま、TRUSTEP GROWの認定を受けて活動する加盟店のことです。認定証と認定ロゴが発行され、名刺や自社サイトに掲げられます。認定の基準・品質の基準・更新の条件は現在整理中です。',
          inDefinedTermSet: meta.url + '#about',
          url: meta.url + '#certified'
        }
      ]
    },
    {
      '@type': 'HowTo',
      name: '無料相談から、初案件の納品までの進め方',
      description:
        'TRUSTEP GROWに加盟し、初めての案件を納品するまでの手順です。初回商談には本部が同席し、初案件は納品まで本部が伴走します。',
      totalTime: 'P180D',
      step: steps.items.map((s, n) => ({
        '@type': 'HowToStep',
        position: n + 1,
        name: s.t,
        text: s.b
      }))
    }
  ]
};

/* ================================================================== *
 *  このページだけの見た目
 *  （土台は fde-lp.html ＋ tools/lp-shared.mjs。ここは足りない分だけ）
 * ================================================================== */
const growCss = `
    /* ---- 絵の入った箱（fde-lp 側は文字の絵を想定しているので、
           線の絵を入れるために大きさを決め直す） ---- */
    .card--ic .ic{
      width:44px;height:44px;border-radius:12px;display:grid;place-items:center;
      margin-bottom:13px;background:rgba(26,47,94,.07);color:var(--navy);
    }
    .card--ic .ic svg{width:22px;height:22px}
    /* 特に見ていただきたい1枚（いま付いている条件） */
    .card--hl{
      border-color:var(--gold-ink);
      background:linear-gradient(170deg,rgba(184,150,62,.08),#fff 58%);
    }
    .card--hl .ic{background:rgba(184,150,62,.16);color:var(--gold-ink)}

    /* ---- 明るい地の上の一問一答 ----
       ★fde-lp の .what-row は濃紺の節のための指定（文字が白）なので、
         明るい節ではこちらを使う。 */
    .gw-qa{display:grid;gap:12px;margin:0}
    .gw-qa-row{
      background:#fff;border:1px solid var(--line);border-left:3px solid var(--gold);
      border-radius:0 12px 12px 0;padding:19px 22px;
      box-shadow:0 2px 12px rgba(13,31,60,.04);
    }
    .gw-qa-t{margin:0 0 7px;font-size:15.4px;font-weight:900;color:var(--navy-deep);line-height:1.6}
    .gw-qa-b{margin:0;font-size:14.4px;line-height:1.95;color:var(--txt)}
    .gw-qa-b b{color:var(--navy-deep)}
    .gw-qa-b a{color:var(--navy);text-decoration:underline;text-underline-offset:3px}

    /* ---- 明るい地の上の補足の箱 ----
       ★fde-lp の .varies も濃紺の節のための指定なので、
         明るい節ではこちらを使う。 */
    .gw-box{
      margin:26px 0 0;background:#fff;border:1px solid var(--line);
      border-left:4px solid var(--navy);border-radius:0 16px 16px 0;padding:24px 26px;
      box-shadow:0 2px 14px rgba(13,31,60,.05);
    }
    .gw-box h3{margin:0 0 10px;font-size:17px;font-weight:900;color:var(--navy-deep);line-height:1.55}
    .gw-box p{margin:0;font-size:14.4px;line-height:1.95;color:var(--txt)}
    .gw-box .note{margin:12px 0 0}

    /* ---- 「まず資料だけ」の控えめな入口 ----
       ★相談の前に資料だけ見たい方の逃げ道。
         強いボタンにすると相談のボタンと競うので、下線の文字で置く。 */
    .gw-doc-lnk{margin:0 0 14px}
    .gw-doc-lnk a{
      font-size:13.6px;font-weight:700;color:var(--gold-ink);
      text-decoration:underline;text-underline-offset:5px;
    }
    .gw-doc-lnk a:hover{color:var(--navy-deep)}

    /* ---- 代表が話す動画（2026-11-30 追加） ---- */
    .gw-movie{
      position:relative;max-width:900px;margin:26px auto 0;border-radius:16px;overflow:hidden;
      background:#071a35;box-shadow:0 18px 44px rgba(13,31,60,.18);
    }
    .gw-movie video{display:block;width:100%;height:auto;background:#071a35}
    .gw-movie-play{
      position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;
      gap:12px;width:100%;border:0;cursor:pointer;color:#fff;
      background:linear-gradient(180deg,rgba(7,26,53,.18),rgba(7,26,53,.52));
      transition:opacity .25s;
    }
    .gw-movie-play .tri{
      width:68px;height:68px;border-radius:50%;display:grid;place-items:center;
      background:linear-gradient(135deg,var(--gold-lt),var(--gold));
      box-shadow:0 10px 26px rgba(184,150,62,.46);
    }
    .gw-movie-play .tri::after{
      content:'';border-style:solid;border-width:12px 0 12px 20px;
      border-color:transparent transparent transparent var(--navy-deep);margin-left:5px;
    }
    .gw-movie-play .txt{font-size:15px;font-weight:800;text-shadow:0 2px 10px rgba(0,0,0,.5);line-height:1.6}
    .gw-movie-play .txt small{display:block;font-size:11.8px;font-weight:600;opacity:.88;margin-top:3px}
    .gw-movie-play.is-gone{opacity:0;pointer-events:none}
    .gw-movie-play:hover .tri{transform:scale(1.06)}
    @media (max-width:640px){
      .gw-movie-play .tri{width:56px;height:56px}
      .gw-movie-play .txt{font-size:13.6px}
    }

    /* ---- 読み進みの帯 ---- */
    .gw-prog{
      position:fixed;top:0;left:0;height:3px;width:100%;z-index:60;
      background:linear-gradient(90deg,var(--gold),var(--gold-lt));
      transform:scaleX(0);transform-origin:0 50%;
    }

    /* ---- GROW専用のヘッダー（ロゴと相談ボタン） ---- */
    .gw-head{
      position:sticky;top:0;z-index:50;background:rgba(255,255,255,.92);
      backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);
      border-bottom:1px solid var(--line);
    }
    .gw-head-in{display:flex;align-items:center;justify-content:space-between;gap:18px;padding:11px 0}
    .gw-logo{display:block;line-height:0;flex:0 0 auto}
    .gw-logo img{display:block;height:44px;width:auto}
    .gw-head-r{display:flex;align-items:center;gap:16px}
    .gw-head-mini{margin:0;font-size:11.6px;line-height:1.55;color:var(--muted);text-align:right}
    .gw-head-pre{
      display:inline-block;font-weight:800;color:var(--gold-ink);
      background:rgba(184,150,62,.12);border:1px solid rgba(184,150,62,.34);
      border-radius:999px;padding:2px 10px;margin-bottom:3px;
    }
    .gw-head-cta{
      flex:0 0 auto;display:inline-block;text-decoration:none;font-weight:800;font-size:13.6px;
      color:var(--navy-deep);background:linear-gradient(135deg,var(--gold-lt),var(--gold));
      border-radius:999px;padding:11px 22px;box-shadow:0 6px 18px rgba(184,150,62,.3);
      transition:transform .22s var(--ease,cubic-bezier(.22,1,.36,1)),box-shadow .22s;
    }
    .gw-head-cta:hover{transform:translateY(-2px);box-shadow:0 12px 26px rgba(184,150,62,.42)}

    /* ---- ファーストビュー右の枠に入れるGROWのロゴ ---- */
    .gw-panel-logo{
      background:#fff;border-radius:13px;padding:15px 18px;margin:14px 0 0;
      box-shadow:0 6px 20px rgba(13,31,60,.2);
    }
    .gw-panel-logo img{display:block;width:100%;height:auto}
    /* 事前予約の札 */
    .gw-panel-badge{
      margin:12px 0 0;padding:13px 16px;border-radius:12px;text-align:center;
      background:rgba(232,199,106,.1);border:1px solid rgba(232,199,106,.4);
    }
    .gw-panel-badge .l{margin:0;font-size:11px;font-weight:800;letter-spacing:.12em;color:rgba(234,240,248,.7)}
    .gw-panel-badge .v{margin:3px 0 0;font-size:24px;font-weight:900;color:var(--gold-glow);line-height:1.3}
    .gw-panel-badge .s{margin:5px 0 0;font-size:11.4px;line-height:1.6;color:rgba(234,240,248,.72)}

    /* ---- 2つの主力システム ---- */
    .gw-sys{display:grid;grid-template-columns:1fr 1fr;gap:26px;margin-top:8px}
    .gw-sys-card{
      background:#fff;border:1px solid var(--line);border-radius:18px;padding:30px 28px 26px;
      box-shadow:0 2px 16px rgba(13,31,60,.05);border-top:4px solid var(--navy);
    }
    .gw-sys-card:last-child{border-top-color:var(--gold-ink)}
    .gw-sys-badge{
      display:inline-block;font-size:10.8px;font-weight:900;letter-spacing:.14em;
      color:#fff;background:var(--navy);border-radius:999px;padding:5px 13px;margin-bottom:14px;
    }
    .gw-sys-card:last-child .gw-sys-badge{background:var(--gold-ink)}
    .gw-sys-card h3{margin:0 0 14px;font-size:clamp(18px,2vw,22px);font-weight:900;color:var(--navy-deep);line-height:1.5}
    .gw-sys-card p{margin:0 0 13px;font-size:14.6px;line-height:1.95;color:var(--txt)}
    .gw-sys-card a{color:var(--navy);text-decoration:underline;text-underline-offset:3px}

    /* ---- 画面イメージ ---- */
    .gw-mock{
      margin-top:18px;border:1px solid var(--line);border-radius:14px;overflow:hidden;background:var(--bg-lt);
    }
    .gw-mock-bar{
      display:flex;align-items:center;justify-content:space-between;gap:10px;
      padding:9px 14px;background:linear-gradient(160deg,var(--navy-deep),var(--navy-night));
    }
    .gw-mock-bar .ttl{font-size:12px;font-weight:800;color:#fff}
    .gw-mock-bar .tag{font-size:10.5px;font-weight:700;color:var(--gold-glow);border:1px solid rgba(232,199,106,.45);border-radius:999px;padding:2px 9px}
    .gw-mk{background:#fff;padding:14px}
    .gw-mk-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px}
    .gw-mk-h{font-size:13px;font-weight:800;color:var(--navy-deep)}
    .gw-mk-pill{font-size:10.5px;font-weight:700;color:var(--muted);background:var(--bg-lt);border:1px solid var(--line);border-radius:999px;padding:2px 9px}
    .gw-mk-kpi{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px}
    .gw-mk-kpi > div{background:var(--bg-lt);border:1px solid var(--line);border-radius:10px;padding:10px;text-align:center}
    .gw-mk-kpi .l{margin:0;font-size:10.5px;color:var(--muted)}
    .gw-mk-kpi .v{margin:2px 0 0;font-size:19px;font-weight:900;color:var(--navy-deep)}
    .gw-mk-kpi .v em{font-style:normal;font-size:11px;font-weight:700;margin-left:2px;color:var(--muted)}
    .gw-mk-table{border:1px solid var(--line);border-radius:10px;overflow:hidden}
    .gw-mk-row{display:grid;grid-template-columns:1fr 1.3fr auto;gap:8px;padding:8px 11px;font-size:11.6px;align-items:center}
    .gw-mk-row:first-child{background:var(--bg-lt);font-weight:800;color:var(--muted);font-size:10.5px}
    .gw-mk-row + .gw-mk-row{border-top:1px solid var(--line)}
    .gw-mk-row .nm{font-weight:800;color:var(--navy-deep)}
    .gw-mk-row .st{color:var(--txt)}
    .gw-mk-tag{font-size:10px;font-weight:800;border-radius:999px;padding:2px 8px;white-space:nowrap}
    .gw-mk-tag.a{background:rgba(26,47,94,.1);color:var(--navy)}
    .gw-mk-tag.b{background:rgba(184,150,62,.16);color:var(--gold-ink)}
    .gw-mk-tag.c{background:var(--bg-lt);color:var(--muted);border:1px solid var(--line)}
    .gw-mk-chat{display:grid;gap:7px;margin-bottom:12px}
    .gw-mk-b{margin:0;font-size:11.8px;line-height:1.7;padding:8px 12px;border-radius:12px;max-width:86%}
    .gw-mk-b.them{background:var(--bg-lt);border:1px solid var(--line);color:var(--txt)}
    .gw-mk-b.me{background:rgba(26,47,94,.08);border:1px solid rgba(26,47,94,.16);color:var(--navy-deep);margin-left:auto}
    .gw-mk-sug{background:rgba(184,150,62,.08);border:1px solid rgba(184,150,62,.3);border-radius:10px;padding:10px 12px;margin-bottom:12px}
    .gw-mk-sug .lbl{display:block;font-size:10.5px;font-weight:800;color:var(--gold-ink);margin-bottom:6px;letter-spacing:.04em}
    .gw-mk-sug ul{list-style:none;margin:0;padding:0;display:grid;gap:4px}
    .gw-mk-sug li{font-size:11.6px;line-height:1.6;color:var(--txt);padding-left:14px;position:relative}
    .gw-mk-sug li::before{content:'・';position:absolute;left:0;color:var(--gold-ink)}
    .gw-mk-chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}
    .gw-mk-chip{font-size:10.5px;font-weight:700;border-radius:999px;padding:3px 10px;background:var(--bg-lt);border:1px solid var(--line);color:var(--muted)}
    .gw-mk-chip.ok{background:rgba(26,47,94,.08);border-color:rgba(26,47,94,.2);color:var(--navy)}
    .gw-mk-steps{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}
    .gw-mk-steps span{font-size:10.5px;font-weight:700;border-radius:999px;padding:3px 10px;background:var(--bg-lt);border:1px solid var(--line);color:var(--muted)}
    .gw-mk-steps span.on{background:var(--navy);border-color:var(--navy);color:#fff}
    .gw-mk-bar .t{display:flex;justify-content:space-between;font-size:10.5px;font-weight:700;color:var(--muted);margin-bottom:5px}
    .gw-mk-bar .track{height:7px;border-radius:999px;background:var(--bg-lt);border:1px solid var(--line);overflow:hidden}
    .gw-mk-bar .fill{height:100%;background:linear-gradient(90deg,var(--navy),var(--gold-ink))}
    .gw-mock-cap{margin:0;padding:10px 14px;font-size:11.2px;line-height:1.7;color:var(--muted);background:var(--bg-lt);border-top:1px solid var(--line)}

    /* ---- 売上の試算（濃紺の上） ---- */
    .gw-sim-h{margin:34px 0 8px;font-size:clamp(19px,2.3vw,25px);font-weight:900;color:#fff;line-height:1.5}
    .gw-sim-lead{margin:0 0 22px;font-size:14.8px;line-height:1.95;color:rgba(234,240,248,.84)}
    .gw-cond{
      background:rgba(255,255,255,.05);border:1px solid rgba(234,240,248,.16);
      border-radius:14px;padding:20px 22px;margin:0 0 24px;
    }
    .gw-cond .t{margin:0 0 9px;font-size:13px;font-weight:800;color:var(--gold-glow);letter-spacing:.04em}
    .gw-cond .b{margin:0;font-size:13.8px;line-height:1.95;color:rgba(234,240,248,.86)}
    .gw-cond .b b{color:#fff}
    /* ★2026-11-24：試算の枚数を4枚から6枚に増やしたので、3列にしました。 */
    .gw-sim{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin:0 0 22px}
    .gw-sim-card{
      background:rgba(232,199,106,.09);border:1px solid rgba(232,199,106,.4);
      border-radius:14px;padding:20px 16px;text-align:center;
    }
    .gw-sim-card .k{font-size:12.5px;font-weight:800;color:rgba(234,240,248,.76);letter-spacing:.03em}
    .gw-sim-card .m{display:block;margin:7px 0 4px;font-size:clamp(19px,2.2vw,25px);font-weight:900;color:var(--gold-glow);line-height:1.3}
    .gw-sim-card .y{font-size:11.8px;color:rgba(234,240,248,.68)}
    /* ★2026-12-07：受注の幅の3枚は文字が長いので、金額カードより小さく。
         最後の1枚が光る演出も、この3枚では切ります（光るのは年商の試算だけにする）。 */
    .gw-sim-card--plain .m{font-size:clamp(15px,1.5vw,18px);line-height:1.45}
    .gw-sim-card--plain .y{display:block;margin-top:6px;line-height:1.7}
    .gw-sim-card--plain:last-child{animation:none}
    /* いちばん右（30件）だけ、ほのかに光る */
    .gw-sim-card:last-child{animation:tjGlow 5.2s ease-in-out infinite}

    /* ---- 積み上がりの図（濃紺の上・2026-11-24 追加） ---- */
    .gw-stack{
      background:rgba(255,255,255,.05);border:1px solid rgba(234,240,248,.16);
      border-radius:14px;padding:22px 22px 18px;margin:0 0 24px;
    }
    .gw-stack-t{margin:0 0 16px;font-size:14.5px;font-weight:800;color:var(--gold-glow)}
    .gw-stack-row{display:grid;grid-template-columns:72px 1fr 82px;align-items:center;gap:12px;margin-bottom:9px}
    .gw-stack-row .l{font-size:12.4px;color:rgba(234,240,248,.76);font-weight:700}
    .gw-stack-row .bar{display:block;height:14px;border-radius:999px;background:rgba(255,255,255,.07);overflow:hidden}
    .gw-stack-row .bar i{
      display:block;height:100%;border-radius:999px;
      background:linear-gradient(90deg,rgba(232,199,106,.55),var(--gold));
    }
    .gw-stack-row .v{font-size:13px;font-weight:900;color:#fff;text-align:right}
    .gw-stack .note{margin-top:14px}

    /* ---- 契約が終わっても残る保守の収入（濃紺の上・2026-11-26 追加） ---- */
    .gw-maint{
      background:rgba(232,199,106,.07);border:1px solid rgba(232,199,106,.34);
      border-radius:14px;padding:22px 22px 18px;margin:0 0 24px;
    }
    .gw-maint .t{margin:0 0 9px;font-size:16px;font-weight:900;color:var(--gold-glow);line-height:1.5}
    .gw-maint .b{margin:0;font-size:14.4px;line-height:1.95;color:rgba(234,240,248,.88)}
    .gw-maint .b b{color:#fff}
    .gw-maint .note{margin-top:12px}

    /* ---- その場で試せる計算機（濃紺の上・2026-11-24 追加） ---- */
    .gw-calc{
      background:rgba(232,199,106,.07);border:1px solid rgba(232,199,106,.34);
      border-radius:16px;padding:24px 22px 18px;margin:0 0 24px;
    }
    .gw-calc-t{margin:0 0 7px;font-size:16px;font-weight:900;color:var(--gold-glow)}
    .gw-calc-lead{margin:0 0 18px;font-size:13.6px;line-height:1.9;color:rgba(234,240,248,.84)}
    .gw-calc-f{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-bottom:18px}
    .gw-calc-field{display:block}
    .gw-calc-field .k{display:block;font-size:12.4px;font-weight:800;color:rgba(234,240,248,.8);margin-bottom:7px}
    .gw-calc-field .in{display:flex;align-items:center;gap:8px}
    .gw-calc-field input{
      flex:1;min-width:0;background:rgba(255,255,255,.95);border:1px solid rgba(234,240,248,.3);
      border-radius:10px;padding:11px 12px;font-size:16px;font-weight:800;color:var(--navy-deep);
    }
    .gw-calc-field em{font-style:normal;font-size:13px;font-weight:700;color:rgba(234,240,248,.8)}
    .gw-calc-o{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
    .gw-calc-out{
      background:rgba(255,255,255,.06);border:1px solid rgba(234,240,248,.16);
      border-radius:12px;padding:15px 14px;text-align:center;
    }
    .gw-calc-out .k{display:block;font-size:11.6px;font-weight:700;color:rgba(234,240,248,.72);line-height:1.6}
    .gw-calc-out strong{display:block;margin-top:6px;font-size:clamp(18px,2.1vw,23px);font-weight:900;color:var(--gold-glow);line-height:1.3}
    .gw-calc .note{margin-top:14px}

    /* ---- 本部・加盟店・中小企業のつながり（2026-11-24 追加） ---- */
    .gw-chain{margin:30px 0 0;background:#fff;border:1px solid var(--line);border-radius:16px;padding:24px 24px 22px}
    .gw-chain-t{margin:0 0 16px;font-size:14.6px;font-weight:900;color:var(--navy-deep)}
    .gw-chain-row{display:flex;align-items:stretch;gap:12px;flex-wrap:wrap}
    .gw-chain-box{
      flex:1 1 180px;background:var(--bg-lt);border:1px solid var(--line);
      border-left:3px solid var(--gold);border-radius:0 12px 12px 0;padding:16px 18px;
    }
    .gw-chain-box strong{display:block;font-size:15px;font-weight:900;color:var(--navy-deep);margin-bottom:5px}
    .gw-chain-box span{font-size:13.2px;line-height:1.85;color:var(--txt)}
    .gw-chain-ar{align-self:center;font-size:19px;font-weight:900;color:var(--gold-ink);flex:0 0 auto}

    /* ---- どんな会社に、何を作っているか（2026-11-24 追加） ---- */
    .gw-cases{display:grid;grid-template-columns:repeat(2,1fr);gap:11px}
    .gw-case-row{
      display:grid;grid-template-columns:130px 1fr;align-items:center;gap:14px;
      background:#fff;border:1px solid var(--line);border-left:3px solid var(--navy);
      border-radius:0 12px 12px 0;padding:15px 18px;
    }
    .gw-case-row .k{font-size:14px;font-weight:900;color:var(--navy-deep)}
    .gw-case-row .v{font-size:13.4px;line-height:1.8;color:var(--txt)}

    /* ---- 6ヶ月のロードマップ（2026-11-24 追加） ---- */
    .gw-road{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
    .gw-road li{
      background:#fff;border:1px solid var(--line);border-radius:16px;padding:20px 20px 18px;
      box-shadow:0 2px 12px rgba(13,31,60,.04);
    }
    .gw-road .n{
      display:inline-block;font-size:11.6px;font-weight:800;letter-spacing:.06em;
      color:var(--gold-ink);background:rgba(184,150,62,.13);
      border:1px solid rgba(184,150,62,.3);border-radius:999px;padding:3px 11px;margin-bottom:10px;
    }
    .gw-road strong{display:block;font-size:15.4px;font-weight:900;color:var(--navy-deep);margin-bottom:6px;line-height:1.55}
    .gw-road .b{display:block;font-size:13.4px;line-height:1.85;color:var(--txt)}

    /* ---- 加盟の条件（2026-11-24 追加・金額は書かない） ---- */
    .gw-terms{display:grid;gap:10px}
    .gw-term-row{
      display:grid;grid-template-columns:168px 1fr;gap:16px;align-items:start;
      background:#fff;border:1px solid var(--line);border-radius:12px;padding:16px 20px;
    }
    .gw-term-row .k{font-size:14px;font-weight:900;color:var(--navy-deep);line-height:1.6}
    .gw-term-row .v{font-size:13.6px;line-height:1.9;color:var(--txt)}
    .gw-term-row .v b{color:var(--navy-deep)}

    /* ---- いま全国から受け付けていること（濃紺の上・2026-11-28 追加） ---- */
    .gw-nowwide{
      margin:26px 0 0;background:rgba(232,199,106,.07);
      border:1px solid rgba(232,199,106,.34);border-radius:14px;padding:22px 22px 20px;
    }
    .gw-nowwide .t{margin:0 0 9px;font-size:16px;font-weight:900;color:var(--gold-glow);line-height:1.5}
    .gw-nowwide .b{margin:0;font-size:14.4px;line-height:1.95;color:rgba(234,240,248,.88)}
    .gw-nowwide .b b{color:#fff}

    /* ---- 全国展開の構想（濃紺の上・2026-11-24 追加） ---- */
    .gw-net{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin:26px 0 0}
    .gw-net-card{
      background:rgba(255,255,255,.05);border:1px solid rgba(234,240,248,.18);
      border-radius:16px;padding:24px 20px;text-align:center;
    }
    .gw-net-card .y{font-size:12.6px;font-weight:800;color:rgba(234,240,248,.76);letter-spacing:.04em}
    .gw-net-card .n{display:block;margin:8px 0 8px;font-size:clamp(26px,3.4vw,38px);font-weight:900;color:var(--gold-glow);line-height:1.15}
    .gw-net-card .b{display:block;font-size:12.8px;line-height:1.85;color:rgba(234,240,248,.76)}

    /* ---- 12の特典（番号付き） ---- */
    .gw-ben{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
    .gw-ben-item{
      position:relative;background:#fff;border:1px solid var(--line);border-radius:16px;
      padding:24px 24px 22px;box-shadow:0 2px 14px rgba(13,31,60,.04);overflow:hidden;
      transition:transform .26s cubic-bezier(.22,1,.36,1),box-shadow .26s,border-color .26s;
    }
    .gw-ben-item:hover{transform:translateY(-3px);box-shadow:0 14px 34px rgba(13,31,60,.1);border-color:rgba(138,108,20,.34)}
    .gw-ben-item--hl{border-color:var(--gold-ink);background:linear-gradient(170deg,rgba(184,150,62,.07),#fff 58%)}
    .gw-ben-no{
      position:absolute;top:12px;right:16px;font-family:var(--fs,Georgia,serif);
      font-size:40px;font-weight:700;line-height:1;color:rgba(26,47,94,.08);
    }
    .gw-ben-item--hl .gw-ben-no{color:rgba(184,150,62,.22)}
    .gw-ben-item .ic{
      width:40px;height:40px;border-radius:11px;display:grid;place-items:center;margin-bottom:13px;
      background:rgba(26,47,94,.07);color:var(--navy);
    }
    .gw-ben-item--hl .ic{background:rgba(184,150,62,.16);color:var(--gold-ink)}
    .gw-ben-item .ic svg{width:20px;height:20px}
    .gw-ben-item h3{margin:0 0 9px;font-size:16.5px;font-weight:900;color:var(--navy-deep);line-height:1.55;position:relative}
    .gw-ben-item p{margin:0;font-size:13.9px;line-height:1.9;color:var(--txt)}
    .gw-now{
      display:inline-block;font-size:10.5px;font-weight:900;letter-spacing:.06em;vertical-align:2px;
      color:var(--navy-deep);background:linear-gradient(135deg,var(--gold-lt),var(--gold));
      border-radius:999px;padding:3px 9px;margin-right:7px;
    }

    /* ---- 本部について（代表のご紹介） ---- */
    .gw-hq{display:grid;grid-template-columns:270px minmax(0,1fr);gap:34px;align-items:start;margin-top:8px}
    .gw-hq-photo{border-radius:16px;overflow:hidden;box-shadow:0 18px 44px rgba(13,31,60,.16);background:var(--bg-lt)}
    .gw-hq-photo img{display:block;width:100%;height:auto}
    .gw-hq-name{margin-top:14px;text-align:center}
    .gw-hq-name .role{margin:0;font-size:10.5px;font-weight:800;letter-spacing:.14em;color:var(--gold-ink)}
    .gw-hq-name .nm{margin:4px 0 0;font-size:21px;font-weight:900;color:var(--navy-deep)}
    .gw-hq-body p{margin:0 0 15px;font-size:14.8px;line-height:1.98;color:var(--txt)}
    /* ★2026-11-26：4つに増えたので、2列×2段にしました（3列だと4つ目だけ余ります） */
    .gw-hq-facts{display:grid;grid-template-columns:repeat(2,1fr);gap:12px;margin:22px 0}
    .gw-hq-fact{background:var(--bg-lt);border:1px solid var(--line);border-radius:13px;padding:16px 12px;text-align:center}
    .gw-hq-fact .v{font-size:clamp(20px,2.2vw,26px);font-weight:900;color:var(--navy-deep);line-height:1.3;font-family:var(--fs,Georgia,serif)}
    .gw-hq-fact .l{margin-top:5px;font-size:11.4px;line-height:1.6;color:var(--muted)}
    .gw-hq-table{width:100%;border-collapse:collapse;border:1px solid var(--line);border-radius:12px;overflow:hidden;font-size:13.6px}
    .gw-hq-table th,.gw-hq-table td{padding:11px 14px;text-align:left;line-height:1.75;border-bottom:1px solid var(--line)}
    .gw-hq-table th{width:28%;background:var(--bg-lt);font-weight:800;color:var(--navy-deep);white-space:nowrap}
    .gw-hq-table tr:last-child th,.gw-hq-table tr:last-child td{border-bottom:0}
    .gw-hq-table a{color:var(--navy);text-decoration:underline;text-underline-offset:3px}

    /* ---- 最後のご案内（濃紺） ---- */
    .gw-offers{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin:0 0 24px}
    .gw-chip{
      font-size:13.4px;line-height:1.6;border-radius:999px;padding:9px 18px;
      background:rgba(232,199,106,.1);border:1px solid rgba(232,199,106,.44);color:rgba(234,240,248,.9);
    }
    .gw-chip b{color:var(--gold-glow)}
    .gw-know{
      text-align:left;max-width:46em;margin:26px auto 0;
      background:rgba(255,255,255,.05);border:1px solid rgba(234,240,248,.16);
      border-radius:16px;padding:24px 26px;
    }
    .gw-know .t{margin:0 0 13px;font-size:14px;font-weight:800;color:var(--gold-glow)}
    .gw-know ol{margin:0;padding-left:1.35em}
    .gw-know li{font-size:14px;line-height:1.95;color:rgba(234,240,248,.88);margin-bottom:8px}
    .gw-know li b{color:#fff}
    .gw-doc{
      display:inline-block;margin-top:24px;font-size:14px;font-weight:700;
      color:var(--gold-glow);text-decoration:underline;text-underline-offset:5px;
      background:none;border:0;cursor:pointer;
    }
    .gw-doc:hover{color:#fff}
    .gw-doc-note{margin:10px 0 0;font-size:12.4px;line-height:1.75;color:rgba(234,240,248,.68)}

    /* ---- お申し込みフォーム ----
       ★class名と id は、このページの仕掛け（下の script）と
         AIアシスタント（grow-assistant.js）が探しています。変えないこと。 */
    .gw-form-sec{
      position:relative;overflow:hidden;
      background:linear-gradient(165deg,var(--navy-deep) 0%,var(--navy-night) 100%);
      padding:clamp(56px,7vw,92px) 0;text-align:center;
    }
    .gw-form-sec > .wrap{position:relative;z-index:1}
    .gw-form-logo{margin:0 auto 22px;max-width:300px}
    .gw-form-logo img{display:block;width:100%;height:auto}
    .gw-form-sec h2{margin:0 0 14px;font-size:clamp(25px,3.6vw,40px);font-weight:900;color:#fff;line-height:1.45}
    .gw-form-sec .lead--w{max-width:48em;margin-inline:auto}
    .formbox{
      background:#fff;border-radius:20px;padding:clamp(26px,3.4vw,40px);text-align:left;
      margin:30px auto 0;max-width:820px;box-shadow:0 30px 70px rgba(0,0,0,.3);
    }
    .formbox h3{margin:0 0 8px;font-size:clamp(19px,2.2vw,24px);font-weight:900;color:var(--navy-deep)}
    .formbox .sub{margin:0 0 22px;font-size:13.8px;line-height:1.85;color:var(--muted)}
    .formbox .sub b{color:var(--navy-deep)}
    .field{margin-bottom:17px}
    .field > label{display:block;font-size:13px;font-weight:800;color:var(--navy-deep);margin-bottom:7px}
    .req{display:inline-block;font-size:10.5px;font-weight:800;color:#fff;background:#c0392b;border-radius:4px;padding:2px 6px;margin-left:7px;vertical-align:1px}
    .opt{display:inline-block;font-size:10.5px;font-weight:700;color:var(--muted);background:var(--bg-lt);border:1px solid var(--line);border-radius:4px;padding:1px 6px;margin-left:7px;vertical-align:1px}
    .f-row{display:grid;grid-template-columns:1fr 1fr;gap:17px}
    .formbox input[type="text"],.formbox input[type="email"],.formbox input[type="tel"],.formbox textarea{
      width:100%;font:inherit;font-size:15px;color:var(--txt);background:var(--bg-lt);
      border:1px solid var(--line);border-radius:11px;padding:13px 15px;
      transition:border-color .2s,box-shadow .2s,background .2s;
    }
    .formbox textarea{min-height:120px;resize:vertical;line-height:1.8}
    .formbox input:focus,.formbox textarea:focus{
      outline:none;background:#fff;border-color:var(--gold-ink);
      box-shadow:0 0 0 3px rgba(184,150,62,.16);
    }
    .formbox input.is-invalid,.formbox textarea.is-invalid{border-color:#c0392b;background:#fff6f5}
    .hint{margin:6px 0 0;font-size:11.8px;line-height:1.7;color:var(--muted)}
    .err{margin:6px 0 0;font-size:12px;font-weight:700;color:#c0392b;min-height:0}
    .err:empty{margin:0}
    .chips{display:flex;flex-wrap:wrap;gap:8px}
    .chips button{
      font:inherit;font-size:12.8px;font-weight:700;cursor:pointer;
      color:var(--navy);background:var(--bg-lt);border:1px solid var(--line);
      border-radius:999px;padding:8px 15px;transition:all .2s;
    }
    .chips button:hover{border-color:var(--gold-ink)}
    .chips button[aria-pressed="true"]{
      background:var(--navy);border-color:var(--navy);color:#fff;
      box-shadow:0 4px 12px rgba(26,47,94,.25);
    }
    .consent{margin:4px 0 20px;padding:15px 17px;background:var(--bg-lt);border:1px solid var(--line);border-radius:12px}
    .consent label{display:flex;align-items:flex-start;gap:11px;font-size:13.4px;line-height:1.75;color:var(--txt);cursor:pointer}
    .consent input[type="checkbox"]{flex:0 0 19px;width:19px;height:19px;margin-top:2px;accent-color:var(--navy)}
    .consent a{color:var(--navy);text-decoration:underline;text-underline-offset:3px}
    .submit-wrap{text-align:center}
    .submit-wrap .btn{width:100%}
    .result{margin:14px 0 0;font-size:13.4px;line-height:1.8;color:var(--txt)}
    .result.is-error{color:#c0392b;font-weight:700}
    .result a{color:var(--navy);text-decoration:underline}
    .submit-note{margin:14px 0 0;font-size:11.8px;line-height:1.8;color:var(--muted)}
    .honey{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}
    .thanks{text-align:center;padding:16px 8px}
    .thanks .ic{
      width:62px;height:62px;margin:0 auto 18px;border-radius:50%;display:grid;place-items:center;
      font-size:30px;font-weight:900;color:#fff;background:linear-gradient(135deg,var(--navy),var(--navy-deep));
    }
    .thanks h3{margin:0 0 12px;font-size:21px;font-weight:900;color:var(--navy-deep)}
    .thanks p{margin:0;font-size:14.4px;line-height:1.9;color:var(--txt)}
    .thanks a{color:var(--navy);text-decoration:underline}

    /* ---- 画面下に出る相談ボタン（スマホ） ---- */
    .gw-sticky{
      position:fixed;left:0;right:0;bottom:0;z-index:55;display:none;
      padding:11px 14px 13px;text-align:center;
      background:rgba(255,255,255,.95);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);
      border-top:1px solid var(--line);box-shadow:0 -8px 26px rgba(13,31,60,.12);
      transform:translateY(100%);transition:transform .3s cubic-bezier(.22,1,.36,1);
    }
    .gw-sticky .btn{width:100%}
    .gw-sticky .s-note{margin:7px 0 0;font-size:10.8px;line-height:1.6;color:var(--muted)}
    .gw-sticky.show{transform:translateY(0)}

    /* ---- 狭い画面 ---- */
    @media (max-width:1080px){
      .gw-hq{grid-template-columns:1fr;gap:26px}
      .gw-hq-photo{max-width:270px;margin-inline:auto}
    }
    @media (max-width:980px){
      .gw-sys{grid-template-columns:1fr}
      .gw-ben{grid-template-columns:repeat(2,1fr)}
      .gw-sim{grid-template-columns:repeat(2,1fr)}
      .gw-head-mini{display:none}
      /* ★2026-11-24 に足した節 */
      .gw-road{grid-template-columns:repeat(2,1fr)}
      .gw-cases{grid-template-columns:1fr}
      .gw-net{grid-template-columns:1fr}
    }
    @media (max-width:640px){
      .gw-logo img{height:34px}
      .gw-head-cta{padding:9px 16px;font-size:12.6px}
      .gw-ben{grid-template-columns:1fr}
      .gw-sim{grid-template-columns:1fr}
      /* ★2026-11-24 に足した節（携帯では縦に並べます） */
      .gw-road{grid-template-columns:1fr}
      .gw-calc-f{grid-template-columns:1fr}
      .gw-calc-o{grid-template-columns:1fr}
      .gw-term-row{grid-template-columns:1fr;gap:6px}
      .gw-case-row{grid-template-columns:1fr;gap:4px}
      .gw-stack-row{grid-template-columns:62px 1fr 70px;gap:8px}
      .gw-chain-ar{display:none}
      .gw-hq-facts{grid-template-columns:1fr}
      .f-row{grid-template-columns:1fr;gap:0}
      .gw-mk-kpi{grid-template-columns:1fr}
      .gw-mk-row{grid-template-columns:1fr auto}
      .gw-mk-row span:nth-child(2){grid-column:1 / -1;font-size:11px}
      .gw-sticky{display:block}
      .gw-hq-table th{width:34%;white-space:normal}
    }
    /* ★動きを減らす設定の方には、足した動きもすべて止める */
    @media (prefers-reduced-motion:reduce){
      .gw-sim-card:last-child,.gw-prog{animation:none}
      .gw-ben-item:hover,.gw-head-cta:hover{transform:none}
      .gw-sticky{transition:none}
    }`;

/* ================================================================== *
 *  各区画
 * ================================================================== */

/* 1. ヘッダー */
const secHead = () => `
  <header class="gw-head">
    <div class="wrap gw-head-in">
      <a class="gw-logo" href="/grow/" aria-label="TRUSTEP GROW 新FDE支援FC">
        <img src="/assets/images/trustep-grow-logo-sm.webp" width="206" height="69"
             alt="TRUSTEP GROW 新FDE支援FC" fetchpriority="high" decoding="async">
      </a>
      <div class="gw-head-r">
        <p class="gw-head-mini"><span class="gw-head-pre">${esc(chrome.headPre)}</span><br>${esc(chrome.headMini)}</p>
        <a class="gw-head-cta" href="#${FORM_ID}" data-cta="header">${esc(chrome.headCta)}</a>
      </div>
    </div>
  </header>`;

/* 2. ファーストビュー（左に文章、右に濃紺の枠） */
const secHero = () => `
  <section class="hero" id="top">
    <div class="wrap hero-in hero-in--2col">
      <div class="hero-txt">
        <p class="eyebrow">${esc(hero.service)}</p>
        <p class="ai-chip"><i aria-hidden="true"></i>${esc(hero.chip)}</p>
        <h1>${raw(hero.h1)}</h1>
        <p class="hero-sub">${esc(hero.sub)}</p>
        <p class="hero-lead">${esc(hero.lead)}</p>

        <ul class="hero-pts">
${hero.points.map((p) => `          <li><span>${raw(p)}</span></li>`).join('\n')}
        </ul>

        <div class="hero-cta">
          <a class="btn btn--gold" href="#${FORM_ID}" data-cta="hero">${esc(hero.cta)}<span class="ar">→</span></a>
          <a class="btn btn--ghost" href="tel:0368695250">☎ 03-6869-5250</a>
        </div>
        <p class="gw-doc-lnk">
          <a href="#${FORM_ID}" data-cta="hero-doc" data-prefill="${esc(hero.ctaDocPrefill)}">${esc(hero.ctaDoc)}</a>
        </p>
        <p class="hero-note">${esc(hero.note)}</p>
      </div>

      <div class="hero-panel">
        <p class="hero-panel-h"><i aria-hidden="true"></i>本部が用意している側</p>
        <div class="gw-panel-logo">
          <img src="/assets/images/trustep-grow-logo.webp" width="1200" height="400"
               alt="TRUSTEP GROW 新FDE支援FC" fetchpriority="high" decoding="async">
        </div>
${aiNet()}
        <!-- ★残り枠は、埋まるたびに必ず直すこと（日付も一緒に直す）。
             　 古い数字のまま置くのが、いちばん信用を落とします。 -->
        <div class="gw-panel-badge">
          <p class="l">事前予約・第1期</p>
          <p class="v">残り 2社</p>
          <p class="s">5社限定のうち3社が決まりました（2026年11月27日時点）。5社に達した時点で受付を終了します。お早めにご相談ください。</p>
        </div>
        <ul class="hero-panel-facts">
${facts.map((f) => `          <li><b>${esc(f.v)}</b><span>${esc(f.t)}</span></li>`).join('\n')}
        </ul>
      </div>
    </div>
  </section>`;

/* 3. TRUSTEP GROWとは（明るい節） */
/* 1-2. 代表が話す動画（2026-11-30 追加）
   ★ data-tj-src にしてあるのが肝。押すまで動画を読み込みません。
     src に直接書くと、開いただけで26MBが流れます。 */
const secMovie = () => `
  <section class="sec sec--light" id="movie">
    <div class="wrap">
      <p class="eyebrow">${esc(movie.eyebrow)}</p>
      <h2>${raw(movie.h2)}</h2>
      <p class="lead">${esc(movie.lead)}</p>
      <div class="gw-movie" data-gw-movie>
        <video data-gw-src="${esc(movie.src)}" poster="${esc(movie.poster)}"
          width="1280" height="720" playsinline preload="none"
          aria-label="${esc(movie.alt)}"></video>
        <button type="button" class="gw-movie-play" data-gw-movie-play aria-label="動画を再生する（${esc(movie.btnNote)}）">
          <span class="tri" aria-hidden="true"></span>
          <span class="txt">${esc(movie.btn)}<small>${esc(movie.btnNote)}</small></span>
        </button>
      </div>
      <p class="note">${esc(movie.note)}</p>
    </div>
  </section>`;

const secAbout = () => `
  <section class="sec sec--light" id="about">
    <div class="wrap wrap--narrow">
      <p class="eyebrow">${esc(about.eyebrow)}</p>
      <h2>${esc(about.h2)}</h2>

      <!-- ★ひとことでの説明。
           AI検索（ChatGPT・Perplexity・Googleのaiによる概要 など）は、
           そのまま引用できる短い定義文を探します。
           人にとっても「結局どういう事業か」が最初に分かる場所になります。 -->
      <div class="oem-def">
        <p class="oem-def-h">ひとことで言うと</p>
        <p class="oem-def-b">
          <b>${esc(about.def.b)}</b>
          ${raw(about.def.a)}
        </p>
      </div>

      <div class="oem-roles">
        <div class="oem-role">
          <span class="oem-role-t">${esc(about.roles.mine.t)}</span>
          <b>${esc(about.roles.mine.b)}</b>
        </div>
        <!-- 加盟店から本部へ、ご要望が渡っていく線 -->
        <div class="oem-wire oem-wire--rev" aria-hidden="true">
          <span class="w"></span>
          <i class="p p1"></i><i class="p p2"></i><i class="p p3"></i>
          <span class="ar">▶</span>
        </div>
        <div class="oem-role oem-role--back">
          <span class="oem-role-t">${esc(about.roles.ours.t)}</span>
          <b>${esc(about.roles.ours.b)}</b>
        </div>
      </div>

      <div class="oem-pipe">
        <p class="oem-pipe-h">${esc(about.pipe.h)}</p>
        <ol class="oem-pipe-steps oem-pipe-steps--6">
${about.pipe.steps.map((s) => `          <li><span class="d" aria-hidden="true"></span>${esc(s)}</li>`).join('\n')}
        </ol>
      </div>

      <div class="gw-qa">
${about.items
  .map(
    (i) => `        <div class="gw-qa-row">
          <p class="gw-qa-t">${esc(i.q)}</p>
          <p class="gw-qa-b">${raw(i.a)}</p>
        </div>`
  )
  .join('\n')}
      </div>
    </div>
  </section>`;

/* 4. 向いている方（白い節） */
const secWho = () => `
  <section class="sec" id="who">
    <div class="wrap">
      <p class="eyebrow">${esc(who.eyebrow)}</p>
      <h2>${raw(who.h2)}</h2>
      <p class="lead">${esc(who.lead)}</p>
      <div class="grid grid-3">
${who.items
  .map(
    (i) => `        <div class="card card--ic">
          ${ico(i.icon)}
          <h3>${esc(i.t)}</h3>
          <p>${raw(i.b)}</p>
        </div>`
  )
  .join('\n')}
      </div>
      <div class="sec-cta">
        <a class="btn btn--navy" href="#${FORM_ID}" data-cta="who">${esc(hero.cta)}<span class="ar">→</span></a>
      </div>
    </div>
  </section>`;

/* 5. 事業の中身（明るい節） */
const secWhat = () => `
  <section class="sec sec--light" id="work">
    <div class="wrap">
      <p class="eyebrow">${esc(what.eyebrow)}</p>
      <h2>${esc(what.h2)}</h2>
      <p class="lead">${raw(what.lead)}</p>
      <div class="grid grid-3">
${what.items
  .map(
    (i) => `        <div class="card">
          <h3>${esc(i.t)}</h3>
          <p>${raw(i.b)}</p>
        </div>`
  )
  .join('\n')}
      </div>
    </div>
  </section>`;

/* 6. FDEという働き方（白い節） */
const secFde = () => `
  <section class="sec" id="fde">
    <div class="wrap">
      <p class="eyebrow">${esc(fde.eyebrow)}</p>
      <h2>${raw(fde.h2)}</h2>
      <p class="lead">${raw(fde.lead)}</p>
      <div class="grid grid-3">
${fde.items
  .map(
    (i) => `        <div class="card">
          <h3>${esc(i.t)}</h3>
          <p>${raw(i.b)}</p>
        </div>`
  )
  .join('\n')}
      </div>
    </div>
  </section>`;

/* 7. 事業の全体像（明るい節・5工程） */
const secBizflow = () => `
  <section class="sec sec--light" id="flow">
    <div class="wrap">
      <p class="eyebrow">${esc(bizflow.eyebrow)}</p>
      <h2>${esc(bizflow.h2)}</h2>
      <p class="lead">${esc(bizflow.lead)}</p>
      <ol class="flow">
${bizflow.steps
  .map(
    (s) => `        <li>
          <span class="n">${esc(s.n)}</span>
          <div>
            <h3>${esc(s.t)}</h3>
            <p>${esc(s.b)}</p>
          </div>
        </li>`
  )
  .join('\n')}
      </ol>

      <div class="gw-mock">
        <div class="gw-mock-bar"><span class="ttl">顧客・案件管理システム</span><span class="tag">画面イメージ</span></div>
        <div class="gw-mk">
          <div class="gw-mk-head"><span class="gw-mk-h">案件ダッシュボード</span><span class="gw-mk-pill">今月</span></div>
          <div class="gw-mk-kpi">
            <div><p class="l">稼働案件</p><p class="v">12<em>件</em></p></div>
            <div><p class="l">商談中</p><p class="v">5<em>件</em></p></div>
            <div><p class="l">今週の対応</p><p class="v">3<em>件</em></p></div>
          </div>
          <div class="gw-mk-table">
            <div class="gw-mk-row"><span>顧客</span><span>次にやること</span><span>期限</span></div>
            <div class="gw-mk-row"><span class="nm">A建設</span><span class="st">見積書の提出</span><span class="gw-mk-tag b">明日</span></div>
            <div class="gw-mk-row"><span class="nm">B運輸</span><span class="st">操作説明の訪問</span><span class="gw-mk-tag a">今週</span></div>
            <div class="gw-mk-row"><span class="nm">C商事</span><span class="st">初回ヒアリング</span><span class="gw-mk-tag c">来週</span></div>
          </div>
        </div>
        <p class="gw-mock-cap">${esc(bizflow.mockCaption)}</p>
      </div>

      <div class="sec-cta">
        <a class="btn btn--navy" href="#${FORM_ID}" data-cta="flow">${esc(bizflow.cta)}<span class="ar">→</span></a>
      </div>
    </div>
  </section>`;

/* 8. 二つの主力システム（白い節） */
const secSystems = () => `
  <section class="sec" id="systems">
    <div class="wrap">
      <p class="eyebrow">${esc(systems.eyebrow)}</p>
      <h2>${raw(systems.h2)}</h2>

      <div class="gw-sys">
        <article class="gw-sys-card">
          <span class="gw-sys-badge">${esc(systems.cards[0].badge)}</span>
          <h3>${esc(systems.cards[0].t)}</h3>
${systems.cards[0].ps.map((p) => `          <p>${raw(p)}</p>`).join('\n')}
          <div class="gw-mock">
            <div class="gw-mock-bar"><span class="ttl">営業コパイロット</span><span class="tag">画面イメージ</span></div>
            <div class="gw-mk">
              <div class="gw-mk-head"><span class="gw-mk-h">商談メモ</span><span class="gw-mk-pill">記録中 12:48</span></div>
              <div class="gw-mk-chat">
                <p class="gw-mk-b them">請求書の作成に、毎月3日くらいかかっていて…</p>
                <p class="gw-mk-b me">その3日は、どなたが対応されていますか？</p>
                <p class="gw-mk-b them">経理の担当が一人で。休むと止まります</p>
              </div>
              <div class="gw-mk-sug">
                <span class="lbl">次に聞くとよいこと</span>
                <ul>
                  <li>月あたりの請求は何件ほどですか</li>
                  <li>ご判断されるのはどなたですか</li>
                  <li>いつ頃までに形にしたいですか</li>
                </ul>
              </div>
              <div class="gw-mk-chips">
                <span class="gw-mk-chip ok">課題 ✓</span>
                <span class="gw-mk-chip ok">現場の状況 ✓</span>
                <span class="gw-mk-chip">予算</span>
                <span class="gw-mk-chip">決裁者</span>
                <span class="gw-mk-chip">導入時期</span>
              </div>
              <div class="gw-mk-bar">
                <div class="t"><span>聞く 64%</span><span>話す 36%</span></div>
                <div class="track"><div class="fill" style="width:64%"></div></div>
              </div>
            </div>
            <p class="gw-mock-cap">${esc(systems.cards[0].mockCaption)}</p>
          </div>
        </article>

        <article class="gw-sys-card">
          <span class="gw-sys-badge">${esc(systems.cards[1].badge)}</span>
          <h3>${esc(systems.cards[1].t)}</h3>
${systems.cards[1].ps.map((p) => `          <p>${raw(p)}</p>`).join('\n')}
          <div class="gw-mock">
            <div class="gw-mock-bar"><span class="ttl">TRUSTEP AI</span><span class="tag">画面イメージ</span></div>
            <div class="gw-mk">
              <div class="gw-mk-head"><span class="gw-mk-h">案件：請求業務の自動化</span><span class="gw-mk-pill">構築中</span></div>
              <div class="gw-mk-steps">
                <span class="on">要望整理</span><span class="on">設計</span><span class="on">構築</span><span>検査</span><span>納品</span>
              </div>
              <div class="gw-mk-table">
                <div class="gw-mk-row"><span>つくる画面</span><span>いまの状態</span><span></span></div>
                <div class="gw-mk-row"><span class="nm">請求書の一覧</span><span class="st">できあがり</span><span class="gw-mk-tag a">確認済</span></div>
                <div class="gw-mk-row"><span class="nm">請求書の発行</span><span class="st">組み立て中</span><span class="gw-mk-tag b">作業中</span></div>
                <div class="gw-mk-row"><span class="nm">入金の消し込み</span><span class="st">これから</span><span class="gw-mk-tag c">待ち</span></div>
              </div>
              <div class="gw-mk-chips">
                <span class="gw-mk-chip ok">操作 ✓</span>
                <span class="gw-mk-chip ok">権限 ✓</span>
                <span class="gw-mk-chip">保存</span>
                <span class="gw-mk-chip">出力</span>
              </div>
            </div>
            <p class="gw-mock-cap">${esc(systems.cards[1].mockCaption)}</p>
          </div>
        </article>
      </div>

      <div class="gw-box">
        <h3>${esc(systems.extra.t)}</h3>
        <p>${esc(systems.extra.b)}</p>
        <p class="note">${esc(systems.extra.note)}</p>
      </div>
    </div>
  </section>`;

/* 9. 売上モデル（濃紺の節） */
const secModel = () => `
  <section class="sec sec--dark" id="model">
    <div class="wrap">
      <p class="eyebrow eyebrow--gold">${esc(model.eyebrow)}</p>
      <h2 class="h2--w">${raw(model.h2)}</h2>
      <div class="pt-split">
        <div class="pt-mine">
          <h3>${esc(model.mine.t)}</h3>
          <ul>
${model.mine.items.map((x) => `            <li>${esc(x)}</li>`).join('\n')}
          </ul>
        </div>
        <div class="pt-ours">
          <h3>${esc(model.ours.t)}</h3>
          <ul>
${model.ours.items.map((x) => `            <li>${esc(x)}</li>`).join('\n')}
          </ul>
        </div>
      </div>

      <h3 class="gw-sim-h">${esc(model.simTitle)}</h3>
      <p class="gw-sim-lead">${esc(model.simLead)}</p>

      <!-- 積み上がりの図（毎月1社ずつ増えた場合のイメージ） -->
      <div class="gw-stack">
        <p class="gw-stack-t">${esc(model.stack.t)}</p>
${model.stack.rows
  .map(
    (r) => `        <div class="gw-stack-row">
          <span class="l">${esc(r.l)}</span>
          <span class="bar"><i style="width:${Math.round((r.v / model.stack.rows[model.stack.rows.length - 1].v) * 100)}%"></i></span>
          <span class="v">${esc(r.s)}</span>
        </div>`
  )
  .join('\n')}
        <p class="note note--w">${esc(model.stack.note)}</p>
      </div>

      <!-- 実際の受注の幅とお取引先の幅（2026-12-07 追加） -->
      <div class="gw-maint">
        <p class="t">${esc(model.range.t)}</p>
        <p class="b">${raw(model.range.b)}</p>
        <div class="gw-sim" style="margin:18px 0 0">
${model.range.cards
  .map(
    (c) => `          <div class="gw-sim-card gw-sim-card--plain">
            <span class="k">${esc(c.k)}</span>
            <span class="m">${esc(c.m)}</span>
            <span class="y">${esc(c.y)}</span>
          </div>`
  )
  .join('\n')}
        </div>
        <p class="note note--w">${esc(model.range.note)}</p>
      </div>

      <!-- 契約が終わっても残る保守の収入（2026-11-26 追加） -->
      <div class="gw-maint">
        <p class="t">${esc(model.maint.t)}</p>
        <p class="b">${raw(model.maint.b)}</p>
        <p class="note note--w">${esc(model.maint.note)}</p>
      </div>

      <div class="gw-cond">
        <p class="t">${esc(model.cond.t)}</p>
        <p class="b">${raw(model.cond.b)}</p>
      </div>

      <div class="gw-sim">
${model.sims
  .map(
    (s) => `        <div class="gw-sim-card">
          <span class="k">${esc(s.k)}</span>
          <span class="m">${esc(s.m)}</span>
          <span class="y">${esc(s.y)}</span>
        </div>`
  )
  .join('\n')}
      </div>

      <!-- その場で数字を変えられる計算機 -->
      <div class="gw-calc" id="gwCalc">
        <p class="gw-calc-t">${esc(model.calc.t)}</p>
        <p class="gw-calc-lead">${esc(model.calc.lead)}</p>
        <div class="gw-calc-f">
${model.calc.fields
  .map(
    (f) => `          <label class="gw-calc-field">
            <span class="k">${esc(f.label)}</span>
            <span class="in"><input type="number" id="${esc(f.id)}" value="${esc(f.value)}" min="${esc(f.min)}" max="${esc(f.max)}" step="${esc(f.step)}" inputmode="numeric"><em>${esc(f.unit)}</em></span>
          </label>`
  )
  .join('\n')}
        </div>
        <div class="gw-calc-o">
${model.calc.outs
  .map(
    (o) => `          <div class="gw-calc-out">
            <span class="k">${esc(o.label)}</span>
            <strong id="${esc(o.id)}">—</strong>
          </div>`
  )
  .join('\n')}
        </div>
        <p class="note note--w">${esc(model.calc.note)}</p>
      </div>

      <p class="note note--w">${esc(model.disclaimer)}</p>
      <div class="sec-cta">
        <a class="btn btn--gold" href="#${FORM_ID}" data-cta="revenue">${esc(model.cta)}<span class="ar">→</span></a>
      </div>
    </div>
  </section>`;

/* 3-2. 市場の将来性（明るい節） */
const secMarket = () => `
  <section class="sec sec--light" id="market">
    <div class="wrap">
      <p class="eyebrow">${esc(market.eyebrow)}</p>
      <h2>${raw(market.h2)}</h2>
      <p class="lead">${esc(market.lead)}</p>
      <div class="grid grid-4">
${market.items
  .map(
    (i) => `        <div class="card">
          <h3>${esc(i.t)}</h3>
          <p>${esc(i.b)}</p>
        </div>`
  )
  .join('\n')}
      </div>
      <p class="note">${esc(market.note)}</p>
    </div>
  </section>`;

/* 4つの事業運営基盤（白い節） */
const secPlatform = () => `
  <section class="sec" id="platform">
    <div class="wrap">
      <p class="eyebrow">${esc(platform.eyebrow)}</p>
      <h2>${raw(platform.h2)}</h2>
      <p class="lead">${esc(platform.lead)}</p>
      <div class="grid grid-4">
${platform.items
  .map(
    (i) => `        <div class="card card--ic">
          ${ico(i.icon)}
          <h3>${esc(i.t)}</h3>
          <p>${raw(i.b)}</p>
        </div>`
  )
  .join('\n')}
      </div>
      <div class="gw-chain">
        <p class="gw-chain-t">${esc(platform.chain.t)}</p>
        <div class="gw-chain-row">
${platform.chain.steps
  .map(
    (s, n) => `          <div class="gw-chain-box">
            <strong>${esc(s.t)}</strong>
            <span>${esc(s.b)}</span>
          </div>${n < platform.chain.steps.length - 1 ? '\n          <span class="gw-chain-ar" aria-hidden="true">→</span>' : ''}`
  )
  .join('\n')}
        </div>
      </div>
    </div>
  </section>`;

/* どんな会社に、何を作っているか（明るい節） */
const secCases = () => `
  <section class="sec sec--light" id="cases">
    <div class="wrap">
      <p class="eyebrow">${esc(cases.eyebrow)}</p>
      <h2>${raw(cases.h2)}</h2>
      <p class="lead">${esc(cases.lead)}</p>
      <div class="gw-cases">
${cases.rows
  .map(
    (r) => `        <div class="gw-case-row">
          <span class="k">${esc(r[0])}</span>
          <span class="v">${esc(r[1])}</span>
        </div>`
  )
  .join('\n')}
      </div>
      <!-- 実績の共有サイト（2026-11-26 追加）
           ★URLとパスワードはここに書かないこと。見られるのは加盟された方と、
             無料相談にお越しの方だけです。 -->
      <div class="gw-box">
        <h3>${esc(cases.share.t)}</h3>
        <p>${raw(cases.share.b)}</p>
        <p class="note">${esc(cases.share.note)}</p>
      </div>
      <p class="note">${esc(cases.note)}</p>
    </div>
  </section>`;

/* GROW認定パートナー制度（白い節） */
const secCertified = () => `
  <section class="sec" id="certified">
    <div class="wrap">
      <p class="eyebrow">${esc(certified.eyebrow)}</p>
      <h2>${raw(certified.h2)}</h2>
      <p class="lead">${esc(certified.lead)}</p>
      <div class="grid grid-3">
${certified.items
  .map(
    (i) => `        <div class="card">
          <h3>${esc(i.t)}</h3>
          <p>${esc(i.b)}</p>
        </div>`
  )
  .join('\n')}
      </div>
      <p class="note">${esc(certified.note)}</p>
    </div>
  </section>`;

/* 6ヶ月のロードマップ（明るい節） */
const secRoadmap = () => `
  <section class="sec sec--light" id="roadmap">
    <div class="wrap">
      <p class="eyebrow">${esc(roadmap.eyebrow)}</p>
      <h2>${raw(roadmap.h2)}</h2>
      <p class="lead">${esc(roadmap.lead)}</p>
      <ol class="gw-road">
${roadmap.items
  .map(
    (i) => `        <li>
          <span class="n">${esc(i.n)}</span>
          <strong>${esc(i.t)}</strong>
          <span class="b">${esc(i.b)}</span>
        </li>`
  )
  .join('\n')}
      </ol>
      <div class="gw-box">
        <h3>${esc(roadmap.after.t)}</h3>
        <p>${raw(roadmap.after.b)}</p>
      </div>
    </div>
  </section>`;

/* 加盟の条件（白い節・金額は書かない） */
const secTerms = () => `
  <section class="sec" id="terms">
    <div class="wrap">
      <p class="eyebrow">${esc(terms.eyebrow)}</p>
      <h2>${raw(terms.h2)}</h2>
      <p class="lead">${esc(terms.lead)}</p>
      <div class="gw-terms">
${terms.rows
  .map(
    (r) => `        <div class="gw-term-row">
          <span class="k">${esc(r[0])}</span>
          <span class="v">${raw(r[1])}</span>
        </div>`
  )
  .join('\n')}
      </div>
      <p class="note">${esc(terms.note)}</p>
      <div class="sec-cta">
        <a class="btn btn--navy" href="#${FORM_ID}" data-cta="terms">${esc(hero.cta)}<span class="ar">→</span></a>
      </div>
    </div>
  </section>`;

/* 全国展開の構想（濃紺の節） */
const secNationwide = () => `
  <section class="sec sec--dark" id="network">
    <div class="wrap">
      <p class="eyebrow eyebrow--gold">${esc(nationwide.eyebrow)}</p>
      <h2 class="h2--w">${raw(nationwide.h2)}</h2>
      <p class="lead lead--w">${esc(nationwide.lead)}</p>
      <div class="gw-net">
${nationwide.items
  .map(
    (i) => `        <div class="gw-net-card">
          <span class="y">${esc(i.y)}</span>
          <strong class="n">${esc(i.n)}</strong>
          <span class="b">${esc(i.b)}</span>
        </div>`
  )
  .join('\n')}
      </div>
      <!-- いま時点で全国から受け付けていること（2026-11-28 追加）
           ★上の年表だけだと「いまは東京だけ」と読まれます。消さないこと。 -->
      <div class="gw-nowwide">
        <p class="t">${esc(nationwide.now.t)}</p>
        <p class="b">${raw(nationwide.now.b)}</p>
      </div>
      <p class="note note--w">${esc(nationwide.note)}</p>
    </div>
  </section>`;

/* 10. 本部サポート（白い節） */
const secSupport = () => `
  <section class="sec" id="support">
    <div class="wrap">
      <p class="eyebrow">${esc(support.eyebrow)}</p>
      <h2>${esc(support.h2)}</h2>
      <div class="grid grid-4">
${support.items
  .map(
    (i) => `        <div class="card card--ic${i.hl ? ' card--hl' : ''}">
          ${ico(i.icon)}
          <h3>${esc(i.t)}</h3>
          <p>${raw(i.b)}</p>
        </div>`
  )
  .join('\n')}
      </div>
      <p class="note">${esc(support.note)}</p>
      <div class="sec-cta">
        <a class="btn btn--navy" href="#${FORM_ID}" data-cta="support">${esc(support.cta)}<span class="ar">→</span></a>
      </div>
    </div>
  </section>`;

/* 11. 管理の仕組み（明るい節） */
const secBonus = () => `
  <section class="sec sec--light" id="team">
    <div class="wrap">
      <p class="eyebrow">${esc(bonus.eyebrow)}</p>
      <h2>${esc(bonus.h2)}</h2>
      <div class="grid grid-2">
${bonus.items
  .map(
    (i) => `        <div class="card">
          <h3>${esc(i.t)}</h3>
          <p>${esc(i.b)}</p>${i.note ? `
          <p class="note">${esc(i.note)}</p>` : ''}
        </div>`
  )
  .join('\n')}
      </div>
      <div class="gw-box">
        <h3>${esc(bonus.extra.t)}</h3>
        <p>${esc(bonus.extra.b)}</p>
      </div>
    </div>
  </section>`;

/* 12. 12の特典（白い節） */
const secBenefits = () => `
  <section class="sec" id="benefits">
    <div class="wrap">
      <p class="eyebrow">${esc(benefits.eyebrow)}</p>
      <h2>${raw(benefits.h2)}</h2>
      <p class="lead">${esc(benefits.lead)}</p>
      <div class="gw-ben">
${benefits.items
  .map(
    (i) => `        <article class="gw-ben-item${i.now ? ' gw-ben-item--hl' : ''}">
          <span class="gw-ben-no" aria-hidden="true">${esc(i.no)}</span>
          ${ico(i.icon)}
          <h3>${i.now ? `<span class="gw-now">${esc(i.now)}</span>` : ''}${esc(i.t)}</h3>
          <p>${esc(i.b)}</p>
        </article>`
  )
  .join('\n')}
      </div>
      <p class="note">${raw(benefits.note)}</p>
      <div class="sec-cta">
        <a class="btn btn--navy" href="#${FORM_ID}" data-cta="benefits">${esc(benefits.cta)}<span class="ar">→</span></a>
      </div>
    </div>
  </section>`;

/* 13. 3つの入口を比べる（濃紺の節） */
const secVs = () => `
  <section class="sec sec--dark" id="vs">
    <div class="wrap">
      <p class="eyebrow eyebrow--gold">${esc(vs.eyebrow)}</p>
      <h2 class="h2--w">${esc(vs.h2)}</h2>
      <p class="lead lead--w">${esc(vs.lead)}</p>
      <div class="tbl-wrap">
        <table class="cmp cmp--4">
          <caption class="sr-only">TRUSTEP GROW加盟・OEM提供・紹介代理店の比較</caption>
          <thead>
            <tr>${vs.rows[0].map((c, n) => `<th${n === 1 ? ' class="hl"' : ''} scope="col">${esc(c)}</th>`).join('')}</tr>
          </thead>
          <tbody>
${vs.rows
  .slice(1)
  .map(
    (r) =>
      `            <tr>${r
        .map((c, n) => (n === 0 ? `<th scope="row">${esc(c)}</th>` : `<td${n === 1 ? ' class="hl"' : ''}>${esc(c)}</td>`))
        .join('')}</tr>`
  )
  .join('\n')}
          </tbody>
        </table>
      </div>
      <p class="note note--w">${esc(vs.note)}</p>
      <p class="oem-links">
${vs.links.map((l) => `        <a href="${esc(l.href)}">${esc(l.label)} →</a>`).join('\n')}
      </p>
    </div>
  </section>`;

/* 14. 始め方（明るい節） */
const secSteps = () => `
  <section class="sec sec--light" id="process">
    <div class="wrap">
      <p class="eyebrow">${esc(steps.eyebrow)}</p>
      <h2>${esc(steps.h2)}</h2>
      <ol class="flow">
${steps.items
  .map(
    (s) => `        <li>
          <span class="n">${esc(s.n)}</span>
          <div>
            <h3>${esc(s.t)}${s.when ? `<span class="when">${esc(s.when)}</span>` : ''}</h3>
            <p>${esc(s.b)}</p>
          </div>
        </li>`
  )
  .join('\n')}
      </ol>
    </div>
  </section>`;

/* 15. 本部について（白い節） */
const secHq = () => `
  <section class="sec" id="hq">
    <div class="wrap">
      <p class="eyebrow">${esc(hq.eyebrow)}</p>
      <h2>${esc(hq.h2)}</h2>
      <p class="lead">${raw(hq.lead)}</p>
      <div class="gw-hq">
        <div>
          <div class="gw-hq-photo">
            <img src="${esc(hq.photo.src)}" width="${hq.photo.w}" height="${hq.photo.h}"
                 alt="${esc(hq.photo.alt)}" loading="lazy" decoding="async">
          </div>
          <div class="gw-hq-name">
            <p class="role">${esc(hq.role)}</p>
            <p class="nm">${esc(hq.name)}</p>
          </div>
        </div>
        <div class="gw-hq-body">
${hq.ps.map((p) => `          <p>${esc(p)}</p>`).join('\n')}
          <div class="gw-hq-facts">
${hq.facts
  .map((f) => `            <div class="gw-hq-fact"><div class="v">${esc(f.v)}</div><div class="l">${raw(f.l)}</div></div>`)
  .join('\n')}
          </div>
          <table class="gw-hq-table">
            <tbody>
${hq.table.map((r) => `              <tr><th>${esc(r[0])}</th><td>${raw(r[1])}</td></tr>`).join('\n')}
            </tbody>
          </table>
          <p class="note">${esc(hq.note)}</p>
        </div>
      </div>
    </div>
  </section>`;

/* 16. よくあるご質問（明るい節） */
const secFaq = () => `
  <section class="sec sec--light" id="faq">
    <div class="wrap wrap--narrow">
      <p class="eyebrow">FAQ</p>
      <h2>相談前に知っておきたいこと</h2>
      <!-- ★検索エンジン向けの一問一答と、ここに出る中身は、
           tools/grow-lp-data.mjs の faq ひとつから作っています。
           片方だけ古くなることはありません。 -->
      <div class="faq">
${faq
  .map(
    (f) => `        <details>
          <summary>${esc(f.q)}</summary>
          <div class="faq-a"><p>${raw(f.a)}</p></div>
        </details>`
  )
  .join('\n')}
      </div>
    </div>
  </section>`;

/* 17. 読んでおくと分かること（白い節） */
const secRead = () => `
  <section class="sec" id="read">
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

/* 18. 最後のご案内とお申し込み */
const secForm = () => `
  <section class="gw-form-sec" id="${FORM_ID}">
    <div class="wrap">
      <div class="gw-form-logo">
        <img src="/assets/images/trustep-grow-logo.webp" width="360" height="120"
             alt="TRUSTEP GROW 新FDE支援FC" loading="lazy" decoding="async">
      </div>
      <h2>${esc(final.h2)}</h2>
      <p class="lead lead--w">${esc(final.lead)}</p>

      <div class="gw-offers">
${final.offers.map((o) => `        <span class="gw-chip">${raw(o)}</span>`).join('\n')}
      </div>

      <p class="lead lead--w">${esc(final.lead2)}</p>

      <div class="gw-know">
        <p class="t">${esc(final.know.t)}</p>
        <ol>
${final.know.items.map((x) => `          <li>${raw(x)}</li>`).join('\n')}
        </ol>
      </div>

      <p>
        <button type="button" class="gw-doc" data-cta="final-doc" data-prefill="${esc(hero.ctaDocPrefill)}">${esc(final.docBtn)}</button>
      </p>
      <p class="gw-doc-note">${esc(final.docNote)}</p>

      <!-- ★id="growFormBox" は、AIアシスタント（grow-assistant.js）と
           送信後のお礼の差し替えが探しています。変えないこと。 -->
      <div class="formbox" id="growFormBox">
        <h3>${esc(form.h3)}</h3>
        <p class="sub">${raw(form.sub)}</p>

        <form id="growForm" action="/send-mail.php" method="POST" novalidate>
          <input type="hidden" name="topic" value="${TOPIC}">
          <input type="hidden" name="source" value="grow-lp">
          <input type="hidden" name="page" value="">
          <input type="hidden" name="referrer" value="">
          <input type="hidden" name="entry" value="">
          <div class="honey"><label>この欄は入力しないでください<input type="text" name="_honey" tabindex="-1" autocomplete="off"></label></div>

          <div class="field">
            <label for="g-topics">ご相談されたいこと<span class="opt">任意・複数選べます</span></label>
            <div class="chips" id="g-topics">
${form.chips
  .map((c) => `              <button type="button" data-chip="${esc(c.v)}" aria-pressed="false">${esc(c.l)}</button>`)
  .join('\n')}
            </div>
          </div>

          <div class="f-row">
            <div class="field">
              <label for="g-name">お名前<span class="req">必須</span></label>
              <input type="text" id="g-name" name="name" autocomplete="name" placeholder="山田 太郎">
              <p class="err" data-err></p>
            </div>
            <div class="field">
              <label for="g-email">メールアドレス<span class="req">必須</span></label>
              <input type="email" id="g-email" name="email" autocomplete="email" inputmode="email" placeholder="you@example.co.jp">
              <p class="err" data-err></p>
            </div>
          </div>

          <div class="f-row">
            <div class="field">
              <label for="g-company">会社名・屋号<span class="opt">任意</span></label>
              <input type="text" id="g-company" name="company" autocomplete="organization" placeholder="株式会社トラステップ">
              <p class="err" data-err></p>
            </div>
            <div class="field">
              <label for="g-phone">電話番号<span class="opt">任意</span></label>
              <input type="tel" id="g-phone" name="phone" autocomplete="tel" inputmode="tel" placeholder="03-1234-5678">
              <p class="err" data-err></p>
            </div>
          </div>

          <div class="field">
            <label for="g-industry">現在の事業<span class="opt">任意</span></label>
            <input type="text" id="g-industry" name="industry" placeholder="${esc(form.industryPlaceholder)}">
            <p class="hint">${esc(form.industryHint)}</p>
          </div>

          <div class="field">
            <label for="g-message">ご相談内容<span class="opt">任意</span></label>
            <textarea id="g-message" name="message" placeholder="${esc(form.messagePlaceholder)}"></textarea>
            <p class="hint">${esc(form.messageHint)}</p>
          </div>

          <div class="consent">
            <label for="g-consent">
              <input type="checkbox" id="g-consent" name="consent" value="同意する">
              <span><a href="/privacy-policy.html" target="_blank" rel="noopener">プライバシーポリシー</a>に同意します。<span class="req">必須</span></span>
            </label>
            <p class="err" data-err></p>
          </div>

          <div class="submit-wrap">
            <button type="submit" class="btn btn--gold" id="growSubmit">${esc(form.submit)}</button>
            <p class="result" id="growResult" role="status" aria-live="polite"></p>
            <p class="submit-note">${raw(form.submitNote)}</p>
          </div>
        </form>
      </div>
    </div>
  </section>`;

/* ------------------------------------------------------------------ *
 *  このページの仕掛け（読み進みの帯・数の数え上げ・フォーム）
 *  ★動きのうち「出てくる」部分は tools/lp-shared.mjs の revealScript が
 *    担当します。ここは、このページだけに必要なものだけ。
 * ------------------------------------------------------------------ */
const pageScript = `
  (function () {
    'use strict';
    var $ = function (s, r) { return (r || document).querySelector(s); };
    var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
    var ga = function (name, params) {
      try { if (typeof window.gtag === 'function') { window.gtag('event', name, params || {}); } } catch (e) {}
    };
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---- 読み進みの帯 ---- */
    function initProgress() {
      var bar = document.getElementById('readProgress');
      if (!bar || reduceMotion) return;
      var ticking = false;
      function paint() {
        var h = document.documentElement.scrollHeight - window.innerHeight;
        var r = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
        bar.style.transform = 'scaleX(' + r + ')';
        ticking = false;
      }
      window.addEventListener('scroll', function () {
        if (!ticking) { ticking = true; window.requestAnimationFrame(paint); }
      }, { passive: true });
      window.addEventListener('resize', paint);
      paint();
    }

    /* ---- 売上の試算を、0 から数え上げる ---- */
    function countUp(card) {
      var el = card.querySelector('.m');
      if (!el || reduceMotion || el.dataset.counted === '1') return;
      el.dataset.counted = '1';
      var parts = /^(\\D*?)([\\d,]+)(.*)$/.exec(el.textContent || '');
      if (!parts) return;
      var head = parts[1], target = parseInt(parts[2].replace(/,/g, ''), 10), tail = parts[3];
      if (!isFinite(target)) return;
      var started = null, dur = 1100;
      function frame(ts) {
        if (started === null) started = ts;
        var p = Math.min(1, (ts - started) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = head + Math.round(target * eased).toLocaleString('ja-JP') + tail;
        if (p < 1) window.requestAnimationFrame(frame);
      }
      el.textContent = head + '0' + tail;
      window.requestAnimationFrame(frame);
    }
    function initCountUp() {
      /* ★2026-12-07：受注の幅の3枚（--plain）は数字ではなく文のため、
           数えあげの演出から外します。外さないと「1名社長〜…」が壊れます。 */
      var cards = $$('.gw-sim-card').filter(function (c) {
        return !c.classList.contains('gw-sim-card--plain');
      });
      if (!cards.length) return;
      if (!('IntersectionObserver' in window)) { cards.forEach(countUp); return; }
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { countUp(e.target); io.unobserve(e.target); } });
      }, { threshold: 0.3 });
      cards.forEach(function (c) { io.observe(c); });
    }

    /* ---- その場で試せる計算機（2026-11-24 追加） ----
           契約社数 × 月額単価 で月商、×12 で年商換算、×利益率 で利益。
           掛け算をしているだけで、どこにも送信していません。 */
    function initCalc() {
      var box = document.getElementById('gwCalc');
      if (!box) return;
      var cnt = document.getElementById('gwCalcCount');
      var unit = document.getElementById('gwCalcUnit');
      var rate = document.getElementById('gwCalcRate');
      var oM = document.getElementById('gwOutMonth');
      var oY = document.getElementById('gwOutYear');
      var oP = document.getElementById('gwOutProfit');
      if (!cnt || !unit || !rate || !oM || !oY || !oP) return;

      function clamp(el) {
        var v = parseFloat(el.value);
        var lo = parseFloat(el.min), hi = parseFloat(el.max);
        if (!isFinite(v)) v = lo;
        if (isFinite(lo) && v < lo) v = lo;
        if (isFinite(hi) && v > hi) v = hi;
        return v;
      }
      /* 万円の値を、読みやすい日本語にします（10,800万円 → 1億800万円） */
      function yen(man) {
        var n = Math.round(man);
        if (n >= 10000) {
          var oku = Math.floor(n / 10000);
          var nokori = n % 10000;
          return oku + '億' + (nokori ? nokori.toLocaleString('ja-JP') + '万円' : '円');
        }
        return n.toLocaleString('ja-JP') + '万円';
      }
      function paint() {
        var c = clamp(cnt), u = clamp(unit), r = clamp(rate);
        var month = c * u;
        var year = month * 12;
        oM.textContent = yen(month);
        oY.textContent = yen(year);
        oP.textContent = yen(year * (r / 100));
      }
      [cnt, unit, rate].forEach(function (el) {
        el.addEventListener('input', paint);
        el.addEventListener('change', paint);
      });
      paint();
    }

    /* ---- 代表が話す動画（2026-11-30 追加） ----
           押されて初めて読み込みます。26MBあるので、
           最初から読み込ませると携帯の通信量を勝手に使うことになります。 */
    function initMovie() {
      var box = document.querySelector('[data-gw-movie]');
      if (!box) return;
      var v = box.querySelector('video');
      var btn = box.querySelector('[data-gw-movie-play]');
      if (!v || !btn) return;
      btn.addEventListener('click', function () {
        if (!v.src) v.src = v.getAttribute('data-gw-src');
        /* 操作バーは再生を始めてから出す。先に出すと、押しても動かないボタンが二重に並ぶ */
        v.controls = true;
        btn.classList.add('is-gone');
        ga('movie_play', { page_path: location.pathname });
        var p = v.play();
        if (p && p.catch) p.catch(function () { btn.classList.remove('is-gone'); });
      });
    }

    /* ---- 自社サーバー内だけに残す来訪の記録（2026-12-10 追加）----
           ★なぜ要るか（消さないこと）
             このページには「見られた回数」を数える仕組みが入っておらず、
             12月5日〜9日にフォームから1,641通ご案内を送ったのに、
             1人でも読んだのかが分からない状態でした。
           ★track.php が受け取る名前は path です。page ではありません。
             page で送ると、どのページで起きたのか記録に残りません。
           ★?以降（どの文面から来たか）も一緒に送ります。 */
    function tjTrack(type) {
      try {
        var fd = new FormData();
        fd.append('type', type);
        fd.append('path', (location.pathname + (location.search || '')).slice(0, 200));
        fd.append('from', document.referrer ? (document.referrer.split('/')[2] || '') : '');
        fd.append('w', String(window.innerWidth || 0));
        if (navigator.sendBeacon) { navigator.sendBeacon('/track.php', fd); }
        else { fetch('/track.php', { method: 'POST', body: fd, keepalive: true }).catch(function () {}); }
      } catch (e) { /* 記録できなくてもページの動作には影響させない */ }
    }

    /* ---- 入力を始めた方を数える（2026-12-10 追加）---- */
    function initStartTracking() {
      var form = document.getElementById('growForm');
      if (!form) return;
      var done = false;
      form.addEventListener('input', function () {
        if (done) return;
        done = true;
        tjTrack('start');
      }, true);
    }

    /* ---- 相談ボタンの計測と、用件の先入れ ---- */
    function initCtaTracking() {
      document.addEventListener('click', function (ev) {
        var a = ev.target.closest('[data-cta]');
        if (a) {
          ga('cta_click', { cta_position: a.getAttribute('data-cta'), page_path: location.pathname });
          tjTrack('cta');
        }

        /* 「資料だけ受け取る」から来られた方は、ご相談内容に用件を先に入れておく。
           すでに書かれている内容は上書きしない。 */
        var b = ev.target.closest('[data-prefill]');
        if (!b) return;
        var ta = $('#growForm textarea[name="message"]');
        if (!ta) return;
        if (!ta.value.trim()) {
          ta.value = b.getAttribute('data-prefill') || '';
          ta.dispatchEvent(new Event('input', { bubbles: true }));
        }
        var box = $('#growFormBox');
        if (box) { box.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      });
    }

    /* ---- 画面下の相談ボタン（フォームが見えている間は隠す） ---- */
    function initSticky() {
      var bar = $('#stickyCta');
      var box = $('#growFormBox');
      if (!bar || !box) return;
      var shown = false;
      function update() {
        var past = window.scrollY > 520;
        var r = box.getBoundingClientRect();
        var formVisible = r.top < window.innerHeight && r.bottom > 0;
        var next = past && !formVisible;
        if (next !== shown) {
          shown = next;
          bar.classList.toggle('show', shown);
          bar.setAttribute('aria-hidden', shown ? 'false' : 'true');
        }
      }
      window.addEventListener('scroll', update, { passive: true });
      window.addEventListener('resize', update);
      update();
    }

    /* ---- フォーム ---- */
    function initForm() {
      var form = $('#growForm');
      if (!form) return;

      var pageField = form.elements['page'];
      if (pageField && !pageField.value) { pageField.value = location.pathname + (location.search || ''); }
      var refField = form.elements['referrer'];
      if (refField && !refField.value) { refField.value = (document.referrer || '直接アクセス').slice(0, 300); }

      /* 初回に着地したときの流入元を保持し、お問い合わせに添える。
         個人情報は入れない。解析ツールへは送らず、管理者宛メールにのみ載せる。 */
      var entryField = form.elements['entry'];
      if (entryField) {
        var STORE = 'growEntrySource';
        var saved = null;
        try { saved = sessionStorage.getItem(STORE); } catch (e) { saved = null; }
        if (!saved) {
          var qs = new URLSearchParams(location.search);
          var keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
          var parts = [];
          for (var ki = 0; ki < keys.length; ki++) {
            var kv = qs.get(keys[ki]);
            if (kv) { parts.push(keys[ki].replace('utm_', '') + '=' + kv.slice(0, 60)); }
          }
          if (qs.get('gclid')) { parts.push('gclid=あり'); }
          if (qs.get('fbclid')) { parts.push('fbclid=あり'); }
          parts.push('参照元=' + (document.referrer ? document.referrer.slice(0, 160) : '直接アクセス'));
          parts.push('着地=' + location.pathname);
          saved = parts.join(' / ').slice(0, 400);
          try { sessionStorage.setItem(STORE, saved); } catch (e) {}
        }
        entryField.value = saved;
      }

      var ta = form.elements['message'];
      $$('[data-chip]', form).forEach(function (chip) {
        chip.addEventListener('click', function () {
          var on = chip.getAttribute('aria-pressed') === 'true';
          chip.setAttribute('aria-pressed', on ? 'false' : 'true');
          var label = '・' + chip.getAttribute('data-chip');
          var lines = (ta.value || '').split('\\n');
          if (!on) {
            if (lines.indexOf(label) === -1) {
              lines.unshift(label);
              ta.value = lines.join('\\n').replace(/\\n+$/, '') + '\\n';
            }
          } else {
            ta.value = lines.filter(function (l) { return l !== label; }).join('\\n');
          }
          markStart();
        });
      });

      var started = false;
      function markStart() {
        if (started) return;
        started = true;
        ga('form_start', { form_id: 'growForm', page_path: location.pathname });
      }
      $$('input,textarea', form).forEach(function (el) {
        el.addEventListener('focus', markStart, { once: true });
      });

      function setErr(el, msg) {
        var wrap = el.closest('.field') || el.closest('.consent') || el.parentNode;
        var slot = wrap.querySelector('[data-err]');
        if (slot) { slot.textContent = msg || ''; }
        if (msg) { el.classList.add('is-invalid'); el.setAttribute('aria-invalid', 'true'); }
        else { el.classList.remove('is-invalid'); el.removeAttribute('aria-invalid'); }
      }

      function validate() {
        var ok = true, first = null;
        var name = form.elements['name'];
        var email = form.elements['email'];
        var phone = form.elements['phone'];
        var consent = form.elements['consent'];

        if (!(name.value || '').trim()) { setErr(name, 'お名前をご入力ください'); ok = false; first = first || name; }
        else { setErr(name, ''); }

        var ev = (email.value || '').trim();
        if (!ev || !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/.test(ev)) {
          setErr(email, 'メールアドレスをご確認ください'); ok = false; first = first || email;
        } else { setErr(email, ''); }

        if ((phone.value || '').trim()) {
          var t = phone.value.replace(/[\\s\\-()]/g, '');
          if (!/^(0\\d{9,10}|\\+?81\\d{9,10})$/.test(t)) {
            setErr(phone, '電話番号の形式をご確認ください（例: 03-1234-5678）'); ok = false; first = first || phone;
          } else { setErr(phone, ''); }
        } else { setErr(phone, ''); }

        if (!consent.checked) {
          setErr(consent, 'プライバシーポリシーへの同意が必要です'); ok = false; first = first || consent;
        } else { setErr(consent, ''); }

        if (first) {
          try { first.focus({ preventScroll: true }); } catch (e) { first.focus(); }
          first.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return ok;
      }

      function showThanks() {
        var box = $('#growFormBox');
        box.innerHTML =
          '<div class="thanks">' +
          '<div class="ic" aria-hidden="true">✓</div>' +
          '<h3>お問い合わせありがとうございます。</h3>' +
          '<p>内容を確認のうえ、担当者より無料相談の日程についてご連絡いたします。<br>' +
          '原則1営業日以内にご返信します。確認のメールもお送りしていますので、迷惑メールフォルダもあわせてご確認ください。</p>' +
          '<p style="margin-top:16px;font-size:13.5px;">お急ぎの場合は <a href="tel:0368695250">03-6869-5250</a>（平日 9:00-18:00）までお電話ください。</p>' +
          '</div>';
        box.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }

      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        if (form.dataset.sending === '1') return;   /* 二重送信を防ぐ */
        if (!validate()) return;

        var btn = $('#growSubmit');
        var note = $('#growResult');
        var original = btn.textContent;
        form.dataset.sending = '1';
        btn.disabled = true;
        btn.textContent = '送信しています…';
        note.className = 'result';
        note.textContent = '';

        fetch(form.getAttribute('action'), { method: 'POST', body: new FormData(form) })
          .then(function (r) { return r.json().catch(function () { return { success: false }; }); })
          .then(function (res) {
            if (res && res.success) {
              ga('generate_lead', {
                form_id: 'growForm',
                lead_source: 'grow-lp',
                lead_topic: '${TOPIC}',
                page_path: location.pathname
              });
              try {
                window.dataLayer = window.dataLayer || [];
                window.dataLayer.push({ event: 'lead_submit', form_id: 'growForm', page: location.pathname });
              } catch (e) {}
              try {
                tjTrack('lead');
              } catch (e) {}
              showThanks();
            } else {
              form.dataset.sending = '';
              btn.disabled = false; btn.textContent = original;
              note.className = 'result is-error';
              note.innerHTML = '送信できませんでした。恐れ入りますが、もう一度お試しいただくか、'
                + '<a href="mailto:info@trustep-japan.co.jp">info@trustep-japan.co.jp</a> または '
                + '<a href="tel:0368695250">03-6869-5250</a> までご連絡ください。';
            }
          })
          .catch(function () {
            form.dataset.sending = '';
            btn.disabled = false; btn.textContent = original;
            note.className = 'result is-error';
            note.innerHTML = '通信に失敗しました。電波状況をご確認のうえ、もう一度お試しください。'
              + 'お急ぎの場合は <a href="tel:0368695250">03-6869-5250</a> までお電話ください。';
          });
      });
    }

    function boot() {
      initProgress(); initCountUp(); initCalc(); initMovie();
      initCtaTracking(); initSticky(); initForm(); initStartTracking();
      tjTrack('view');
    }
    if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', boot); }
    else { boot(); }
  })();`;

/* ================================================================== *
 *  1枚に組み立てる
 * ================================================================== */
const html = `<!DOCTYPE html>
<html lang="ja">
<head>
<!--
  ============================================================================
   TRUSTEP JAPAN - TRUSTEP GROW（フランチャイズ加盟募集）
   (grow/index.html)
  ----------------------------------------------------------------------------
   ★このファイルは手で直さないこと。次の生成で消えます。
     文章は tools/grow-lp-data.mjs を直し、
     node tools/build-grow-lp.mjs を実行してください。
   ★見た目は fde-lp.html から読み出し、
     AIシステム開発・OEM提供・紹介代理店の3ページと共通の部分は
     tools/lp-shared.mjs にまとめています。
  ----------------------------------------------------------------------------
   本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
   Generated with SoloptiLinkAI (c) SoloptiLink
   著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
   当社のテンプレート等に相当する部分の権利は当社に留保されます。
  ============================================================================
-->
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(meta.title)}</title>
<meta name="description" content="${esc(meta.description)}">
<meta name="keywords" content="${esc(meta.keywords)}">
<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="${meta.url}">
<meta name="theme-color" content="#0d1f3c">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%230d1f3c'/%3E%3Cpath d='M16 20 L48 20 M16 32 L38 32 M16 44 L30 44' stroke='%23e8c76a' stroke-width='4' stroke-linecap='round'/%3E%3Ccircle cx='46' cy='44' r='6' fill='none' stroke='%23e8c76a' stroke-width='3'/%3E%3C/svg%3E">
<link rel="apple-touch-icon" href="/assets/images/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="TRUSTEP JAPAN株式会社">
<meta property="og:title" content="${esc(meta.title)}">
<meta property="og:description" content="${esc(meta.description)}">
<meta property="og:url" content="${meta.url}">
<meta property="og:image" content="https://trustep-japan.co.jp/assets/images/og-image.png">
<meta property="og:locale" content="ja_JP">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;700;900&family=Playfair+Display:wght@700&display=swap">
<!-- 版番号（?v=…）は公開時に tools/bust-asset-cache.mjs が自動で付けます -->
<link rel="stylesheet" href="/assets/css/industry.css">
<script type="application/ld+json">${JSON.stringify(ld)}</script>

<!-- アクセス解析 -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-EX5Q21DV8S"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-EX5Q21DV8S');
</script>

<style>
    /* ================================================================
       ここから、AIシステム開発のご案内ページ（fde-lp.html）と同じ見た目。
       このページを作り直すたびに、あちらから読み出して入れています。
       ★ここを手で直しても、次の作り直しで消えます。
       ================================================================ */
${THEME.base}
${THEME.chrome}
    /* ================================================================
       ここから、OEM提供・紹介代理店と共通の見た目（tools/lp-shared.mjs）
       ================================================================ */
${sharedCss}
    /* ================================================================
       ここから、このページだけの見た目（tools/build-grow-lp.mjs）
       ================================================================ */
${growCss}
</style>
<!-- 広告の計測（Meta Pixel）。他の作業でサイト全体に入れているもの。
     ★このページは自動生成なので、ここに置かないと次の生成で消える。 -->
<script src="/assets/js/meta-pixel.js" defer></script>
</head>
<body>
  <div class="gw-prog" id="readProgress" aria-hidden="true"></div>

${secHead()}

  <!-- パンくず -->
  <nav class="tj-crumbs" aria-label="パンくずリスト">
    <div class="wrap">
      <ol>
        <li><a href="/index.html">TRUSTEP JAPAN</a></li>
        <li aria-hidden="true">/</li>
        <li><a href="/services.html">サービス</a></li>
        <li aria-hidden="true">/</li>
        <li><span aria-current="page">${esc(meta.crumb)}</span></li>
      </ol>
    </div>
  </nav>

${secHero()}
${secMovie()}
${secAbout()}
${secWho()}
${secMarket()}
${secWhat()}
${secFde()}
${secModel()}
${secPlatform()}
${secSystems()}
${secBizflow()}
${secCases()}
${secBenefits()}
${secCertified()}
${secSupport()}
${secBonus()}
${secSteps()}
${secRoadmap()}
${secTerms()}
${secVs()}
${secNationwide()}
${secHq()}
${secFaq()}
${secRead()}
  <!-- 他の展開モデルへの動線（FDE支援 / OEM） -->
  <section class="xm" aria-label="他の展開モデル">
    <div class="xm-in">
      <p class="xm-eyebrow">Other Models</p>
      <h2 class="xm-h">加盟以外の関わり方も、ご用意しています。</h2>
      <p class="xm-lead">まず自社の業務をAI化したい、自社ブランドで提供したい——目的に合わせてお選びいただけます。</p>
      <div class="xm-grid">
        <a class="xm-card" href="/fde-lp.html"><span class="xm-badge">FDE支援</span><span class="xm-ttl">次世代型FDE（開発から定着まで）</span><span class="xm-desc">当社のエンジニアが御社の現場に入り、AI業務システムを作って、使われるまで伴走します。</span><span class="xm-go">詳しく見る →</span></a>
        <a class="xm-card" href="/ax-shien.html"><span class="xm-badge">AX支援</span><span class="xm-ttl">中小企業のAX支援</span><span class="xm-desc">2027年に向けた国のAX支援の動きと、補助金の見通しをまとめています。</span><span class="xm-go">詳しく見る →</span></a>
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
      <p>TRUSTEP GROW／新FDE支援フランチャイズ の本部です</p>
      <p>〒102-0074 東京都千代田区九段南1-5-6 りそな九段ビル5F ／ TEL 03-6869-5250（平日 9:00-18:00） ／ info@trustep-japan.co.jp</p>
      <nav class="tj-foot-links" aria-label="フッターナビゲーション">
${chrome.footLinks.map((l) => `        <a href="${esc(l.href)}">${esc(l.label)}</a>`).join('\n')}
      </nav>
      <p class="tj-foot-c">© TRUSTEP JAPAN Co., Ltd. All Rights Reserved.</p>
    </div>
  </footer>

<!-- 画面下に出る相談ボタン（スマホ） -->
<div class="gw-sticky" id="stickyCta" aria-hidden="true">
  <a class="btn btn--gold" href="#${FORM_ID}" data-cta="sticky">${esc(form.stickyBtn)}<span class="ar">→</span></a>
  <p class="s-note">${esc(form.stickyNote)}</p>
</div>

<!-- AIアシスタント（加盟をご検討中の方の質問に答えます） -->
<script src="/assets/js/grow-assistant.js" defer></script>
<script>${revealScript}
${pageScript}
</script>
</body>
</html>
`;

/* ================================================================== *
 *  自己検査（不備があれば書き出さずに止まります）
 * ================================================================== */
const problems = [];
const count = (re) => (html.match(re) || []).length;

/* 読み手の目に入る文字だけを取り出す */
const visible = html
  .replace(/<style[\s\S]*?<\/style>/g, ' ')
  .replace(/<script[\s\S]*?<\/script>/g, ' ')
  .replace(/<!--[\s\S]*?-->/g, ' ')
  .replace(/<[^>]+>/g, ' ');

/* ★いちばん大事な検査：景品表示法で欠かせない4つの断り
     （売上の数字を出すページなので、これが消えると表示の問題になる） */
const musts = [
  { re: /実績や収益(の保証では|を保証するものでは)ありません/, why: '売上の試算に「保証ではない」という断りがありません' },
  { re: /1ヶ月以内は.{0,20}構築期間/, why: '「1ヶ月以内は仕組みの構築期間」という断りがありません' },
  { re: /受注(を保証するものでは|は保証して)(あり|い)ません/, why: '案件紹介に「受注を保証しない」という断りがありません' },
  { re: /事前予約でご加盟いただく先着5社/, why: '特典が「事前予約の先着5社」への条件である旨の断りがありません' }
];
for (const m of musts) if (!m.re.test(visible)) problems.push(m.why);

/* ★AIアシスタントとフォームが名前で探しているもの */
for (const id of ['readProgress', 'stickyCta', 'growFormBox', 'growForm', 'growSubmit', 'growResult', FORM_ID, 'benefits']) {
  if (!html.includes(`id="${id}"`)) problems.push(`id="${id}" がありません（仕掛けが動かなくなります）`);
}

if (count(/<h1[\s>]/g) !== 1) problems.push(`h1が${count(/<h1[\s>]/g)}個あります（1個にすること）`);

/* 見た目が本当に入ったか（読み出しに失敗して空のまま出さないため） */
if (!/--navy-deep:/.test(html)) problems.push('fde-lp.html の色づかいが入っていません');
if (!/@keyframes tjShine/.test(html)) problems.push('fde-lp.html の動きの指定が入っていません');
if (!/@keyframes aiFlow/.test(html)) problems.push('共通の動きの指定が入っていません');
if (!/class="ai-net"/.test(html)) problems.push('ファーストビューの「光の回路」が入っていません');

/* ページ内の飛び先 */
for (const a of [...new Set([...html.matchAll(/href="(#[a-z][a-zA-Z0-9-]*)"/g)].map((m) => m[1]))]) {
  if (!html.includes(`id="${a.slice(1)}"`)) problems.push(`ページ内リンクの先がありません: ${a}`);
}

/* ★サイトの中へのリンクが、実際にこのサイトにあるか */
for (const h of [...new Set([...html.matchAll(/href="(\/[^"#?]*)"/g)].map((m) => m[1]))]) {
  const rel = h.replace(/^\//, '');
  const cand = h.endsWith('/') ? join(ROOT, rel, 'index.html') : join(ROOT, rel);
  let ok = false;
  try { ok = statSync(cand).isFile(); } catch { ok = false; }
  if (!ok) problems.push(`リンク先がこのサイトにありません: ${h}`);
}

/* 画像が実際にあるか */
for (const s of [...new Set([...html.matchAll(/<img[^>]+src="(\/[^"?]+)"/g)].map((m) => m[1]))]) {
  let ok = false;
  try { ok = statSync(join(ROOT, s.replace(/^\//, ''))).isFile(); } catch { ok = false; }
  if (!ok) problems.push(`画像がありません: ${s}`);
}

/* ご相談区分が send-mail.php に登録されているか */
const mailer = join(ROOT, 'send-mail.php');
if (existsSync(mailer)) {
  const src = readFileSync(mailer, 'utf8');
  if (!new RegExp(`'${TOPIC}'\\s*=>`).test(src)) {
    problems.push(`send-mail.php のご相談区分に '${TOPIC}' がありません（お申し込みの通知で区分名が出なくなります）`);
  }
}

/* 検索エンジン向けの情報 */
let ldTypes = [];
try {
  const parsed = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  ldTypes = parsed['@graph'].map((x) => x['@type']);
  if (ldTypes.length < 5) problems.push(`構造化データが${ldTypes.length}種しかありません（5種以上にすること）`);
} catch (e) {
  problems.push('検索エンジン向けの情報が壊れています: ' + e.message);
}

/* 画面に出る質問と、検索エンジンに渡す質問の数が合っているか */
if (count(/<details>/g) !== faq.length) {
  problems.push(`画面の質問${count(/<details>/g)}件と、データの質問${faq.length}件が合いません`);
}

for (const tag of ['section', 'div', 'ul', 'ol', 'table', 'form', 'details', 'article', 'header', 'footer', 'nav']) {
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
console.log(`  相談ボタン     : ${count(/data-cta=/g)}か所`);
console.log(`  濃紺の節       : ${count(/class="sec sec--dark"/g)}か所 / 明るい節 ${count(/class="sec sec--light"/g)}か所`);
console.log(`  よくある質問   : ${faq.length}問（画面と検索エンジンで同じ）`);
console.log(`  ご相談区分     : ${TOPIC}`);
console.log(`  見た目         : fde-lp.html ＋ tools/lp-shared.mjs（OEM・紹介代理店と共通）`);
console.log(`  構造化データ   : ${ldTypes.join(' / ')}`);
console.log('');
console.log('  自己検査: 問題なし（景品表示法の4つの断りも確認）');
console.log('');
console.log('  書き出しました: grow/index.html');
