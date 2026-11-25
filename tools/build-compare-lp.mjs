/**
 * ============================================================================
 *  TRUSTEP JAPAN - 当社と組む3つの形の選び方（比べるページ）を組み立てる
 *  (tools/build-compare-lp.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  何をするか:
 *    tools/compare-data.mjs の中身から fde-compare.html を書き出します。
 *
 *  ★見た目について
 *    AIシステム開発（fde-lp.html）／TRUSTEP GROW（grow/）／
 *    OEM提供（fde-oem-lp.html）／紹介代理店（fde-partner-lp.html）と
 *    同じ見た目・同じ動きにしています。
 *    色づかいと動きは fde-lp.html から読み出し、
 *    共通の部分は tools/lp-shared.mjs にまとめてあります。
 *
 *  使い方:
 *    node tools/build-compare-lp.mjs
 *
 *  ★書き出したあと、自分で検査します（問題があれば書き出さずに止まります）
 *    ・紹介料の率や金額が混ざっていないか（御社のご指示で出さない約束）
 *    ・診断の行き先が3つとも、実在するページを指しているか
 *    ・比較表の列数がどの行も同じか（ずれると表が崩れます）
 *    ・h1が1つか／相談ボタンの飛び先がそろっているか
 *    ・ページの外へのリンク先が、実際にこのサイトにあるか
 *    ・検索エンジン向けの情報が壊れていないか
 *    ・タグの開きと閉じが合っているか
 * ============================================================================
 */

import { writeFileSync, readFileSync, copyFileSync, existsSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';
import { meta, hero, facts, forms, quiz, table, same, flow, faq, read, form } from './compare-data.mjs';
import { themeCss, aiNet, sharedCss, revealScript } from './lp-shared.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'fde-compare.html');
const FORM_ID = 'apply';
const TOPIC = 'compare'; /* send-mail.php のご相談区分 */
const THEME = themeCss();

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/* 文章中の <b> <br> <em> だけは残したいので、そのまま通す用 */
const raw = (s) => String(s);

/* ------------------------------------------------------------------ *
 *  検索エンジンとAI検索に渡す情報
 *  ★このページは「違いを知りたい」という調べ方で来られます。
 *    AI検索（ChatGPT・Perplexity・Googleのaiによる概要 など）が
 *    そのまま引用できるよう、FAQ と ItemList で3つの形を機械が読める形にします。
 *    紹介料の率や金額は載せない約束なので、料金の項目は入れていません。
 * ------------------------------------------------------------------ */
const ld = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: meta.title,
    description: meta.description,
    url: meta.url,
    inLanguage: 'ja',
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
  {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: '当社と組む3つの形',
    description: 'TRUSTEP JAPANとAIシステム開発で組んでいただく3つの形です。どの形でも開発するのは当社です。',
    numberOfItems: forms.items.length,
    itemListElement: forms.items.map((f, n) => ({
      '@type': 'ListItem',
      position: n + 1,
      name: f.tag,
      description: f.b,
      url: 'https://trustep-japan.co.jp' + f.href
    }))
  },
  {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'AIシステム開発のパートナー制度（加盟・OEM提供・紹介代理店）',
    serviceType: 'フランチャイズ加盟・OEM供給・紹介代理店',
    description:
      'TRUSTEP JAPAN株式会社とAIシステム開発で組んでいただく形は3つあります。TRUSTEP GROW加盟は本部の仕組みを使って自分の事業として営む形、OEM提供は御社の名前のまま開発だけを当社が引き受ける形、紹介代理店はお客様を当社に引き合わせていただくだけの形です。いずれも技術者の採用は不要で、設計・開発・納品後の保守は当社が行います。',
    provider: {
      '@type': 'Organization',
      name: 'TRUSTEP JAPAN株式会社',
      url: 'https://trustep-japan.co.jp'
    },
    areaServed: { '@type': 'Country', name: '日本' },
    audience: {
      '@type': 'BusinessAudience',
      name: '一人社長・小規模事業者、ITベンダー・販売店、広告・印刷・Web制作会社、士業、保険・金融の営業、経営コンサルタント'
    },
    url: meta.url,
    termsOfService: 'https://trustep-japan.co.jp/privacy-policy.html'
  },
  {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: '3つの形から、自社に合う形を決めるまで',
    description: '加盟・OEM提供・紹介代理店のどれが合うかを決め、お取引を始めるまでの手順です。',
    totalTime: 'P14D',
    step: flow.steps.map((s, n) => ({
      '@type': 'HowToStep',
      position: n + 1,
      name: s.t,
      text: s.b
    }))
  }
];

