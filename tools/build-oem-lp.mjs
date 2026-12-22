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
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';
import {
  meta, hero, facts, what, terms, offer, who, work, brand, money, vs, flow, faq, form, read
} from './oem-lp-data.mjs';
import { themeCss, aiNet, sharedCss, revealScript } from './lp-shared.mjs';
/* ★狙った言葉（AI OEM・FDE OEM）が消えていないかを、書き出す前に確かめます。
     台帳は tools/seo-targets.mjs、検査の中身は tools/check-seo.mjs にあります。 */
import { checkOnPage } from './check-seo.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'fde-oem-lp.html');
const THEME_FROM = join(ROOT, 'fde-lp.html');
const FORM_ID = 'apply';
const TOPIC = 'oem'; /* send-mail.php のご相談区分。ここを変えるときは send-mail.php も直すこと */

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/* 文章中の <b> <br> だけは残したいので、そのまま通す用 */
const raw = (s) => String(s);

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
  /* ★2026-11-23 追加：言葉の定義（DefinedTerm）
     「AI OEM」「FDE OEM」が何を指す言葉なのかを、機械に読める形で渡します。
     AIの検索（ChatGPT・Perplexity・Googleのaiによる概要 など）は、
     言葉の意味を聞かれたときにこの形の情報を優先して読みます。
     ★ここから言葉を外すと、tools/check-seo.mjs が公開を止めます。 */
  {
    '@context': 'https://schema.org',
    '@type': 'DefinedTermSet',
    name: 'AI OEM・FDE OEM の用語',
    description: 'AIシステム開発のOEM提供で使う言葉の定義です。',
    url: `${meta.url}#terms`,
    hasDefinedTerm: terms.items.map((t) => ({
      '@type': 'DefinedTerm',
      name: t.term,
      description: `${t.lede}${t.b}`,
      inDefinedTermSet: `${meta.url}#terms`,
      url: `${meta.url}#terms`
    }))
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
 *  各区画（組み立ての部品名は fde-lp.html と同じものを使う）
 * ------------------------------------------------------------------ */

/* 1. ファーストビュー
   ★2026-11-22 組み直し（ご指示「もう少しかっこよく、balanceも」）
     以前は、光の回路が右の余白にぽつんと浮いていて、
     文字の塊（左）と釣り合っていませんでした。
     ・左右の2段組みにして、右に濃紺の枠を置く
     ・光の回路はその枠の中に入れ、金色で見せる（明るい地に濃紺＝対比が出る）
     ・4つの数字も枠の中へ移し、左の文章の縦の長さをそろえる
     ・見出しのすぐ下の一行と、その下の説明文が同じ内容だったので直す */
const secHero = () => `
  <section class="hero" id="top">
    <div class="wrap hero-in hero-in--2col">
      <div class="hero-txt">
        <p class="eyebrow">${esc(hero.eyebrow)}</p>
        <p class="ai-chip"><i aria-hidden="true"></i>AI × 社内エンジニアで開発します</p>
        <h1>${raw(hero.h1)}</h1>
        <p class="hero-sub">当社の名前は、お客様の前に出しません。</p>
        <p class="hero-lead">${esc(hero.sub)}</p>

        <ul class="hero-pts">
${hero.points.map((p) => `          <li><span>${raw(p)}</span></li>`).join('\n')}
        </ul>

        <div class="hero-cta">
          <a class="btn btn--gold" href="#${FORM_ID}" data-tj-jump>${esc(hero.cta)}<span class="ar">→</span></a>
          <a class="btn btn--ghost" href="tel:0368695250">☎ 03-6869-5250</a>
        </div>
        <p class="hero-note">${esc(hero.note)}</p>
      </div>

      <div class="hero-panel">
        <p class="hero-panel-h"><i aria-hidden="true"></i>当社の側（お客様からは見えません）</p>
${aiNet()}
        <ul class="hero-panel-facts">
${facts.map((f) => `          <li><b>${esc(f.v)}</b><span>${esc(f.t)}</span></li>`).join('\n')}
        </ul>
      </div>
    </div>
  </section>`;

/* 1.5 動画（最初の画面のすぐ下） ------------------------------------------ *
 *  ★ここに置く理由:
 *    OEM という形は、文字だけだと「結局どうなるのか」が伝わりにくい。
 *    最初の画面を見た直後、まだ読む気があるうちに見ていただく。
 *
 *  ★preload="none" にしてある理由:
 *    この動画は26MB ある。preload を付けないと、ページを開いただけで
 *    全員の通信を26MB使ってしまい、表示が重くなる。
 *    "none" なら、再生ボタンを押した方だけが読み込む。
 *    表紙の画像（poster）は約105KBなので、見た目は最初から出る。
 *
 *  ★表紙の画像は「どのコマを使うか」で印象が変わる（2026-12-01）
 *    最初は冒頭2秒のコマを使っていたが、話している途中の口元が写り、
 *    顔の見え方が良くなかった。終わり際（75.8秒）の、
 *    「看板は、御社のまま。開発部門だけを、持つ。」が出ていて
 *    こちらを向いて笑っているコマに差し替えた。
 *    表紙は、再生ボタンを押す前に必ず目に入る1枚なので、
 *    コマ選びは見出しと同じくらい効く。
 *
 *  ★表紙の画像の作り直し方（動画を差し替えたとき）:
 *    ・まず候補のコマを何枚か切り出して、目で見て選ぶこと。
 *        for t in 2 10 30 50 70 75; do ffmpeg -y -ss $t \
 *          -i assets/videos/oem-movie.mp4 -frames:v 1 \
 *          -vf "scale=640:-2" -q:v 4 /tmp/cand-$t.jpg; done
 *    ・選んだ秒数で書き出す（eq は暗いコマを少しだけ持ち上げる指定）:
 *        ffmpeg -y -ss 75.8 -i assets/videos/oem-movie.mp4 -frames:v 1 \
 *          -vf "scale=1280:-2,eq=brightness=0.04:contrast=1.04:saturation=1.05" \
 *          -q:v 3 assets/images/demo/oem-movie-poster.jpg
 * -------------------------------------------------------------------------- */
const MOVIE_SRC = '/assets/videos/oem-movie.mp4';
const MOVIE_POSTER = '/assets/images/demo/oem-movie-poster.jpg';

/* ★読み直しの印（?v=…）を、ここで自分で付ける（2026-12-01）
     理由: 公開のときに走る tools/bust-asset-cache.mjs は
     src= と href= しか見ておらず、poster= は見ていません。
     さらに、印を必ず付ける対象は JavaScript と CSS だけで、
     画像と映像は「すでに印が付いているものだけ」引き継ぐ決まりです。
     つまり、表紙の画像を差し替えても住所が変わらないため、
     一度このページを見た方のブラウザには、
     古い表紙がそのまま残り続けます。
     中身から作った印を住所の後ろに付けておけば、
     差し替えた瞬間に住所も変わり、必ず新しい表紙が出ます。
     （印が付いているので、bust-asset-cache 側もこれを引き継ぎます） */
const withStamp = (p) => {
  try {
    const buf = readFileSync(join(ROOT, p.replace(/^\//, '')));
    return `${p}?v=${createHash('sha256').update(buf).digest('hex').slice(0, 10)}`;
  } catch {
    return p; /* ファイルが無いときは、下の点検が止めてくれる */
  }
};

const secMovie = () => `
  <section class="sec" id="movie">
    <div class="wrap">
      <p class="eyebrow">Movie</p>
      <h2>1分あまりで、OEM提供の形をご覧いただけます。</h2>
      <p class="lead">お客様の前に出るのは御社の名前。設計・開発・保守は当社が裏側で担当します。その流れを動画にまとめました。</p>
      <div class="oem-movie">
        <video
          class="oem-movie-v"
          poster="${withStamp(MOVIE_POSTER)}"
          width="1920"
          height="1080"
          controls
          playsinline
          preload="none">
          <source src="${MOVIE_SRC}" type="video/mp4">
          お使いの環境では動画を再生できません。<a href="${MOVIE_SRC}">動画ファイルを直接開く</a>
        </video>
      </div>
      <p class="oem-movie-note">※ 音声が入っています。再生ボタンを押すまで、動画は読み込まれません。</p>
    </div>
  </section>

  <style>
  .oem-movie{max-width:900px;margin:2rem auto 0;border-radius:14px;overflow:hidden;background:#0a1428;box-shadow:0 18px 48px rgba(10,20,40,.28)}
  .oem-movie-v{display:block;width:100%;height:auto;aspect-ratio:16/9;background:#0a1428}
  .oem-movie-note{max-width:900px;margin:.9rem auto 0;font-size:.8rem;line-height:1.9;color:#9aa7b4}
  @media(max-width:600px){.oem-movie{border-radius:10px;margin-top:1.4rem}}
  </style>`;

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

/* 2.5 言葉の説明（白い節）
   ★2026-11-23 追加。「AI OEMとは」「FDE OEMとは」で検索して来られた方が、
     いちばん最初に読む場所です。ファーストビューのすぐ下に置いてあります。
   ★この節は明るい地なので、金は濃い金（--gold-ink）を使うこと。
     明るい金（--gold-glow）にすると、白地の上で線が見えなくなります。 */
const secTerms = () => `
  <section class="sec" id="terms">
    <div class="wrap wrap--narrow">
      <p class="eyebrow">${esc(terms.eyebrow)}</p>
      <h2>${esc(terms.h2)}</h2>
      <p class="lead">${esc(terms.lead)}</p>
      <dl class="tm-list">
${terms.items
  .map(
    (t) => `        <div class="tm-item">
          <dt class="tm-q">${esc(t.q)}</dt>
          <dd class="tm-a">
            <p class="tm-lede">${esc(t.lede)}</p>
            <p class="tm-b">${esc(t.b)}</p>
          </dd>
        </div>`
  )
  .join('\n')}
      </dl>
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
/* 言葉の説明の節（#terms）だけの見た目。
   ★明るい地の節なので、金は濃い金（--gold-ink）。明るい金では線が見えません。 */
const termsCss = `
    .tm-list{display:grid;gap:16px;margin:30px 0 0}
    .tm-item{background:#fff;border:1px solid var(--line);border-left:4px solid var(--gold-ink);
      border-radius:0 16px 16px 0;padding:24px 26px;box-shadow:0 2px 14px rgba(13,31,60,.04);}
    .tm-q{font-size:17px;font-weight:900;color:var(--navy-deep);margin:0 0 10px;letter-spacing:.01em}
    .tm-a{margin:0}
    .tm-lede{margin:0 0 10px;font-size:15.5px;font-weight:800;line-height:1.85;color:var(--txt)}
    .tm-b{margin:0;font-size:14.5px;line-height:1.95;color:var(--muted)}
    @media(max-width:700px){
      .tm-item{padding:20px 18px}
      .tm-q{font-size:16px}
      .tm-lede{font-size:15px}
      .tm-b{font-size:14px}
    }`;

const extraCss = sharedCss + termsCss;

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
${secMovie()}
${secTerms()}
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
  <!-- 他の展開モデルへの動線（FC） -->
  <section class="xm" aria-label="他の展開モデル">
    <div class="xm-in">
      <p class="xm-eyebrow">Other Models</p>
      <h2 class="xm-h">他の取り組み方も、ご用意しています。</h2>
      <p class="xm-lead">御社の体制やご希望に合わせて、関わり方をお選びいただけます。</p>
      <div class="xm-grid">
        <a class="xm-card" href="/fde-lp.html"><span class="xm-badge">FDE支援</span><span class="xm-ttl">次世代型FDE（開発から定着まで）</span><span class="xm-desc">当社のエンジニアが御社の現場に入り、AI業務システムを作って、使われるまで伴走します。</span><span class="xm-go">詳しく見る →</span></a>
        <a class="xm-card" href="/grow/"><span class="xm-badge">フランチャイズ</span><span class="xm-ttl">AIフランチャイズ加盟（TRUSTEP GROW）</span><span class="xm-desc">当社の仕組みとブランドを使い、AIシステム開発を新規事業として始められます。</span><span class="xm-go">詳しく見る →</span></a>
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
<!-- 右下のAIアシスト（チャット）。
     ★受け答えは tools/oem-assistant-data.mjs を直し、
       node tools/build-oem-assistant.mjs で assets/js/oem-assistant.js を作り直すこと。
     ★答えはこのページの文章（よくあるご質問・言葉の説明）から引いています。
       外のAIには問い合わせないので、通信も費用も発生しません。
     ★この行を消すと、アシストが出なくなります（組み立てる側が検査しています）。 -->
<script src="/assets/js/oem-assistant.js" defer></script>
<script>${revealScript}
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

/* ★動画と、その表紙の画像が、実際にこのサイトにあるか。
     上の「リンク先」の点検は href しか見ないので、video の src と poster は
     そこを素通りしてしまう。再生ボタンだけ出て何も映らない事故を防ぐ。
     あわせて preload も見る。これが none 以外だと、26MBの動画を
     ページを開いた全員が読み込むことになり、表示が重くなる。 */
for (const [what, path] of [['動画', MOVIE_SRC], ['動画の表紙の画像', MOVIE_POSTER]]) {
  if (!html.includes(path)) { problems.push(`${what}の読み込みがありません: ${path}`); continue; }
  let size = 0;
  try { size = statSync(join(ROOT, path.replace(/^\//, ''))).size; } catch { size = -1; }
  if (size < 0) problems.push(`${what}のファイルがありません: ${path}`);
  else if (size < 10000) problems.push(`${what}が小さすぎます（${size}バイト）: ${path}`);
}
if (!/<video[^>]*\spreload="none"/.test(html)) {
  problems.push('動画に preload="none" が付いていません（ページを開いただけで26MBを読み込んでしまいます）');
}
if (!/<video[^>]*\scontrols/.test(html)) problems.push('動画に再生ボタン（controls）が付いていません');
/* ★表紙の画像に読み直しの印が付いているか（2026-12-01）
     印が無いと、表紙を差し替えても、前に見た方のブラウザには
     古い表紙が出たままになります。公開しても直った気になるだけなので、
     ここで止めます。印は上の withStamp が付けます。 */
if (!/<video[^>]*\sposter="[^"]+\?v=[0-9a-f]{10}"/.test(html)) {
  problems.push(
    '表紙の画像に読み直しの印（?v=…）が付いていません。' +
      'このまま公開すると、前に見た方には古い表紙が出たままになります'
  );
}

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

/* ★読み込んでいる部品（js・css）が、実際にこのサイトにあるか。
     2026-11-24: AIアシストを足したときに、
     ページには書いたのにファイルを作っていない、という事故を防ぐため。 */
for (const s of [...new Set([...html.matchAll(/(?:src|href)="(\/assets\/[^"#?]+)"/g)].map((m) => m[1]))]) {
  let ok = false;
  try { ok = statSync(join(ROOT, s.replace(/^\//, ''))).isFile(); } catch { ok = false; }
  if (!ok) problems.push(`読み込んでいる部品がありません: ${s}`);
}
/* ★AIアシストが外れていないか。
     右下のチャットは、このページの要です（ご質問にその場でお答えして、
     お申し込みへご案内する役）。読み込みの行が消えると静かに出なくなるため、
     ここで止めます。外すときは、この検査も一緒に外してください。 */
if (!/src="\/assets\/js\/oem-assistant\.js"/.test(html)) {
  problems.push('AIアシスト（oem-assistant.js）の読み込みがありません');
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

/* ★狙った言葉（AI OEM・FDE OEM）が、ページの中にそろっているか。
     台帳は tools/seo-targets.mjs。あとの作業で言葉が消える事故を防ぐための検査です。
     ここで止まったときは、言葉を戻すか、台帳のほうを先に直してください。 */
for (const p of checkOnPage(html, 'fde-oem-lp.html')) problems.push(`検索対策: ${p}`);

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
/* ★2026-11-28 追加の注意書き。
     集客分析の計測タグ（TSA）は、このページを作り直すたびに消えます。
     あとから tools/add-tsa-tag.mjs が </head> の直前に入れているためです。
     入れ忘れると deploy.sh が公開を止めます（実際に1度止まりました）。 */
console.log('');
console.log('  ★このあと必ず実行してください: node tools/add-tsa-tag.mjs');
console.log('    （作り直しで集客分析の計測タグが消えています。入れないと公開が止まります）');
