/**
 * ============================================================================
 *  TRUSTEP JAPAN - AI顧問のご案内ページを組み立てる
 *  (tools/build-ai-komon.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  何をするか:
 *    tools/ai-komon-data.mjs の中身から ai-komon.html を書き出します。
 *    見た目は業種ページと同じ assets/css/industry.css を使っているので、
 *    サイトの他のページと浮きません。
 *
 *  使い方:
 *    node tools/build-partner-lp.mjs
 *
 *  ★書き出したあと、自分で検査します（問題があれば止まります）
 *    ・紹介料の率や金額が混ざっていないか（御社のご指示で出さない約束）
 *    ・h1が1つか／相談ボタンの飛び先が全部そろっているか
 *    ・検索エンジン向けの情報が壊れていないか
 *    ・タグの開きと閉じが合っているか
 * ============================================================================
 */

import { writeFileSync, copyFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';
import { meta, hero, facts, who, work, money, easy, vsgrow, flow, faq, form, read } from './ai-komon-data.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'ai-komon.html');
const FORM_ID = 'apply';

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/* 文章中の <b> だけは残したいので、そのまま通す用 */
const raw = (s) => String(s);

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
    /* ★2026-11-11：このページはサービスのご案内なので、
       WebPage だけでなく Service の記しも置く。
       検索エンジンとAIに「これは何のサービスか」を伝えるため。
       ★料金は御社のご判断で出さないため、価格の項目は入れない。 */
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'AI顧問',
    serviceType: 'AI活用の顧問・伴走支援',
    description:
      '業務をうかがい、AIが効くところと効かないところを切り分け、手をつける順番を決めたうえで、実際に動く仕組みを作るところまで行う顧問サービス。社内にシステム開発のエンジニアが在籍し、外部へ再委託しない。',
    url: meta.url,
    areaServed: { '@type': 'Country', name: '日本' },
    availableChannel: {
      '@type': 'ServiceChannel',
      serviceUrl: meta.url,
      availableLanguage: { '@type': 'Language', name: 'Japanese' }
    },
    provider: {
      '@type': 'Organization',
      name: 'TRUSTEP JAPAN株式会社',
      url: 'https://trustep-japan.co.jp',
      telephone: '+81-3-6869-5250',
      email: 'info@trustep-japan.co.jp'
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
      { '@type': 'ListItem', position: 2, name: 'FDE支援', item: 'https://trustep-japan.co.jp/fde-lp.html' },
      { '@type': 'ListItem', position: 3, name: meta.crumb, item: meta.url }
    ]
  }
];

/* ------------------------------------------------------------------ *
 *  各区画
 * ------------------------------------------------------------------ */
const secHero = () => `
    <section class="tj-hero">
      <div class="tj-wrap tj-hero-in">
        <div>
          <p class="tj-hero-badge">${esc(hero.badge)}</p>
          <h1>${raw(hero.h1)}</h1>
          <p class="tj-hero-sub">${esc(hero.sub)}</p>
          <ul class="tj-hero-points">
${hero.points.map((p) => `            <li>${raw(p)}</li>`).join('\n')}
          </ul>
          <div class="tj-hero-cta">
            <a class="tj-btn tj-btn--gold" href="#${FORM_ID}" data-tj-jump>${esc(hero.cta)} →</a>
            <a class="tj-btn tj-btn--ghost" href="#work">やることを見る</a>
          </div>
          <p class="tj-hero-note">${esc(hero.note)}</p>
        </div>
        <div>
          <div class="pt-facts">
${facts
  .map(
    (f) => `            <div class="pt-fact">
              <span class="t">${esc(f.t)}</span>
              <b>${esc(f.v)}</b>
              <span class="b">${esc(f.b)}</span>
            </div>`
  )
  .join('\n')}
          </div>
        </div>
      </div>
    </section>`;