/* ================================================================== *
 *  このページだけの見た目
 * ================================================================== */
const cmpCss = `
    /* ---- 3つの形を並べる札 ---- */
    .cw-forms{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin:0}
    .cw-form{
      position:relative;display:flex;flex-direction:column;
      background:#fff;border:1px solid var(--line);border-top:4px solid var(--navy);
      border-radius:16px;padding:26px 24px 22px;box-shadow:0 2px 14px rgba(13,31,60,.05);
      transition:transform .26s cubic-bezier(.22,1,.36,1),box-shadow .26s,border-color .26s;
    }
    .cw-form:nth-child(2){border-top-color:var(--gold-ink)}
    .cw-form:nth-child(3){border-top-color:#6d8fb5}
    .cw-form:hover{transform:translateY(-4px);box-shadow:0 18px 40px rgba(13,31,60,.12)}
    .cw-tag{
      display:inline-block;align-self:flex-start;margin-bottom:13px;
      font-size:11px;font-weight:900;letter-spacing:.1em;color:#fff;background:var(--navy);
      border-radius:999px;padding:5px 13px;
    }
    .cw-form:nth-child(2) .cw-tag{background:var(--gold-ink)}
    .cw-form:nth-child(3) .cw-tag{background:#4e6d92}
    .cw-form h3{margin:0 0 11px;font-size:17.5px;font-weight:900;color:var(--navy-deep);line-height:1.55}
    .cw-form > p{margin:0 0 16px;font-size:14.2px;line-height:1.92;color:var(--txt)}
    .cw-pts{list-style:none;margin:0 0 18px;padding:0;display:grid;gap:7px}
    .cw-pts li{
      position:relative;padding-left:21px;font-size:13.2px;line-height:1.72;color:var(--muted);
    }
    .cw-pts li::before{
      content:'';position:absolute;left:0;top:8px;width:9px;height:9px;border-radius:50%;
      background:rgba(26,47,94,.16);
    }
    .cw-form:nth-child(2) .cw-pts li::before{background:rgba(184,150,62,.3)}
    .cw-go{
      margin-top:auto;font-size:14px;font-weight:800;color:var(--navy);
      text-decoration:underline;text-underline-offset:5px;
    }
    .cw-go:hover{color:var(--gold-ink)}

    /* ---- 診断の箱（濃紺の上）----
       ★土台の .qz* は fde-lp.html 側の指定をそのまま使っています。
         ここは、3つから選ぶこのページの分だけ。 */
    .qz-opts--2{grid-template-columns:repeat(2,1fr)}
    .qz-go{
      display:inline-block;margin-top:2px;font-size:13.6px;font-weight:700;
      color:var(--gold-glow);text-decoration:underline;text-underline-offset:5px;
    }
    .qz-go:hover{color:#fff}
    /* 進み具合の帯 */
    .qz-bar{height:4px;border-radius:999px;background:rgba(234,240,248,.16);margin:0 0 20px;overflow:hidden}
    .qz-bar i{
      display:block;height:100%;width:33.3%;border-radius:999px;
      background:linear-gradient(90deg,var(--gold),var(--gold-glow));
      transition:width .35s cubic-bezier(.22,1,.36,1);
    }

    /* ---- どれを選んでも変わらないこと ---- */
    .cw-same{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
    .cw-same li{
      background:#fff;border:1px solid var(--line);border-left:4px solid var(--gold-ink);
      border-radius:0 14px 14px 0;padding:21px 22px;box-shadow:0 2px 12px rgba(13,31,60,.04);
    }
    .cw-same b{display:block;margin-bottom:7px;font-size:15.2px;font-weight:900;color:var(--navy-deep);line-height:1.55}
    .cw-same span{display:block;font-size:13.6px;line-height:1.88;color:var(--txt)}

    /* ---- 比べる表の、おすすめの列をほのかに光らせる ---- */
    .cmp--4 thead th.hl{position:relative}

    /* ---- 狭い画面 ---- */
    @media (max-width:980px){
      .cw-forms{grid-template-columns:1fr}
      .cw-same{grid-template-columns:1fr}
    }
    @media (max-width:640px){
      .qz-opts--2{grid-template-columns:1fr}
    }
    @media (prefers-reduced-motion:reduce){
      .cw-form:hover{transform:none}
      .qz-bar i{transition:none}
    }`;

