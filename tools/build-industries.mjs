/**
 * ============================================================================
 *  TRUSTEP JAPAN - 業種別ページ生成スクリプト  (tools/build-industries.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  使い方:
 *    cd ~/Desktop/ホームページ && node tools/build-industries.mjs
 *
 *  何をするか:
 *    tools/industry-data/*.json を読み、industries/<slug>.html と
 *    industries/index.html（業種の一覧）を書き出す。
 *
 *  業種を増やしたいとき:
 *    tools/industry-data/ に同じ形の JSON を1つ足して、もう一度実行する。
 *    （あわせて assets/js/lead-form.js の INDUSTRIES 一覧にも追記すると、
 *      フォームの業種の選択肢に出るようになる）
 * ============================================================================
 */

import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const DATA_DIR = join(__dirname, 'industry-data');
const CASE_DIR = join(__dirname, 'case-data');
const OUT_DIR = join(ROOT, 'industries');
const SITE = 'https://trustep-japan.co.jp';
const TODAY = new Date().toISOString().slice(0, 10);

/* ------------------------------------------------------------------------- *
 *  共通：会社情報
 * ------------------------------------------------------------------------- */
const CO = {
  name: 'TRUSTEP JAPAN株式会社',
  tel: '03-6869-5250',
  telRaw: '0368695250',
  mail: 'info@trustep-japan.co.jp',
  addr: '〒102-0074 東京都千代田区九段南 1-5-6 りそな九段ビル 5F',
  hours: '平日 9:00〜18:00'
};

const PREFECTURES = [
  '北海道','青森','岩手','宮城','秋田','山形','福島','茨城','栃木','群馬','埼玉','千葉','東京','神奈川',
  '新潟','富山','石川','福井','山梨','長野','岐阜','静岡','愛知','三重','滋賀','京都','大阪','兵庫',
  '奈良','和歌山','鳥取','島根','岡山','広島','山口','徳島','香川','愛媛','高知','福岡','佐賀','長崎',
  '熊本','大分','宮崎','鹿児島','沖縄'
];

/* ------------------------------------------------------------------------- *
 *  小道具
 * ------------------------------------------------------------------------- */
