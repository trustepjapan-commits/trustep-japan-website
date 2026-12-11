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
 *    tools/fde-engineer-lp-data.mjs の中身から、次の2つを書き出します。
 *      ・fde-engineer-lp.html … 人がご覧になるページ
 *      ・fde-engineer-lp.md   … AI が読み取るための、同じ内容の文字だけの版
 *    1つの文章から両方を出すので、片方だけ古くなることがありません。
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
 *  ★検索・AI の回答に出すために入れているもの（2026-12-01 ご指示「徹底的に対策」）
 *    ・求人情報（JobPosting）… 検索の求人枠に出すための情報。1ページに1件だけ。
 *    ・掲載の終わりの日 … 過ぎていたら書き出しを止めます（下の自己検査）。
 *    ・最初の答え・募集要項の表・よくあるご質問 … AI が引用しやすい形。
 *    ・文字だけの版（.md）… HTMLを読み取れない相手のため。
 *    ・携帯で下に出しておく登録の帯 … 読み終える前でも登録できるように。
 *
 *  ★書き出したあと、自分で検査します（問題があれば書き出さずに止まります）
 *    ・報酬の金額が混ざっていないか（打診のときにお伝えする約束）
 *    ・ご登録の入口（応募ボタン）の行き先が、実際にこのサイトにあるか
 *    ・応募ボタンが少なすぎないか
 *    ・求人情報が入っているか／掲載の終わりの日が過ぎていないか
 *    ・h1が1つか／ページ内の飛び先がそろっているか
 *    ・見た目の読み出しに失敗していないか
 *    ・検索エンジン向けの情報が壊れていないか／タグの開きと閉じが合っているか
 *    ・見出しと説明文の長さが、検索結果で切れない範囲か
 * ============================================================================
 */