/* ================================================================== *
 *  各区画
 * ================================================================== */

/* 1. ファーストビュー */
const secHero = () => `
  <section class="hero" id="top">
    <div class="wrap hero-in hero-in--2col">
      <div class="hero-txt">
        <p class="eyebrow">${esc(hero.eyebrow)}</p>
        <p class="ai-chip"><i aria-hidden="true"></i>${esc(hero.chip)}</p>
        <h1>${raw(hero.h1)}</h1>
        <p class="hero-sub">${esc(hero.sub)}</p>
        <p class="hero-lead">${esc(hero.lead)}</p>

        <ul class="hero-pts">
${hero.points.map((p) => `          <li><span>${raw(p)}</span></li>`).join('\n')}
        </ul>

        <div class="hero-cta">
          <a class="btn btn--gold" href="#which" data-tj-jump>30秒で診断する<span class="ar">→</span></a>
          <a class="btn btn--ghost" href="#${FORM_ID}" data-tj-jump>${esc(hero.cta)}</a>
        </div>
        <p class="hero-note">${esc(hero.note)}</p>
      </div>

      <div class="hero-panel">
        <p class="hero-panel-h"><i aria-hidden="true"></i>どの形でも、つくるのは当社です</p>
${aiNet()}
        <ul class="hero-panel-facts">
${facts.map((f) => `          <li><b>${esc(f.v)}</b><span>${esc(f.t)}</span></li>`).join('\n')}
        </ul>
      </div>
    </div>
  </section>`;

/* 2. 3つの形（明るい節） */
const secForms = () => `
  <section class="sec sec--light" id="forms">
    <div class="wrap">
      <p class="eyebrow">${esc(forms.eyebrow)}</p>
      <h2>${esc(forms.h2)}</h2>
      <p class="lead">${esc(forms.lead)}</p>

      <!-- ★ひとことでの説明。
           AI検索（ChatGPT・Perplexity・Googleのaiによる概要 など）は、
           そのまま引用できる短い定義文を探します。 -->
      <div class="oem-def">
        <p class="oem-def-h">ひとことで言うと</p>
        <p class="oem-def-b">
          <b>${esc(forms.def.b)}</b>
          ${esc(forms.def.a)}
        </p>
      </div>

      <div class="cw-forms">
${forms.items
  .map(
    (f) => `        <article class="cw-form">
          <span class="cw-tag">${esc(f.tag)}</span>
          <h3>${esc(f.t)}</h3>
          <p>${esc(f.b)}</p>
          <ul class="cw-pts">
${f.pts.map((p) => `            <li>${esc(p)}</li>`).join('\n')}
          </ul>
          <a class="cw-go" href="${esc(f.href)}">${esc(f.label)} →</a>
        </article>`
  )
  .join('\n')}
      </div>
    </div>
  </section>`;

