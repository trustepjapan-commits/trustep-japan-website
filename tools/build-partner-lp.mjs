/**
 * ============================================================================
 *  TRUSTEP JAPAN - 紹介代理店の募集ページを組み立てる
 *  (tools/build-partner-lp.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  何をするか:
 *    tools/partner-lp-data.mjs の中身から fde-partner-lp.html を書き出します。
 *
 *  ★見た目について（2026-11-22 ご指示「紹介代理店ページも同じデザインに」）
 *    OEM提供のご案内（fde-oem-lp.html）と同じ見た目・同じ動きにしています。
 *    色づかいと動きは AIシステム開発のご案内（fde-lp.html）から読み出し、
 *    2ページで共通の部分は tools/lp-shared.mjs にまとめてあります。
 *    そのため、fde-lp.html の見た目を直して両方を作り直すと、
 *    3ページの見た目がそろったまま保たれます。
 *
 *  使い方:
 *    node tools/build-partner-lp.mjs
 *
 *  ★書き出したあと、自分で検査します（問題があれば書き出さずに止まります）
 *    ・紹介料の率や金額が混ざっていないか（御社のご指示で出さない約束）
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
import { meta, hero, facts, who, work, money, easy, vsgrow, flow, faq, form, read } from './partner-lp-data.mjs';
import { themeCss, aiNet, sharedCss, revealScript } from './lp-shared.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'fde-partner-lp.html');
const FORM_ID = 'apply';
const TOPIC = 'partner'; /* send-mail.php のご相談区分 */
const THEME = themeCss();

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/* 文章中の <b> <br> だけは残したいので、そのまま通す用 */
const raw = (s) => String(s);

/* ------------------------------------------------------------------ *
 *  検索エンジンに渡す情報
 *  ★Service と HowTo は、AI検索（ChatGPT・Perplexity・Googleのaiによる概要 など）に
 *    「これは何の募集か」を機械が読める形で渡すために入れています。
 *    紹介料の率や金額は載せない約束なので、料金の項目は入れていません。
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
  {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'FDE代理店（AIシステム開発の紹介代理店）の募集',
    serviceType: 'FDE代理店・紹介代理店の募集・顧客紹介パートナー制度',
    description:
      'お客様をTRUSTEP JAPANに引き合わせていただくだけの紹介型の代理店です。商談、契約前のデモ作成、ご契約、開発、納品後の保守はすべてTRUSTEP JAPANが行います。加盟金・保証金・システム利用料・研修費はいずれも0円、ノルマや地域の区切りもありません。紹介料は、ご契約が続く間ずっと毎月お支払いする継続型です。',
    provider: {
      '@type': 'Organization',
      name: 'TRUSTEP JAPAN株式会社',
      url: 'https://trustep-japan.co.jp'
    },
    areaServed: { '@type': 'Country', name: '日本' },
    audience: {
      '@type': 'BusinessAudience',
      name: '税理士・社労士・行政書士などの士業、保険・金融の営業、広告・印刷・Web制作会社、ITベンダー・販売店、経営コンサルタント、経営者・個人事業主'
    },
    url: meta.url,
    termsOfService: 'https://trustep-japan.co.jp/privacy-policy.html'
  },
  {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: '紹介代理店のお申し込みから、紹介料のお支払いまで',
    description: 'AIシステム開発の紹介代理店として始めるまでと、紹介料を受け取るまでの手順です。',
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
 *  各区画（組み立ての部品名は fde-lp.html / fde-oem-lp.html と同じ）
 * ------------------------------------------------------------------ */

/* 1. ファーストビュー（左に文章、右に濃紺の枠） */
const secHero = () => `
  <section class="hero" id="top">
    <div class="wrap hero-in hero-in--2col">
      <div class="hero-txt">
        <p class="eyebrow">FDE代理店の募集 ／ ご紹介いただくだけ</p>
        <p class="ai-chip"><i aria-hidden="true"></i>AI × 社内エンジニアで開発します</p>
        <h1>${raw(hero.h1)}</h1>
        <p class="hero-sub">ご紹介いただくのは、お名前とご連絡先だけです。</p>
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
        <p class="hero-panel-h"><i aria-hidden="true"></i>ご紹介のあとを引き受ける側</p>
${aiNet()}
        <ul class="hero-panel-facts">
${facts.map((f) => `          <li><b>${esc(f.v)}</b><span>${esc(f.t)}</span></li>`).join('\n')}
        </ul>
      </div>
    </div>
  </section>`;