import { writeFileSync, copyFileSync, existsSync, statSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';
import {
  APPLY_HREF,
  meta,
  posting,
  definedTerms,
  hero,
  facts,
  summary,
  movie,
  def,
  whatIsFde,
  jobs,
  work,
  cond,
  spec,
  fit,
  flow,
  faq,
  read,
  apply
} from './fde-engineer-lp-data.mjs';
import { themeCss, aiNet, sharedCss, revealScript } from './lp-shared.mjs';
/* 狙った言葉が置かれているかの点検。サイト全体の台帳（tools/seo-targets.mjs）と
   同じ決まりを、このページを書き出す時点でも通します。 */
import { checkOnPage } from './check-seo.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'fde-engineer-lp.html');
const OUT_MD = join(ROOT, 'fde-engineer-lp.md');
const THEME = themeCss();

/* この作り直しで一緒に書き出すファイル。
   リンク先があるかの検査で「まだ無い」と言われないように、先に伝えておく。 */
const WILL_WRITE = new Set(['/fde-engineer-lp.html', '/fde-engineer-lp.md']);

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/* 文章中の <b> だけは残したいので、そのまま通す用 */
const raw = (s) => String(s);
/* 文字だけの版や検索向けの情報に入れるとき、飾りのタグを外す用 */
const plain = (s) => String(s).replace(/<[^>]+>/g, '');

/* 応募ボタン。行き先は1か所（データ側の APPLY_HREF）だけで決めます。 */
const applyBtn = (label, kind) =>
  `<a class="btn btn--${kind}" href="${esc(APPLY_HREF)}">${esc(label)}<span class="ar">→</span></a>`;

/* ------------------------------------------------------------------ *
 *  検索エンジンに渡す情報
 *
 *  ★求人情報（JobPosting）は、1つのページに1件だけ入れます。
 *    検索の求人枠は「1ページ＝1つの募集」を前提にしているため、
 *    3職種を3件に分けると、どれが採用されるか分からなくなります。
 *    3職種の内容は、1件の説明文の中にまとめて書いています。
 *
 *  ★募集の仕組み側のページ（ご登録の画面）には求人情報を置かず、
 *    このページを正とする指定（canonical）を入れてあります。
 *    同じ募集を2か所から出すと、検索側で重複として扱われるためです。
 * ------------------------------------------------------------------ */
const ORG = {
  '@type': 'Organization',
  name: 'TRUSTEP JAPAN株式会社',
  url: 'https://trustep-japan.co.jp',
  logo: 'https://trustep-japan.co.jp/assets/images/og-image.png',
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
};

/* 求人情報の説明文。3職種と、共通の条件をひとまとめにします。
   画面に出している文章と同じものを使います（違うことを書くのは規約違反）。 */
const postingDescription = [
  `<p>${plain(posting.intro)}</p>`,
  '<p><b>募集職種（複数同時にご登録できます）</b></p>',
  '<ul>',
  ...jobs.items.map(
    (j, i) =>
      `<li><b>${plain(j.t)}</b>：${plain(j.s)}${plain(j.b)}${
        posting.perJob[i] ? `（主な内容：${plain(posting.perJob[i].skills)}）` : ''
      }</li>`
  ),
  '</ul>',
  '<p><b>募集要項</b></p>',
  '<ul>',
  ...spec.rows.map((r) => `<li>${plain(r.k)}：${plain(r.v)}</li>`),
  '</ul>',
  `<p>${plain(posting.outro)}</p>`
].join('');

const ld = [
  {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: 'AI開発エンジニア（業務委託・FDEパートナー）',
    description: postingDescription,
    identifier: {
      '@type': 'PropertyValue',
      name: 'TRUSTEP JAPAN株式会社',
      value: 'TJ-FDE-PARTNER'
    },
    datePosted: posting.datePosted,
    validThrough: posting.validThrough,
    employmentType: 'CONTRACTOR',
    hiringOrganization: ORG,
    /* 完全在宅のため、場所は「在宅勤務」として伝え、
       応募いただける地域は日本国内としています。 */
    jobLocationType: 'TELECOMMUTE',
    applicantLocationRequirements: { '@type': 'Country', name: 'JP' },
    workHours: '週1日から。曜日・時間帯はご相談に応じます。',
    occupationalCategory: posting.perJob.map((p) => p.occupationalCategory).join(' / '),
    skills: posting.perJob.map((p) => plain(p.skills)).join(' / '),
    qualifications: posting.perJob.map((p) => plain(p.qualifications)).join(' '),
    /* ★2026-12-06：experienceRequirements を外しました。
       Google Search Console から「項目『experienceRequirements』の列挙値が無効です」
       という指摘が届いたためです。この項目は文章では受け付けられず、
       { '@type': 'OccupationalExperienceRequirements', monthsOfExperience: 数字 }
       の形で「必要な経験の月数」を数字で入れる決まりになっています。
       ただし、このページの本文には「経験○年以上」という条件を書いていないため、
       数字を勝手に置くと、本文に無い条件を検索結果だけで掲げることになります
       （Google は、構造化データと本文が食い違うことを認めていません）。
       そこで、経験の要件は上の qualifications（文章）に残し、この項目は出さない形にしました。
       ★「経験1年以上」などをはっきり条件にする場合は、まず本文の募集要項に書いたうえで、
         ここに monthsOfExperience を戻してください。 */
    /* ★2026-12-06：baseSalary（報酬）は、載せないことに決めました（飛田様のご判断）。
       Google Search Console から「項目『baseSalary』がありません」という指摘が届きますが、
       これは「重大ではない問題」で、求人が検索結果に出なくなることはありません。
       この募集は報酬を案件ごとにお示しする形で、ページの本文にも
       「このページには金額を掲載していません」と書いているため、
       構造化データにだけ金額を書くことはできません（本文との食い違いになります）。
       ★指摘は今後も届き続けますが、対応は不要です。消す必要はありません。
       ★金額の幅（時給・日額など）を出す方針に変える場合は、まず本文の募集要項に書いたうえで、
         baseSalary: { '@type': 'MonetaryAmount', currency: 'JPY',
           value: { '@type': 'QuantitativeValue', minValue: 数字, maxValue: 数字, unitText: 'HOUR' } }
         の形でここに足してください。 */
    responsibilities: work.mine.items.map((x) => plain(x)).join(' / '),
    jobBenefits: hero.points.map((p) => plain(p)).join(' / '),
    industry: 'AIシステム開発・業務システム開発',
    url: meta.url
  },
  {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: meta.title,
    description: meta.description,
    url: meta.url,
    inLanguage: 'ja-JP',
    datePublished: meta.published,
    dateModified: meta.updated,
    primaryImageOfPage: 'https://trustep-japan.co.jp/assets/images/og-image.png',
    about: [
      { '@type': 'Thing', name: 'AI開発エンジニアの業務委託' },
      { '@type': 'Thing', name: 'FDE（フォワード・デプロイド・エンジニア）' },
      { '@type': 'Thing', name: '完全在宅・フルリモートの副業' }
    ],
    isPartOf: {
      '@type': 'WebSite',
      name: 'TRUSTEP JAPAN株式会社',
      url: 'https://trustep-japan.co.jp'
    },
    /* 音声での読み上げに向く部分を指定します（AI の回答でも拾われます）。 */
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: ['.hero-lead', '.oem-def-b', '.sum-lead']
    },
    publisher: ORG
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
    /* 言葉の意味を、機械が読める形で渡します。
       「FDE」は海外では色の名前としても使われているため、
       意味を渡しておかないと AI の回答で取り違えられます。 */
    '@context': 'https://schema.org',
    '@type': 'DefinedTermSet',
    name: 'この募集で使っている言葉',
    url: meta.url,
    hasDefinedTerm: definedTerms.map((t) => ({
      '@type': 'DefinedTerm',
      name: t.name,
      description: t.description,
      inDefinedTermSet: meta.url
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
 *  このページだけの見た目
 *  （表・向いている方の2段・携帯で下に出しておく帯）
 * ------------------------------------------------------------------ */
const extraCss = `
    /* ---- 表（最初の答え・募集要項） ----
       表の形は、人にも、検索にも、AI の回答にも、いちばん読み取られやすい。 */
    .tj-tbl{width:100%;border-collapse:collapse;margin:0;font-size:15px}
    .tj-tbl th,.tj-tbl td{
      text-align:left;vertical-align:top;padding:14px 16px;
      border-bottom:1px solid var(--line);
    }
    .tj-tbl th{
      width:170px;white-space:nowrap;font-weight:800;color:var(--navy);
      background:rgba(26,47,94,.04);
    }
    .tj-tbl tr:last-child th,.tj-tbl tr:last-child td{border-bottom:0}
    .tj-tbl-wrap{
      background:#fff;border:1px solid var(--line);border-radius:14px;
      overflow:hidden;box-shadow:0 6px 24px rgba(13,31,60,.05);
    }
    @media(max-width:640px){
      .tj-tbl,.tj-tbl th,.tj-tbl td{display:block;width:auto}
      .tj-tbl th{
        white-space:normal;border-bottom:0;padding:12px 14px 2px;
        background:transparent;font-size:13px;letter-spacing:.04em;
      }
      .tj-tbl td{padding:0 14px 14px}
    }

    /* ---- 募集の動画 ----
       ★表紙（poster）を付けて preload="none" にしてあるので、
         再生ボタンを押すまで動画そのものは読み込まれません。
         付け忘れると、ページを開いただけで数メガバイト流れます。
       ★名前は tje- で始めています（このページ専用の印）。
         サイト全体の見た目（industry.css）と重なると、
         向こうの指定でこちらが隠されることがあるためです。 */
    .tje-movie{
      max-width:900px;margin:30px auto 0;border-radius:14px;overflow:hidden;
      background:#0a1428;box-shadow:0 18px 48px rgba(10,20,40,.22);
    }
    .tje-movie-v{display:block;width:100%;height:auto;aspect-ratio:16/9;background:#0a1428}
    .tje-movie-note{
      max-width:900px;margin:14px auto 0;font-size:12.5px;line-height:1.9;color:var(--muted);
    }
    .tje-movie-caution{
      max-width:900px;margin:14px auto 0;padding:13px 16px;
      background:rgba(232,199,106,.12);border:1px solid rgba(232,199,106,.45);
      border-radius:10px;font-size:13.5px;line-height:1.9;color:var(--txt);
    }
    .tje-movie-caution a{color:var(--navy);font-weight:800}
    .tje-script{max-width:900px;margin:18px auto 0}
    .tje-script > summary{
      cursor:pointer;font-size:13.5px;font-weight:800;color:var(--navy);
      padding:11px 14px;background:#fff;border:1px solid var(--line);border-radius:10px;
      list-style:none;
    }
    .tje-script > summary::-webkit-details-marker{display:none}
    .tje-script > summary::before{content:'＋ ';color:var(--gold-ink)}
    .tje-script[open] > summary::before{content:'− '}
    .tje-script ul{
      margin:10px 0 0;padding:16px 18px 16px 34px;
      background:#fff;border:1px solid var(--line);border-radius:10px;
    }
    .tje-script li{margin:0 0 9px;font-size:14.4px;line-height:1.9;color:var(--txt)}
    .tje-script li:last-child{margin-bottom:0}
    @media(max-width:600px){.tje-movie{border-radius:10px;margin-top:22px}}

    /* ---- 向いている方／合わないかもしれない方 ---- */
    .fit-cols{display:grid;grid-template-columns:1fr 1fr;gap:20px}
    @media(max-width:860px){.fit-cols{grid-template-columns:1fr}}
    .fit-col{
      background:#fff;border:1px solid var(--line);border-radius:14px;padding:22px 24px;
    }
    .fit-col--bad{background:rgba(26,47,94,.03)}
    .fit-col h3{margin:0 0 12px;font-size:16px}
    .fit-col ul{margin:0;padding-left:1.15em}
    .fit-col li{margin:0 0 9px;font-size:14.6px;line-height:1.8}

    /* ---- 携帯で下に出しておく登録の帯 ----
       読み終える前でも登録できるようにするため。
       パソコンでは出さない（本文の邪魔になる）。 */
    .tj-applybar{display:none}
    @media(max-width:860px){
      .tj-applybar{
        display:flex;position:fixed;left:0;right:0;bottom:0;z-index:60;
        align-items:center;justify-content:space-between;gap:12px;
        padding:10px 14px calc(10px + env(safe-area-inset-bottom));
        background:rgba(13,31,60,.97);
        box-shadow:0 -6px 22px rgba(5,13,31,.28);
      }
      .tj-applybar span{color:#eaf0f8;font-size:13px;font-weight:700;line-height:1.5}
      .tj-applybar a{
        flex:0 0 auto;background:var(--gold-glow);color:var(--navy-deep);
        font-weight:900;font-size:14px;text-decoration:none;
        padding:11px 18px;border-radius:9px;white-space:nowrap;
      }
      body{padding-bottom:70px}
    }`;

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
          <a class="btn btn--ghost" href="#spec">募集要項を見る</a>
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

/* 2. 最初の答え（明るい節）
      ★AI検索は、ページの前のほうにある短い答えを探して引用する。
        人にとっても「結局どんな募集か」が最初に分かる。 */
const secSummary = () => `
  <section class="sec sec--light" id="summary">
    <div class="wrap wrap--narrow">
      <p class="eyebrow">Summary</p>
      <h2>${esc(summary.h)}</h2>
      <p class="lead sum-lead">${esc(summary.lead)}</p>
      <div class="tj-tbl-wrap">
        <table class="tj-tbl">
          <tbody>
${summary.rows
  .map((r) => `            <tr><th scope="row">${esc(r.k)}</th><td>${esc(r.v)}</td></tr>`)
  .join('\n')}
          </tbody>
        </table>
      </div>
      <div class="sec-cta">
        ${applyBtn(hero.cta, 'navy')}
      </div>
    </div>
  </section>`;

/* 2b. 募集の動画（2026-12-04 追加）
      ★ページの前のほうに置いています。
        読む前に「どんな仕事か」が1本で伝わるためです。
      ★動画と表紙が無いときは、下の自己検査で書き出しが止まります。 */
const secMovie = () => `
  <section class="sec" id="movie">
    <div class="wrap wrap--narrow">
      <p class="eyebrow">Movie</p>
      <h2>${esc(movie.h2)}</h2>
      <p class="lead">${esc(movie.lead)}</p>
      <div class="tje-movie">
        <video
          class="tje-movie-v"
          poster="${esc(movie.poster)}"
          width="${movie.width}"
          height="${movie.height}"
          controls
          playsinline
          preload="none"
          aria-label="${esc(movie.alt)}">
          <source src="${esc(movie.src)}" type="video/mp4">
          お使いの環境では動画を再生できません。<a href="${esc(movie.src)}">動画ファイルを直接開く</a>
        </video>
      </div>
      <p class="tje-movie-note">${esc(movie.note)}</p>
${movie.caution ? `      <p class="tje-movie-caution">※ ${raw(movie.caution)}</p>` : ''}
      <details class="tje-script">
        <summary>${esc(movie.transcriptH)}</summary>
        <ul>
${movie.transcript.map((t) => `          <li>${esc(t)}</li>`).join('\n')}
        </ul>
      </details>
    </div>
  </section>`;

/* 3. どういう形か（白い節） */
const secWhat = () => `
  <section class="sec" id="what">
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

/* 4. FDEとは（明るい節）
      ★「FDE とは」で探している方の入口。言葉の説明がないと離れてしまう。 */
const secWhatIsFde = () => `
  <section class="sec sec--light" id="about-fde">
    <div class="wrap">
      <p class="eyebrow">What is FDE</p>
      <h2>${esc(whatIsFde.h2)}</h2>
      <p class="lead">${esc(whatIsFde.lead)}</p>
      <div class="grid grid-3">
${whatIsFde.blocks
  .map(
    (b) => `        <div class="card">
          <h3>${esc(b.t)}</h3>
          <p>${esc(b.b)}</p>
        </div>`
  )
  .join('\n')}
      </div>
    </div>
  </section>`;

/* 5. 募集職種（白い節） */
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

/* 6. 募集要項の表（明るい節） */
const secSpec = () => `
  <section class="sec sec--light" id="spec">
    <div class="wrap wrap--narrow">
      <p class="eyebrow">Requirements</p>
      <h2>${esc(spec.h2)}</h2>
      <p class="lead">${esc(spec.lead)}</p>
      <div class="tj-tbl-wrap">
        <table class="tj-tbl">
          <tbody>
${spec.rows
  .map((r) => `            <tr><th scope="row">${esc(r.k)}</th><td>${esc(r.v)}</td></tr>`)
  .join('\n')}
          </tbody>
        </table>
      </div>
    </div>
  </section>`;

/* 7. 役割の分かれ目（濃紺の節） */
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

/* 8. 働き方と手間（白い節） */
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

/* 9. 向いている方（明るい節） */
const secFit = () => `
  <section class="sec sec--light" id="fit">
    <div class="wrap wrap--narrow">
      <p class="eyebrow">Fit</p>
      <h2>${esc(fit.h2)}</h2>
      <p class="lead">${esc(fit.lead)}</p>
      <div class="fit-cols">
        <div class="fit-col">
          <h3>${esc(fit.good.t)}</h3>
          <ul>
${fit.good.items.map((x) => `            <li>${esc(x)}</li>`).join('\n')}
          </ul>
        </div>
        <div class="fit-col fit-col--bad">
          <h3>${esc(fit.bad.t)}</h3>
          <ul>
${fit.bad.items.map((x) => `            <li>${esc(x)}</li>`).join('\n')}
          </ul>
        </div>
      </div>
    </div>
  </section>`;

/* 10. 流れ（白い節） */
const secFlow = () => `
  <section class="sec" id="flow">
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

/* 11. よくあるご質問（明るい節） */
const secFaq = () => `
  <section class="sec sec--light" id="faq">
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

/* 12. あわせてご覧いただくページ（白い節） */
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

/* 13. ご登録（濃紺の節） */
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

/* 13.5 相談の受け口（2026-12-06 追加）
 *
 *   ★なぜ要るか
 *     このページでできることは「登録する」か「帰る」かの二択でした。
 *     ご登録にはパスワードの作成と20文字以上の自己紹介が要ります。
 *     「業務委託に少し興味がある」という方が、そこまでやらずに帰られます。
 *     まだ決めきれない方の行き先として、相談だけの受け口を置きます。
 *
 *   ★2026-12-04 に、できあがったHTMLへ直接書き足して公開しました。
 *     その後この生成元を動かした別の作業で、まるごと消えました。
 *     このファイルの先頭に「手で直さないこと」と書いてあるとおりです。
 *     同じことが起きないよう、ここ（生成元）に置きます。
 *
 *   ★見た目は /assets/css/industry.css の .tjf-*、
 *     送信の処理と完了画面は /assets/js/lead-form.js が受け持ちます。
 *     送信先の区分 fde-engineer は send-mail.php に登録済みです。
 */
const secSoudan = () => `
  <section class="tjf-sec" id="soudan">
    <div class="tjf-in">
      <div class="tjf-pitch">
        <p class="eyebrow eyebrow--gold">Contact</p>
        <h2>登録の前に、聞くだけでも構いません</h2>
        <p>ご登録にはパスワードの作成と簡単な自己紹介が要ります。その前に条件だけ知りたい、いまの経験で合うのか確かめたい、という方はこちらからどうぞ。</p>
        <ul>
          <li>ご相談だけで、登録をお願いすることはありません</li>
          <li>費用は一切かかりません</li>
          <li>ご返信は原則1営業日以内です</li>
          <li>合わないと判断した場合は、その理由をお伝えします</li>
        </ul>
        <div class="tjf-contact-alt">
          <p style="margin:0 0 4px;">お急ぎの方はお電話ください</p>
          <a class="tjf-tel-big" href="tel:0368695250">03-6869-5250</a>
          <p style="margin:0;">平日 9:00〜18:00　／　メール: <a href="mailto:info@trustep-japan.co.jp">info@trustep-japan.co.jp</a></p>
        </div>
      </div>

      <div data-tj-formbox>
        <div class="tjf-box">
          <h3 class="tjf-box-head">業務委託（FDEパートナー）のご相談</h3>
          <p class="tjf-box-sub">入力は<b>約30秒</b>。必須はお名前とメールアドレスだけです。このままこの画面で送信いただけます。</p>

          <form id="tjf_fde_engineer" data-tj-form action="/send-mail.php" method="POST" novalidate>
            <input type="hidden" name="topic" value="fde-engineer">
            <input type="hidden" name="source" value="lp/fde-engineer-lp">
            <input type="hidden" name="page" value="">
            <input type="hidden" name="referrer" value="">
            <div class="tjf-honey"><label>この欄は入力しないでください<input type="text" name="_honey" tabindex="-1" autocomplete="off"></label></div>

            <p style="font-size:12.8px;font-weight:700;margin:0 0 9px;">ご関心のあること<span class="tjf-opt">任意・複数選べます</span></p>
            <div class="tjf-chips">
              <button type="button" data-tj-chip="報酬の決まり方を知りたい" aria-pressed="false">報酬の決まり方を知りたい</button>
              <button type="button" data-tj-chip="いまの経験で合うか知りたい" aria-pressed="false">いまの経験で合うか知りたい</button>
              <button type="button" data-tj-chip="どんな案件があるか知りたい" aria-pressed="false">どんな案件があるか知りたい</button>
              <button type="button" data-tj-chip="副業として始められるか" aria-pressed="false">副業として始められるか</button>
              <button type="button" data-tj-chip="まず話を聞きたい" aria-pressed="false">まず話を聞きたい</button>
            </div>

            <div class="tjf-row">
              <div class="tjf-field" data-tj-field>
                <label for="tjf_fde_engineer-name">お名前<span class="tjf-req">必須</span></label>
                <input type="text" id="tjf_fde_engineer-name" name="name" autocomplete="name" placeholder="山田 太郎">
              </div>
              <div class="tjf-field" data-tj-field>
                <label for="tjf_fde_engineer-email">メールアドレス<span class="tjf-req">必須</span></label>
                <input type="email" id="tjf_fde_engineer-email" name="email" autocomplete="email" placeholder="you@example.com">
              </div>
            </div>

            <div class="tjf-field" data-tj-field>
              <label for="tjf_fde_engineer-message">ご質問・いまのご状況<span class="tjf-opt">任意</span></label>
              <textarea id="tjf_fde_engineer-message" name="message" placeholder="例）いま会社員で、週末だけ動けます。業務システムの開発は3年ほどですが、AIを使った開発は独学です。この経験で合うでしょうか。"></textarea>
              <p class="tjf-hint">一行でも構いません。「まず話を聞きたい」だけでも送信いただけます。</p>
            </div>

            <button type="submit" class="tjf-submit">送信する</button>
            <p class="tjf-note">送信いただいた内容は、ご相談への回答にのみ使用します。<a href="/privacy-policy.html">プライバシーポリシー</a></p>
          </form>
        </div>
      </div>
    </div>
  </section>`;

/* 14. 携帯で下に出しておく登録の帯 */
const secSticky = () => `
  <div class="tj-applybar" role="complementary" aria-label="ご登録のご案内">
    <span>${esc(apply.stickyLabel)}</span>
    <a href="${esc(APPLY_HREF)}">${esc(apply.stickyCta)}</a>
  </div>`;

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
   ★同じ内容の文字だけの版（fde-engineer-lp.md）も、同時に書き出しています。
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
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
<link rel="canonical" href="${meta.url}" />
<!-- AI が読み取るための、同じ内容の文字だけの版 -->
<link rel="alternate" type="text/markdown" href="/fde-engineer-lp.md" title="AI開発エンジニアの業務委託募集（文字だけの版）" />
<meta name="author" content="TRUSTEP JAPAN株式会社" />
<meta name="theme-color" content="#0d1f3c" />
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%230d1f3c'/%3E%3Cpath d='M16 20 L48 20 M16 32 L38 32 M16 44 L30 44' stroke='%23e8c76a' stroke-width='4' stroke-linecap='round'/%3E%3Ccircle cx='46' cy='44' r='6' fill='none' stroke='%23e8c76a' stroke-width='3'/%3E%3C/svg%3E" />
<link rel="apple-touch-icon" href="/assets/images/apple-touch-icon.png" />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="TRUSTEP JAPAN株式会社" />
<meta property="og:title" content="${esc(meta.title)}" />
<meta property="og:description" content="${esc(meta.description)}" />
<meta property="og:url" content="${meta.url}" />
<meta property="og:image" content="https://trustep-japan.co.jp/assets/images/og-image.png" />
<meta property="og:image:alt" content="TRUSTEP JAPAN株式会社 AI開発エンジニアの業務委託募集" />
<meta property="og:locale" content="ja_JP" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${esc(meta.title)}" />
<meta name="twitter:description" content="${esc(meta.description)}" />
<meta name="twitter:image" content="https://trustep-japan.co.jp/assets/images/og-image.png" />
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
    /* ================================================================
       ここから、このページだけの見た目（tools/build-fde-engineer-lp.mjs）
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
        <li><a href="/recruit.html">採用情報</a></li>
        <li aria-hidden="true">/</li>
        <li><span aria-current="page">${esc(meta.crumb)}</span></li>
      </ol>
    </div>
  </nav>

${secHero()}
${secSummary()}
${secMovie()}
${secWhat()}
${secWhatIsFde()}
${secJobs()}
${secSpec()}
${secWork()}
${secCond()}
${secFit()}
${secFlow()}
${secFaq()}
${secRead()}
${secApply()}
${secSoudan()}
${secSticky()}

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
<!-- ★2026-12-06 追加：相談フォームの送信と完了画面を受け持つ共通の処理。
     これが無いと、送信ボタンで画面が送信先の生の応答へ飛んでしまいます
     （実際に 2026-12-06 の確認でそうなりました）。
     読み直しの印は node tools/bust-asset-cache.mjs が付け直します。 -->
<script src="/assets/js/lead-form.js" defer></script>
</body>
</html>
`;

/* ------------------------------------------------------------------ *
 *  AI が読み取るための、同じ内容の文字だけの版（.md）
 *
 *  ★なぜ作るか
 *    AI の読み取りは、飾りの多い HTML だと中身を取りこぼすことがあります。
 *    同じ文章を、見出しと表と箇条書きだけの形でも置いておくと、
 *    引用されるときに内容が崩れません。
 *  ★HTML と同じ文章から作っているので、片方だけ古くなることはありません。
 * ------------------------------------------------------------------ */
const md = `<!-- このファイルは自動生成です。直すときは tools/fde-engineer-lp-data.mjs を直して
     node tools/build-fde-engineer-lp.mjs を実行してください。 -->

# ${plain(meta.title)}

> ${plain(meta.description)}

- 募集している会社: TRUSTEP JAPAN株式会社（東京都千代田区九段南1-5-6 りそな九段ビル5F ／ 茨城営業所：茨城県龍ケ崎市）
- このページの住所: ${meta.url}
- ご登録の入口: ${meta.url.replace(/fde-engineer-lp\.html$/, '')}${APPLY_HREF.replace(/^\//, '')}
- 掲載の開始: ${posting.datePosted} ／ 掲載の終わり: ${posting.validThrough}
- 最終更新: ${meta.updated}

## ${plain(summary.h)}

${plain(summary.lead)}

| 項目 | 内容 |
|---|---|
${summary.rows.map((r) => `| ${plain(r.k)} | ${plain(r.v)} |`).join('\n')}

## ${plain(movie.h2)}

${plain(movie.lead)}

- 動画: ${meta.url.replace(/fde-engineer-lp\.html$/, '')}${movie.src.replace(/^\//, '').replace(/\?.*$/, '')}（約${movie.seconds}秒・音声あり）
${movie.caution ? `- ご注意: ${plain(movie.caution)}\n` : ''}
### ${plain(movie.transcriptH)}

${movie.transcript.map((t) => `- ${plain(t)}`).join('\n')}

## ${plain(def.h)}

${plain(def.b)}

## ${plain(whatIsFde.h2)}

${whatIsFde.blocks.map((b) => `### ${plain(b.t)}\n\n${plain(b.b)}`).join('\n\n')}

## ${plain(jobs.h2)}

${plain(jobs.lead)}

${jobs.items
  .map(
    (j, i) =>
      `### ${plain(j.t)}\n\n${plain(j.s)}\n\n${plain(j.b)}\n\n- 主な内容: ${plain(
        posting.perJob[i]?.skills ?? ''
      )}\n- 求めるご経験: ${plain(posting.perJob[i]?.experience ?? '')}`
  )
  .join('\n\n')}

## ${plain(spec.h2)}

| 項目 | 内容 |
|---|---|
${spec.rows.map((r) => `| ${plain(r.k)} | ${plain(r.v)} |`).join('\n')}

## ${plain(work.h2)}

${plain(work.lead)}

### ${plain(work.mine.t)}

${work.mine.items.map((x) => `- ${plain(x)}`).join('\n')}

### ${plain(work.ours.t)}

${work.ours.items.map((x) => `- ${plain(x)}`).join('\n')}

${plain(work.note)}

## ${plain(cond.h2)}

${cond.items.map((i) => `### ${plain(i.t)}\n\n${plain(i.b)}`).join('\n\n')}

## ${plain(fit.h2)}

### ${plain(fit.good.t)}

${fit.good.items.map((x) => `- ${plain(x)}`).join('\n')}

### ${plain(fit.bad.t)}

${fit.bad.items.map((x) => `- ${plain(x)}`).join('\n')}

## ${plain(flow.h2)}

${flow.steps
  .map((s) => `${plain(s.n)}. **${plain(s.t)}**（${plain(s.when)}）— ${plain(s.b)}`)
  .join('\n')}

## よくあるご質問

${faq.map((f) => `### ${plain(f.q)}\n\n${plain(f.a)}`).join('\n\n')}

## あわせてご覧いただくページ

${read.items
  .map((x) => `- [${plain(x.t)}](https://trustep-japan.co.jp${x.href}) — ${plain(x.b)}`)
  .join('\n')}

---

本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
Generated with SoloptiLinkAI (c) SoloptiLink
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
const MONEY = /\d+\s*万円|\d+\s*円|\d{1,3}\s*[%％]/g;
const moneyWords = visible.match(MONEY);
if (moneyWords) problems.push(`報酬の金額が出ています: ${[...new Set(moneyWords)].join(' / ')}`);
const moneyMd = md.replace(/<!--[\s\S]*?-->/g, ' ').match(MONEY);
if (moneyMd) problems.push(`文字だけの版に金額が出ています: ${[...new Set(moneyMd)].join(' / ')}`);

const count = (re) => (html.match(re) || []).length;
if (count(/<h1[\s>]/g) !== 1) problems.push(`h1が${count(/<h1[\s>]/g)}個あります（1個にすること）`);

/* ★ご登録の入口が消えていないか。
     ここが0になると、読んだ方が応募できないページになる。 */
const applyLinks = count(new RegExp(`href="${APPLY_HREF.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`, 'g'));
if (applyLinks < 4) problems.push(`応募ボタンが${applyLinks}か所しかありません（4か所以上にすること）`);

/* ★募集の動画が、本当にあるか（2026-12-04 追加）
     ここで止める理由:
       動画の節だけが残って、動画のファイルが消えている状態を公開すると、
       読んだ方には「再生できない黒い箱」が出るだけになります。
       消えたことに、こちらは気づけません。だから書き出しの時点で止めます。
     止まったときは、assets/videos/ と assets/images/demo/ に
     ファイルが置かれているかを確かめてください。 */
const movieFiles = [
  ['動画', movie.src],
  ['動画の表紙', movie.poster]
];
for (const [label, href] of movieFiles) {
  const rel = href.replace(/^\//, '').replace(/\?.*$/, '');
  let ok = false;
  try { ok = statSync(join(ROOT, rel)).isFile(); } catch { ok = false; }
  if (!ok) problems.push(`${label}のファイルがありません: /${rel}`);
}
if (!/<section class="sec" id="movie">/.test(html)) {
  problems.push('募集の動画の節が入っていません（${secMovie()} が外れていないか確かめてください）');
}
if (!html.includes(`<source src="${movie.src}"`)) {
  problems.push('動画の場所がページに書き込まれていません');
}
if (!/preload="none"/.test(html)) {
  problems.push('動画が preload="none" になっていません（開いただけで動画が流れ、ページが重くなります）');
}
if (!html.includes(movie.poster)) {
  problems.push('動画の表紙（poster）がページに入っていません');
}
/* ★表紙の画像には ?v= を付けること。
     画像と動画は、サイトの仕組みでは読み直しの印が付きません。
     付けないと、前に見た方の画面には古い表紙が出たままになります。 */
if (!/\?v=/.test(movie.poster)) {
  problems.push('動画の表紙に ?v= が付いていません（差し替えても、前に見た方には古いまま出ます）');
}
/* ★動画の大きさ。重いまま公開すると、携帯で開けません。 */
try {
  const mb = statSync(join(ROOT, movie.src.replace(/^\//, ''))).size / 1024 / 1024;
  if (mb > 15) {
    problems.push(`動画が${mb.toFixed(1)}MBあります（15MBまで。ffmpeg で書き出し直してください）`);
  }
} catch { /* ファイルが無いことは、上の検査で止まります */ }

/* ★提供元の会社名が入った住所を、このページに書いていないか。
     それを消すために作ったページなので、混ざったら止める。 */
if (/vercel\.app/.test(html)) {
  problems.push('vercel.app の住所がページに入っています（fde-entry.html 経由にすること）');
}
if (/vercel\.app/.test(md)) {
  problems.push('vercel.app の住所が文字だけの版に入っています');
}

/* ★検索の求人枠に出すための検査。
     求人情報が抜けると、求人としては一切表示されなくなる。 */
const jp = ld.find((x) => x['@type'] === 'JobPosting');
if (!jp) {
  problems.push('求人情報（JobPosting）が入っていません');
} else {
  for (const key of [
    'title',
    'description',
    'datePosted',
    'validThrough',
    'employmentType',
    'hiringOrganization',
    'jobLocationType',
    'applicantLocationRequirements'
  ]) {
    if (!jp[key]) problems.push(`求人情報に ${key} がありません`);
  }
  /* ★掲載の終わりの日が過ぎていないか。
       過ぎた求人は検索の求人枠から外れる。日付を先へ延ばして作り直すこと。 */
  const today = new Date().toISOString().slice(0, 10);
  if (jp.validThrough <= today) {
    problems.push(
      `求人の掲載の終わりの日（${jp.validThrough}）が過ぎています。` +
        'tools/fde-engineer-lp-data.mjs の posting.validThrough を先の日付に直してください'
    );
  }
  if (jp.datePosted > today) {
    problems.push(`求人の掲載の開始日（${jp.datePosted}）が未来になっています`);
  }
  if (jp.datePosted >= jp.validThrough) {
    problems.push('求人の掲載の開始日が、終わりの日と同じか後になっています');
  }
}
if (!ld.some((x) => x['@type'] === 'FAQPage')) problems.push('よくあるご質問の情報が入っていません');
if (!ld.some((x) => x['@type'] === 'BreadcrumbList')) problems.push('パンくずの情報が入っていません');

/* ★検索結果で切れない長さか（切れると、何のページか伝わらない） */
if (meta.title.length > 70) problems.push(`見出しが${meta.title.length}文字で長すぎます（70文字まで）`);
if (meta.description.length < 80) {
  problems.push(`説明文が${meta.description.length}文字で短すぎます（80文字以上にすること）`);
}

/* 見た目が本当に入ったか（読み出しに失敗して空のまま出さないため） */
if (!/--navy-deep:/.test(html)) problems.push('fde-lp.html の色づかいが入っていません');
if (!/@keyframes tjShine/.test(html)) problems.push('fde-lp.html の動きの指定が入っていません');
if (!/@keyframes aiFlow/.test(html)) problems.push('共通の動きの指定が入っていません');
if (!/class="tj-applybar"/.test(html)) problems.push('携帯で下に出しておく登録の帯が入っていません');
if (!/rel="alternate" type="text\/markdown"/.test(html)) {
  problems.push('文字だけの版への案内（rel=alternate）が入っていません');
}

/* ページ内リンクの先があるか */
for (const a of [...new Set([...html.matchAll(/href="(#[a-z][a-z0-9-]*)"/g)].map((m) => m[1]))]) {
  if (!html.includes(`id="${a.slice(1)}"`)) problems.push(`ページ内リンクの先がありません: ${a}`);
}

/* ★サイトの中へのリンクが、実際にこのサイトにあるか。
     ご登録の入口（fde-entry.html）も、ここで一緒に確かめている。
     この作り直しで一緒に書き出すファイルは、まだ無くてもよい。 */
for (const h of [...new Set([...html.matchAll(/href="(\/[^"#?]*)"/g)].map((m) => m[1]))]) {
  if (WILL_WRITE.has(h)) continue;
  const rel = h.replace(/^\//, '');
  const cand = h.endsWith('/') ? join(ROOT, rel, 'index.html') : join(ROOT, rel);
  let ok = false;
  try { ok = statSync(cand).isFile(); } catch { ok = false; }
  if (!ok) problems.push(`リンク先がこのサイトにありません: ${h}`);
}

try { JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]); }
catch (e) { problems.push('検索エンジン向けの情報が壊れています: ' + e.message); }

for (const tag of ['section', 'div', 'ul', 'ol', 'table', 'form', 'details', 'tbody', 'tr']) {
  const o = count(new RegExp(`<${tag}[\\s>]`, 'g'));
  const c = count(new RegExp(`</${tag}>`, 'g'));
  if (o !== c) problems.push(`<${tag}> の開き${o}と閉じ${c}が合いません`);
}
if (!/name="description"/.test(html)) problems.push('説明文がありません');

/* ★このページだけで使う見た目の名前が、サイト全体の見た目（industry.css）の
     名前とぶつかっていないか。
     ぶつかると、向こうの指定でこちらの部品が隠されることがあります。
     実際に tj-applybar という名前が重なり、携帯の登録の帯が画面の外へ
     押し出されました（2026-12-01 に気づいて tj-applybar へ変更）。 */
const OWN_CLASSES = [
  'tj-applybar',
  'tj-tbl',
  'tj-tbl-wrap',
  'fit-cols',
  'fit-col',
  'tje-movie',
  'tje-movie-v',
  'tje-movie-note',
  'tje-movie-caution',
  'tje-script'
];
try {
  const siteCss = readFileSync(join(ROOT, 'assets', 'css', 'industry.css'), 'utf8');
  for (const c of OWN_CLASSES) {
    if (new RegExp(`\\.${c}[\\s,{:.\\[]`).test(siteCss)) {
      problems.push(
        `見た目の名前「${c}」が、サイト全体の見た目（assets/css/industry.css）と重なっています。` +
          'このページ専用の名前に変えてください（重なると、向こうの指定で隠されます）'
      );
    }
  }
} catch { /* industry.css が読めないときは、この検査はしない */ }

/* ★狙った言葉が置かれているか（サイト全体の台帳と同じ決まり）。
     題名・説明文・中見出し・よくあるご質問の問い・言葉の定義のどれかが
     欠けていたら、ここで止まります。 */
for (const p of checkOnPage(html, 'fde-engineer-lp.html')) problems.push(p);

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
writeFileSync(OUT_MD, md, 'utf8');

const kb = Math.round(Buffer.byteLength(html, 'utf8') / 1024);
const kbMd = Math.round(Buffer.byteLength(md, 'utf8') / 1024);
console.log('');
console.log(`  ページの大きさ : ${kb}KB（文字だけの版 ${kbMd}KB）`);
console.log(`  見出し         : h1 ${count(/<h1[\s>]/g)}件 / h2 ${count(/<h2[\s>]/g)}件 / h3 ${count(/<h3[\s>]/g)}件`);
console.log(`  応募ボタン     : ${applyLinks}か所（すべて ${APPLY_HREF}）`);
console.log(`  濃紺の節       : ${count(/class="sec sec--dark"/g)}か所 / 明るい節 ${count(/class="sec sec--light"/g)}か所`);
console.log(`  募集職種       : ${jobs.items.length}職種`);
console.log(`  募集要項の表   : ${spec.rows.length}行（最初の答えの表 ${summary.rows.length}行）`);
console.log(`  よくある質問   : ${faq.length}問`);
console.log(`  求人の掲載期間 : ${posting.datePosted} 〜 ${posting.validThrough}`);
console.log(`  見た目         : fde-lp.html ＋ tools/lp-shared.mjs ＋ このページ専用`);
console.log(`  構造化データ   : ${ld.map((x) => x['@type']).join(' / ')}`);
console.log('');
console.log('  自己検査: 問題なし');
console.log('');
console.log('  書き出しました: fde-engineer-lp.html ／ fde-engineer-lp.md');