/* 3. 30秒の診断（濃紺の節） */
const secQuiz = () => `
  <section class="sec sec--dark" id="which">
    <div class="wrap wrap--narrow">
      <p class="eyebrow eyebrow--gold">${esc(quiz.eyebrow)}</p>
      <h2 class="h2--w">${esc(quiz.h2)}</h2>
      <p class="lead lead--w">${esc(quiz.lead)}</p>

      <!-- ★JSが動かない場合でも、質問と選択肢はそのまま読めます（中身は隠していません） -->
      <div class="qz" data-cw-quiz>
        <div class="qz-bar" aria-hidden="true"><i data-cw-bar></i></div>
${quiz.steps
  .map(
    (st, i) => `        <div class="qz-step" data-cw-step="${i}"${i === 0 ? '' : ' hidden'}>
          <p class="qz-n">質問 ${i + 1} / ${quiz.steps.length}</p>
          <h3 class="qz-q">${esc(st.q)}</h3>
          <div class="qz-opts qz-opts--2">
${st.opts
  .map(
    (o) =>
      `            <button type="button" data-cw-pick="${esc(o.w.join(','))}" data-cw-key="${esc(st.key)}" data-cw-val="${esc(o.v)}">${esc(o.v)}</button>`
  )
  .join('\n')}
          </div>
        </div>`
  )
  .join('\n')}

        <div class="qz-result" data-cw-result hidden>
          <p class="qz-n">いまのご状況に近いのは</p>
          <h3 class="qz-label" data-cw-label></h3>
          <div class="qz-nums" data-cw-nums></div>
          <p class="qz-body" data-cw-body></p>
          <p class="qz-note">${esc(quiz.note)}</p>
          <div class="qz-cta">
            <a class="btn btn--gold" href="#${FORM_ID}" data-tj-jump data-cw-go>${esc(quiz.cta)}<span class="ar">→</span></a>
            <button type="button" class="qz-again" data-cw-again>もう一度やる</button>
          </div>
          <p><a class="qz-go" href="#" data-cw-page>　</a></p>
        </div>
      </div>
    </div>
  </section>`;

/* 4. 比べる表（濃紺の節） */
const secTable = () => `
  <section class="sec sec--dark" id="table">
    <div class="wrap">
      <p class="eyebrow eyebrow--gold">${esc(table.eyebrow)}</p>
      <h2 class="h2--w">${esc(table.h2)}</h2>
      <p class="lead lead--w">${esc(table.lead)}</p>
      <div class="tbl-wrap">
        <table class="cmp cmp--4">
          <caption class="sr-only">TRUSTEP GROW加盟・OEM提供・紹介代理店の比較</caption>
          <thead>
            <tr>${table.rows[0]
              .map((c, n) => `<th${n === 1 ? ' class="hl"' : ''} scope="col">${esc(c)}</th>`)
              .join('')}</tr>
          </thead>
          <tbody>
${table.rows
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
      <p class="note note--w">${esc(table.note)}</p>
      <p class="oem-links">
${forms.items.map((f) => `        <a href="${esc(f.href)}">${esc(f.label)} →</a>`).join('\n')}
      </p>
    </div>
  </section>`;

/* 5. どれを選んでも変わらないこと（白い節） */
const secSame = () => `
  <section class="sec" id="same">
    <div class="wrap">
      <p class="eyebrow">${esc(same.eyebrow)}</p>
      <h2>${raw(same.h2)}</h2>
      <p class="lead">${esc(same.lead)}</p>
      <ul class="cw-same">
${same.items.map((i) => `        <li><b>${esc(i.t)}</b><span>${esc(i.b)}</span></li>`).join('\n')}
      </ul>
      <div class="sec-cta">
        <a class="btn btn--navy" href="#${FORM_ID}" data-tj-jump>${esc(hero.cta)}<span class="ar">→</span></a>
      </div>
    </div>
  </section>`;