/* 2. 仕組み（明るい節） */
const secWhat = () => `
  <section class="sec sec--light" id="what">
    <div class="wrap">
      <p class="eyebrow">How it works</p>
      <h2>お願いするのは、引き合わせまでです</h2>
      <p class="lead">そのあとに起きることは、すべて当社が引き受けます。代理店様の手が止まることはありません。</p>

      <!-- ★ひとことでの説明。
           AI検索（ChatGPT・Perplexity・Googleのaiによる概要 など）は、
           そのまま引用できる短い定義文を探します。
           人にとっても「結局どういう形か」が最初に分かる場所になります。 -->
      <div class="oem-def">
        <p class="oem-def-h">ひとことで言うと</p>
        <p class="oem-def-b">
          <b>FDE代理店（紹介代理店）とは、お客様を当社に引き合わせていただくだけの形です。</b>
          FDEは、お客様の業務に入り込み、開発から社内での定着まで支える支援のことです。
          商談も、契約前のデモの作成も、ご契約も、開発も、納品後の保守も、すべて当社が行います。
          加盟金・保証金・システムの利用料・研修費はいずれも0円で、ノルマや地域の区切りもありません。
          紹介料は一度きりではなく、ご契約が続く間ずっと毎月お支払いします。
        </p>
      </div>

      <div class="oem-roles">
        <div class="oem-role">
          <span class="oem-role-t">していただくのは</span>
          <b>ご紹介だけ</b>
        </div>
        <!-- 御社から当社へ、ご紹介が渡っていく線 -->
        <div class="oem-wire oem-wire--rev" aria-hidden="true">
          <span class="w"></span>
          <i class="p p1"></i><i class="p p2"></i><i class="p p3"></i>
          <span class="ar">▶</span>
        </div>
        <div class="oem-role oem-role--back">
          <span class="oem-role-t">そのあとを引き受けるのは</span>
          <b>当社</b>
        </div>
      </div>

      <!-- ご紹介のあと、当社の側でこの順に進みます -->
      <div class="oem-pipe">
        <p class="oem-pipe-h">ご紹介のあと、当社がこの順に進めます</p>
        <ol class="oem-pipe-steps oem-pipe-steps--6">
          <li><span class="d" aria-hidden="true"></span>無料相談（45分）</li>
          <li><span class="d" aria-hidden="true"></span>専用デモの作成</li>
          <li><span class="d" aria-hidden="true"></span>費用と期間のご提示</li>
          <li><span class="d" aria-hidden="true"></span>ご契約の手続き</li>
          <li><span class="d" aria-hidden="true"></span>開発・導入・操作説明</li>
          <li><span class="d" aria-hidden="true"></span>納品後の保守</li>
        </ol>
      </div>
    </div>
  </section>`;

/* 3. 向いている方（白い節） */
const secWho = () => `
  <section class="sec" id="who">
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
      <div class="sec-cta">
        <a class="btn btn--navy" href="#${FORM_ID}" data-tj-jump>${esc(hero.cta)}<span class="ar">→</span></a>
      </div>
    </div>
  </section>`;

/* 4. 役割の分かれ目（濃紺の節） */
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

/* 5. 紹介しやすい理由（白い節） */
const secEasy = () => `
  <section class="sec" id="easy">
    <div class="wrap">
      <p class="eyebrow">Why easy</p>
      <h2>${esc(easy.h2)}</h2>
      <p class="lead">${esc(easy.lead)}</p>
      <div class="grid grid-2">
${easy.items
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

/* 6. 紹介料の考え方（濃紺の節） */
const secMoney = () => `
  <section class="sec sec--dark" id="money">
    <div class="wrap">
      <p class="eyebrow eyebrow--gold">Reward</p>
      <h2 class="h2--w">紹介料は、<span class="accent-g">継続</span>でお支払いします。</h2>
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