const esc = (s) => String(s ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

/** JSON-LD は </script> だけ割れないように逃がす */
const jsonld = (obj) => JSON.stringify(obj, null, 0).replace(/</g, '\\u003c');

/* ------------------------------------------------------------------------- *
 *  データ読み込み
 * ------------------------------------------------------------------------- */
const files = readdirSync(DATA_DIR).filter((f) => f.endsWith('.json')).sort();
const all = files.map((f) => JSON.parse(readFileSync(join(DATA_DIR, f), 'utf8')));
const bySlug = Object.fromEntries(all.map((d) => [d.slug, d]));

/** 一覧の並び順（検索の多い順を想定した手置き。無い slug は後ろに付く） */
const ORDER = [
  'construction', 'manufacturing', 'wholesale', 'logistics', 'realestate',
  'nursing-care', 'medical', 'professional', 'staffing',
  'retail', 'food-hospitality', 'maintenance'
];
const ordered = [
  ...ORDER.filter((s) => bySlug[s]).map((s) => bySlug[s]),
  ...all.filter((d) => !ORDER.includes(d.slug))
];

/* ========================================================================= *
 *  共通パーツ
 * ========================================================================= */

const head = ({ title, desc, canonical, keywords, ldJson }) => `<!DOCTYPE html>
<html lang="ja">
  <head>
    <!-- Googleアナリティクス(GA4)。業種別ページを何人が見たかを数えるために入れている。
         ★消さないこと。消すと、13業種ページの訪問者が1人も数えられなくなる。
         　2026-11-22 に、13ページ全部でここが抜けていたことが分かり、入れた。
         　検索から一番よく拾われているページ群なのに、数字が取れていなかった。
         ★測定IDは他のページと同じもの（index.html と揃えてある）。 -->
    <script async src="https://www.googletagmanager.com/gtag/js?id=G-EX5Q21DV8S"></script>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', 'G-EX5Q21DV8S');
    </script>

    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(desc)}" />
    <meta name="keywords" content="${esc(keywords)}" />
    <meta name="robots" content="index, follow, max-image-preview:large" />
    <link rel="canonical" href="${esc(canonical)}" />
    <meta name="theme-color" content="#1a2f5e" />

    <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='12' fill='%231a2f5e'/%3E%3Cpath d='M20 14 L44 14 L44 22 L36 22 L36 50 L28 50 L28 22 L20 22 Z' fill='%23e8c76a'/%3E%3C/svg%3E" />
    <link rel="apple-touch-icon" href="/assets/images/apple-touch-icon.png" />

    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${esc(CO.name)}" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(desc)}" />
    <meta property="og:url" content="${esc(canonical)}" />
    <meta property="og:image" content="${SITE}/assets/images/og-image.png" />
    <meta property="og:locale" content="ja_JP" />
    <meta name="twitter:card" content="summary_large_image" />

    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@300;400;500;700;900&family=Playfair+Display:wght@400;700;900&display=swap" rel="stylesheet" />
    <!-- 版番号（?v=…）は公開時に tools/bust-asset-cache.mjs が自動で付けます -->
    <link rel="stylesheet" href="/assets/css/industry.css" />

    <!-- JavaScript が動く環境でだけ、画面に入った要素を持ち上げる。
         動かない環境ではこの1行が実行されず、本文は最初から全部見える。 -->
    <script>document.documentElement.className += ' js-rv';</script>

    <script type="application/ld+json">${ldJson}</script>
  </head>
  <body class="tj-ind">
`;

const header = (activeName) => `    <!-- ヘッダー -->
    <header class="tj-head">
      <div class="tj-head-in">
        <a class="tj-logo" href="/">
          <span class="mk">T</span>
          <span>TRUSTEP JAPAN<br /><small style="font-weight:500;font-size:10.5px;color:#61707f;">業務システム開発</small></span>
        </a>
        <nav class="tj-head-nav">
          <a href="/industries/">業種から探す</a>
          <a href="/fde-lp.html">エンジニアチーム</a>
          <a href="/trust-forge-lp.html">小さく始める</a>
          <a class="tj-head-tel" href="tel:${CO.telRaw}">☎ ${CO.tel}</a>
          <a class="tj-head-cta" href="#apply" data-tj-jump>無料で相談する</a>
        </nav>
      </div>
    </header>
`;

const crumb = (items) => {
  const li = items.map((it, i) => (i === items.length - 1)
    ? `<li aria-current="page">${esc(it.name)}</li>`
    : `<li><a href="${esc(it.url)}">${esc(it.name)}</a></li>`).join('');
  return `    <!-- パンくず -->
    <nav class="tj-crumb" aria-label="現在の位置">
      <ol>${li}</ol>
    </nav>
`;
};

/** 信頼の数字（既存サイトに掲載済みの数字のみ使う） */
const trustBlock = `        <div class="tj-trust">
          <div><b>200件以上</b><span>システム開発実績</span></div>
          <div><b>400社以上</b><span>経営支援実績</span></div>
          <div><b>全国対応</b><span>オンラインで完結</span></div>
          <div><b>最短2週間</b><span>第一弾の納品まで</span></div>
        </div>
`;

/** 全国対応セクション */
const nationSection = (d) => `    <!-- 全国対応 -->
    <section class="tj-sec tj-sec--tint">
      <div class="tj-wrap">
        <div class="tj-nation">
          <div>
            <p class="tj-eyebrow">Nationwide</p>
            <h2 class="tj-h2">${esc(d.name_short)}なら、全国どこの会社でもご相談いただけます。</h2>
            <p class="tj-lead" style="margin-bottom:22px;">
              ヒアリングから画面のご確認、ご納品後のご相談まで、すべてオンラインで完結します。
              東京の会社だから、という理由でお断りすることはありません。
              現地での立ち会いが必要な場面があれば、そのときにご相談のうえ伺います。
            </p>
            <ul class="tj-hero-points" style="color:#16202e;">
              <li style="color:#16202e;">オンライン会議とメールだけで、ご相談から納品まで進みます</li>
              <li style="color:#16202e;">初回の45分相談は無料。まだ考えが固まっていない段階でも構いません</li>
              <li style="color:#16202e;">ご返信は原則1営業日以内。遠方のお客様をお待たせしません</li>
            </ul>
            <a class="tj-btn tj-btn--navy" href="#apply" data-tj-jump>この業種の相談をする →</a>
          </div>
          <div>
            <p style="font-size:12.5px;font-weight:700;color:#61707f;margin:0 0 12px;">対応エリア（全47都道府県）</p>
            <div class="tj-pref-cloud">
              ${PREFECTURES.map((p) => `<span>${esc(p)}</span>`).join('\n              ')}
            </div>
          </div>
        </div>
      </div>
    </section>
`;

/* ------------------------------------------------------------------------- *
 *  実績・構成例
 *  ---------------------------------------------------------------------------
 *  tools/case-data/<slug>.json に実在の案件があれば「実績」として出す。
 *  足りない分は、その業種で作っているシステムの「構成例」として出す。
 *  ★実在しない案件を実績として書かないため、見出しもラベルも分けている。
 *  実際の案件データをもらったら case-data に足して再生成すれば差し替わる。
 * ------------------------------------------------------------------------- */
/* ------------------------------------------------------------------ *
 *  その業種のデモ操作動画
 *  tools/record-demo-video.mjs が撮って tools/demo-videos.json に書き出す。
 *  業種別ご案内メールから直接このページへ来た方に、
 *  自分の業務が動いている画面を見せるため。
 * ------------------------------------------------------------------ */
let VIDEOS = [];
const vidFile = join(__dirname, 'demo-videos.json');
if (existsSync(vidFile)) VIDEOS = JSON.parse(readFileSync(vidFile, 'utf8'));

/* その業種に合うデモが公開されていない業種（不動産・介護福祉・飲食宿泊）には、
   業種を問わず使える「請求書の自動発行」を置く。
   その場合は、業種名を出さず「全業種で使える例」として見せる。 */
function videoSection(slug) {
  let v = VIDEOS.find((x) => x.page === slug);
  const own = !!v;
  if (!v) v = VIDEOS.find((x) => x.page === null);
  if (!v) return '';
  const lead = own
    ? `下は、${esc(v.industry)}向けにお作りした<strong style="color:#e8c76a">${esc(v.label)}</strong>を操作している画面です。企画書の絵ではなく、その場で触っていただけます。`
    : `下は、業種を問わずご依頼の多い<strong style="color:#e8c76a">${esc(v.label)}</strong>を操作している画面です。企画書の絵ではなく、その場で触っていただけます。御社の業務に合わせた画面は、ご相談のうえでお作りします。`;
  return `    <!-- デモの操作動画（この業種のもの） -->
    <section class="tj-sec tj-sec--dark tj-vid-sec">
      <div class="tj-wrap">
        <p class="tj-eyebrow" style="color:#e8c76a">Free Demo</p>
        <h2 class="tj-h2" style="color:#fff">契約の前に、実際に動く画面をご確認いただけます。</h2>
        <p class="tj-lead" style="color:rgba(234,240,248,.85)">${lead}</p>
        <figure class="tj-shot">
          <span class="tj-shot-bar" aria-hidden="true"><i></i><i></i><i></i></span>
          <video data-tj-video="${v.video}" poster="${v.poster}" width="1120" height="700"
            muted loop playsinline preload="none" aria-label="${esc(v.alt)}"></video>
        </figure>
        <p class="tj-vid-note">${esc(v.caption)}<span>${v.sec}秒・音は出ません</span></p>
        <div style="text-align:center;margin-top:30px">
          <a class="tj-btn tj-btn--gold tj-btn--lg" href="#apply" data-tj-jump>御社専用の無料デモを相談する →</a>
        </div>
      </div>
    </section>

`;
}

function loadCases(slug) {
  const p = join(CASE_DIR, `${slug}.json`);
  if (!existsSync(p)) return [];
  try {
    const d = JSON.parse(readFileSync(p, 'utf8'));
    return Array.isArray(d.real) ? d.real : [];
  } catch (e) {
    return [];
  }
}

function casesSection(d) {
  const real = loadCases(d.slug);
  const need = Math.max(0, 3 - real.length);
  /* 構成例は、その業種で作っているシステムの先頭から埋める */
  const examples = (d.systems || []).slice(0, need);

  const realCards = real.map((c) => `<div class="tj-case tj-case--real tj-rv">
            <span class="tj-case-badge tj-case-badge--real">開発実績</span>
            <p class="tj-case-client">${esc(c.client)}</p>
            <h3>${esc(c.name)}</h3>
            <p>${esc(c.body)}</p>
            <div class="tj-case-meta">
              <div><small>規模</small><b>${esc(c.screens)}</b></div>
              <div><small>一般的な受託開発</small><b>${esc(c.typical)}</b></div>
              <div class="ours"><small>当社なら</small><b>${esc(c.ours)}</b></div>
            </div>
          </div>`).join('\n          ');

  const exampleCards = examples.map((s) => `<div class="tj-case tj-rv">
            <span class="tj-case-badge">よくあるご依頼の構成</span>
            <p class="tj-case-client">${esc(d.name)}のお客様から</p>
            <h3>${esc(s.name)}</h3>
            <p>${esc(s.body)}</p>
            <div class="tj-case-meta">
              <div><small>分類</small><b>${esc(s.tag)}</b></div>
              <div class="ours"><small>第一弾の納品まで</small><b>最短2週間〜</b></div>
            </div>
          </div>`).join('\n          ');

  return `    <!-- 実績・構成例 -->
    <section class="tj-sec" id="cases">
      <div class="tj-wrap">
        <p class="tj-eyebrow">Results</p>
        <h2 class="tj-h2">${esc(d.name_short)}で、こういうシステムを作っています。</h2>
        <p class="tj-lead">
          当社の業務システムの開発実績は200件以上です。${real.length > 0
      ? `下記のうち「開発実績」とあるものは、実際にお引き受けした案件です（お客様名は伏せております）。`
      : `下記は、${esc(d.name_short)}でご依頼の多い構成です。`}
        </p>
        <div class="tj-grid tj-grid--3">
          ${[realCards, exampleCards].filter(Boolean).join('\n          ')}
        </div>
        <p style="font-size:12px;color:#9aa7b4;margin:22px 0 0;line-height:1.9;">
          ※「よくあるご依頼の構成」は、当社がお引き受けできるシステムの構成です。特定企業の導入事例ではありません。<br />
          ※ 規模・工数・期間は概算です。実際の要件により変動します。開発実績の一覧（関係者限定）は、無料相談の際にご案内します。
        </p>
      </div>
    </section>
`;
}

/** 社内にエンジニアがいる、という訴求 */
const teamSection = () => `    <!-- 開発体制 -->
    <section class="tj-sec" id="team">
      <div class="tj-wrap">
        <p class="tj-eyebrow">Our Team</p>
        <h2 class="tj-h2">社内に、システム開発のプロのエンジニアがいます。</h2>
        <p class="tj-lead">
          外部の会社に丸投げして中継ぎをするのではなく、要件の整理から設計・開発・納品後の改修まで、
          当社のエンジニアが直接担当します。経営コンサルティングと営業コンサルティングを本業としてきた会社なので、
          「何をつくるか」を業務の側から一緒に考えられます。
        </p>
        <div class="tj-grid tj-grid--3">
          <div class="tj-card">
            <span class="tj-card-no">01</span>
            <h3>受託開発の経験を積んだエンジニアが担当します</h3>
            <p>業務システムの受託開発を本職としてきたエンジニアが、設計から実装まで責任を持ちます。見積のための形だけの打ち合わせで終わりません。</p>
          </div>
          <div class="tj-card">
            <span class="tj-card-no">02</span>
            <h3>業務のわかる人間が、要件を言葉にします</h3>
            <p>「何をシステムにすべきか分からない」状態からのご相談で構いません。現場の業務を伺い、こちらで要件の形に整えます。要件定義書をご用意いただく必要はありません。</p>
          </div>
          <div class="tj-card">
            <span class="tj-card-no">03</span>
            <h3>発注前に、動く画面でご確認いただけます</h3>
            <p>ご相談のあと、御社専用のデモ画面をお見せします。図や文章ではなく実際に触れる形でご確認いただいてから、ご発注をご判断ください。</p>
          </div>
          <div class="tj-card">
            <span class="tj-card-no">04</span>
            <h3>安全の備えは、はじめから入っています</h3>
            <p>通信と保存の暗号化、役割ごとの権限分離、操作の記録（監査ログ）は追加費用なしの標準装備です。社外に出せないデータを扱う前提で設計します。</p>
          </div>
          <div class="tj-card">
            <span class="tj-card-no">05</span>
            <h3>納品して終わりにしません</h3>
            <p>使い始めてから出てくる「ここを直したい」に、月額のサポートで対応し続けます。作ったものを御社だけで回せる状態まで引き上げます。</p>
          </div>
          <div class="tj-card">
            <span class="tj-card-no">06</span>
            <h3>認定経営革新等支援機関です</h3>
            <p>補助金を使った進め方のご相談にも対応できます。システムの話と資金の話を別々の会社に相談する必要がありません。</p>
          </div>
        </div>
      </div>
    </section>
`;

/** 料金（既存ページに掲載のある条件のみ） */
/* 1つの仕事から頼める案内ページへの道（2026-12-24 追加。消すと相談の入口が減る） */
/* 依頼書を作るページへの案内（2026-12-26）。業種ごとに、最初に選ばれている業務を変える */
const IRAISHO = {"construction": "genka", "manufacturing": "seisan", "food-manufacturing": "seisan", "wholesale": "juchu", "retail": "zaiko", "logistics": "haisha", "maintenance": "nippo", "building-maintenance": "nippo", "security-guard": "kintai", "nursing-care": "nippo", "disability-welfare": "nippo", "childcare": "nippo", "medical": "yoyaku", "food-hospitality": "yoyaku", "hotel-ryokan": "yoyaku", "beauty-salon": "yoyaku", "barber": "yoyaku", "auto-repair": "mitsumori", "laundry": "juchu", "ceremonial": "kokyaku", "realestate": "kokyaku", "staffing": "kintai", "professional": "kokyaku", "agriculture": "nippo", "index": "sonota"};
const iraishoSection = (slug) => "<section class=\"tj-sec\" id=\"iraisho\" style=\"padding-top:0\"><div class=\"tj-wrap\"><div style=\"border-top:2px solid #13233d;border-bottom:1px solid #cdd5df;padding:24px 0;display:flex;flex-wrap:wrap;gap:16px 40px;align-items:center;justify-content:space-between\">\n  <div style=\"flex:1 1 420px\"><h2 style=\"font-size:21px;font-weight:900;line-height:1.5;margin:0 0 6px;color:#13233d\">頼む内容が、まだまとまらない方へ</h2><p style=\"margin:0;font-size:15px;line-height:1.85;color:#33445c\">8つの質問に答えると、開発会社に渡せる<a href=\"/system-iraisho.html\" style=\"color:#0b4a8f;text-decoration:underline;text-underline-offset:3px\">システム開発の依頼書（RFP）</a>ができます。無料・登録不要。ほかの会社と比べるときにも使えます。</p></div>\n  <a href=\"/system-iraisho.html?w=__W__#make\" style=\"display:inline-flex;align-items:center;justify-content:center;min-height:50px;padding:10px 26px;border:1.5px solid #13233d;border-radius:6px;color:#13233d;font-size:16px;font-weight:800;text-decoration:none\">依頼書を作る</a>\n</div></div></section>\n\n".replace("__W__", IRAISHO[slug] || "sonota");

const ONE_JOB = {
  "construction": "    <!-- 1つの仕事から（業種ごとの案内） -->\n    <section class=\"tj-sec\" id=\"one-job\">\n      <div class=\"tj-wrap\">\n        <h2 class=\"tj-h2\">1つの仕事だけでも、頼めます</h2>\n        <div class=\"tj-grid tj-grid--4\">\n          <a class=\"tj-card\" href=\"/koji-genka.html\" style=\"text-decoration:none;\">\n            <h3 style=\"color:#1a2f5e;text-wrap:balance;\">工事原価管理システムの開発</h3>\n            <p>1つの機能 10万円〜（税別）</p>\n            <p style=\"margin-top:12px;font-size:13px;font-weight:700;color:#8a6a1f;\">料金と見本を見る →</p>\n          </a>\n          <a class=\"tj-card\" href=\"/excel-system-ka.html\" style=\"text-decoration:none;\">\n            <h3 style=\"color:#1a2f5e;\">エクセル管理のシステム化</h3>\n            <p>1つの表 10万円〜（税別）</p>\n            <p style=\"margin-top:12px;font-size:13px;font-weight:700;color:#8a6a1f;\">料金と見本を見る →</p>\n          </a>\n          <a class=\"tj-card\" href=\"/mitsumori-seikyu-jidoka.html\" style=\"text-decoration:none;\">\n            <h3 style=\"color:#1a2f5e;\">見積書・請求書の自動化</h3>\n            <p>1つの機能 10万円〜（税別）</p>\n            <p style=\"margin-top:12px;font-size:13px;font-weight:700;color:#8a6a1f;\">料金と見本を見る →</p>\n          </a>\n          <a class=\"tj-card\" href=\"/tenken-app.html\" style=\"text-decoration:none;\">\n            <h3 style=\"color:#1a2f5e;\">点検アプリの開発</h3>\n            <p>点検表1種類 10万円〜（税別）</p>\n            <p style=\"margin-top:12px;font-size:13px;font-weight:700;color:#8a6a1f;\">料金と見本を見る →</p>\n          </a>\n        </div>\n      </div>\n    </section>\n",
  "manufacturing": "    <!-- 1つの仕事から（業種ごとの案内） -->\n    <section class=\"tj-sec\" id=\"one-job\">\n      <div class=\"tj-wrap\">\n        <h2 class=\"tj-h2\">1つの仕事だけでも、頼めます</h2>\n        <div class=\"tj-grid tj-grid--3\">\n          <a class=\"tj-card\" href=\"/excel-system-ka.html\" style=\"text-decoration:none;\">\n            <h3 style=\"color:#1a2f5e;\">エクセル管理のシステム化</h3>\n            <p>1つの表 10万円〜（税別）</p>\n            <p style=\"margin-top:12px;font-size:13px;font-weight:700;color:#8a6a1f;\">料金と見本を見る →</p>\n          </a>\n          <a class=\"tj-card\" href=\"/juchu-zaiko.html\" style=\"text-decoration:none;\">\n            <h3 style=\"color:#1a2f5e;\">受注管理システムの開発</h3>\n            <p>1つの機能 10万円〜（税別）</p>\n            <p style=\"margin-top:12px;font-size:13px;font-weight:700;color:#8a6a1f;\">料金と見本を見る →</p>\n          </a>\n          <a class=\"tj-card\" href=\"/shanai-ai-kouchiku.html\" style=\"text-decoration:none;\">\n            <h3 style=\"color:#1a2f5e;\">社内AIの構築</h3>\n            <p>月額 30万円〜（税別）</p>\n            <p style=\"margin-top:12px;font-size:13px;font-weight:700;color:#8a6a1f;\">料金と見本を見る →</p>\n          </a>\n        </div>\n      </div>\n    </section>\n",
  "wholesale": "    <!-- 1つの仕事から（業種ごとの案内） -->\n    <section class=\"tj-sec\" id=\"one-job\">\n      <div class=\"tj-wrap\">\n        <h2 class=\"tj-h2\">1つの仕事だけでも、頼めます</h2>\n        <div class=\"tj-grid tj-grid--3\">\n          <a class=\"tj-card\" href=\"/juchu-zaiko.html\" style=\"text-decoration:none;\">\n            <h3 style=\"color:#1a2f5e;\">受注管理システムの開発</h3>\n            <p>1つの機能 10万円〜（税別）</p>\n            <p style=\"margin-top:12px;font-size:13px;font-weight:700;color:#8a6a1f;\">料金と見本を見る →</p>\n          </a>\n          <a class=\"tj-card\" href=\"/mitsumori-seikyu-jidoka.html\" style=\"text-decoration:none;\">\n            <h3 style=\"color:#1a2f5e;\">見積書・請求書の自動化</h3>\n            <p>1つの機能 10万円〜（税別）</p>\n            <p style=\"margin-top:12px;font-size:13px;font-weight:700;color:#8a6a1f;\">料金と見本を見る →</p>\n          </a>\n          <a class=\"tj-card\" href=\"/eigyo-kanri.html\" style=\"text-decoration:none;\">\n            <h3 style=\"color:#1a2f5e;\">営業管理システムの構築</h3>\n            <p>1つの機能 10万円〜（税別）</p>\n            <p style=\"margin-top:12px;font-size:13px;font-weight:700;color:#8a6a1f;\">料金と見本を見る →</p>\n          </a>\n        </div>\n      </div>\n    </section>\n",
  "logistics": "    <!-- 1つの仕事から（業種ごとの案内） -->\n    <section class=\"tj-sec\" id=\"one-job\">\n      <div class=\"tj-wrap\">\n        <h2 class=\"tj-h2\">1つの仕事だけでも、頼めます</h2>\n        <div class=\"tj-grid tj-grid--4\">\n          <a class=\"tj-card\" href=\"/haisha-system.html\" style=\"text-decoration:none;\">\n            <h3 style=\"color:#1a2f5e;text-wrap:balance;\">配車システムの構築</h3>\n            <p>1つの機能 10万円〜（税別）</p>\n            <p style=\"margin-top:12px;font-size:13px;font-weight:700;color:#8a6a1f;\">料金と見本を見る →</p>\n          </a>\n          <a class=\"tj-card\" href=\"/excel-system-ka.html\" style=\"text-decoration:none;\">\n            <h3 style=\"color:#1a2f5e;\">エクセル管理のシステム化</h3>\n            <p>1つの表 10万円〜（税別）</p>\n            <p style=\"margin-top:12px;font-size:13px;font-weight:700;color:#8a6a1f;\">料金と見本を見る →</p>\n          </a>\n          <a class=\"tj-card\" href=\"/mitsumori-seikyu-jidoka.html\" style=\"text-decoration:none;\">\n            <h3 style=\"color:#1a2f5e;\">見積書・請求書の自動化</h3>\n            <p>1つの機能 10万円〜（税別）</p>\n            <p style=\"margin-top:12px;font-size:13px;font-weight:700;color:#8a6a1f;\">料金と見本を見る →</p>\n          </a>\n          <a class=\"tj-card\" href=\"/shanai-ai-kouchiku.html\" style=\"text-decoration:none;\">\n            <h3 style=\"color:#1a2f5e;\">社内AIの構築</h3>\n            <p>月額 30万円〜（税別）</p>\n            <p style=\"margin-top:12px;font-size:13px;font-weight:700;color:#8a6a1f;\">料金と見本を見る →</p>\n          </a>\n        </div>\n      </div>\n    </section>\n",
  "realestate": "    <!-- 1つの仕事から（業種ごとの案内） -->\n    <section class=\"tj-sec\" id=\"one-job\">\n      <div class=\"tj-wrap\">\n        <h2 class=\"tj-h2\">1つの仕事だけでも、頼めます</h2>\n        <div class=\"tj-grid tj-grid--3\">\n          <a class=\"tj-card\" href=\"/excel-system-ka.html\" style=\"text-decoration:none;\">\n            <h3 style=\"color:#1a2f5e;\">エクセル管理のシステム化</h3>\n            <p>1つの表 10万円〜（税別）</p>\n            <p style=\"margin-top:12px;font-size:13px;font-weight:700;color:#8a6a1f;\">料金と見本を見る →</p>\n          </a>\n          <a class=\"tj-card\" href=\"/homepage-seisaku.html\" style=\"text-decoration:none;\">\n            <h3 style=\"color:#1a2f5e;\">ホームページ・LP制作</h3>\n            <p>LP 10万円〜／会社サイト 15万円〜（税別）</p>\n            <p style=\"margin-top:12px;font-size:13px;font-weight:700;color:#8a6a1f;\">料金と見本を見る →</p>\n          </a>\n          <a class=\"tj-card\" href=\"/mitsumori-seikyu-jidoka.html\" style=\"text-decoration:none;\">\n            <h3 style=\"color:#1a2f5e;\">見積書・請求書の自動化</h3>\n            <p>1つの機能 10万円〜（税別）</p>\n            <p style=\"margin-top:12px;font-size:13px;font-weight:700;color:#8a6a1f;\">料金と見本を見る →</p>\n          </a>\n        </div>\n      </div>\n    </section>\n",
  "nursing-care": "    <!-- 1つの仕事から（業種ごとの案内） -->\n    <section class=\"tj-sec\" id=\"one-job\">\n      <div class=\"tj-wrap\">\n        <h2 class=\"tj-h2\">1つの仕事だけでも、頼めます</h2>\n        <div class=\"tj-grid tj-grid--3\">\n          <a class=\"tj-card\" href=\"/excel-system-ka.html\" style=\"text-decoration:none;\">\n            <h3 style=\"color:#1a2f5e;\">エクセル管理のシステム化</h3>\n            <p>1つの表 10万円〜（税別）</p>\n            <p style=\"margin-top:12px;font-size:13px;font-weight:700;color:#8a6a1f;\">料金と見本を見る →</p>\n          </a>\n          <a class=\"tj-card\" href=\"/shanai-ai-kouchiku.html\" style=\"text-decoration:none;\">\n            <h3 style=\"color:#1a2f5e;\">社内AIの構築</h3>\n            <p>月額 30万円〜（税別）</p>\n            <p style=\"margin-top:12px;font-size:13px;font-weight:700;color:#8a6a1f;\">料金と見本を見る →</p>\n          </a>\n          <a class=\"tj-card\" href=\"/ai-douga-seisaku.html\" style=\"text-decoration:none;\">\n            <h3 style=\"color:#1a2f5e;\">AI動画制作</h3>\n            <p>1本 5万円〜（税別）</p>\n            <p style=\"margin-top:12px;font-size:13px;font-weight:700;color:#8a6a1f;\">料金と見本を見る →</p>\n          </a>\n        </div>\n      </div>\n    </section>\n",
  "medical": "    <!-- 1つの仕事から（業種ごとの案内） -->\n    <section class=\"tj-sec\" id=\"one-job\">\n      <div class=\"tj-wrap\">\n        <h2 class=\"tj-h2\">1つの仕事だけでも、頼めます</h2>\n        <div class=\"tj-grid tj-grid--3\">\n          <a class=\"tj-card\" href=\"/excel-system-ka.html\" style=\"text-decoration:none;\">\n            <h3 style=\"color:#1a2f5e;\">エクセル管理のシステム化</h3>\n            <p>1つの表 10万円〜（税別）</p>\n            <p style=\"margin-top:12px;font-size:13px;font-weight:700;color:#8a6a1f;\">料金と見本を見る →</p>\n          </a>\n          <a class=\"tj-card\" href=\"/homepage-seisaku.html\" style=\"text-decoration:none;\">\n            <h3 style=\"color:#1a2f5e;\">ホームページ・LP制作</h3>\n            <p>LP 10万円〜／会社サイト 15万円〜（税別）</p>\n            <p style=\"margin-top:12px;font-size:13px;font-weight:700;color:#8a6a1f;\">料金と見本を見る →</p>\n          </a>\n          <a class=\"tj-card\" href=\"/shanai-ai-kouchiku.html\" style=\"text-decoration:none;\">\n            <h3 style=\"color:#1a2f5e;\">社内AIの構築</h3>\n            <p>月額 30万円〜（税別）</p>\n            <p style=\"margin-top:12px;font-size:13px;font-weight:700;color:#8a6a1f;\">料金と見本を見る →</p>\n          </a>\n        </div>\n      </div>\n    </section>\n",
  "professional": "    <!-- 1つの仕事から（業種ごとの案内） -->\n    <section class=\"tj-sec\" id=\"one-job\">\n      <div class=\"tj-wrap\">\n        <h2 class=\"tj-h2\">1つの仕事だけでも、頼めます</h2>\n        <div class=\"tj-grid tj-grid--3\">\n          <a class=\"tj-card\" href=\"/shanai-ai-kouchiku.html\" style=\"text-decoration:none;\">\n            <h3 style=\"color:#1a2f5e;\">社内AIの構築</h3>\n            <p>月額 30万円〜（税別）</p>\n            <p style=\"margin-top:12px;font-size:13px;font-weight:700;color:#8a6a1f;\">料金と見本を見る →</p>\n          </a>\n          <a class=\"tj-card\" href=\"/excel-system-ka.html\" style=\"text-decoration:none;\">\n            <h3 style=\"color:#1a2f5e;\">エクセル管理のシステム化</h3>\n            <p>1つの表 10万円〜（税別）</p>\n            <p style=\"margin-top:12px;font-size:13px;font-weight:700;color:#8a6a1f;\">料金と見本を見る →</p>\n          </a>\n          <a class=\"tj-card\" href=\"/homepage-seisaku.html\" style=\"text-decoration:none;\">\n            <h3 style=\"color:#1a2f5e;\">ホームページ・LP制作</h3>\n            <p>LP 10万円〜／会社サイト 15万円〜（税別）</p>\n            <p style=\"margin-top:12px;font-size:13px;font-weight:700;color:#8a6a1f;\">料金と見本を見る →</p>\n          </a>\n        </div>\n      </div>\n    </section>\n",
  "staffing": "    <!-- 1つの仕事から（業種ごとの案内） -->\n    <section class=\"tj-sec\" id=\"one-job\">\n      <div class=\"tj-wrap\">\n        <h2 class=\"tj-h2\">1つの仕事だけでも、頼めます</h2>\n        <div class=\"tj-grid tj-grid--3\">\n          <a class=\"tj-card\" href=\"/excel-system-ka.html\" style=\"text-decoration:none;\">\n            <h3 style=\"color:#1a2f5e;\">エクセル管理のシステム化</h3>\n            <p>1つの表 10万円〜（税別）</p>\n            <p style=\"margin-top:12px;font-size:13px;font-weight:700;color:#8a6a1f;\">料金と見本を見る →</p>\n          </a>\n          <a class=\"tj-card\" href=\"/eigyo-kanri.html\" style=\"text-decoration:none;\">\n            <h3 style=\"color:#1a2f5e;\">営業管理システムの構築</h3>\n            <p>1つの機能 10万円〜（税別）</p>\n            <p style=\"margin-top:12px;font-size:13px;font-weight:700;color:#8a6a1f;\">料金と見本を見る →</p>\n          </a>\n          <a class=\"tj-card\" href=\"/ai-douga-seisaku.html\" style=\"text-decoration:none;\">\n            <h3 style=\"color:#1a2f5e;\">AI動画制作</h3>\n            <p>1本 5万円〜（税別）</p>\n            <p style=\"margin-top:12px;font-size:13px;font-weight:700;color:#8a6a1f;\">料金と見本を見る →</p>\n          </a>\n        </div>\n      </div>\n    </section>\n",
  "retail": "    <!-- 1つの仕事から（業種ごとの案内） -->\n    <section class=\"tj-sec\" id=\"one-job\">\n      <div class=\"tj-wrap\">\n        <h2 class=\"tj-h2\">1つの仕事だけでも、頼めます</h2>\n        <div class=\"tj-grid tj-grid--3\">\n          <a class=\"tj-card\" href=\"/juchu-zaiko.html\" style=\"text-decoration:none;\">\n            <h3 style=\"color:#1a2f5e;\">受注管理システムの開発</h3>\n            <p>1つの機能 10万円〜（税別）</p>\n            <p style=\"margin-top:12px;font-size:13px;font-weight:700;color:#8a6a1f;\">料金と見本を見る →</p>\n          </a>\n          <a class=\"tj-card\" href=\"/homepage-seisaku.html\" style=\"text-decoration:none;\">\n            <h3 style=\"color:#1a2f5e;\">ホームページ・LP制作</h3>\n            <p>LP 10万円〜／会社サイト 15万円〜（税別）</p>\n            <p style=\"margin-top:12px;font-size:13px;font-weight:700;color:#8a6a1f;\">料金と見本を見る →</p>\n          </a>\n          <a class=\"tj-card\" href=\"/shagai-web-tantou.html\" style=\"text-decoration:none;\">\n            <h3 style=\"color:#1a2f5e;\">社外Web担当</h3>\n            <p>月 5万円〜（税別）</p>\n            <p style=\"margin-top:12px;font-size:13px;font-weight:700;color:#8a6a1f;\">料金と見本を見る →</p>\n          </a>\n        </div>\n      </div>\n    </section>\n",
  "food-hospitality": "    <!-- 1つの仕事から（業種ごとの案内） -->\n    <section class=\"tj-sec\" id=\"one-job\">\n      <div class=\"tj-wrap\">\n        <h2 class=\"tj-h2\">1つの仕事だけでも、頼めます</h2>\n        <div class=\"tj-grid tj-grid--3\">\n          <a class=\"tj-card\" href=\"/juchu-zaiko.html\" style=\"text-decoration:none;\">\n            <h3 style=\"color:#1a2f5e;\">受注管理システムの開発</h3>\n            <p>1つの機能 10万円〜（税別）</p>\n            <p style=\"margin-top:12px;font-size:13px;font-weight:700;color:#8a6a1f;\">料金と見本を見る →</p>\n          </a>\n          <a class=\"tj-card\" href=\"/homepage-seisaku.html\" style=\"text-decoration:none;\">\n            <h3 style=\"color:#1a2f5e;\">ホームページ・LP制作</h3>\n            <p>LP 10万円〜／会社サイト 15万円〜（税別）</p>\n            <p style=\"margin-top:12px;font-size:13px;font-weight:700;color:#8a6a1f;\">料金と見本を見る →</p>\n          </a>\n          <a class=\"tj-card\" href=\"/ai-douga-seisaku.html\" style=\"text-decoration:none;\">\n            <h3 style=\"color:#1a2f5e;\">AI動画制作</h3>\n            <p>1本 5万円〜（税別）</p>\n            <p style=\"margin-top:12px;font-size:13px;font-weight:700;color:#8a6a1f;\">料金と見本を見る →</p>\n          </a>\n        </div>\n      </div>\n    </section>\n",
  "maintenance": "    <!-- 1つの仕事から（業種ごとの案内） -->\n    <section class=\"tj-sec\" id=\"one-job\">\n      <div class=\"tj-wrap\">\n        <h2 class=\"tj-h2\">1つの仕事だけでも、頼めます</h2>\n        <div class=\"tj-grid tj-grid--3\">\n          <a class=\"tj-card\" href=\"/tenken-app.html\" style=\"text-decoration:none;\">\n            <h3 style=\"color:#1a2f5e;\">点検アプリの開発</h3>\n            <p>点検表1種類 10万円〜（税別）</p>\n            <p style=\"margin-top:12px;font-size:13px;font-weight:700;color:#8a6a1f;\">料金と見本を見る →</p>\n          </a>\n          <a class=\"tj-card\" href=\"/mitsumori-seikyu-jidoka.html\" style=\"text-decoration:none;\">\n            <h3 style=\"color:#1a2f5e;\">見積書・請求書の自動化</h3>\n            <p>1つの機能 10万円〜（税別）</p>\n            <p style=\"margin-top:12px;font-size:13px;font-weight:700;color:#8a6a1f;\">料金と見本を見る →</p>\n          </a>\n          <a class=\"tj-card\" href=\"/excel-system-ka.html\" style=\"text-decoration:none;\">\n            <h3 style=\"color:#1a2f5e;\">エクセル管理のシステム化</h3>\n            <p>1つの表 10万円〜（税別）</p>\n            <p style=\"margin-top:12px;font-size:13px;font-weight:700;color:#8a6a1f;\">料金と見本を見る →</p>\n          </a>\n        </div>\n      </div>\n    </section>\n"
};
const oneJobSection = (slug) => ONE_JOB[slug] || '';

const priceSection = () => `    <!-- 料金 -->
    <section class="tj-sec tj-sec--soft" id="price">
      <div class="tj-wrap">
        <p class="tj-eyebrow">Price</p>
        <h2 class="tj-h2">まず小さく試す。合うと分かってから、広げる。</h2>
        <p class="tj-lead">
          いきなり全社分を作る必要はありません。いま一番重い業務を1つ選んで作り、効果を確かめてから広げる進め方をおすすめしています。
        </p>
        <div class="tj-grid tj-grid--3">
          <div class="tj-card">
            <span class="tj-card-no">PLAN 01</span>
            <h3>小さく始める<br /><span style="font-size:23px;font-weight:900;color:#1a2f5e;">10万円台〜</span></h3>
            <p>現場で本当に必要な機能だけに絞って、第一弾を最短2週間でお納めします。「効果が出るか分からないものに数百万円は出せない」という段階に向いています。</p>
            <p style="margin-top:12px;"><a href="/trust-forge-lp.html" style="font-size:13px;font-weight:700;color:#b8963e;text-decoration:none;">TRUST FORGE の詳細 →</a></p>
          </div>
          <div class="tj-card" style="border-color:#b8963e;box-shadow:0 10px 34px rgba(184,150,62,.16);">
            <span class="tj-card-no">PLAN 02</span>
            <h3>月額で専属チームがつく<br /><span style="font-size:23px;font-weight:900;color:#1a2f5e;">月30万円</span></h3>
            <p>単月契約です。初期費用はかかりません。合わないと感じた月で解約いただけます。作りたいものが複数あり、順に相談しながら進めたい会社に向いています。</p>
            <p style="margin-top:12px;"><a href="/fde-lp.html" style="font-size:13px;font-weight:700;color:#b8963e;text-decoration:none;">次世代型FDE の詳細 →</a></p>
          </div>
          <div class="tj-card">
            <span class="tj-card-no">PLAN 03</span>
            <h3>一括でお引き受け<br /><span style="font-size:23px;font-weight:900;color:#1a2f5e;">個別見積</span></h3>
            <p>基幹システムの入れ替えなど、規模の大きいご依頼は一括の受託開発でお引き受けします。補助金を使った進め方もあわせてご提案できます。</p>
            <p style="margin-top:12px;"><a href="/mitasu-consul.html" style="font-size:13px;font-weight:700;color:#b8963e;text-decoration:none;">補助金の活用について →</a></p>
          </div>
        </div>
        <p style="font-size:12px;color:#9aa7b4;margin:22px 0 0;line-height:1.9;">
          ※ 金額はいずれも税別です。ご依頼の規模・内容により変動します。ご相談・お見積り・デモ画面のご提示まで費用はかかりません。
        </p>
      </div>
    </section>
`;

/** 相談フォーム（LPと共用の形） */
const formSection = (opts = {}) => {
  const industry = opts.industry || '';
  const topic = opts.topic || 'industry';
  const source = opts.source || 'industry-page';
  const chips = opts.chips || [
    '何を作るべきか相談したい',
    '費用と期間を知りたい',
    '既存システムとつなげたい',
    'まずデモを見たい',
    '補助金を使いたい',
    'Excelの手作業をやめたい'
  ];
  const pitch = opts.pitch || `${industry || 'この業種'}の業務について、まずは45分お話を伺います。`;

  return `    <!-- 相談フォーム -->
    <!--
      フォームの目印は apply にそろえている（contact にしない）。
      ページに足す側の道具（inject-cta.mjs）と名前を一致させるため。
      既存のLPは締めくくりの会社情報欄に contact を持っており、
      同じ名前が重なると相談ボタンがフォームまで届かなくなる。
    -->
    <section class="tjf-sec" id="apply">
      <div class="tjf-in">
        <div class="tjf-pitch">
          <p class="tj-eyebrow">Contact</p>
          <h2>${esc(pitch)}</h2>
          <p>
            まだ「何を作るべきか」が決まっていない段階でも構いません。
            いま手間がかかっている業務を伺い、システムにできるところ・しなくてよいところを一緒に整理します。
          </p>
          <ul>
            <li>ご相談・お見積り・デモ画面のご提示まで無料です</li>
            <li>全国オンライン対応。訪問は必要なときだけです</li>
            <li>ご返信は原則1営業日以内です</li>
            <li>その場でのご契約をお願いすることはありません</li>
          </ul>
          <div class="tjf-contact-alt">
            <p style="margin:0 0 4px;">お電話でのご相談も承っています</p>
            <a class="tjf-tel-big" href="tel:${CO.telRaw}">${CO.tel}</a>
            <p style="margin:0;">${CO.hours}　／　メール: <a href="mailto:${CO.mail}">${CO.mail}</a></p>
          </div>
        </div>

        <div data-tj-formbox>
          <div class="tjf-box">
            <h3 class="tjf-box-head">無料相談のお申し込み</h3>
            <p class="tjf-box-sub">入力は<b>約30秒</b>です。${industry ? `業種は「${esc(industry)}」で承ります。` : ''}</p>

            <form id="tjLeadForm" data-tj-form data-industry="${esc(industry)}" action="/send-mail.php" method="POST" novalidate>
              <input type="hidden" name="topic" value="${esc(topic)}" />
              <input type="hidden" name="source" value="${esc(source)}" />
              <input type="hidden" name="page" value="" />
              <input type="hidden" name="referrer" value="" />
              <div class="tjf-honey"><label>この欄は入力しないでください<input type="text" name="_honey" tabindex="-1" autocomplete="off" /></label></div>

              <p style="font-size:12.8px;font-weight:700;margin:0 0 9px;">ご相談されたいこと<span class="tjf-opt">任意・複数選べます</span></p>
              <div class="tjf-chips">
                ${chips.map((c) => `<button type="button" data-tj-chip="${esc(c)}" aria-pressed="false">${esc(c)}</button>`).join('\n                ')}
              </div>

              <div class="tjf-row">
                <div class="tjf-field" data-tj-field>
                  <label for="f-company">会社名・屋号<span class="tjf-req">必須</span></label>
                  <input type="text" id="f-company" name="company" autocomplete="organization" placeholder="株式会社トラステップ" />
                </div>
                <div class="tjf-field" data-tj-field>
                  <label for="f-name">ご担当者名<span class="tjf-req">必須</span></label>
                  <input type="text" id="f-name" name="name" autocomplete="name" placeholder="山田 太郎" />
                </div>
              </div>

              <div class="tjf-row">
                <div class="tjf-field" data-tj-field>
                  <label for="f-email">メールアドレス<span class="tjf-req">必須</span></label>
                  <input type="email" id="f-email" name="email" autocomplete="email" placeholder="you@example.co.jp" />
                </div>
                <div class="tjf-field" data-tj-field>
                  <label for="f-phone">電話番号<span class="tjf-opt">任意</span></label>
                  <input type="tel" id="f-phone" name="phone" autocomplete="tel" placeholder="03-1234-5678" />
                </div>
              </div>

              <div class="tjf-row">
                <div class="tjf-field" data-tj-field>
                  <label for="f-pref">都道府県<span class="tjf-opt">任意</span></label>
                  <select id="f-pref" name="prefecture"><option value="">選択してください</option></select>
                </div>
                <div class="tjf-field" data-tj-field>
                  <label for="f-industry">業種<span class="tjf-opt">任意</span></label>
                  <select id="f-industry" name="industry"><option value="">選択してください</option></select>
                </div>
              </div>

              <div class="tjf-row">
                <div class="tjf-field" data-tj-field>
                  <label for="f-budget">想定予算<span class="tjf-opt">任意</span></label>
                  <select id="f-budget" name="budget">
                    <option value="">選択してください</option>
                    <option value="undecided">未定・相談したい</option>
                    <option value="under-100">100万円未満</option>
                    <option value="100-300">100〜300万円</option>
                    <option value="300-500">300〜500万円</option>
                    <option value="500-1000">500〜1,000万円</option>
                    <option value="over-1000">1,000万円以上</option>
                  </select>
                </div>
                <div class="tjf-field" data-tj-field>
                  <label for="f-timing">ご希望の時期<span class="tjf-opt">任意</span></label>
                  <select id="f-timing" name="timing">
                    <option value="">選択してください</option>
                    <option value="asap">できるだけ早く</option>
                    <option value="1-3m">1〜3ヶ月以内</option>
                    <option value="3-6m">3〜6ヶ月以内</option>
                    <option value="research">まずは情報収集</option>
                  </select>
                </div>
              </div>

              <div class="tjf-field" data-tj-field>
                <label for="f-message">ご相談内容<span class="tjf-req">必須</span></label>
                <textarea id="f-message" name="message" placeholder="例）毎月の集計をExcelで手作業しています。担当者しか分からない状態で、休まれると止まります。何から手を付けるべきか相談したいです。"></textarea>
                <p class="tjf-hint">箇条書きでも、一行でも構いません。うまく言葉にできない場合は「相談したい」だけでも送信いただけます。</p>
              </div>

              <button type="submit" class="tj-btn tj-btn--gold tj-btn--lg" data-tj-submit>無料で相談する（30秒）</button>
              <p class="tjf-result" data-tj-result></p>
              <p class="tjf-submit-note">
                送信いただいた内容は、ご相談への対応のみに使用します。<br />
                <a href="/privacy-policy.html">プライバシーポリシー</a>に同意のうえ送信してください。
              </p>
            </form>
          </div>
        </div>
      </div>
    </section>
`;
};

const relatedSection = (d) => {
  const rel = (d.related || []).filter((s) => bySlug[s] && s !== d.slug);
  const others = ordered.filter((x) => x.slug !== d.slug && !rel.includes(x.slug));
  const show = [...rel.map((s) => bySlug[s]), ...others];
  return `    <!-- 他の業種 -->
    <section class="tj-sec tj-sec--soft">
      <div class="tj-wrap">
        <p class="tj-eyebrow">Other Industries</p>
        <h2 class="tj-h2">ほかの業種の業務システム</h2>
        <p class="tj-lead">業種が複数にまたがる場合も、まとめてご相談いただけます。一覧に無い業種でも対応しています。</p>
        <div class="tj-ind-links">
          ${show.map((x) => `<a class="tj-ind-link" href="/industries/${esc(x.slug)}.html"><i>${esc(x.icon)}</i><span>${esc(x.name)}</span><em>→</em></a>`).join('\n          ')}
        </div>
        <p style="margin:20px 0 0;"><a href="/industries/" style="font-size:14px;font-weight:700;color:#1a2f5e;">業種の一覧をすべて見る →</a></p>
      </div>
    </section>
`;
};

/* ------------------------------------------------------------------------- *
 *  当社との関わり方（3つ）への導線
 * ------------------------------------------------------------------------- *
 *  ★このページの本文は「自社で使う会社様」に向けて書いている。
 *    OEM と GROW の読み手はまったく別の人（その業種のお客様を持っている
 *    会社様）なので、本文の途中には入れず、他の業種のあとに置く。
 *    混ざると、自社で使うつもりで来た方が「売る話か」と離れてしまう。
 *
 *  ★2026-12-01：OEM1つから、FDE・OEM・GROW の3つに変えた
 *    記事の一番下の区画を同じ日に3つへ変えたので、業種ページもそろえた。
 *    見る場所によって案内が食い違うと、どれが本当の形なのか分からなくなる。
 *    FDEを先頭に置くのも記事と同じで、自社で使うつもりで来た方の目に
 *    最初に入るようにしている。「売る側」への呼びかけは2枚目から始まる。
 *    業種名を入れた言い回し（「建設業のお客様に、御社の名前で」）は
 *    OEMのカードに残してある。
 *
 *  ★紹介料の率・金額・計算例は、ここには一切書かないこと。
 *    条件はお打ち合わせの場でお伝えする（下の点検で機械が止める）。
 * ------------------------------------------------------------------------- */
const FDE_URL = '/fde-lp.html';
const OEM_URL = '/fde-oem-lp.html';
const GROW_URL = '/grow/';

const oemSection = (d) => {
  const to = d ? `${esc(d.name)}のお客様` : 'お客様';
  const label = d ? esc(d.name_short) : '業種別';
  return `    <!-- 当社との関わり方（FDE・OEM・GROW） -->
    <section class="tj-sec tj-sec--soft" id="oem">
      <div class="tj-wrap">
        <p class="tj-eyebrow">SERVICE</p>
        <h2 class="tj-h2">当社との関わり方は、3つあります</h2>
        <p class="tj-lead">
          当社が開発するAI業務システムには、<b>御社で使っていただく形</b>と、
          <b>御社側で扱っていただく形</b>があります。
          ${to}に向けてサービスを提供されている立場でしたら、2つめと3つめもご覧ください。
          設計・開発・納品後の保守はいずれも当社が担当するため、社内に技術者を置いていただく必要はありません。
        </p>
        <div class="tj-grid tj-grid--3">
          <div class="tj-card">
            <span class="tj-card-no">FDE</span>
            <h3>御社の業務システムを、当社が作る</h3>
            <p>ご自身の会社でお使いになる形です。現場に入って伴走しながら作る、伴走型の支援です。月額制で、初期費用と着手金は0円。動く画面を見ながら決めるので、要望を文章にできる担当者がいなくても進められます。</p>
            <p style="margin:14px 0 0;"><a href="${FDE_URL}">FDEについて見る →</a></p>
          </div>
          <div class="tj-card">
            <span class="tj-card-no">AI OEM</span>
            <h3>御社の名前で、お客様にお届けいただく</h3>
            <p>${to}に、御社の名前でご提供いただく形です。ご契約・ご請求も御社の名前で進み、当社の名前はお客様の前に出しません。初期費用・加盟金は0円、1案件からお請けします。</p>
            <p style="margin:14px 0 0;"><a href="${OEM_URL}">AI OEM提供について見る →</a></p>
          </div>
          <div class="tj-card">
            <span class="tj-card-no">GROW</span>
            <h3>加盟して、自分の事業として始める</h3>
            <p>当社の看板も使っていただける形です。システムの構築は本部（当社）が担い、提案資料や契約書のひな形もご用意します。全国47都道府県に対応し、やり取りはオンラインで完結します。</p>
            <p style="margin:14px 0 0;"><a href="${GROW_URL}">TRUSTEP GROW について見る →</a></p>
          </div>
        </div>
        <p style="margin:24px 0 0;">
          <a class="tj-btn tj-btn--gold" href="${OEM_URL}">${label}のお客様に、御社の名前で提供する（OEM） →</a>
        </p>
        <p style="font-size:12px;color:#9aa7b4;margin:14px 0 0;line-height:1.9;">
          ※ ご費用・お取引や加盟の条件は、お打ち合わせの場で個別にお伝えしています。ご登録や費用は一切かかりません。
        </p>
      </div>
    </section>
`;
};

const footer = () => `    <!-- フッター -->
    <footer class="tj-foot">
      <div class="tj-foot-in">
        <div class="tj-foot-top">
          <div class="tj-foot-brand">
            <b>${esc(CO.name)}</b>
            <span>${esc(CO.addr)}</span>
            <span>TEL ${CO.tel}（${CO.hours}）／ ${esc(CO.mail)}</span>
            <span>認定経営革新等支援機関</span>
          </div>
          <nav class="tj-foot-nav">
            <a href="/">トップ</a>
            <a href="/industries/">業種から探す</a>
            <a href="/fde-lp.html">次世代型FDE</a>
            <a href="${OEM_URL}">AI OEM提供（御社ブランド）</a>
            <a href="/trust-forge-lp.html">TRUST FORGE</a>
            <a href="/services.html">サービス</a>
            <a href="/case-studies.html">実績</a>
            <a href="/blog.html">お役立ち記事</a>
            <a href="/about.html">会社概要</a>
            <a href="/contact.html">お問い合わせ</a>
            <a href="/privacy-policy.html">プライバシーポリシー</a>
          </nav>
        </div>
        <div class="tj-foot-bottom">
          <p>
            本ページに記載の業務例・システム例は、当社がお引き受けできる内容の説明です。特定の企業の導入事例ではありません。
            費用・期間はご依頼の規模と内容により異なります。記載の法令・制度は本ページ作成時点の内容をもとにしています。
            制度の詳細や個別の適用については、所管の官公庁または専門家にご確認ください。
          </p>
          <p>© 2026 TRUSTEP JAPAN Co., Ltd. All rights reserved.</p>
        </div>
      </div>
    </footer>
`;

const stickyBar = (d) => `    <!-- 追従CTA -->
    <div class="tj-sticky" data-tj-sticky>
      <div class="tj-sticky-in">
        <div class="tj-sticky-txt">
          <b>${esc(d ? d.name_short + 'の業務システム、まずは45分の無料相談から' : 'まずは45分の無料相談から')}</b>
          <span>全国オンライン対応／ご返信は原則1営業日以内／その場でのご契約はお願いしません</span>
        </div>
        <div class="tj-sticky-btns">
          <a class="s-tel" href="tel:${CO.telRaw}">☎ 電話</a>
          <a class="s-form" href="#apply" data-tj-jump>無料で相談する</a>
        </div>
      </div>
    </div>
`;

const tailScripts = () => `    <script src="/assets/js/lead-form.js" defer></script>
    <script>
      // 画面に入った要素を少し持ち上げる（動きを好まない設定の方には何もしない）
      (function () {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        var io = new IntersectionObserver(function (es) {
          es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
        }, { threshold: 0.08 });
        document.querySelectorAll('.tj-rv').forEach(function (el) { io.observe(el); });
      })();

      /* デモの操作動画
         ・1本あたり250〜700KB。見ない方に読み込ませないよう preload="none" にしている。
           この指定があると、src を入れただけでは通信は起きず、再生したときに初めて読む。
         ・画面に入ったら再生、外れたら止める
         ・動きを減らす設定の方には自動再生せず、操作ボタンを出す */
      (function () {
        var v = document.querySelector('[data-tj-video]');
        if (!v) return;
        var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!v.src) v.src = v.getAttribute('data-tj-video');
        if (reduce) { v.controls = true; return; }
        function play() { var p = v.play(); if (p && p.catch) p.catch(function () { v.controls = true; }); }
        if (!('IntersectionObserver' in window)) { play(); return; }
        new IntersectionObserver(function (es) {
          es.forEach(function (e) {
            if (e.isIntersecting) play();
            else { try { v.pause(); } catch (err) {} }
          });
        }, { rootMargin: '200px' }).observe(v);
      })();
    </script>
  </body>
</html>
`;

/* ========================================================================= *
 *  業種ページ
 * ========================================================================= */
function buildIndustryPage(d) {
  const canonical = `${SITE}/industries/${d.slug}.html`;

  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: `${d.name}向け 業務システム開発`,
      serviceType: '業務システム開発・受託開発',
      description: d.seo_description,
      provider: {
        '@type': 'Organization',
        name: CO.name,
        url: SITE,
        telephone: `+81-3-6869-5250`,
        email: CO.mail,
        address: {
          '@type': 'PostalAddress',
          postalCode: '102-0074',
          addressRegion: '東京都',
          addressLocality: '千代田区',
          streetAddress: '九段南1-5-6 りそな九段ビル5F',
          addressCountry: 'JP'
        }
      },
      areaServed: { '@type': 'Country', name: '日本' },
      audience: { '@type': 'BusinessAudience', name: d.name },
      url: canonical
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: (d.faqs || []).map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a }
      }))
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'ホーム', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: '業種から探す', item: `${SITE}/industries/` },
        { '@type': 'ListItem', position: 3, name: d.name, item: canonical }
      ]
    }
  ];

  return head({
    title: d.seo_title,
    desc: d.seo_description,
    canonical,
    keywords: (d.keywords || []).join(','),
    ldJson: jsonld(ld)
  })
    + header(d.name)
    + crumb([
      { name: 'ホーム', url: '/' },
      { name: '業種から探す', url: '/industries/' },
      { name: d.name }
    ])

    /* ヒーロー */
    + `    <!-- ヒーロー -->
    <section class="tj-hero">
      <div class="tj-wrap tj-hero-in">
        <div>
          <p class="tj-hero-badge"><i>${esc(d.icon)}</i> ${esc(d.name)}向け 業務システム開発</p>
          <h1>${esc(d.hero_catch)}</h1>
          <p class="tj-hero-sub">${esc(d.hero_sub)}</p>
          <ul class="tj-hero-points">
            <li>社内にシステム開発のプロのエンジニアがいます。外部への丸投げはしません</li>
            <li>${esc(d.name_short)}の業務を伺い、何を作るべきかを一緒に整理します</li>
            <li>発注前に、御社専用のデモ画面でご確認いただけます</li>
            <li>全国どこからでもオンラインでご相談いただけます</li>
          </ul>
          <div class="tj-hero-cta">
            <a class="tj-btn tj-btn--gold" href="#apply" data-tj-jump>45分の無料相談を申し込む →</a>
            <a class="tj-btn tj-btn--ghost" href="#systems">作れるものを見る</a>
          </div>
          <p class="tj-hero-note">ご相談・お見積り・デモ画面のご提示まで費用はかかりません。その場でのご契約はお願いしません。</p>
        </div>
        <div>
${trustBlock}
          <div style="margin-top:16px;padding:20px 22px;border-radius:14px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);">
            <p style="margin:0 0 10px;font-size:12px;font-weight:700;letter-spacing:.1em;color:#e8c76a;">こんな状態からのご相談で構いません</p>
            <ul style="margin:0;padding-left:18px;font-size:13.5px;color:rgba(234,240,248,.82);line-height:2;">
              <li>何をシステムにすべきか分からない</li>
              <li>見積を取ったが高すぎて踏み切れない</li>
              <li>市販のソフトを試したが業務に合わなかった</li>
              <li>担当者しか分からない作業が残っている</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
`

    /* 困りごと */
    + `    <!-- 困りごと -->
    <section class="tj-sec" id="pains">
      <div class="tj-wrap">
        <p class="tj-eyebrow">Pain</p>
        <h2 class="tj-h2">${esc(d.name_short)}で、よく伺う困りごと</h2>
        <p class="tj-lead">どれか1つでも当てはまれば、お話を伺う価値があります。すべてを一度に解決する必要はありません。</p>
        <div class="tj-grid tj-grid--3">
          ${(d.pains || []).map((p) => `<div class="tj-card tj-pain tj-rv">
            <h3>${esc(p.title)}</h3>
            <p>${esc(p.body)}</p>
          </div>`).join('\n          ')}
        </div>
        <div class="tj-midcta">
          <p>当てはまるものがありましたか？<small>どこから手を付けるべきかの整理だけでも、45分で形になります。</small></p>
          <a class="tj-btn tj-btn--navy" href="#apply" data-tj-jump>無料で相談する →</a>
        </div>
      </div>
    </section>
`

    /* 作れるもの */
    + `    <!-- 作れるもの -->
    <section class="tj-sec tj-sec--soft" id="systems">
      <div class="tj-wrap">
        <p class="tj-eyebrow">What We Build</p>
        <h2 class="tj-h2">${esc(d.name_short)}向けに、こういうものを作っています</h2>
        <p class="tj-lead">
          市販のソフトに業務を合わせるのではなく、いまの業務の流れに合わせて作ります。
          下記はご相談の多いものです。この中から1つだけ選んで小さく始めることもできます。
        </p>
        <div class="tj-grid tj-grid--2">
          ${(d.systems || []).map((s) => `<div class="tj-card tj-sys tj-rv">
            <span class="tj-card-tag">${esc(s.tag)}</span>
            <h3>${esc(s.name)}</h3>
            <p>${esc(s.body)}</p>
          </div>`).join('\n          ')}
        </div>
        <p style="font-size:13px;color:#61707f;margin:22px 0 0;">
          ここに挙げていない業務でもご相談いただけます。「作りたいもの」ではなく「困っていること」から伺います。
        </p>
      </div>
    </section>
`

    /* 変化 */
    + `    <!-- 変化 -->
    <section class="tj-sec" id="change">
      <div class="tj-wrap tj-wrap--narrow">
        <p class="tj-eyebrow">Before / After</p>
        <h2 class="tj-h2">業務の手順が、こう変わります</h2>
        <p class="tj-lead">
          削減できる時間は会社ごとに違うため、数字での保証はいたしません。
          代わりに、手順そのものがどう変わるかをお示しします。
        </p>
        <div class="tj-change">
          ${(d.changes || []).map((c) => `<div class="tj-change-row tj-rv">
            <div class="tj-change-b"><small>いま</small>${esc(c.before)}</div>
            <div class="tj-change-arrow">→</div>
            <div class="tj-change-a"><small>導入後</small>${esc(c.after)}</div>
          </div>`).join('\n          ')}
        </div>
      </div>
    </section>
`

    /* 進め方 */
    + `    <!-- 進め方 -->
    <section class="tj-sec tj-sec--soft" id="flow">
      <div class="tj-wrap">
        <p class="tj-eyebrow">Process</p>
        <h2 class="tj-h2">${esc(d.name_short)}だからこそ、ここを確かめます</h2>
        <p class="tj-lead">どの業種でも同じ質問をするのではなく、${esc(d.name_short)}で後から問題になりやすい点を先に確かめます。</p>
        <div class="tj-step">
          ${(d.flow_fit || []).map((f) => `<div class="tj-step-row tj-rv">
            <div class="tj-step-no">${esc(f.step)}</div>
            <div>
              <h3>${esc(f.title)}</h3>
              <p>${esc(f.body)}</p>
            </div>
          </div>`).join('\n          ')}
        </div>
        <div class="tj-midcta">
          <p>この確認は、無料相談の45分の中で行います<small>お手元に資料をご用意いただく必要はありません。</small></p>
          <a class="tj-btn tj-btn--navy" href="#apply" data-tj-jump>日程を相談する →</a>
        </div>
      </div>
    </section>
`

    /* 法令 */
    + `    <!-- 法令・制度 -->
    <section class="tj-sec tj-sec--dark" id="law">
      <div class="tj-wrap">
        <p class="tj-eyebrow">Compliance</p>
        <h2 class="tj-h2">${esc(d.name_short)}の制度を、はじめから設計に入れます</h2>
        <p class="tj-lead">
          あとから「その記録は残せない」と分かると作り直しになります。
          ${esc(d.name_short)}に関わる制度は、設計のはじめに確認します。
        </p>
        <div class="tj-grid tj-grid--2">
          ${(d.law_notes || []).map((l) => `<div class="tj-law tj-rv">
            <h3>${esc(l.name)}</h3>
            <p>${esc(l.body)}</p>
          </div>`).join('\n          ')}
        </div>
        <p style="font-size:12px;color:rgba(232,238,247,.5);margin:22px 0 0;line-height:1.9;">
          ※ 記載内容は本ページ作成時点の制度をもとにしています。制度の詳細や個別の適用の判断については、所管の官公庁または専門家にご確認ください。
          当社は制度に適合した記録・集計のしくみをお作りしますが、申請や届出の代理、法令上の判断そのものは行いません。
        </p>
      </div>
    </section>
`

    + videoSection(d.slug)
    + casesSection(d)
    + teamSection()
    + nationSection(d)
    + priceSection()
    + oneJobSection(d.slug)

    + iraishoSection(d.slug)
    /* FAQ */
    + `    <!-- FAQ -->
    <section class="tj-sec" id="faq">
      <div class="tj-wrap tj-wrap--narrow">
        <p class="tj-eyebrow">FAQ</p>
        <h2 class="tj-h2">よくあるご質問</h2>
        <div class="tj-faq">
          ${(d.faqs || []).map((f) => `<details>
            <summary>${esc(f.q)}</summary>
            <div class="tj-faq-a">${esc(f.a)}</div>
          </details>`).join('\n          ')}
        </div>
      </div>
    </section>
`

    /* 締め */
    + `    <!-- 締め -->
    <section class="tj-sec tj-sec--tint">
      <div class="tj-wrap tj-wrap--narrow" style="text-align:center;">
        <h2 class="tj-h2">${esc(d.closing)}</h2>
        <p class="tj-lead" style="margin:0 auto 28px;">
          まずは45分だけ、御社の業務を聞かせてください。その場でご契約をお願いすることはありません。
        </p>
        <a class="tj-btn tj-btn--gold" href="#apply" data-tj-jump>${esc(d.name_short)}の無料相談を申し込む →</a>
      </div>
    </section>
`

    + formSection({
      industry: d.name,
      topic: 'industry',
      source: `industry/${d.slug}`,
      pitch: `${d.name}の業務について、まずは45分お話を伺います。`
    })
    + relatedSection(d)
    + oemSection(d)
    + footer()
    + stickyBar(d)
    + tailScripts();
}

