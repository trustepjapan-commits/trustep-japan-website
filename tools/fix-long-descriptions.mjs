/**
 * ============================================================================
 *  TRUSTEP JAPAN - 長すぎる説明文を、短いものに差し替える
 *  (tools/fix-long-descriptions.mjs)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 * ----------------------------------------------------------------------------
 *
 *  ★なぜ「作り直す」のではなく「差し替える」のか（大事）
 *    tools/build-articles.mjs は、記事の下の相談フォームと、画面下の追従ボタンを
 *    作りません。あれらは tools/inject-cta.mjs が、作ったあとに入れています。
 *    そのため、すでに公開した記事を作り直すと、問い合わせの入口が消えます。
 *    2026-11-22 に実際に起きて、控えから戻しています。
 *    なので、この道具は説明文の行だけを書き換えます。ほかには触りません。
 *
 *  ★書き換える場所は3か所です
 *      ① <meta name="description">        検索結果に出る文章
 *      ② <meta property="og:description"> SNSで共有したときに出る文章
 *      ③ 構造化データの "description"     検索会社とAIが読む文章
 *    1か所でも古いままだと、どれが使われるか分からなくなります。
 *
 *  使い方:
 *    node tools/fix-long-descriptions.mjs --dry   中身の確認だけ（書き換えない）
 *    node tools/fix-long-descriptions.mjs         実際に書き換える
 *
 *  ★記事データ（tools/article-data/*.json）がある記事は、そちらも直します。
 *    直さないと、次にその記事を作り直したときに長い文が戻ってきます。
 * ============================================================================
 */