const secWho = () => `
    <section class="tj-sec" id="who">
      <div class="tj-wrap">
        <p class="tj-eyebrow">Who</p>
        <h2 class="tj-h2">${esc(who.h2)}</h2>
        <p class="tj-lead">${raw(who.lead)}</p>
        <div class="tj-grid tj-grid--3">
${who.items
  .map(
    (i) => `          <div class="tj-card tj-rv">
            <h3>${esc(i.t)}</h3>
            <p>${esc(i.b)}</p>
          </div>`
  )
  .join('\n')}
        </div>
      </div>
    </section>`;

const secWork = () => `
    <section class="tj-sec tj-sec--soft" id="work">
      <div class="tj-wrap">
        <p class="tj-eyebrow">Your part</p>
        <h2 class="tj-h2">${esc(work.h2)}</h2>
        <p class="tj-lead">${esc(work.lead)}</p>
        <div class="pt-split">
          <div class="pt-mine">
            <h3>${esc(work.mine.t)}</h3>
            <ul>
${work.mine.items.map((x) => `              <li>${esc(x)}</li>`).join('\n')}
            </ul>
          </div>
          <div class="pt-ours">
            <h3>${esc(work.ours.t)}</h3>
            <ul>
${work.ours.items.map((x) => `              <li>${esc(x)}</li>`).join('\n')}
            </ul>
          </div>
        </div>
        <p class="pt-note">${esc(work.note)}</p>
      </div>
    </section>`;

const secMoney = () => `
    <section class="tj-sec" id="money">
      <div class="tj-wrap">
        <p class="tj-eyebrow">Reward</p>
        <h2 class="tj-h2">${esc(money.h2)}</h2>
        <p class="tj-lead">${raw(money.lead)}</p>
        <div class="tj-grid tj-grid--3">
${money.points
  .map(
    (p) => `          <div class="tj-card tj-rv">
            <h3>${esc(p.t)}</h3>
            <p>${esc(p.b)}</p>
          </div>`
  )
  .join('\n')}
        </div>
        <div class="pt-closed tj-rv">
          <p>${esc(money.closed)}</p>
          <a class="tj-btn tj-btn--gold" href="#${FORM_ID}" data-tj-jump>${esc(hero.cta)} →</a>
        </div>
      </div>
    </section>`;

const secEasy = () => `
    <section class="tj-sec tj-sec--soft" id="easy">
      <div class="tj-wrap">
        <p class="tj-eyebrow">Why easy</p>
        <h2 class="tj-h2">${esc(easy.h2)}</h2>
        <p class="tj-lead">${esc(easy.lead)}</p>
        <div class="tj-grid tj-grid--2">
${easy.items
  .map(
    (i) => `          <div class="tj-card tj-rv">
            <h3>${esc(i.t)}</h3>
            <p>${esc(i.b)}</p>
          </div>`
  )
  .join('\n')}
        </div>
      </div>
    </section>`;

const secVs = () => `
    <section class="tj-sec" id="vs">
      <div class="tj-wrap">
        <p class="tj-eyebrow">Compare</p>
        <h2 class="tj-h2">${esc(vsgrow.h2)}</h2>
        <p class="tj-lead">${esc(vsgrow.lead)}</p>
        <div class="pt-tablewrap tj-rv">
          <table class="pt-table">
            <thead>
              <tr>${vsgrow.rows[0].map((c, n) => `<th${n === 1 ? ' class="us"' : ''}>${esc(c)}</th>`).join('')}</tr>
            </thead>
            <tbody>
${vsgrow.rows
  .slice(1)
  .map(
    (r) =>
      `              <tr>${r
        .map((c, n) => (n === 0 ? `<th scope="row">${esc(c)}</th>` : `<td${n === 1 ? ' class="us"' : ''}>${esc(c)}</td>`))
        .join('')}</tr>`
  )
  .join('\n')}
            </tbody>
          </table>
        </div>
        <p class="pt-note">${esc(vsgrow.note)}</p>
        <p class="pt-link"><a href="${vsgrow.link.href}">${esc(vsgrow.link.label)} →</a></p>
      </div>
    </section>`;