/* 6. 決めるまでの流れ（明るい節） */
const secFlow = () => `
  <section class="sec sec--light" id="flow">
    <div class="wrap">
      <p class="eyebrow">${esc(flow.eyebrow)}</p>
      <h2>${esc(flow.h2)}</h2>
      <ol class="flow">
${flow.steps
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

/* 8. それぞれのご案内（明るい節） */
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

/* 9. お申し込み */
const secForm = () => {
  const id = 'tjf_compare';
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
          <h3 class="tjf-box-head">どの形が合うかのご相談</h3>
          <p class="tjf-box-sub">入力は<b>約30秒</b>。必須は4項目です。上の診断をされた方は、結果がご質問欄に入っています。</p>

          <form id="${id}" data-tj-form action="/send-mail.php" method="POST" novalidate>
            <input type="hidden" name="topic" value="${TOPIC}">
            <input type="hidden" name="source" value="lp/fde-compare">
            <input type="hidden" name="page" value="">
            <input type="hidden" name="referrer" value="">
            <div class="tjf-honey"><label>この欄は入力しないでください<input type="text" name="_honey" tabindex="-1" autocomplete="off"></label></div>

            <p style="font-size:12.8px;font-weight:700;margin:0 0 9px;">いまのお気持ちに近いもの<span class="tjf-opt">任意・複数選べます</span></p>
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
              <label for="${id}-industry">ご本業<span class="tjf-opt">任意</span></label>
              <select id="${id}-industry" name="industry"><option value="">選択してください</option></select>
            </div>

            <div class="tjf-field" data-tj-field>
              <label for="${id}-message">ご質問・ご状況<span class="tjf-req">必須</span></label>
              <textarea id="${id}-message" name="message" placeholder="${esc(form.placeholder)}"></textarea>
              <p class="tjf-hint">一行でも構いません。「どれが合うか分からない」だけでも送信いただけます。</p>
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
 *  30秒の診断の仕掛け
 *  ・点数ではなく「どれに1票入るか」で決めます
 *  ・同じ票数のときは、compare-data.mjs の order の順で前にあるものを選びます
 *  ・選んだ内容は、ご相談欄へそのまま書き写します
 * ------------------------------------------------------------------ */
const quizScript = `
  (function () {
    var box = document.querySelector('[data-cw-quiz]');
    if (!box) return;
    var RESULTS = ${JSON.stringify(quiz.results)};
    var ORDER = ${JSON.stringify(quiz.order)};
    var LABELS = ${JSON.stringify(quiz.steps.map((s) => s.q))};
    var steps = [].slice.call(box.querySelectorAll('[data-cw-step]'));
    var result = box.querySelector('[data-cw-result]');
    var bar = box.querySelector('[data-cw-bar]');
    var tally = {}, picked = [], at = 0, winner = null;

    function setBar(n) {
      if (bar) { bar.style.width = Math.round(((n + 1) / steps.length) * 100) + '%'; }
    }
    function show(i) {
      steps.forEach(function (s, n) { s.hidden = n !== i; });
      result.hidden = true;
      setBar(i);
    }
    function finish() {
      var best = ORDER[0], bestN = -1;
      for (var i = 0; i < ORDER.length; i++) {
        var k = ORDER[i], n = tally[k] || 0;
        if (n > bestN) { bestN = n; best = k; }
      }
      winner = best;
      var r = RESULTS[best];
      steps.forEach(function (s) { s.hidden = true; });
      result.hidden = false;
      setBar(steps.length - 1);
      box.querySelector('[data-cw-label]').textContent = r.label;
      box.querySelector('[data-cw-body]').textContent = r.body;
      var nums = box.querySelector('[data-cw-nums]');
      nums.innerHTML = '';
      r.nums.forEach(function (n) {
        var d = document.createElement('div');
        var s = document.createElement('span'); s.textContent = n.l;
        var b = document.createElement('b'); b.textContent = n.v;
        d.appendChild(s); d.appendChild(b); nums.appendChild(d);
      });
      var go = box.querySelector('[data-cw-page]');
      if (go) { go.setAttribute('href', r.href); go.textContent = r.label2 + ' →'; }
      try {
        if (typeof window.gtag === 'function') {
          window.gtag('event', 'compare_quiz_done', { result: best, page_path: location.pathname });
        }
      } catch (e) {}
    }

    box.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-cw-pick]');
      if (b) {
        (b.getAttribute('data-cw-pick') || '').split(',').forEach(function (k) {
          if (k) { tally[k] = (tally[k] || 0) + 1; }
        });
        picked.push(b.getAttribute('data-cw-val'));
        at += 1;
        if (at >= steps.length) finish(); else show(at);
        return;
      }
      if (ev.target.closest('[data-cw-again]')) {
        tally = {}; picked = []; at = 0; winner = null; show(0);
        return;
      }
      /* 結果からご相談へ進むとき、選んだ内容を本文へ書き写す。
         ★すでに書かれている内容は上書きしない。 */
      if (ev.target.closest('[data-cw-go]')) {
        var ta = document.querySelector('form[data-tj-form] textarea[name="message"]');
        if (!ta || ta.value.trim() || !picked.length) return;
        var lines = ['30秒診断の結果：' + (winner ? RESULTS[winner].label : '')];
        for (var i = 0; i < picked.length; i++) {
          lines.push('・' + LABELS[i] + ' → ' + picked[i]);
        }
        ta.value = lines.join(String.fromCharCode(10));
        ta.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
  })();`;

/* ================================================================== *
 *  1枚に組み立てる
 * ================================================================== */
const html = `<!DOCTYPE html>
<html lang="ja">
<head>
<!--
  ============================================================================
   TRUSTEP JAPAN - 加盟・OEM・紹介代理店の選び方
   (fde-compare.html)
  ----------------------------------------------------------------------------
   ★このファイルは手で直さないこと。次の生成で消えます。
     文章は tools/compare-data.mjs を直し、
     node tools/build-compare-lp.mjs を実行してください。
   ★見た目は fde-lp.html から読み出し、
     4ページで共通の部分は tools/lp-shared.mjs にまとめています。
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
<style>
    /* ================================================================
       ここから、AIシステム開発のご案内ページ（fde-lp.html）と同じ見た目。
       このページを作り直すたびに、あちらから読み出して入れています。
       ★ここを手で直しても、次の作り直しで消えます。
       ================================================================ */