/* ========================================================================= *
 *  業種一覧（ハブ）
 * ========================================================================= */
function buildIndexPage() {
  const canonical = `${SITE}/industries/`;
  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: '業種別 業務システム開発｜TRUSTEP JAPAN',
      description: '建設・製造・運送・不動産・介護・医療・士業・人材・卸売・小売・飲食宿泊・保守点検の12業種向けに、自社専用の業務システムを開発します。全国オンライン対応。',
      url: canonical,
      hasPart: ordered.map((d) => ({
        '@type': 'WebPage',
        name: `${d.name}向け 業務システム開発`,
        url: `${SITE}/industries/${d.slug}.html`
      }))
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'ホーム', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: '業種から探す', item: canonical }
      ]
    }
  ];

  return head({
    title: '業種別 業務システム開発｜12業種に対応・全国オンライン｜TRUSTEP JAPAN株式会社',
    desc: '建設・製造・運送・不動産・介護・医療・士業・人材・卸売・小売・飲食宿泊・保守点検の12業種向けに、自社専用の業務システムを開発します。社内にプロのエンジニアが在籍。全国オンライン対応・最短2週間・10万円台から。',
    canonical,
    keywords: '業務システム開発,業種別,受託開発,中小企業,自社専用システム,全国対応,システム開発会社',
    ldJson: jsonld(ld)
  })
    + header('')
    + crumb([{ name: 'ホーム', url: '/' }, { name: '業種から探す' }])

    + `    <!-- ヒーロー -->
    <section class="tj-hero">
      <div class="tj-wrap tj-hero-in">
        <div>
          <p class="tj-hero-badge">業種別 業務システム開発</p>
          <h1>市販のソフトが合わないのは、<br /><em>御社の業務が特殊だから</em>ではありません。</h1>
          <p class="tj-hero-sub">
            業種ごとに、書く帳票も、守る制度も、呼び方すら違います。
            TRUSTEP JAPAN は社内にシステム開発のプロのエンジニアを置き、その業種の業務に合わせた自社専用システムをお作りしています。
            全国どこからでもオンラインでご相談いただけます。
          </p>
          <div class="tj-hero-cta">
            <a class="tj-btn tj-btn--gold" href="#list">業種を選ぶ →</a>
            <a class="tj-btn tj-btn--ghost" href="#apply" data-tj-jump>先に相談する</a>
          </div>
          <p class="tj-hero-note">ご相談・お見積り・デモ画面のご提示まで費用はかかりません。</p>
        </div>
        <div>
${trustBlock}
        </div>
      </div>
    </section>

    <!-- 業種一覧 -->
    <section class="tj-sec" id="list">
      <div class="tj-wrap">
        <p class="tj-eyebrow">Industries</p>
        <h2 class="tj-h2">業種から選んでください</h2>
        <p class="tj-lead">
          それぞれのページに、その業種でよく伺う困りごと、ご支援の例、関わる制度、よくあるご質問をまとめています。
          一覧に無い業種でも対応しています。
        </p>
        <div class="tj-grid tj-grid--3">
          ${ordered.map((d) => `<a class="tj-card tj-rv" href="/industries/${esc(d.slug)}.html" style="text-decoration:none;display:block;">
            <div style="font-size:30px;line-height:1;margin-bottom:12px;">${esc(d.icon)}</div>
            <h3 style="color:#1a2f5e;">${esc(d.name)}</h3>
            <p>${esc(d.hero_catch)}</p>
            <p style="margin-top:14px;font-size:13px;font-weight:700;color:#b8963e;">このページを見る →</p>
          </a>`).join('\n          ')}
        </div>
        <div class="tj-midcta">
          <p>一覧に御社の業種がありませんでしたか？<small>業種を問わずお引き受けしています。業務の内容を伺って判断します。</small></p>
          <a class="tj-btn tj-btn--navy" href="#apply" data-tj-jump>業種を伝えて相談する →</a>
        </div>
      </div>
    </section>
`
    + teamSection()
    + priceSection()
    + `    <!-- 進め方 -->
    <section class="tj-sec" id="flow">
      <div class="tj-wrap">
        <p class="tj-eyebrow">Process</p>
        <h2 class="tj-h2">ご相談から納品までの流れ</h2>
        <p class="tj-lead">ご発注をご判断いただくのは、デモ画面をご覧いただいたあとです。</p>
        <div class="tj-step">
          <div class="tj-step-row tj-rv">
            <div class="tj-step-no">01</div>
            <div><h3>45分の無料相談（オンライン）</h3><p>いま手間がかかっている業務を伺います。資料のご用意は不要です。「何を作るべきか分からない」状態で構いません。</p></div>
          </div>
          <div class="tj-step-row tj-rv">
            <div class="tj-step-no">02</div>
            <div><h3>御社専用のデモ画面をお見せします</h3><p>次のお打ち合わせで、実際に触れる画面をご用意します。図や文章ではなく動くものでご確認いただきます。ここまで費用はかかりません。</p></div>
          </div>
          <div class="tj-step-row tj-rv">
            <div class="tj-step-no">03</div>
            <div><h3>費用と効果をご確認のうえ、ご判断ください</h3><p>どの業務にいくらかけて、何が変わるかをお示しします。見合わないと感じられた場合は、そのままお断りいただけます。</p></div>
          </div>
          <div class="tj-step-row tj-rv">
            <div class="tj-step-no">04</div>
            <div><h3>第一弾を納品し、使いながら育てます</h3><p>最初から全部を作りません。一番重い業務から作って使っていただき、出てきたご要望を順に反映します。</p></div>
          </div>
        </div>
      </div>
    </section>
`
    + formSection({
      industry: '',
      topic: 'system-dev',
      source: 'industries/index',
      pitch: '御社の業種と業務について、まずは45分お話を伺います。',
      chips: [
        '何を作るべきか相談したい',
        '費用と期間を知りたい',
        '市販ソフトが合わなかった',
        'まずデモを見たい',
        '補助金を使いたい',
        'Excelの手作業をやめたい',
        '一覧に無い業種です'
      ]
    })
    + oemSection(null)
    + footer()
    + stickyBar(null)
    + tailScripts();
}