const secFlow = () => `
    <section class="tj-sec tj-sec--soft" id="flow">
      <div class="tj-wrap">
        <p class="tj-eyebrow">Process</p>
        <h2 class="tj-h2">${esc(flow.h2)}</h2>
        <div class="tj-step">
${flow.steps
  .map(
    (s) => `          <div class="tj-step-row tj-rv">
            <div class="tj-step-no">${esc(s.n)}</div>
            <div>
              <h3>${esc(s.t)}<span class="pt-when">${esc(s.when)}</span></h3>
              <p>${esc(s.b)}</p>
            </div>
          </div>`
  )
  .join('\n')}
        </div>
      </div>
    </section>`;

const secFaq = () => `
    <section class="tj-sec" id="faq">
      <div class="tj-wrap tj-wrap--narrow">
        <p class="tj-eyebrow">FAQ</p>
        <h2 class="tj-h2">よくあるご質問</h2>
        <div class="tj-faq">
${faq
  .map(
    (f) => `          <details>
            <summary>${esc(f.q)}</summary>
            <div class="tj-faq-a">${esc(f.a)}</div>
          </details>`
  )
  .join('\n')}
        </div>
      </div>
    </section>`;

/* ★2026-11-11 追加：読んでおくと分かること（記事への行き来）。
   共有の見た目ファイル(industry.css)は触らず、その場の指定だけで組む。 */
const secRead = () => `
    <section class="tj-sec tj-sec--soft" id="read">
      <div class="tj-wrap tj-wrap--narrow">
        <p class="tj-eyebrow">${esc(read.eyebrow)}</p>
        <h2 class="tj-h2">${esc(read.h2)}</h2>
        <p class="tj-lead">${esc(read.lead)}</p>
        <ul style="list-style:none;margin:28px 0 0;padding:0;display:grid;gap:12px">
${read.items
  .map(
    (x) => `          <li><a href="${esc(x.href)}" style="display:block;padding:18px 20px;border:1px solid rgba(0,0,0,.12);border-radius:12px;background:#fff;text-decoration:none;color:inherit">
            <span style="display:block;font-weight:700;line-height:1.5">${esc(x.t)}</span>
            <span style="display:block;margin-top:6px;font-size:.92em;line-height:1.7;opacity:.78">${esc(x.b)}</span>
          </a></li>`
  )
  .join('\n')}
        </ul>
      </div>
    </section>`;