/* 7. 比べる表（濃紺の節） */
const secVs = () => `
  <section class="sec sec--dark" id="vs">
    <div class="wrap">
      <p class="eyebrow eyebrow--gold">Compare</p>
      <h2 class="h2--w">${esc(vsgrow.h2)}</h2>
      <p class="lead lead--w">${esc(vsgrow.lead)}</p>
      <div class="tbl-wrap">
        <table class="cmp">
          <caption class="sr-only">紹介代理店とTRUSTEP GROW加盟の比較</caption>
          <thead>
            <tr>${vsgrow.rows[0].map((c, n) => `<th${n === 1 ? ' class="hl"' : ''} scope="col">${esc(c)}</th>`).join('')}</tr>
          </thead>
          <tbody>
${vsgrow.rows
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
      <p class="note note--w">${esc(vsgrow.note)}</p>
      <p class="oem-links">
${vsgrow.links.map((l) => `        <a href="${esc(l.href)}">${esc(l.label)} →</a>`).join('\n')}
      </p>
    </div>
  </section>`;

/* 8. 流れ（明るい節） */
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

/* 9. よくあるご質問（白い節） */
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

/* 10. 読んでおくと分かること（明るい節） */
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

/* 11. お申し込み */
const secForm = () => {
  const id = 'tjf_partner';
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
          <h3 class="tjf-box-head">紹介代理店のお申し込み・お問い合わせ</h3>
          <p class="tjf-box-sub">入力は<b>約30秒</b>。必須は4項目です。このままこの画面で送信いただけます。</p>

          <form id="${id}" data-tj-form action="/send-mail.php" method="POST" novalidate>
            <input type="hidden" name="topic" value="${TOPIC}">
            <input type="hidden" name="source" value="lp/fde-partner-lp">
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
 *  1枚に組み立てる
 * ------------------------------------------------------------------ */
const html = `<!DOCTYPE html>
<html lang="ja">
<head>
<!--
  ============================================================================
   TRUSTEP JAPAN - 紹介代理店の募集ページ
   (fde-partner-lp.html)
  ----------------------------------------------------------------------------
   ★このファイルは手で直さないこと。次の生成で消えます。
     文章は tools/partner-lp-data.mjs を直し、
     node tools/build-partner-lp.mjs を実行してください。
   ★見た目は fde-lp.html から読み出し、OEM提供のご案内と共通の部分は
     tools/lp-shared.mjs にまとめています。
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
       ここから、OEM提供のご案内と共通の見た目（tools/lp-shared.mjs）
       ================================================================ */
${sharedCss}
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
${secWho()}
${secWork()}
${secEasy()}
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
        <a href="/fde-oem-lp.html">OEM提供のご案内</a>
        <a href="/grow/">フランチャイズ加盟</a>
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
<script>${revealScript}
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
const moneyWords = visible.match(/\d{1,3}\s*[%％]|\d+\s*万円|\d+\s*割(?!合)/g);
if (moneyWords) problems.push(`紹介料の率や金額が出ています: ${[...new Set(moneyWords)].join(' / ')}`);

const count = (re) => (html.match(re) || []).length;
if (count(/<h1[\s>]/g) !== 1) problems.push(`h1が${count(/<h1[\s>]/g)}個あります（1個にすること）`);
if (count(new RegExp(`id="${FORM_ID}"`, 'g')) !== 1) problems.push(`id="${FORM_ID}" が1つではありません`);
if (/id="contact"/.test(html)) problems.push('id="contact" が残っています（サイト内で重複します）');

/* 見た目が本当に入ったか（読み出しに失敗して空のまま出さないため） */
if (!/--navy-deep:/.test(html)) problems.push('fde-lp.html の色づかいが入っていません');
if (!/@keyframes tjShine/.test(html)) problems.push('fde-lp.html の動きの指定が入っていません');
if (!/@keyframes aiFlow/.test(html)) problems.push('共通の動きの指定が入っていません');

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

/* ご相談区分が send-mail.php に登録されているか */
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
console.log(`  見た目         : fde-lp.html ＋ tools/lp-shared.mjs（OEM提供のご案内と共通）`);
console.log(`  構造化データ   : ${ld.map((x) => x['@type']).join(' / ')}`);
console.log('');
console.log('  自己検査: 問題なし');
console.log('');
console.log('  書き出しました: fde-partner-lp.html');