/* ========================================================================= *
 *  書き出し
 * ========================================================================= */
if (!existsSync(OUT_DIR)) mkdirSync(OUT_DIR, { recursive: true });

/* ------------------------------------------------------------------------- *
 *  自己点検。1つでも引っかかったら書き出さずに止める。
 *  ★「出せたつもり」を防ぐため、書く前に全ページ分をまとめて調べる。
 * ------------------------------------------------------------------------- */
const problems = [];

/* 3つのリンク先が本当にあるか（リンク先が無いまま導線を張らない） */
for (const [url, file] of [
  [FDE_URL, 'fde-lp.html'],
  [OEM_URL, 'fde-oem-lp.html'],
  [GROW_URL, 'grow/index.html']
]) {
  if (!existsSync(join(ROOT, file))) problems.push(`リンク先がありません: ${url}`);
}

/* 紹介料の率・金額・計算例を外向きの文に書いていないか。
   ★OEM・紹介代理店・比較のページと同じ約束。条件はお打ち合わせの場でお伝えする。 */
const MONEY_NG = [
  { re: /\d{1,3}\s*[%％]/, why: '割合（％）' },
  { re: /\d+\s*万円/, why: '金額（万円）' },
  { re: /\d+\s*割(?!合)/, why: '割合（〜割）' }
];

