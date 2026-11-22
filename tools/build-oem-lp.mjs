/**
 * ============================================================================
 *  TRUSTEP JAPAN - OEM提供のご案内ページを組み立てる
 *  (tools/build-oem-lp.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  何をするか:
 *    tools/oem-lp-data.mjs の中身から fde-oem-lp.html を書き出します。
 *
 *  ★見た目について（2026-11-20 ご指示「もっと動きを、色合いはfde-lpに寄せて」）
 *    AIシステム開発のご案内ページ（fde-lp.html）と同じ見た目・同じ動きにするため、
 *    見た目の指定を書き写さず、fde-lp.html の中から読み出してそのまま使います。
 *      ・濃紺と金の色づかい、濃い背景の節と明るい節の交互
 *      ・金の見出しに光が流れる／濃い背景に小さな光の粒
 *      ・金のボタンに光が走る／カードに触れると浮き上がる
 *      ・画面に入ったところから順に出てくる
 *    そのため、fde-lp.html の見た目を直したあとにこのページを作り直すと、
 *    こちらにも同じ色・同じ動きが自動で移ります。
 *    （fde-lp.html が無い・中身が読めないときは、書き出さずに止まります）
 *
 *  使い方:
 *    node tools/build-oem-lp.mjs
 *
 *  ★書き出したあと、自分で検査します（問題があれば書き出さずに止まります）
 *    ・仕入れの率や金額が混ざっていないか（御社のご指示で出さない約束）
 *    ・h1が1つか／相談ボタンの飛び先が全部そろっているか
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
  meta, hero, facts, what, offer, who, work, brand, money, vs, flow, faq, form, read
} from './oem-lp-data.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'fde-oem-lp.html');
const THEME_FROM = join(ROOT, 'fde-lp.html');
const FORM_ID = 'apply';
const TOPIC = 'oem'; /* send-mail.php のご相談区分。ここを変えるときは send-mail.php も直すこと */

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/* 文章中の <b> <br> だけは残したいので、そのまま通す用 */
const raw = (s) => String(s);

/* ------------------------------------------------------------------ *
 *  見た目を fde-lp.html から読み出す
 *  （書き写すと、片方を直したときにもう片方が置いていかれるため）
 * ------------------------------------------------------------------ */
function themeCss() {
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
const THEME = themeCss();

/* ------------------------------------------------------------------ *
 *  検索エンジンに渡す情報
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
      { '@type': 'ListItem', position: 2, name: 'サービス', item: 'https://trustep-japan.co.jp/services.html' },
      { '@type': 'ListItem', position: 3, name: meta.crumb, item: meta.url }
    ]
  },
  /* ★2026-11-20 追加：AI検索（ChatGPT・Perplexity・Googleのaiによる概要 など）に
     「これは何のサービスか」を機械が読める形で渡すための情報。
     ・Service … サービスそのものの定義
     ・HowTo  … お申し込みから1件目のお納めまでの手順
     金額は載せない約束なので、料金の項目は入れていません。 */
  {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'AIシステム開発のOEM提供（ホワイトラベル）',
    serviceType: 'システム開発のOEM提供・ホワイトラベル供給',
    description:
      '当社が開発するAI業務システムを、販売する会社の名前（ブランド）でエンドユーザーへ提供できる形です。エンドユーザーとの契約と請求は販売する会社が行い、当社は名前を出さず、要件の整理・設計・開発・導入・納品後の保守を担当します。初期費用0円、最低件数なし、1案件から。',
    provider: {
      '@type': 'Organization',
      name: 'TRUSTEP JAPAN株式会社',
      url: 'https://trustep-japan.co.jp'
    },
    areaServed: { '@type': 'Country', name: '日本' },
    audience: {
      '@type': 'BusinessAudience',
      name: 'ITベンダー・システム販売店・Web制作会社・広告会社・印刷会社・業務機器の販売店・コンサルティング会社・士業法人・専門商社'
    },
    url: meta.url,
    termsOfService: 'https://trustep-japan.co.jp/privacy-policy.html'
  },
  {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: 'OEM提供のお申し込みから、1件目のお納めまで',
    description: 'AIシステム開発をOEM（自社ブランド）で取り扱い始めるまでの手順です。',
    totalTime: 'P30D',
    step: flow.steps.map((s, n) => ({
      '@type': 'HowToStep',
      position: n + 1,
      name: s.t,
      text: s.b
    }))
  }
];

