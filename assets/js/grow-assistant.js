/* ============================================================================
 *  TRUSTEP GROW — AIアシスタント（加盟検討者向け・自己完結ウィジェット）
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  assets/js/ai-assistant.js（本体サービス向け）と同じ形・同じ操作感で、
 *  受け答えだけを「加盟を検討している方」に向けたものへ入れ替えたもの。
 *
 *  回答で守ること（LP制作方針と同じ）:
 *    ・通常の加盟金額、ロイヤリティ率、月額費用は答えない（無料相談でご案内）
 *    ・売上の数字は「試算」と前提を必ず添える。実績・保証として語らない
 *    ・1ヶ月以内は仕組みの構築期間。売上が出る時期の約束はしない
 *    ・案件紹介は受注を保証しない
 *    ・判断に関わることは、必ず無料相談へつなぐ
 * ==========================================================================*/
(function () {
  'use strict';
  if (typeof document === 'undefined') return;

  var ready = function (cb) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', cb, { once: true });
    else cb();
  };

  ready(function init() {
    if (document.getElementById('growChatToggle')) return;

    /* ======================== 見た目 ======================== */
    var css = ''
      + '.gc-toggle{position:fixed;right:22px;bottom:22px;z-index:9990;width:74px;height:74px;border-radius:50%;border:0;cursor:pointer;'
      + 'background:linear-gradient(135deg,#2f7ce8 0%,#0757c9 52%,#071a35 100%);'
      + 'box-shadow:0 14px 36px rgba(7,87,201,.5),inset 0 0 0 2px rgba(25,199,186,.55);color:#fff;display:grid;place-items:center;'
      + 'transition:transform .3s cubic-bezier(.22,1,.36,1),box-shadow .3s ease;animation:gcPulse 2.8s ease-in-out infinite,gcFloat 4s ease-in-out infinite;}'
      + '.gc-toggle:hover{transform:translateY(-4px) scale(1.06);}'
      + '.gc-toggle svg{width:36px;height:36px;stroke:#fff;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;}'
      + '.gc-toggle .gc-eye{fill:#19c7ba;stroke:none;animation:gcBlink 4.5s ease-in-out infinite;}'
      + '.gc-toggle .gc-eye.right{animation-delay:.15s;}'
      + '@keyframes gcBlink{0%,42%,46%,100%{opacity:1;transform:scaleY(1);}44%{opacity:.4;transform:scaleY(.1);}}'
      + '.gc-toggle .gc-tip{fill:#19c7ba;stroke:none;animation:gcTip 1.6s ease-in-out infinite;}'
      + '@keyframes gcTip{0%,100%{opacity:.5;}50%{opacity:1;filter:drop-shadow(0 0 6px #19c7ba);}}'
      + '@keyframes gcFloat{0%,100%{transform:translateY(0);}50%{transform:translateY(-6px);}}'
      + '@keyframes gcPulse{0%,100%{box-shadow:0 10px 30px rgba(7,87,201,.45),0 0 0 0 rgba(0,169,157,.5);}50%{box-shadow:0 10px 30px rgba(7,87,201,.5),0 0 0 16px rgba(0,169,157,0);}}'
      + '.gc-toggle.is-open svg.gc-ico-bot{display:none;}'
      + '.gc-toggle:not(.is-open) svg.gc-ico-close{display:none;}'
      + '.gc-toggle.is-open{animation:none;}'
      + '.gc-badge{position:absolute;top:-4px;right:-4px;width:20px;height:20px;border-radius:50%;background:linear-gradient(135deg,#ff7a45,#e8a93c);color:#fff;font-size:11px;font-weight:700;display:grid;place-items:center;box-shadow:0 3px 8px rgba(255,122,69,.4);}'
      + '.gc-toggle.is-open .gc-badge{display:none;}'

      + '.gc-label{position:fixed;right:108px;bottom:38px;z-index:9991;background:linear-gradient(135deg,rgba(7,26,53,.96),rgba(11,45,92,.96));'
      + 'border:1px solid rgba(25,199,186,.5);border-radius:14px;padding:10px 16px 10px 14px;color:#fff;font-size:13px;letter-spacing:.04em;font-weight:500;'
      + 'box-shadow:0 12px 32px rgba(0,0,0,.4);backdrop-filter:blur(14px);white-space:nowrap;display:flex;align-items:center;gap:8px;cursor:pointer;'
      + 'font-family:"Noto Sans JP",sans-serif;animation:gcLabelIn .8s cubic-bezier(.22,1,.36,1) .9s backwards,gcLabelBob 3.5s ease-in-out 2.2s infinite;}'
      + '.gc-label::after{content:"";position:absolute;right:-7px;top:50%;transform:translateY(-50%) rotate(45deg);width:12px;height:12px;background:rgba(11,45,92,.96);'
      + 'border-right:1px solid rgba(25,199,186,.5);border-top:1px solid rgba(25,199,186,.5);border-bottom-left-radius:2px;}'
      + '.gc-label .gc-dot{width:8px;height:8px;border-radius:50%;background:#52d869;box-shadow:0 0 0 0 rgba(82,216,105,.7);animation:gcDot 1.8s ease-in-out infinite;flex-shrink:0;}'
      + '@keyframes gcDot{0%,100%{box-shadow:0 0 0 0 rgba(82,216,105,.7);}70%{box-shadow:0 0 0 8px rgba(82,216,105,0);}}'
      + '.gc-label strong{color:#19c7ba;font-weight:700;letter-spacing:.06em;}'
      + '.gc-label .gc-sm{display:block;font-size:10px;color:#95c7ff;letter-spacing:.12em;text-transform:uppercase;margin-top:1px;}'
      + '.gc-label.is-hidden{display:none;}'
      + '@keyframes gcLabelIn{from{opacity:0;transform:translateX(20px) scale(.9);}to{opacity:1;transform:translateX(0) scale(1);}}'
      + '@keyframes gcLabelBob{0%,100%{transform:translateX(0);}50%{transform:translateX(-4px);}}'

      + '.gc-panel{position:fixed;right:22px;bottom:104px;z-index:9989;width:382px;max-width:calc(100vw - 44px);height:582px;max-height:calc(100vh - 150px);'
      + 'background:linear-gradient(180deg,#071a35 0%,#0b2d5c 100%);border:1px solid rgba(120,160,220,.22);border-radius:20px;'
      + 'box-shadow:0 24px 60px rgba(0,0,0,.5);display:none;flex-direction:column;overflow:hidden;opacity:0;transform:translateY(14px) scale(.98);'
      + 'transition:opacity .3s cubic-bezier(.22,1,.36,1),transform .3s cubic-bezier(.22,1,.36,1);font-family:"Noto Sans JP",sans-serif;}'
      + '.gc-panel.is-open{display:flex;opacity:1;transform:translateY(0) scale(1);}'
      + '.gc-head{padding:17px 20px;background:linear-gradient(135deg,rgba(0,169,157,.2),rgba(7,87,201,.1));border-bottom:1px solid rgba(120,160,220,.14);display:flex;align-items:center;gap:12px;}'
      + '.gc-ava{width:42px;height:42px;border-radius:50%;background:linear-gradient(135deg,#0757c9,#00a99d);display:grid;place-items:center;color:#fff;font-weight:900;font-size:16px;flex-shrink:0;position:relative;}'
      + '.gc-ava::after{content:"";position:absolute;bottom:2px;right:2px;width:10px;height:10px;border-radius:50%;background:#52d869;border:2px solid #071a35;}'
      + '.gc-ttl{flex:1;min-width:0;}'
      + '.gc-ttl .gc-nm{color:#fff;font-weight:700;font-size:14px;letter-spacing:.02em;}'
      + '.gc-ttl .gc-st{color:#95c7ff;font-size:11px;letter-spacing:.06em;}'
      + '.gc-close{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);color:#b8c5d8;width:30px;height:30px;border-radius:50%;cursor:pointer;display:grid;place-items:center;font-size:14px;transition:background .2s ease,color .2s ease;}'
      + '.gc-close:hover{background:rgba(255,122,69,.22);color:#fff;}'
      + '.gc-msgs{flex:1;overflow-y:auto;padding:18px 18px 8px;display:flex;flex-direction:column;gap:10px;scrollbar-width:thin;scrollbar-color:rgba(0,169,157,.35) transparent;}'
      + '.gc-msgs::-webkit-scrollbar{width:5px;}.gc-msgs::-webkit-scrollbar-thumb{background:rgba(0,169,157,.35);border-radius:3px;}'
      + '.gc-msg{display:flex;gap:8px;max-width:88%;animation:gcMsgIn .35s cubic-bezier(.22,1,.36,1);}'
      + '@keyframes gcMsgIn{from{opacity:0;transform:translateY(8px);}to{opacity:1;transform:translateY(0);}}'
      + '.gc-msg.bot{align-self:flex-start;}.gc-msg.user{align-self:flex-end;flex-direction:row-reverse;}'
      + '.gc-msg-av{width:28px;height:28px;border-radius:50%;flex-shrink:0;display:grid;place-items:center;font-size:11px;font-weight:900;color:#fff;}'
      + '.gc-msg.bot .gc-msg-av{background:linear-gradient(135deg,#0757c9,#00a99d);}'
      + '.gc-msg.user .gc-msg-av{background:linear-gradient(135deg,#19c7ba,#008b81);}'
      + '.gc-bub{padding:11px 14px;border-radius:14px;font-size:13.5px;line-height:1.85;color:#f0f4fa;letter-spacing:.02em;word-wrap:break-word;}'
      + '.gc-msg.bot .gc-bub{background:rgba(255,255,255,.07);border:1px solid rgba(120,160,220,.16);border-bottom-left-radius:4px;}'
      + '.gc-msg.user .gc-bub{background:linear-gradient(135deg,rgba(0,169,157,.3),rgba(7,87,201,.25));border:1px solid rgba(25,199,186,.4);border-bottom-right-radius:4px;}'
      + '.gc-bub a{color:#19c7ba;text-decoration:underline;text-underline-offset:2px;font-weight:700;}'
      + '.gc-bub strong{color:#fff;}'
      + '.gc-bub .gc-note{display:block;margin-top:7px;font-size:11.5px;color:#9fb3cc;line-height:1.75;}'
      + '.gc-typing{display:inline-flex;gap:3px;align-items:center;padding:2px 0;}'
      + '.gc-typing span{width:6px;height:6px;border-radius:50%;background:#95c7ff;animation:gcBounce 1.2s ease-in-out infinite;}'
      + '.gc-typing span:nth-child(2){animation-delay:.2s;}.gc-typing span:nth-child(3){animation-delay:.4s;}'
      + '@keyframes gcBounce{0%,80%,100%{opacity:.3;transform:scale(.8);}40%{opacity:1;transform:scale(1);}}'
      + '.gc-qr{display:flex;flex-wrap:wrap;gap:6px;padding:4px 18px 12px;border-top:1px dashed rgba(120,160,220,.12);margin-top:4px;}'
      + '.gc-qr button{background:rgba(0,169,157,.12);border:1px solid rgba(25,199,186,.35);color:#d8f3f0;font-size:12px;padding:7px 12px;border-radius:16px;cursor:pointer;transition:all .25s ease;font-family:inherit;}'
      + '.gc-qr button:hover{background:rgba(0,169,157,.28);border-color:rgba(25,199,186,.6);transform:translateY(-1px);}'
      + '.gc-form{padding:13px 16px;background:rgba(4,15,34,.6);border-top:1px solid rgba(120,160,220,.14);display:flex;gap:8px;align-items:center;}'
      + '.gc-form input{flex:1;background:rgba(255,255,255,.06);border:1px solid rgba(120,160,220,.2);border-radius:20px;padding:10px 16px;color:#fff;font-size:16px;font-family:inherit;outline:none;transition:border-color .2s ease,background .2s ease;}'
      + '.gc-form input::placeholder{color:#6a87b3;font-size:13px;}'
      + '.gc-form input:focus{border-color:#19c7ba;background:rgba(255,255,255,.1);}'
      + '.gc-send{width:38px;height:38px;border-radius:50%;border:0;cursor:pointer;background:linear-gradient(135deg,#0757c9,#00a99d);color:#fff;display:grid;place-items:center;transition:transform .2s ease;box-shadow:0 4px 12px rgba(0,169,157,.4);flex-shrink:0;}'
      + '.gc-send:hover{transform:translateY(-1px) scale(1.05);}'
      + '.gc-send svg{width:16px;height:16px;fill:#fff;stroke:none;}'
      + '.gc-foot{text-align:center;font-size:10px;color:#6a87b3;padding:6px 10px;letter-spacing:.04em;background:rgba(4,15,34,.4);line-height:1.6;}'
      /* スマホ: 画面下の固定CTAと重ならない高さに置く */
      + '@media (max-width:860px){'
      + '.gc-toggle{width:58px;height:58px;right:14px;bottom:104px;}'
      + '.gc-toggle svg{width:28px;height:28px;}'
      + '.gc-label{right:80px;bottom:114px;font-size:12px;padding:8px 12px;}'
      + '.gc-label .gc-sm{display:none;}'
      + '.gc-panel{right:10px;bottom:170px;width:calc(100vw - 20px);height:calc(100vh - 200px);}'
      + '}'
      + '@media (prefers-reduced-motion: reduce){.gc-toggle,.gc-toggle .gc-eye,.gc-toggle .gc-tip,.gc-label,.gc-label .gc-dot{animation:none !important;}}';

    var styleEl = document.createElement('style');
    styleEl.id = 'grow-assistant-css';
    styleEl.textContent = css;
    document.head.appendChild(styleEl);

    /* ======================== 組み立て ======================== */
    var html = ''
      + '<div id="growChatLabel" class="gc-label" role="button" tabindex="0" aria-label="AIアシスタントに相談する">'
      + '<span class="gc-dot" aria-hidden="true"></span>'
      + '<span><strong>AIアシスタント</strong>に相談<span class="gc-sm">24h Online · Free</span></span>'
      + '</div>'
      + '<button id="growChatToggle" class="gc-toggle" aria-label="AIアシスタントを開く" aria-expanded="false">'
      + '<svg class="gc-ico-bot" viewBox="0 0 48 48" aria-hidden="true">'
      + '<line x1="24" y1="6" x2="24" y2="12"/><circle class="gc-tip" cx="24" cy="5" r="2.4"/>'
      + '<rect x="9" y="12" width="30" height="22" rx="6" ry="6"/>'
      + '<circle class="gc-eye" cx="18" cy="22" r="2.6"/><circle class="gc-eye right" cx="30" cy="22" r="2.6"/>'
      + '<line x1="17" y1="29" x2="31" y2="29" stroke-width="1.6"/>'
      + '<line x1="6" y1="20" x2="6" y2="26"/><line x1="42" y1="20" x2="42" y2="26"/>'
      + '<line x1="20" y1="38" x2="28" y2="38"/><line x1="14" y1="42" x2="34" y2="42"/></svg>'
      + '<svg class="gc-ico-close" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M6 18L18 6"/></svg>'
      + '<span class="gc-badge" aria-hidden="true">1</span>'
      + '</button>'
      + '<div id="growChatPanel" class="gc-panel" role="dialog" aria-labelledby="growChatTitle" aria-hidden="true">'
      + '<div class="gc-head">'
      + '<div class="gc-ava" aria-hidden="true">G</div>'
      + '<div class="gc-ttl"><div class="gc-nm" id="growChatTitle">TRUSTEP GROW AIアシスタント</div>'
      + '<div class="gc-st">● オンライン｜加盟のご質問にお答えします</div></div>'
      + '<button id="growChatClose" class="gc-close" aria-label="チャットを閉じる">✕</button>'
      + '</div>'
      + '<div id="growChatMsgs" class="gc-msgs" aria-live="polite"></div>'
      + '<div id="growChatQr" class="gc-qr"></div>'
      + '<form id="growChatForm" class="gc-form" autocomplete="off">'
      + '<input id="growChatInput" type="text" placeholder="ご質問を入力…" aria-label="メッセージを入力" maxlength="200" />'
      + '<button type="submit" class="gc-send" aria-label="送信"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 21l21-9L2 3v7l15 2-15 2z"/></svg></button>'
      + '</form>'
      + '<div class="gc-foot">※ あらかじめ用意した回答による自動応答です。費用・条件の確定したご案内は無料相談で行います。</div>'
      + '</div>';

    var root = document.createElement('div');
    root.id = 'grow-assistant-root';
    root.innerHTML = html;
    document.body.appendChild(root);

    var toggle = document.getElementById('growChatToggle');
    var panel = document.getElementById('growChatPanel');
    var closeBtn = document.getElementById('growChatClose');
    var msgs = document.getElementById('growChatMsgs');
    var form = document.getElementById('growChatForm');
    var input = document.getElementById('growChatInput');
    var qrBox = document.getElementById('growChatQr');
    var label = document.getElementById('growChatLabel');

    var CTA = '<a href="#contact" data-cta="chatbot">無料相談のお申し込みはこちら</a>';

    /* ======================== 受け答え ======================== */
    var INTENTS = [
      { id: 'greet', keywords: ['こんにちは', 'はじめまして', 'はじめて', 'よろしく', 'おはよう', 'こんばんは', 'hello', 'hi'],
        answer: 'こんにちは。<strong>TRUSTEP GROW</strong> のAIアシスタントです。事業の内容・対象の方・本部の支援・費用の考え方まで、気になるところからお聞きください。' },

      { id: 'overview', keywords: ['どんな事業', 'とは', '事業内容', '概要', '何をする', 'なにをする', 'ビジネスモデル', 'fc', 'フランチャイズ', '加盟とは'],
        answer: 'TRUSTEP GROWは、<strong>企業の成長を支援する事業</strong>を展開するフランチャイズです。扱う領域は4つあります。<br>'
          + '<strong>業務改善</strong>（AIとシステムで現場の手間を減らす）／<strong>販路開拓</strong>（集客導線と商談の進め方）／'
          + '<strong>新規事業の立ち上げ</strong>／<strong>人材育成・人材採用</strong>。<br>'
          + '加盟された方は顧客との関係づくり・ヒアリング・提案・進行を担い、システム構築は<strong>TRUSTEP AI</strong>、商談は<strong>営業コパイロット</strong>が支えます。' },

      { id: 'target', keywords: ['一人', 'ひとり', '個人', '対象', '誰向け', 'だれ向け', '向いて', '法人', '中小企業', '新規事業', '副業'],
        answer: '対象は<strong>一人社長・少人数の事業者</strong>と、<strong>既存の営業力や顧客基盤を活かしたい中小企業</strong>です。<br>'
          + '一人でも加盟いただけます。法人の新規事業として、担当者の育成と役割分担を進めながら広げる形にも対応します。<br>'
          + 'ご自身の事業との相性は、無料相談で現在のお仕事を伺ったうえでご説明します。' },

      { id: 'knowledge', keywords: ['知識', '未経験', 'できるか', '初心者', '素人', '難しい', '不安', '勉強', '覚える'],
        answer: '専門知識がない段階からでも、本部の仕組みと支援を活用して取り組めます。<br>'
          + 'ただし、<strong>操作や顧客支援の進め方を学び、実践していただく必要</strong>はあります。「何もしなくても回る」事業ではありません。<br>'
          + '初回商談には本部が同席し、初案件は納品まで支援しますので、実際の商談を通じて進め方を身につけられます。' },

      { id: 'engineer', keywords: ['エンジニア', '採用', '技術者', 'プログラ', '開発者', '人を雇'],
        answer: '<strong>加盟される方がエンジニアを採用することは前提としていません。</strong><br>'
          + 'システム構築にはTRUSTEP AIを使い、設計・構築・検査・修正を進めます。開発にかかる費用と時間を抑えられる仕組みです。' },

      { id: 'systems', keywords: ['システム', 'コパイロット', 'trustep ai', 'ai', 'ツール', '何が使える', '機能', 'デモ', '画面'],
        answer: '中心となるのは二つです。<br>'
          + '<strong>営業コパイロット</strong>…商談中に次に聞くべき質問や伝える内容を支援し、商談後は良かった点・改善点・次の行動を振り返ります。AIロールプレイでの練習もできます。<br>'
          + '<strong>TRUSTEP AI</strong>…顧客の要望から設計・構築・検査・修正を進め、本番運用できる業務システムを提供します。<br>'
          + 'あわせて、Meta広告運用支援システムと顧客・案件管理システムもお渡しします。<span class="gc-note">実際の画面は無料相談でデモをご覧いただけます。</span>' },

      { id: 'support', keywords: ['支援', 'サポート', '本部', '同席', 'コンサル', '相談できる', 'フォロー', '面倒'],
        answer: '本部の支援は次のとおりです。<br>'
          + '・初回商談への本部同席<br>・初案件の納品支援<br>・AIチャット相談<br>・提案資料と顧客向け契約書のひな形の提供<br>'
          + '・<strong>今なら、加盟後6ヶ月間・手厚い本部コンサル</strong><br>・実績とノウハウの共有、状況に応じた案件紹介<br>'
          + '<span class="gc-note">支援の具体的な対象・回数・範囲は加盟条件に応じて個別にご案内します。無期限・無制限の有人支援ではありません。</span>' },

      { id: 'bonus', keywords: ['特典', 'プレゼント', '広告', 'meta', '管理システム', '顧客管理', '案件管理', '動画', '学習', '研修', '10'],
        answer: '加盟特典は<strong>12あります</strong>。<br>'
          + '① 加盟金0円 ② 加盟後6ヶ月間の本部伴走 ③ Meta広告運用支援システム ④ 営業コパイロット '
          + '⑤ 顧客・案件管理システム ⑥ 初回商談への本部同席 ⑦ 初案件の納品まで本部が伴走 '
          + '⑧ 提案資料・契約書のひな形一式 ⑨ 自社LP・集客導線の構築 ⑩ AIチャット相談 '
          + '⑪ 本部の導入事例を提案に使える ⑫ システム利用料が6ヶ月間無料。<br>'
          + '<strong>自社で同じものを用意すると、総額およそ1,290万円。事前予約の先着5社は、これが0円です。</strong><br>'
          + '<span class="gc-note">動画学習コンテンツは現在制作中で、10の特典には含めていません。各特典の適用条件・提供範囲、広告費などの負担条件は、無料相談で個別にご案内します。</span>' },

      { id: 'revenue', keywords: ['売上', '収益', '儲か', '稼げ', '年商', '月商', '単価', '30万', '利益', 'いくらになる', '収入'],
        answer: '受注単価は<strong>1件あたり月額30万円を想定</strong>し、一人あたり30件の稼働案件への対応を運営上の想定としています。<br>'
          + '5件稼働で月商150万円、10件で300万円、20件で600万円、30件で900万円（年商換算1億800万円）という<strong>試算</strong>です。<br>'
          + '<span class="gc-note">これは各契約が月額30万円で12ヶ月継続した場合の売上試算で、実績や収益の保証ではありません。案件内容・支援量・習熟度により対応件数は変わり、利益は売上からロイヤリティ・広告費・各種利用料等を差し引いた額になります。</span>' },

      { id: 'cost', keywords: ['費用', '料金', '加盟金', 'いくら', '初期費用', 'ロイヤリティ', '月額', '金額', 'コスト', '支払'],
        answer: '現在は<strong>事前予約を先着5社で受け付けています</strong>。この枠でご加盟いただく方は<strong>加盟金0円</strong>、加盟後6ヶ月間・手厚い本部コンサル付きです。5社に達した時点で受付を終了します。本募集の開始時期は未定で、決まり次第ご案内します。<br>'
          + '加盟金以外の費用・利用条件・特典の適用条件・期間終了後の支援については、ご状況によって変わるため、<strong>無料相談で個別にご案内しています</strong>。この場での確定したご案内は控えております。<br>'
          + CTA },

      { id: 'timeline', keywords: ['1ヶ月', '一ヶ月', 'いつから', '期間', 'どれくらい', 'いつ売上', '立ち上げ', '準備'],
        answer: '加盟後1ヶ月以内に、TRUSTEP AIでLP制作から集客導線までの仕組みを構築します。<br>'
          + '<span class="gc-note">この1ヶ月以内は「仕組みの構築期間」です。受注や売上が発生する時期を保証するものではありません。</span>'
          + 'その後、初回商談には本部が同席し、初案件は納品まで支援を受けながら進めます。' },

      { id: 'leads', keywords: ['案件紹介', '紹介', '集客', '見込み客', '顧客はどう', 'お客さんは', '営業先'],
        answer: '集客は、ご自身のLP・集客導線づくりと広告運用の支援でお手伝いします。あわせて、案件内容や対応分野・稼働状況に応じて<strong>本部から案件を紹介する場合があります</strong>。<br>'
          + '<span class="gc-note">紹介件数や受注を保証するものではありません。既存の顧客・取引先への提案を軸に考えていただくのが現実的です。</span>' },

      { id: 'flow', keywords: ['流れ', '手続き', 'ステップ', '進め方', '始め方', '申し込み', '契約', 'どうすれば'],
        answer: '進め方は5段階です。<br>'
          + '<strong>01 無料相談</strong>…事業内容・本部の支援・ご自身の事業との相性・費用と条件を確認<br>'
          + '<strong>02 条件確認・加盟手続き</strong><br><strong>03 立ち上げ準備</strong>…1ヶ月以内にLP・集客導線・管理環境を整備<br>'
          + '<strong>04 商談・初案件の提供</strong>…初回商談は本部が同席<br><strong>05 改善・拡大</strong><br>'
          + 'まずは01の無料相談からです。' + CTA },

      { id: 'area', keywords: ['エリア', '地域', '地方', '全国', 'オンライン', '東京以外', '出張', '場所'],
        answer: '全国どちらからでもご検討いただけます。無料相談や本部とのやり取りはオンラインで対応しています。' },

      { id: 'company', keywords: ['運営', '会社', '本部はどこ', '代表', '誰が', '信頼', '実績', '何年'],
        answer: '本部はTRUSTEP JAPAN株式会社（東京都千代田区九段南）です。代表の飛田昌邦は大手総合商社で営業職として12年、年間優秀社員賞を6年連続7回受賞したのち、2020年3月に独立。現在は業種を問わず中小企業の経営改善・業務革新を支援しています（支援実績400社以上）。<br>'
          + '<span class="gc-note">加盟店の導入事例・売上実績は、公開の許可と内容の確認が取れたものから順次掲載します。</span>' },

      { id: 'contact', keywords: ['相談', '問い合わせ', '話を聞', '詳しく', '資料', '連絡', '電話', '会いたい', '説明'],
        answer: '無料相談では、事業の内容・本部の支援・ご自身の事業との相性・費用と条件をご説明します。<strong>その場で加盟契約をお願いすることはありません。</strong><br>'
          + 'お名前とメールアドレスだけでお申し込みいただけます（約30秒）。<br>' + CTA
          + '<span class="gc-note">お急ぎの場合は 03-6869-5250（平日 9:00-18:00）へお電話ください。</span>' },

      { id: 'thanks', keywords: ['ありがとう', '感謝', '助かり', 'わかりました', '了解'],
        answer: 'ありがとうございます。他に気になる点があれば、どうぞお聞きください。判断に関わる費用や条件は、無料相談で具体的にご説明します。' }
    ];

    var QUICK_REPLIES = ['どんな事業ですか', '一人でも始められますか', '費用を知りたい', '本部の支援は？', '売上の見込みは？', '無料相談したい'];

    function findIntent(text) {
      var q = String(text || '').toLowerCase();
      var best = null, bestScore = 0;
      for (var i = 0; i < INTENTS.length; i++) {
        var score = 0;
        for (var j = 0; j < INTENTS[i].keywords.length; j++) {
          if (q.indexOf(INTENTS[i].keywords[j].toLowerCase()) !== -1) score++;
        }
        if (score > bestScore) { bestScore = score; best = INTENTS[i]; }
      }
      return best;
    }

    function esc(s) {
      return String(s).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    }

    function addMessage(role, html) {
      var wrap = document.createElement('div');
      wrap.className = 'gc-msg ' + role;
      var av = document.createElement('div');
      av.className = 'gc-msg-av';
      av.textContent = role === 'bot' ? 'G' : 'あ';
      var bub = document.createElement('div');
      bub.className = 'gc-bub';
      bub.innerHTML = html;
      wrap.appendChild(av); wrap.appendChild(bub);
      msgs.appendChild(wrap);
      msgs.scrollTop = msgs.scrollHeight;
    }

    function addTyping() {
      var wrap = document.createElement('div');
      wrap.className = 'gc-msg bot'; wrap.id = 'growChatTyping';
      wrap.innerHTML = '<div class="gc-msg-av">G</div><div class="gc-bub"><span class="gc-typing"><span></span><span></span><span></span></span></div>';
      msgs.appendChild(wrap);
      msgs.scrollTop = msgs.scrollHeight;
    }
    function removeTyping() { var t = document.getElementById('growChatTyping'); if (t) t.remove(); }

    function renderQuickReplies() {
      qrBox.innerHTML = '';
      QUICK_REPLIES.forEach(function (qr) {
        var b = document.createElement('button');
        b.type = 'button'; b.textContent = qr;
        b.addEventListener('click', function () { handleInput(qr); });
        qrBox.appendChild(b);
      });
    }

    function handleInput(text) {
      var q = String(text || '').trim();
      if (!q) return;
      addMessage('user', esc(q));
      input.value = '';
      addTyping();
      try {
        if (typeof window.gtag === 'function') {
          window.gtag('event', 'chatbot_message', { page_path: location.pathname });
        }
      } catch (e) {}
      setTimeout(function () {
        removeTyping();
        var intent = findIntent(q);
        if (intent) {
          addMessage('bot', intent.answer);
        } else {
          addMessage('bot', 'ご質問ありがとうございます。その点は、ご状況を伺ったうえで担当者から直接お答えした方が確実です。<br>'
            + CTA + '<span class="gc-note">お急ぎの場合は 03-6869-5250（平日 9:00-18:00）へ。事業内容・対象の方・本部の支援・費用の考え方・進め方については、この場でもお答えできます。</span>');
        }
      }, 520);
    }

    function openPanel() {
      panel.classList.add('is-open');
      panel.setAttribute('aria-hidden', 'false');
      toggle.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
      setTimeout(function () { try { input.focus({ preventScroll: true }); } catch (e) {} }, 320);
      if (msgs.childElementCount === 0) {
        addMessage('bot', 'こんにちは。<strong>TRUSTEP GROW</strong> のAIアシスタントです。<br>現在、<strong>加盟の事前予約を先着5社で受け付けています</strong>。<br>'
          + '事業の内容、対象となる方、本部の支援、進め方まで、気になるところからお聞きください。<br>'
          + '<span class="gc-note">費用や条件の確定したご案内は、無料相談で担当者から行います。</span>');
        renderQuickReplies();
        try {
          if (typeof window.gtag === 'function') {
            window.gtag('event', 'chatbot_open', { page_path: location.pathname });
          }
        } catch (e) {}
      }
    }

    function closePanel() {
      panel.classList.remove('is-open');
      panel.setAttribute('aria-hidden', 'true');
      toggle.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    }

    toggle.addEventListener('click', function () {
      if (panel.classList.contains('is-open')) closePanel(); else openPanel();
    });
    closeBtn.addEventListener('click', closePanel);
    form.addEventListener('submit', function (e) { e.preventDefault(); handleInput(input.value); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && panel.classList.contains('is-open')) closePanel();
    });

    // 吹き出しからも開ける。開いている間は吹き出しを隠す
    var openIfClosed = function () { if (!panel.classList.contains('is-open')) openPanel(); };
    label.addEventListener('click', openIfClosed);
    label.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openIfClosed(); }
    });
    var syncLabel = function () {
      if (panel.classList.contains('is-open')) label.classList.add('is-hidden');
      else label.classList.remove('is-hidden');
    };
    new MutationObserver(syncLabel).observe(panel, { attributes: true, attributeFilter: ['class'] });
    syncLabel();

    /* ----------------------------------------------------------------
     * 画面を隠さないための出し入れ
     *   ・相談フォームが見えている間は引っ込める（送信ボタンを隠さない）
     *   ・スマホでは、画面下の固定CTAが出るまで表示しない
     *     （最初の画面で「無料相談で事業の詳細を聞く」に重ねないため）
     * ---------------------------------------------------------------- */
    var formBox = document.getElementById('growFormBox');
    var formVisible = false;

    function updateVisibility() {
      if (panel.classList.contains('is-open')) return;
      var isPhone = window.innerWidth <= 860;
      var tooHigh = isPhone && window.scrollY < 520;   // 固定CTAと同じ出現位置
      var hide = formVisible || tooHigh;
      toggle.style.display = hide ? 'none' : '';
      label.style.display = hide ? 'none' : '';
    }

    if (formBox && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { formVisible = en.isIntersecting; });
        updateVisibility();
      }, { threshold: 0.01 }).observe(formBox);
    }
    window.addEventListener('scroll', updateVisibility, { passive: true });
    window.addEventListener('resize', updateVisibility);
    updateVisibility();
  });
})();