const secForm = () => {
  const id = 'tjf_partner';
  return `
    <section class="tjf-sec" id="${FORM_ID}">
      <div class="tjf-in">
        <div class="tjf-pitch">
          <p class="tj-eyebrow">Apply</p>
          <h2>${esc(form.h2)}</h2>
          <p>${esc(form.lead)}</p>
          <ul>
${form.promises.map((p) => `            <li>${esc(p)}</li>`).join('\n')}
          </ul>
          <div class="tjf-contact-alt">
            <p style="margin:0 0 4px;">お急ぎの方はお電話ください</p>
            <a class="tjf-tel-big" href="tel:0368695250">03-6869-5250</a>
            <p style="margin:0;">平日 9:00〜18:00　／　メール: <a href="mailto:info@trustep-japan.co.jp">info@trustep-japan.co.jp</a></p>
          </div>
        </div>

        <div data-tj-formbox>
          <div class="tjf-box">
            <h3 class="tjf-box-head">紹介代理店のお申し込み・お問い合わせ</h3>
            <p class="tjf-box-sub">入力は<b>約30秒</b>。必須は4項目です。このままこの画面で送信いただけます。</p>

            <form id="${id}" data-tj-form action="/send-mail.php" method="POST" novalidate>
              <input type="hidden" name="topic" value="ai-komon">
              <input type="hidden" name="source" value="lp/ai-komon">
              <input type="hidden" name="page" value="">
              <input type="hidden" name="referrer" value="">
              <div class="tjf-honey"><label>この欄は入力しないでください<input type="text" name="_honey" tabindex="-1" autocomplete="off"></label></div>

              <p style="font-size:12.8px;font-weight:700;margin:0 0 9px;">ご関心のあること<span class="tjf-opt">任意・複数選べます</span></p>
              <div class="tjf-chips">
${form.chips.map((c) => `                <button type="button" data-tj-chip="${esc(c)}" aria-pressed="false">${esc(c)}</button>`).join('\n')}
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
};

/* ------------------------------------------------------------------ *
 *  このページだけの見た目
 *  （土台は assets/css/industry.css。ここは足りない分だけ）
 * ------------------------------------------------------------------ */
const css = `
    /* 数字で見る条件（ファーストビューの右側） */
    .pt-facts{display:grid;grid-template-columns:1fr 1fr;gap:14px}
    .pt-fact{
      background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);
      border-radius:14px;padding:18px 18px 16px;
    }
    .pt-fact .t{display:block;font-size:11.5px;font-weight:700;letter-spacing:.1em;color:#e8c76a}
    .pt-fact b{display:block;font-size:24px;font-weight:900;color:#fff;line-height:1.3;margin:6px 0 7px}
    .pt-fact .b{display:block;font-size:12.5px;line-height:1.75;color:rgba(234,240,248,.78)}

    /* やること／当社がやること */
    .pt-split{display:grid;grid-template-columns:1fr 1fr;gap:22px;margin-top:26px}
    .pt-mine,.pt-ours{border-radius:16px;padding:26px 26px 22px}
    .pt-mine{background:#fff;border:2px solid var(--gold-ink,#8a6c14)}
    .pt-ours{background:#f3f6fa;border:1px solid #dfe6ee}
    .pt-mine h3,.pt-ours h3{font-size:17px;font-weight:900;margin:0 0 14px;color:#13233d}
    .pt-mine ul,.pt-ours ul{list-style:none;margin:0;padding:0}
    .pt-mine li,.pt-ours li{
      font-size:14.5px;line-height:1.85;padding-left:26px;position:relative;margin-bottom:10px;color:#2c3a4d;
    }
    .pt-mine li::before{content:'✓';position:absolute;left:0;color:#8a6c14;font-weight:900}
    .pt-ours li::before{content:'●';position:absolute;left:2px;top:-1px;font-size:10px;color:#9fb0c4}
    .pt-note{margin-top:20px;font-size:13.5px;line-height:1.9;color:#5b6b7c}
    .pt-link{margin-top:14px;font-size:14.5px;font-weight:700}
    .pt-link a{color:#8a6c14;text-decoration:underline;text-underline-offset:4px}

    /* 条件はお打ち合わせで、の箱 */
    .pt-closed{
      margin-top:28px;background:#13233d;color:#eaf0f8;border-radius:16px;
      padding:26px 28px;display:flex;flex-wrap:wrap;gap:18px 26px;align-items:center;justify-content:space-between;
    }
    .pt-closed p{margin:0;font-size:14.5px;line-height:1.9;max-width:640px}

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

    /* 流れの「いつ」 */
    .pt-when{
      display:inline-block;margin-left:10px;font-size:11.5px;font-weight:700;
      color:#8a6c14;background:#fdf6e3;border-radius:999px;padding:3px 10px;vertical-align:middle;
    }

    @media (max-width:860px){
      .pt-facts{grid-template-columns:1fr 1fr}
      .pt-split{grid-template-columns:1fr}
      .pt-closed{flex-direction:column;align-items:flex-start}
      .pt-closed .tj-btn{width:100%}
    }`;

/* ------------------------------------------------------------------ *
 *  1枚に組み立てる
 * ------------------------------------------------------------------ */
const html = `<!DOCTYPE html>
<html lang="ja">
<head>
<!-- Googleアナリティクス(GA4)。このページを何人が見たかを数えるために入れている。
     ★消さないこと。消すと、このページの訪問者が1人も数えられなくなる。
     　2026-11-22 に、ここが抜けていて半年以上数えられていなかったことが分かり、入れた。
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
   TRUSTEP JAPAN - AI顧問のご案内ページ
   (ai-komon.html)
  ----------------------------------------------------------------------------
   ★このファイルは手で直さないこと。次の生成で消えます。
     文章は tools/ai-komon-data.mjs を直し、
     node tools/build-ai-komon.mjs を実行してください。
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
     このページだけ地色（背景）の指定がどこにも無く、端末を
     「暗い配色（ダークモード）」にしている方の画面では背景が黒・文字も黒になり、
     見出しもよくあるご質問も読めない状態でした。
     この1行と、style の中の body の指定で直しています。 -->
<meta name="color-scheme" content="light" />
<title>${esc(meta.title)}</title>
<meta name="description" content="${esc(meta.description)}" />
<meta name="keywords" content="${esc(meta.keywords)}" />
<meta name="robots" content="index, follow, max-image-preview:large" />
<link rel="canonical" href="${meta.url}" />
<meta name="theme-color" content="#1a2f5e" />
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='12' fill='%231a2f5e'/%3E%3Cpath d='M20 14 L44 14 L44 22 L36 22 L36 50 L28 50 L28 22 L20 22 Z' fill='%23e8c76a'/%3E%3C/svg%3E" />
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
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@300;400;500;700;900&family=Playfair+Display:wght@400;700;900&display=swap" rel="stylesheet" />
<!-- 版番号（?v=…）は公開時に tools/bust-asset-cache.mjs が自動で付けます -->
<link rel="stylesheet" href="/assets/css/industry.css" />
<style>${css}
    /* ★消さないこと（2026-12-10）
       地色と文字色の指定。これが無いと、暗い配色の端末で
       背景が黒・文字も黒になり、このページが読めなくなる。 */
    body{background:#fff;color:#16202e}
</style>
<!-- JavaScript が動く環境でだけ、画面に入った要素を持ち上げる。
     動かない環境ではこの1行が実行されず、本文は最初から全部見える。 -->
<script>document.documentElement.className += ' js-rv';</script>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<!-- 広告の計測（Meta Pixel）。他の作業でサイト全体に入れているもの。
     ★このページは自動生成なので、ここに置かないと次の生成で消える。 -->
<script src="/assets/js/meta-pixel.js" defer></script>
</head>
<body>

<header class="tj-head">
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
      <a class="tj-head-cta" href="#${FORM_ID}" data-tj-jump>無料で相談する</a>
    </nav>
  </div>
</header>

<!-- パンくず -->
<nav class="tj-crumb" aria-label="現在の位置">
  <ol><li><a href="/">ホーム</a></li><li><a href="/fde-lp.html">FDE支援</a></li><li aria-current="page">${esc(meta.crumb)}</li></ol>
</nav>

<main>
${secHero()}
${secWho()}
${secWork()}
${secMoney()}
${secEasy()}
${secVs()}
${secFlow()}
${secFaq()}
${secRead()}
${secForm()}
</main>

<footer class="tj-foot">
  <div class="tj-wrap">
    <p class="tj-foot-name">TRUSTEP JAPAN株式会社</p>
    <p>AIシステム開発・業務システム開発／経営コンサルティング／補助金申請支援／法人向け生成AI研修</p>
    <p>〒102-0074 東京都千代田区九段南1-5-6 りそな九段ビル5F ／ TEL 03-6869-5250 ／ info@trustep-japan.co.jp</p>
    <nav class="tj-foot-links" aria-label="フッターナビゲーション">
      <a href="/index.html">ホーム</a>
      <a href="/services.html">サービス</a>
      <a href="/fde-lp.html">AIシステム開発</a>
      <a href="/grow/">フランチャイズ加盟</a>
      <a href="/industries/index.html">業種から探す</a>
      <a href="/about.html">会社概要</a>
      <a href="/contact.html">お問い合わせ</a>
      <a href="/privacy-policy.html">プライバシーポリシー</a>
    </nav>
    <p class="tj-foot-c">© TRUSTEP JAPAN Co., Ltd. All Rights Reserved.</p>
  </div>
</footer>

<!-- 画面下に常に出るボタン -->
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
  /* 画面に入った要素を少し持ち上げる（業種ページと同じ動き）
     ★中身が見えなくなる事故を防ぐため、保険を重ねてある。
       industry.css は .js-rv が付いているあいだ .tj-rv を透明にするので、
       「出す」合図を取りこぼすと、その場所が白いまま残る。
       (1) 読み込んだ直後に、すでに画面内にあるものを出す
       (2) 画面に入った合図で出す
       (3) スクロールのたびにも自分で確かめる
       (4) それでも残ったものは3秒後にすべて出す
       (5) 6秒たっても透明なものがあれば、動きそのものをやめて必ず見せる
           （FDEのLPで、合図は出ているのに動きが進まず透明のまま
             止まることが実際にあったため） */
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
</script>
</body>
</html>
`;

/* ------------------------------------------------------------------ *
 *  自己検査
 * ------------------------------------------------------------------ */
const problems = [];

/* ★いちばん大事な検査：紹介料の率や金額を出していないか
     （御社のご指示で、条件はお打ち合わせの場でお伝えする）
     ★見た目の指定（width:100% など）まで拾うと毎回ひっかかるので、
       読み手の目に入る文字だけを取り出して調べる。 */
const visible = html
  .replace(/<style[\s\S]*?<\/style>/g, ' ')
  .replace(/<script[\s\S]*?<\/script>/g, ' ')
  .replace(/<!--[\s\S]*?-->/g, ' ')
  .replace(/<[^>]+>/g, ' ');
/* 2026-12-24 から「月額30万円〜」だけは出す。それ以外の金額と率は今までどおり止める。 */
const moneyWords = visible.replace(/月額30万円/g, ' ').match(/\d{1,3}\s*[%％]|\d+\s*万円|\d+\s*割/g);
if (!visible.includes('月額30万円〜')) problems.push('月額の目安（月額30万円〜）が消えています');
if (moneyWords) problems.push(`金額が出ています（出してよいのは「月額30万円〜」だけ）: ${[...new Set(moneyWords)].join(' / ')}`);

const count = (re) => (html.match(re) || []).length;
if (count(/<h1[\s>]/g) !== 1) problems.push(`h1が${count(/<h1[\s>]/g)}個あります（1個にすること）`);
if (count(new RegExp(`id="${FORM_ID}"`, 'g')) !== 1) problems.push(`id="${FORM_ID}" が1つではありません`);
if (/id="contact"/.test(html)) problems.push('id="contact" が残っています（サイト内で重複します）');

const jumps = [...new Set([...html.matchAll(/href="(#[^"]+)" data-tj-jump/g)].map((m) => m[1]))];
for (const j of jumps) {
  if (!html.includes(`id="${j.slice(1)}"`)) problems.push(`飛び先が見つかりません: ${j}`);
}
for (const a of [...html.matchAll(/href="(#[a-z][a-z0-9-]*)"/g)].map((m) => m[1])) {
  if (!html.includes(`id="${a.slice(1)}"`)) problems.push(`ページ内リンクの先がありません: ${a}`);
}

try { JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]); }
catch (e) { problems.push('検索エンジン向けの情報が壊れています: ' + e.message); }

for (const tag of ['section', 'div', 'ul', 'table', 'form']) {
  const o = count(new RegExp(`<${tag}[\\s>]`, 'g'));
  const c = count(new RegExp(`</${tag}>`, 'g'));
  if (o !== c) problems.push(`<${tag}> の開き${o}と閉じ${c}が合いません`);
}
if (!/name="description"/.test(html)) problems.push('説明文がありません');

if (existsSync(OUT)) copyFileSync(OUT, OUT + '.bak-build');
writeFileSync(OUT, html, 'utf8');

const kb = Math.round(Buffer.byteLength(html, 'utf8') / 1024);
console.log('');
console.log(`  ページの大きさ : ${kb}KB`);
console.log(`  見出し         : h1 ${count(/<h1[\s>]/g)}件 / h2 ${count(/<h2[\s>]/g)}件 / h3 ${count(/<h3[\s>]/g)}件`);
console.log(`  相談ボタン     : ${count(/data-tj-jump/g)}か所（すべて #${FORM_ID}）`);
console.log(`  よくある質問   : ${faq.length}問`);
console.log(`  構造化データ   : WebPage / Service / FAQPage / BreadcrumbList`);
console.log('');
if (problems.length) {
  console.log('  ★自己検査で問題が見つかりました:');
  problems.forEach((p) => console.log(`    ・${p}`));
  process.exit(1);
}
console.log('  自己検査: 問題なし');
console.log('');
console.log('  書き出しました: ai-komon.html');