/* ------------------------------------------------------------------ *
 *  ファーストビューの飾り「光の回路」
 * ------------------------------------------------------------------ *
 *  ★何を描いているか
 *    左の3点（お客様の業務）→ まん中の3点（整理と設計）→ 右の2点（できあがり）
 *    をつないだ図です。線の上を金色の光が流れ、点は呼吸するように明滅します。
 *  ★なぜ入れるか（2026-11-20 ご指示「AI感がほしい」）
 *    文字だけでは「AIで作っている」ことが絵として伝わらないためです。
 *  ★守っていること
 *    ・文字の右の空いているところにだけ置く（文字に重ねない）
 *    ・薄い色で置く。濃くすると見出しが読みにくくなる
 *    ・画面が狭いときは置き場所が無いので消す
 *    ・飾りなので読み上げには出さない
 *    ・動きを減らす設定の方には、光を止める
 * ------------------------------------------------------------------ */
function aiNet() {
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
      <svg viewBox="0 0 516 416" fill="none" xmlns="http://www.w3.org/2000/svg">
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
 *  各区画（組み立ての部品名は fde-lp.html と同じものを使う）
 * ------------------------------------------------------------------ */

/* 1. ファーストビュー */
const secHero = () => `
  <section class="hero" id="top">
${aiNet()}
    <div class="wrap hero-in">
      <p class="eyebrow">OEM ／ 御社ブランドでのご提供</p>
      <p class="ai-chip"><i aria-hidden="true"></i>AI × 社内エンジニアで開発します</p>
      <h1>御社の名前で、<br><em>AIシステム開発</em>を。</h1>
      <p class="hero-sub">当社の名前は、お客様の前に出しません。</p>
      <p class="hero-lead">${esc(hero.sub)}</p>

      <ul class="hero-pts">
${hero.points.map((p) => `        <li><span>${raw(p)}</span></li>`).join('\n')}
      </ul>

      <ul class="hero-badges">
${facts.map((f) => `        <li><b>${esc(f.v)}</b><span>${esc(f.t)}</span></li>`).join('\n')}
      </ul>

      <div class="hero-cta">
        <a class="btn btn--gold" href="#${FORM_ID}" data-tj-jump>${esc(hero.cta)}<span class="ar">→</span></a>
        <a class="btn btn--ghost" href="tel:0368695250">☎ 03-6869-5250</a>
      </div>
      <p class="hero-note">${esc(hero.note)}</p>
    </div>
  </section>`;

/* 2. 仕組み（明るい節） */
const secWhat = () => `
  <section class="sec sec--light" id="what">
    <div class="wrap">
      <p class="eyebrow">How it works</p>
      <h2>${esc(what.h2)}</h2>
      <p class="lead">${raw(what.lead)}</p>

      <!-- ★2026-11-20 追加：ひとことでの説明。
           AI検索（ChatGPT・Perplexity・Googleのaiによる概要 など）は、
           そのまま引用できる短い定義文を探します。
           人にとっても「結局どういう形か」が最初に分かる場所になります。 -->
      <div class="oem-def">
        <p class="oem-def-h">ひとことで言うと</p>
        <p class="oem-def-b">
          <b>OEM提供とは、当社が開発するAI業務システムを、御社の名前でお客様にご提供いただく形です。</b>
          お客様とのご契約もご請求も御社の名前で行っていただきます。当社はお客様の前に名前を出さず、
          業務の整理・画面の設計・開発・導入・納品後の保守を担当します。
          初期費用は0円、最低件数はなく、1案件からお請けします。御社に技術者を置いていただく必要はありません。
        </p>
      </div>

      <div class="oem-roles">
        <div class="oem-role">
          <span class="oem-role-t">お客様から見えるのは</span>
          <b>御社だけ</b>
        </div>
        <!-- 当社から御社へ、光が流れていく線（できあがったものが渡っていく様子） -->
        <div class="oem-wire" aria-hidden="true">
          <span class="w"></span>
          <i class="p p1"></i><i class="p p2"></i><i class="p p3"></i>
          <span class="ar">◀</span>
        </div>
        <div class="oem-role oem-role--back">
          <span class="oem-role-t">後ろで作って支えるのは</span>
          <b>当社</b>
        </div>
      </div>

      <!-- 当社の側で、この順に進みます（光が左から右へ走り、工程が順に灯る） -->
      <div class="oem-pipe">
        <p class="oem-pipe-h">御社の後ろで、当社がこの順に進めます</p>
        <ol class="oem-pipe-steps">
          <li><span class="d" aria-hidden="true"></span>業務のお聞き取り</li>
          <li><span class="d" aria-hidden="true"></span>AIで整理・下書き</li>
          <li><span class="d" aria-hidden="true"></span>画面の設計</li>
          <li><span class="d" aria-hidden="true"></span>開発とテスト</li>
          <li><span class="d" aria-hidden="true"></span>御社の名前でお納め</li>
        </ol>
      </div>

      <div class="grid grid-2">
${what.items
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

/* 3. 御社の名前でお出しできるもの（白い節） */
const secOffer = () => `
  <section class="sec" id="offer">
    <div class="wrap">
      <p class="eyebrow">What you get</p>
      <h2>${esc(offer.h2)}</h2>
      <p class="lead">${esc(offer.lead)}</p>
      <div class="grid grid-3">
${offer.items
  .map(
    (i) => `        <div class="card">
          <h3>${esc(i.t)}</h3>
          <p>${esc(i.b)}</p>
        </div>`
  )
  .join('\n')}
      </div>
      <div class="sec-cta">
        <a class="btn btn--navy" href="#${FORM_ID}" data-tj-jump>${esc(hero.cta)}<span class="ar">→</span></a>
      </div>
    </div>
  </section>`;

/* 4. 向いている会社様（明るい節） */
const secWho = () => `
  <section class="sec sec--light" id="who">
    <div class="wrap">
      <p class="eyebrow">Who</p>
      <h2>${esc(who.h2)}</h2>
      <p class="lead">${raw(who.lead)}</p>
      <div class="grid grid-3">
${who.items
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

/* 5. 役割の分かれ目（濃紺の節） */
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

/* 6. 当社名を出さないための取り決め（白い節） */
const secBrand = () => `
  <section class="sec" id="brand">
    <div class="wrap">
      <p class="eyebrow">White label</p>
      <h2>${esc(brand.h2)}</h2>
      <p class="lead">${esc(brand.lead)}</p>
      <div class="grid grid-2">
${brand.items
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

/* 7. 仕入れの考え方（濃紺の節） */
const secMoney = () => `
  <section class="sec sec--dark" id="money">
    <div class="wrap">
      <p class="eyebrow eyebrow--gold">Wholesale</p>
      <h2 class="h2--w">仕入れの考え方は、<span class="accent-g">月額</span>です。</h2>
      <p class="lead lead--w">${raw(money.lead)}</p>
      <div class="what">
${money.points
  .map(
    (p) => `        <div class="what-row">
          <p class="what-t">${esc(p.t)}</p>
          <p class="what-b">${esc(p.b)}</p>
        </div>`
  )
  .join('\n')}
      </div>
      <div class="varies">
        <h3>${esc(money.h2)}は、お打ち合わせの場で</h3>
        <p>${esc(money.closed)}</p>
      </div>
      <div class="sec-cta">
        <a class="btn btn--gold" href="#${FORM_ID}" data-tj-jump>${esc(hero.cta)}<span class="ar">→</span></a>
      </div>
    </div>
  </section>`;

/* 8. 比べる表（濃紺の節） */
const secVs = () => `
  <section class="sec sec--dark" id="vs">
    <div class="wrap">
      <p class="eyebrow eyebrow--gold">Compare</p>
      <h2 class="h2--w">${esc(vs.h2)}</h2>
      <p class="lead lead--w">${esc(vs.lead)}</p>
      <div class="tbl-wrap">
        <table class="cmp cmp--4">
          <caption class="sr-only">OEM提供・紹介代理店・TRUSTEP GROW加盟の比較</caption>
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

/* 9. 流れ（明るい節） */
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

/* 10. よくあるご質問（白い節） */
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

/* 11. 読んでおくと分かること（明るい節） */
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

/* 12. お申し込み */
const secForm = () => {
  const id = 'tjf_oem';
  return `
  <section class="tjf-sec" id="${FORM_ID}">
    <div class="tjf-in">
      <div class="tjf-pitch">
        <p class="eyebrow eyebrow--gold">Apply</p>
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
          <h3 class="tjf-box-head">OEM提供のお申し込み・お問い合わせ</h3>
          <p class="tjf-box-sub">入力は<b>約30秒</b>。必須は4項目です。このままこの画面で送信いただけます。</p>

          <form id="${id}" data-tj-form action="/send-mail.php" method="POST" novalidate>
            <input type="hidden" name="topic" value="${TOPIC}">
            <input type="hidden" name="source" value="lp/fde-oem-lp">
            <input type="hidden" name="page" value="">
            <input type="hidden" name="referrer" value="">
            <div class="tjf-honey"><label>この欄は入力しないでください<input type="text" name="_honey" tabindex="-1" autocomplete="off"></label></div>

            <p style="font-size:12.8px;font-weight:700;margin:0 0 9px;">ご関心のあること<span class="tjf-opt">任意・複数選べます</span></p>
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
              <label for="${id}-industry">御社のご本業<span class="tjf-opt">任意</span></label>
              <select id="${id}-industry" name="industry"><option value="">選択してください</option></select>
            </div>

            <div class="tjf-field" data-tj-field>
              <label for="${id}-message">ご質問・ご状況<span class="tjf-req">必須</span></label>
              <textarea id="${id}-message" name="message" placeholder="${esc(form.placeholder)}"></textarea>
              <p class="tjf-hint">一行でも構いません。「まず条件を知りたい」だけでも送信いただけます。</p>
            </div>

            <div class="tjf-sched">
              <p class="tjf-sched-head">オンラインでのご説明の希望日時<span class="tjf-opt">任意</span></p>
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

            <button type="submit" class="btn btn--gold tjf-submit-btn" data-tj-submit>${esc(form.submit)}</button>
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
};

/* ------------------------------------------------------------------ *
 *  このページだけの見た目
 *  （土台は fde-lp.html から読み出したもの。ここは足りない分だけ）
 * ------------------------------------------------------------------ */
const extraCss = `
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

    /* ---- ファーストビューの「光の回路」 ----
       ★文字の右の空いているところにだけ置く。
         本文の枠は幅1120pxなので、中央+300pxより右は必ず空く。
       ★薄く置くこと。濃くすると見出しが読みにくくなる。 */
    .ai-net{
      position:absolute;top:34px;left:calc(50% + 268px);
      width:min(38vw,520px);pointer-events:none;z-index:0;opacity:.95;
    }
    .ai-net svg{display:block;width:100%;height:auto;overflow:visible}
    .ai-line path{stroke:rgba(26,47,94,.16);stroke-width:1.1}
    .ai-flow path{
      stroke:var(--gold);stroke-width:2.2;stroke-linecap:round;
      stroke-dasharray:18 1100;stroke-dashoffset:0;
      animation:aiFlow 5.2s linear infinite;
    }
    @keyframes aiFlow{from{stroke-dashoffset:0}to{stroke-dashoffset:-1118}}
    .ai-dot circle{fill:var(--navy);animation:aiPulse 3.4s ease-in-out infinite}
    .ai-ring circle{
      fill:none;stroke:rgba(184,150,62,.5);stroke-width:1.2;
      transform-box:fill-box;transform-origin:center;
      animation:aiRing 3.4s ease-in-out infinite;
    }
    @keyframes aiPulse{0%,100%{opacity:.4}50%{opacity:1}}
    @keyframes aiRing{0%,100%{opacity:0;transform:scale(.6)}45%{opacity:.85;transform:scale(1)}70%{opacity:0;transform:scale(1.25)}}
    /* 置き場所が無い画面では消す（文字に重ねない） */
    @media (max-width:1180px){ .ai-net{display:none} }

    /* ---- 2列に並べる（fde-lp には3列と4列しかないため足す） ---- */
    .grid-2{grid-template-columns:repeat(2,1fr)}

    /* ---- 濃い背景の上の補足文 ---- */
    .note--w{color:rgba(234,240,248,.68)}

    /* ---- 表に出るのは御社・後ろは当社、の図 ---- */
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
    /* 当社から御社へ、光の粒が渡っていく線 */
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
    /* 右（当社）から左（御社）へ渡る */
    @keyframes oemWire{
      0%{left:calc(100% - 14px);opacity:0}
      12%{opacity:1}
      88%{opacity:1}
      100%{left:6px;opacity:0}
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
    @keyframes oemStep{
      0%,100%{background:#dfe6ee;box-shadow:0 0 0 1px rgba(26,47,94,.12)}
      14%,30%{background:var(--gold);box-shadow:0 0 0 1px rgba(184,150,62,.5),0 0 14px rgba(184,150,62,.7)}
      46%{background:#dfe6ee;box-shadow:0 0 0 1px rgba(26,47,94,.12)}
    }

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

    /* ---- 比べる表（4列あるので、横に広く取る） ---- */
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

    /* ---- 「御社だけ／当社」の図を、出たときに光がなでる ---- */
    .js-on .oem-roles.is-in .oem-role{position:relative;overflow:hidden}
    .js-on .oem-roles.is-in .oem-role::after{
      content:'';position:absolute;inset:0;pointer-events:none;
      background:linear-gradient(100deg,transparent 42%,rgba(184,150,62,.22) 50%,transparent 58%);
      background-size:260% 100%;
      animation:oemScan 1.9s cubic-bezier(.4,0,.2,1) .2s 2;
    }
    @keyframes oemScan{from{background-position:160% 0}to{background-position:-60% 0}}

    @media (max-width:980px){
      .oem-pipe-steps{grid-template-columns:repeat(2,1fr);gap:16px 10px}
      .oem-pipe-steps li:not(:last-child)::after{display:none}
    }
    @media (max-width:860px){
      .oem-roles{grid-template-columns:1fr;gap:10px}
      /* 縦に並ぶので、光の粒も縦に渡す */
      .oem-wire{width:auto;height:46px}
      .oem-wire .w{left:50%;right:auto;top:6px;bottom:6px;width:2px;height:auto;margin-left:-1px;
        background:linear-gradient(180deg,rgba(184,150,62,.15),rgba(184,150,62,.5),rgba(184,150,62,.15))}
      .oem-wire .p{left:50%;margin-left:-4px;margin-top:0;animation-name:oemWireV}
      .oem-wire .ar{transform:rotate(90deg)}
      @keyframes oemWireV{
        0%{top:calc(100% - 12px);opacity:0}
        12%{opacity:1}
        88%{opacity:1}
        100%{top:4px;opacity:0}
      }
    }
    @media (max-width:640px){
      .hero-cta .btn{width:100%}
      .oem-pipe-steps{grid-template-columns:1fr;gap:14px}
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
 *  1枚に組み立てる
 * ------------------------------------------------------------------ */
const html = `<!DOCTYPE html>
<html lang="ja">
<head>
<!-- Googleアナリティクス(GA4)。このページを何人が見たかを数えるために入れている。
     ★消さないこと。消すと、このページの訪問者が1人も数えられなくなる。
     　2026-11-22 に、ここが抜けていて数えられていなかったことが分かり、入れた。
     ★測定IDは他のページと同じもの（index.html と揃えてある）。 -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-EX5Q21DV8S"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-EX5Q21DV8S');
</script>
<!--
  ============================================================================
   TRUSTEP JAPAN - OEM提供のご案内ページ
   (fde-oem-lp.html)
  ----------------------------------------------------------------------------
   ★このファイルは手で直さないこと。次の生成で消えます。
     文章は tools/oem-lp-data.mjs を直し、
     node tools/build-oem-lp.mjs を実行してください。
   ★見た目は fde-lp.html から読み出しています。
     色や動きを変えるときは fde-lp.html 側（tools/build-fde-lp.mjs）を直し、
     そのあとこのページを作り直すと、同じ見た目が移ります。
  ----------------------------------------------------------------------------
   本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
   Generated with SoloptiLinkAI (c) SoloptiLink
   著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
   当社のテンプレート等に相当する部分の権利は当社に留保されます。
  ============================================================================
-->
<meta charset="UTF-8" />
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
       ここから、このページだけの見た目
       ================================================================ */
${extraCss}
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
        <li><a href="/services.html">サービス</a></li>
        <li aria-hidden="true">/</li>
        <li><span aria-current="page">${esc(meta.crumb)}</span></li>
      </ol>
    </div>
  </nav>

${secHero()}
${secWhat()}
${secOffer()}
${secWho()}
${secWork()}
${secBrand()}
${secMoney()}
${secVs()}
${secFlow()}
${secFaq()}
${secRead()}
${secForm()}

  <footer class="tj-foot">
    <div class="wrap">
      <p class="tj-foot-name">TRUSTEP JAPAN株式会社</p>
      <p>AIシステム開発・業務システム開発／経営コンサルティング／補助金申請支援／法人向け生成AI研修</p>
      <p>〒102-0074 東京都千代田区九段南1-5-6 りそな九段ビル5F ／ TEL 03-6869-5250 ／ info@trustep-japan.co.jp</p>
      <nav class="tj-foot-links" aria-label="フッターナビゲーション">
        <a href="/index.html">ホーム</a>
        <a href="/services.html">サービス</a>
        <a href="/fde-lp.html">AIシステム開発</a>
        <a href="/fde-partner-lp.html">紹介代理店の募集</a>
        <a href="/industries/index.html">業種から探す</a>
        <a href="/case-studies.html">導入事例</a>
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
      <b>${esc(form.stickyTxt)}</b>
      <span>${esc(form.stickySub)}</span>
    </div>
    <div class="tj-sticky-btns">
      <a class="s-tel" href="tel:0368695250">☎ 電話</a>
      <a class="s-form" href="#${FORM_ID}" data-tj-jump>${esc(form.stickyBtn)}</a>
    </div>
  </div>
</div>
<script src="/assets/js/lead-form.js" defer></script>
<script>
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
  })();
</script>
</body>
</html>
`;

/* ------------------------------------------------------------------ *
 *  自己検査
 * ------------------------------------------------------------------ */
const problems = [];

/* ★いちばん大事な検査：仕入れの率や金額を出していないか
     （御社のご指示で、条件はお打ち合わせの場でお伝えする）
     ★見た目の指定（width:100% など）まで拾うと毎回ひっかかるので、
       読み手の目に入る文字だけを取り出して調べる。 */
const visible = html
  .replace(/<style[\s\S]*?<\/style>/g, ' ')
  .replace(/<script[\s\S]*?<\/script>/g, ' ')
  .replace(/<!--[\s\S]*?-->/g, ' ')
  .replace(/<[^>]+>/g, ' ');
const moneyWords = visible.match(/\d{1,3}\s*[%％]|\d+\s*万円|\d+\s*割(?!合)/g);
if (moneyWords) problems.push(`仕入れの率や金額が出ています: ${[...new Set(moneyWords)].join(' / ')}`);

const count = (re) => (html.match(re) || []).length;
if (count(/<h1[\s>]/g) !== 1) problems.push(`h1が${count(/<h1[\s>]/g)}個あります（1個にすること）`);
if (count(new RegExp(`id="${FORM_ID}"`, 'g')) !== 1) problems.push(`id="${FORM_ID}" が1つではありません`);
if (/id="contact"/.test(html)) problems.push('id="contact" が残っています（サイト内で重複します）');

/* 見た目が本当に入ったか（読み出しに失敗して空のまま出さないため） */
if (!/--navy-deep:/.test(html)) problems.push('fde-lp.html の色づかいが入っていません');
if (!/@keyframes tjShine/.test(html)) problems.push('fde-lp.html の動きの指定が入っていません');

/* ページ内の飛び先 */
const jumps = [...new Set([...html.matchAll(/href="(#[^"]+)" data-tj-jump/g)].map((m) => m[1]))];
for (const j of jumps) {
  if (!html.includes(`id="${j.slice(1)}"`)) problems.push(`飛び先が見つかりません: ${j}`);
}
for (const a of [...new Set([...html.matchAll(/href="(#[a-z][a-z0-9-]*)"/g)].map((m) => m[1]))]) {
  if (!html.includes(`id="${a.slice(1)}"`)) problems.push(`ページ内リンクの先がありません: ${a}`);
}

/* ★サイトの中へのリンクが、実際にこのサイトにあるか。
     記事を先に書かずにここへ足してしまう事故を防ぐため。 */
for (const h of [...new Set([...html.matchAll(/href="(\/[^"#?]*)"/g)].map((m) => m[1]))]) {
  const rel = h.replace(/^\//, '');
  const cand = h.endsWith('/') ? join(ROOT, rel, 'index.html') : join(ROOT, rel);
  let ok = false;
  try { ok = statSync(cand).isFile(); } catch { ok = false; }
  if (!ok) problems.push(`リンク先がこのサイトにありません: ${h}`);
}

/* ご相談区分が send-mail.php に登録されているか（未登録だと通知の件名が機械の言葉になる） */
const mailer = join(ROOT, 'send-mail.php');
if (existsSync(mailer)) {
  const src = readFileSync(mailer, 'utf8');
  if (!new RegExp(`'${TOPIC}'\\s*=>`).test(src)) {
    problems.push(`send-mail.php のご相談区分に '${TOPIC}' がありません（お申し込みの通知で区分名が出なくなります）`);
  }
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
console.log(`  相談ボタン     : ${count(/data-tj-jump/g)}か所（すべて #${FORM_ID}）`);
console.log(`  濃紺の節       : ${count(/class="sec sec--dark"/g)}か所 / 明るい節 ${count(/class="sec sec--light"/g)}か所`);
console.log(`  よくある質問   : ${faq.length}問`);
console.log(`  ご相談区分     : ${TOPIC}`);
console.log(`  見た目         : fde-lp.html から読み出し（色づかい・きらめき・出てくる動き）`);
console.log(`  構造化データ   : ${ld.map((x) => x['@type']).join(' / ')}`);
console.log('');
console.log('  自己検査: 問題なし');
console.log('');
console.log('  書き出しました: fde-oem-lp.html');