const pages = [
  ...ordered.map((d) => ({ name: `industries/${d.slug}.html`, label: d.name, html: buildIndustryPage(d) })),
  { name: 'industries/index.html', label: '業種一覧', html: buildIndexPage() }
];

for (const p of pages) {
  /* 3つのページそれぞれへの導線が入っているか。
     ★2026-12-01：OEMだけを見ていたのを3つに広げた。
       区画を3つに変えたとき、FDEやGROWのリンクが抜けても
       OEMだけ見ていると気づけないため。 */
  for (const [name, url, least] of [
    ['FDE', FDE_URL, 2],     /* 本文のカード＋フッター */
    ['OEM', OEM_URL, 2],     /* 本文のカード（とボタン）＋フッター */
    ['GROW', GROW_URL, 1]    /* 本文のカードのみ（フッターには無い） */
  ]) {
    const links = (p.html.match(new RegExp(`href="${url.replace(/\./g, '\\.')}"`, 'g')) || []).length;
    if (links < least) {
      problems.push(`${p.name}: ${name}ページへの導線が ${links} か所しかありません（${least}か所必要）`);
    }
  }
  /* ご案内の一区画だけを取り出して、金額の言い回しを調べる */
  const sec = p.html.match(/<!-- 当社との関わり方[\s\S]*?<\/section>/);
  if (!sec) {
    problems.push(`${p.name}: 当社との関わり方のご案内の区画が見つかりません`);
  } else {
    for (const g of MONEY_NG) {
      const hit = sec[0].match(g.re);
      if (hit) problems.push(`${p.name}: ご案内に${g.why}が書かれています（「${hit[0]}」）。条件はお打ち合わせの場でお伝えする約束です`);
    }
  }
}