${THEME.base}
${THEME.chrome}
    /* ================================================================
       ここから、GROW・OEM・紹介代理店と共通の見た目（tools/lp-shared.mjs）
       ================================================================ */
${sharedCss}
    /* ================================================================
       ここから、このページだけの見た目（tools/build-compare-lp.mjs）
       ================================================================ */
${cmpCss}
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
${secForms()}
${secQuiz()}
${secTable()}
${secSame()}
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
        <a href="/grow/">フランチャイズ加盟</a>
        <a href="/fde-oem-lp.html">OEM提供のご案内</a>
        <a href="/fde-partner-lp.html">紹介代理店の募集</a>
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
<script>${revealScript}
${quizScript}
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

/* ★いちばん大事な検査：紹介料の率や金額を出していないか
     （御社のご指示で、条件はお打ち合わせの場でお伝えする）
     ★「先着5社」「45分」「9項目」は数え上げなので、通貨と率だけを見る。 */
const moneyWords = visible.match(/\d{1,3}\s*[%％]|\d+\s*万円|\d+\s*割(?!合)/g);
if (moneyWords) problems.push(`紹介料の率や金額が出ています: ${[...new Set(moneyWords)].join(' / ')}`);

/* ★診断の行き先が3つとも実在するか（結果だけ出て行き止まり、を防ぐ） */
for (const k of quiz.order) {
  const r = quiz.results[k];
  if (!r) { problems.push(`診断の結果に ${k} がありません`); continue; }
  const cand = r.href.endsWith('/') ? join(ROOT, r.href.replace(/^\//, ''), 'index.html') : join(ROOT, r.href.replace(/^\//, ''));
  let ok = false;
  try { ok = statSync(cand).isFile(); } catch { ok = false; }
  if (!ok) problems.push(`診断の行き先がありません: ${r.href}`);
}
/* 選択肢が指す行き先が、結果に用意されているか */
for (const st of quiz.steps) {
  for (const o of st.opts) {
    for (const w of o.w) {
      if (!quiz.results[w]) problems.push(`選択肢「${o.v}」が指す ${w} の結果がありません`);
      if (!quiz.order.includes(w)) problems.push(`選択肢「${o.v}」が指す ${w} が order にありません`);
    }
  }
}

/* ★比較表の列数が、どの行もそろっているか（ずれると表が崩れる） */
const cols = table.rows[0].length;
table.rows.forEach((r, i) => {
  if (r.length !== cols) problems.push(`比較表の${i + 1}行目の列が${r.length}です（${cols}にそろえること）`);
});

if (count(/<h1[\s>]/g) !== 1) problems.push(`h1が${count(/<h1[\s>]/g)}個あります（1個にすること）`);
if (count(new RegExp(`id="${FORM_ID}"`, 'g')) !== 1) problems.push(`id="${FORM_ID}" が1つではありません`);
if (/id="contact"/.test(html)) problems.push('id="contact" が残っています（サイト内で重複します）');

/* 見た目が本当に入ったか（読み出しに失敗して空のまま出さないため） */
if (!/--navy-deep:/.test(html)) problems.push('fde-lp.html の色づかいが入っていません');
if (!/@keyframes tjShine/.test(html)) problems.push('fde-lp.html の動きの指定が入っていません');
if (!/@keyframes aiFlow/.test(html)) problems.push('共通の動きの指定が入っていません');
if (!/\.qz-opts\{/.test(html)) problems.push('診断の見た目（fde-lp.html の .qz）が入っていません');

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

/* ご相談区分が send-mail.php に登録されているか */
const mailer = join(ROOT, 'send-mail.php');
if (existsSync(mailer)) {
  const src = readFileSync(mailer, 'utf8');
  if (!new RegExp(`'${TOPIC}'\\s*=>`).test(src)) {
    problems.push(`send-mail.php のご相談区分に '${TOPIC}' がありません（お申し込みの通知で区分名が出なくなります）`);
  }
}

let ldTypes = [];
try {
  ldTypes = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]).map((x) => x['@type']);
  if (ldTypes.length < 5) problems.push(`構造化データが${ldTypes.length}種しかありません（5種以上にすること）`);
} catch (e) {
  problems.push('検索エンジン向けの情報が壊れています: ' + e.message);
}

if (count(/<details>/g) !== faq.length) {
  problems.push(`画面の質問${count(/<details>/g)}件と、データの質問${faq.length}件が合いません`);
}

for (const tag of ['section', 'div', 'ul', 'ol', 'table', 'form', 'details', 'article', 'footer', 'nav']) {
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
console.log(`  相談ボタン     : ${count(/data-tj-jump/g)}か所`);
console.log(`  濃紺の節       : ${count(/class="sec sec--dark"/g)}か所 / 明るい節 ${count(/class="sec sec--light"/g)}か所`);
console.log(`  診断           : ${quiz.steps.length}問 → ${quiz.order.length}通りの結果（行き先はすべて実在）`);
console.log(`  比べる表       : ${table.rows.length - 1}項目 × ${cols - 1}つの形`);
console.log(`  よくある質問   : ${faq.length}問（画面と検索エンジンで同じ）`);
console.log(`  ご相談区分     : ${TOPIC}`);
console.log(`  見た目         : fde-lp.html ＋ tools/lp-shared.mjs（4ページと共通）`);
console.log(`  構造化データ   : ${ldTypes.join(' / ')}`);
console.log('');
console.log('  自己検査: 問題なし（紹介料の率や金額は出ていません）');
console.log('');
console.log('  書き出しました: fde-compare.html');