import { readFileSync, writeFileSync, existsSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DRY = process.argv.includes('--dry');
const MAX = 160;
const MIN = 80;

/* ------------------------------------------------------------------ *
 *  差し替える中身
 *  ★残したのは「何が書いてあるか」です。削ったのは、本文を読めば分かる
 *    細かい列挙です。検索結果では、最初の1〜2文しか読まれません。
 * ------------------------------------------------------------------ */
const FIXES = [
  {
    slug: 'fde-nenshu',
    html: 'blog/2026-11-23-fde-nenshu.html',
    desc: 'FDE（Forward Deployed Engineer）の年収は、日本の相場表がまだありません。求人が少なく、統計が作れないためです。求人票の数字ではなく、1社からいくら受け取るかという単価から収入を組み立てる考え方を書きます。'
  },
  {
    slug: 'fde-ni-naru-niwa',
    html: 'blog/2026-11-23-fde-ni-naru-niwa.html',
    desc: 'FDE（Forward Deployed Engineer）になるには何が要るのかを、資格の有無から書きます。国家資格も公的な認定もありません。要るのは、業務を聞き取る力・作る力・現場で使ってもらう力の3つです。始めるときの順番まで。'
  },
  {
    /* ★この記事には tools/article-data/ の記事データがありません。
         古い作り方で書き出されたものなので、HTMLだけを直します。 */
    slug: null,
    html: 'blog/2026-10-26-fde-towa.html',
    desc: 'FDEとは何かを、読み方・略語の意味・仕事の流れから説明します。Forward Deployed Engineer の略で、お客様の現場に入って、使われるシステムをつくる役割です。社内SE・受託開発・SES・ITコンサルとの違いも整理しました。'
  },
  {
    slug: 'ibaraki-system-kaihatsu-kaisha',
    html: 'blog/2026-11-22-ibaraki-system-kaihatsu-kaisha.html',
    desc: '茨城県に本社・拠点があるシステム開発会社17社を、各社の公式サイトに書いてあることだけで並べました。水戸・県央／県北／つくば・土浦／県南の地域別で、順位はつけていません。発注する前に確かめておく5つのことも。'
  },
  {
    slug: 'fde-kyujin-tenshoku',
    html: 'blog/2026-11-23-fde-kyujin-tenshoku.html',
    desc: 'FDE（Forward Deployed Engineer）の求人は、探してもほとんど見つかりません。日本ではまだ呼び名が定まらず、同じ仕事が別の名前で募集されているためです。どんな言葉で探せば見つかるのかを整理しました。'
  },
  {
    slug: 'nocode-genkai-tsukuri-naoshi',
    html: 'blog/2026-11-23-nocode-genkai-tsukuri-naoshi.html',
    desc: 'kintoneなどのノーコードで業務システムを作ったものの、行き詰まってしまった。全部を作り直す前に確かめておくことをまとめました。限界が来る5つの場所、ツールの制限か業務の問題かの見分け方まで。'
  },

  /* ------------------------------------------------------------------ *
   *  ここから、短すぎた8本（2026-11-23 追加）
   *  ★なぜ直すか
   *    説明文が短すぎると、検索会社がそれを使わず、本文から勝手に文を抜き出します。
   *    その結果、何のページか伝わらない文が検索結果に出ることがあります。
   *  ★中身は間違っていませんでした。足りなかったのは具体です。
   *    もとの文はそのまま先頭に残し、後ろに「何が書いてあるか」を足しています。
   *  ★いずれも手で作っているページです（自動では作り直されません）。
   * ------------------------------------------------------------------ */
  {
    slug: null,
    html: 'news.html',
    desc: 'TRUSTEP JAPAN株式会社のニュース・お知らせ・プレスリリース・メディア掲載情報です。新しいサービスの開始、補助金の公募開始、セミナーや研修の開催、認定・登録に関するお知らせを掲載しています。'
  },
  {
    slug: null,
    html: 'terms.html',
    desc: 'TRUSTEP JAPAN株式会社のウェブサイト利用規約です。当社サービスのご利用にあたっての取り決め、掲載している内容の取り扱い、免責事項などを定めています。ご利用の前にお読みください。'
  },
  {
    slug: null,
    html: 'faq.html',
    desc: 'TRUSTEP JAPAN株式会社へ寄せられるよくあるご質問をまとめています。サービスの内容、料金と費用、ご契約の流れ、サポートの範囲、補助金やAI活用のご相談について、質問と回答の形でお答えしています。'
  },
  {
    slug: null,
    html: 'about.html',
    desc: 'TRUSTEP JAPAN株式会社の会社概要です。代表メッセージ、ミッション、沿革、アクセスを掲載しています。中小企業の経営課題を本気で解決する経営パートナーとして、経営コンサルティング・AIシステム開発・補助金申請支援・生成AI研修を行っています。'
  },
  {
    slug: null,
    html: 'contact.html',
    desc: 'TRUSTEP JAPAN株式会社へのお問い合わせ・無料相談はこちらから。経営課題、AI活用、補助金、人材育成について、お気軽にご相談ください。フォームからのお問い合わせには、原則1営業日以内にご返信します。お電話でも承ります。'
  },
  {
    slug: null,
    html: 'case-studies.html',
    desc: 'TRUSTEP JAPAN株式会社の支援実績・導入事例です。製造業・サービス業・小売業など、業種を超えた経営改善・AI活用・補助金活用の事例を掲載しています。どんな課題に、何をして、どう変わったのかを事例ごとにまとめました。'
  },
  {
    slug: null,
    html: 'privacy-policy.html',
    desc: 'TRUSTEP JAPAN株式会社の個人情報保護方針（プライバシーポリシー）です。当社における個人情報の取得・利用・管理・第三者提供などの取扱いについて定めています。お問い合わせフォームでお預かりした情報の扱いも記載しています。'
  },
  {
    slug: null,
    html: 'blog.html',
    desc: 'TRUSTEP JAPAN 公式ブログ。補助金・助成金、生成AI／DX、経営、営業、資金調達など、中小企業の経営者・事業責任者向けに実務知見を発信しています。補助金の公募要領の読み方から、AIの業務導入の進め方まで、そのまま使える形で書いています。'
  }
];

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsonEsc = (s) => JSON.stringify(s).slice(1, -1);

let ok = 0;
let ng = 0;
console.log('');
console.log(DRY ? '  【確認のみ・書き換えていません】' : '  説明文を差し替えます');
console.log('');

for (const fx of FIXES) {
  /* まず、用意した文そのものが決まりの中に収まっているかを確かめる。
     直したつもりで、また外れた文を入れてしまう事故を防ぐため。 */
  if (fx.desc.length > MAX) {
    console.log(`  ✗ ${fx.html}  用意した文が ${fx.desc.length}字で、まだ上限${MAX}字を超えています`);
    ng++;
    continue;
  }
  if (fx.desc.length < MIN) {
    console.log(`  ✗ ${fx.html}  用意した文が ${fx.desc.length}字で、まだ下限${MIN}字に足りません`);
    ng++;
    continue;
  }

  const hp = join(ROOT, fx.html);
  if (!existsSync(hp)) {
    console.log(`  ✗ ${fx.html}  ファイルがありません`);
    ng++;
    continue;
  }

  let h = readFileSync(hp, 'utf8');
  const before = (h.match(/name="description" content="([^"]*)"/) || [, ''])[1];

  /* ① 検索結果に出る文章。ここは必ず書き換える */
  let metaHit = 0;
  h = h.replace(/(name="description" content=")[^"]*(")/, (m, a, b) => { metaHit++; return a + esc(fx.desc) + b; });
  if (!metaHit) {
    console.log(`  ✗ ${fx.html}  検索結果に出る説明文（meta description）が見つかりません`);
    ng++;
    continue;
  }

  /* ②③ SNS用と構造化データ。
     ★ここが大事です。古い記事は、3か所にそれぞれ別の文を書いていることがあります
       （2026-10-26 の fde-towa がそうでした）。
       別の文なら、それは書き手がわざと分けたものです。勝手に上書きしません。
       同じ文のときだけ、そろえて書き換えます。 */
  const others = [];
  if (before) {
    const ogNeedle = `property="og:description" content="${esc(before)}"`;
    if (h.includes(ogNeedle)) {
      h = h.replace(ogNeedle, `property="og:description" content="${esc(fx.desc)}"`);
      others.push('SNS用');
    }
    const ldNeedle = `"description":"${jsonEsc(before)}"`;
    if (h.includes(ldNeedle)) {
      h = h.replace(ldNeedle, `"description":"${jsonEsc(fx.desc)}"`);
      others.push('構造化データ');
    }
  }

  console.log(`  ✓ ${fx.html}`);
  console.log(`      ${before.length}字 → ${fx.desc.length}字`);
  console.log(
    others.length === 2
      ? '      書き換えた場所: 検索結果 / SNS用 / 構造化データ'
      : `      書き換えた場所: 検索結果${others.length ? ' / ' + others.join(' / ') : ''}` +
        '（ほかは別の文だったので、そのままにしました）'
  );

  if (!DRY) {
    copyFileSync(hp, hp + '.bak-desc');
    writeFileSync(hp, h, 'utf8');

    /* 記事データのほうも直す。直さないと、次の作り直しで長い文が戻る */
    if (fx.slug) {
      const jp = join(ROOT, 'tools', 'article-data', `${fx.slug}.json`);
      if (existsSync(jp)) {
        const d = JSON.parse(readFileSync(jp, 'utf8'));
        d.seo_description = fx.desc;
        writeFileSync(jp, JSON.stringify(d, null, 2) + '\n', 'utf8');
        console.log(`      記事データも更新: tools/article-data/${fx.slug}.json`);
      }
    } else {
      console.log('      記事データなし（HTMLのみ直しました）');
    }
  }
  ok++;
}

console.log('');
console.log(`  直した: ${ok}件 / 直せなかった: ${ng}件`);
if (!DRY && ok) console.log('  控え: 各ファイルの .bak-desc');
console.log('');
if (ng) process.exit(1);