if (problems.length) {
  console.error('\n  ✗ 点検で止めました。1件も書き出していません。\n');
  for (const m of problems) console.error(`    ・${m}`);
  console.error('');
  process.exit(1);
}

let n = 0;
for (const p of pages) {
  writeFileSync(join(ROOT, p.name), p.html, 'utf8');
  console.log(`  ✓ ${p.name}  (${p.label})`);
  if (p.name !== 'industries/index.html') n++;
}

/* sitemap 用の行も出しておく（貼り付けて使える形） */
const smLines = [
  `  <url><loc>${SITE}/industries/</loc><lastmod>${TODAY}</lastmod><changefreq>monthly</changefreq><priority>0.9</priority></url>`,
  ...ordered.map((d) => `  <url><loc>${SITE}/industries/${d.slug}.html</loc><lastmod>${TODAY}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>`)
];
writeFileSync(join(__dirname, 'industries-sitemap-lines.txt'), smLines.join('\n') + '\n', 'utf8');

console.log(`\n  完了: 業種ページ ${n} 件 + 一覧 1 件`);
console.log(`  sitemap 用の行: tools/industries-sitemap-lines.txt`);
console.log('');
console.log('  ★このあと必ず実行してください（作り直すと消えるため）:');
console.log('      node tools/add-aio-basics.mjs');
console.log('      node tools/add-tsa-tag.mjs');
