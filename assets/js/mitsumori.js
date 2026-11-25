/*!
 * ============================================================================
 *  TRUSTEP JAPAN - かんたん見積診断エンジン  (mitsumori.js)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 *  当社のテンプレート等に相当する部分の権利は当社に留保されます。
 * ----------------------------------------------------------------------------
 *  用途: trust-forge-mitsumori.html。5問の回答から費用と期間の目安を出し、
 *        そのまま相談を送れるところまでを担う。
 *  依存: なし（素のJavaScript / 外部ライブラリ不要）
 *
 *  金額の出どころ:
 *    trust-forge-lp.html の料金プランに合わせている。勝手な数字は作らない。
 *      プランA スモールスタート : 10万円〜 / 単機能のMVP / 最短2週間
 *      プランB スタンダード開発 : 50万円〜 / 複数機能の本格システム / 2〜2.5ヶ月
 *      プランC エンタープライズ : お見積 / 複数システム連携・全社DX基盤
 *    回答から「規模の点数（0〜10点）」を出し、上の3プランの区切りに当てている。
 *    範囲の下限は必ず10万円以上になる。断定はせず、必ず目安だと書く。
 *
 *  送信先:
 *    https://trustep-japan.co.jp/send-mail.php のみ。外部サービスへは送らない。
 * ============================================================================
 */
(function () {
  'use strict';

  var ENDPOINT = 'https://trustep-japan.co.jp/send-mail.php';
  var STORAGE_KEY = 'tj_mitsumori_v1';

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ================================================================== *
   *  1. 5つの問い
   *     score = 規模の点数。大きいほど作るものが広い。
   * ================================================================== */
  var QUESTIONS = [
    {
      key: 'q1',
      short: '楽にしたいこと',
      legend: '何を楽にしたいですか。',
      hint: 'いちばん時間を取られているものを1つお選びください。あとで変えられます。',
      options: [
        { v: '請求書や見積書の作成', score: 1 },
        { v: '毎月のデータ集計', score: 0 },
        { v: '問い合わせへの返信', score: 1 },
        { v: '在庫や受発注の管理', score: 2 },
        { v: '社内の情報共有', score: 1 },
        { v: 'その他', score: 1 }
      ]
    },
    {
      key: 'q2',
      short: 'いまのやり方',
      legend: 'いまはどうしていますか。',
      hint: 'いまの道具が分かると、作り直しが要るのか、取り込めるのかが決まります。',
      options: [
        { v: 'Excelや手書き', score: 0 },
        { v: '紙とメール', score: 1 },
        { v: '既存のソフトがあるが使いにくい', score: 1 },
        { v: '何もしていない', score: 0 }
      ]
    },
    {
      key: 'q3',
      short: '使う人数',
      legend: '使う人は何人くらいですか。',
      hint: '人数で、権限の分け方と画面の作りが変わります。',
      options: [
        { v: '1〜3人', score: 0 },
        { v: '4〜10人', score: 1 },
        { v: '11〜30人', score: 2 },
        { v: '31人以上', score: 3 }
      ]
    },
    {
      key: 'q4',
      short: '希望時期',
      legend: 'いつ頃までに使いたいですか。',
      hint: 'お急ぎのときは、範囲を絞って先に動くものをお渡しします。',
      options: [
        { v: '今すぐ', score: 0 },
        { v: '1〜2ヶ月', score: 1 },
        { v: '3ヶ月以降', score: 1 },
        { v: 'まだ決めていない', score: 0 }
      ]
    },
    {
      key: 'q5',
      short: 'つなぎたい先',
      legend: '他のシステムとつなぎたいものはありますか。',
      hint: '分からなければ「わからない」で構いません。つながなくても使えるように作ります。',
      options: [
        { v: '会計ソフト', score: 2 },
        { v: '販売管理', score: 2 },
        { v: 'チャットツール', score: 1 },
        { v: 'つなぎたいものはない', score: 0 },
        { v: 'わからない', score: 0 }
      ]
    }
  ];

  /* ================================================================== *
   *  2. 点数から出す、プラン・費用・期間
   *     下限は必ず10万円（プランAの最低価格）以上にする。
   * ================================================================== */
  var TIERS = [
    {
      max: 2,
      plan: 'プランA スモールスタート',
      planNote: '単機能のMVPから始める形です',
      cost: '10万円〜20万円くらい',
      period: '2〜3週間ほど',
      periodNote: 'プランAの「最短2週間」に当たる規模です'
    },
    {
      max: 4,
      plan: 'プランA スモールスタート（やや広め）',
      planNote: '単機能ですが、作る範囲が少し広い形です',
      cost: '20万円〜40万円くらい',
      period: '3〜5週間ほど',
      periodNote: 'プランA（10万円〜）の範囲に収まる規模です'
    },
    {
      max: 6,
      plan: 'プランA の上限〜プランB の入口',
      planNote: 'どちらになるかは、お話を伺って決めます',
      cost: '40万円〜60万円くらい',
      period: '1.5〜2ヶ月ほど',
      periodNote: 'プランA（10万円〜）とプランB（50万円〜）の境目です'
    },
    {
      max: 8,
      plan: 'プランB スタンダード開発',
      planNote: '複数機能の本格システムとして作る形です',
      cost: '50万円〜100万円くらい',
      period: '2〜2.5ヶ月ほど',
      periodNote: 'プランBの「2〜2.5ヶ月で本番運用」に当たる規模です'
    },
    {
      max: 99,
      plan: 'プランC エンタープライズ',
      planNote: '複数システム連携・全社で使う基盤に当たります',
      cost: 'お見積（個別に算定します）',
      period: '3ヶ月以上',
      periodNote: '一度にではなく、区切ってお渡しする形をご提案します'
    }
  ];

  /* ================================================================== *
   *  3. 「その方の場合に作ることになるもの」
   * ================================================================== */
  var BUILD_Q1 = {
    '請求書や見積書の作成':
      '受注や案件の情報から請求書と見積書を自動で作り、PDFにしてメールで送るところまで',
    '毎月のデータ集計':
      '毎月の数字を自動で集計して、1つの画面とExcelの書き出しで見られるようにするところまで',
    '問い合わせへの返信':
      'よくある問い合わせに返信の下書きを自動で作り、担当者が確認してから送るところまで',
    '在庫や受発注の管理':
      '在庫の数と受発注の状況を1つの画面にまとめ、在庫が減ったら発注の候補を出すところまで',
    '社内の情報共有':
      '社内の資料・連絡・手順を1か所に集めて、言葉で検索して探せるようにするところまで',
    'その他':
      'いま手作業でされている工程を1つ選び、入力から出力までを自動でつなぐところまで'
  };

  var BUILD_Q2 = {
    'Excelや手書き':
      'いまお使いのExcelをそのまま取り込めるようにします（作り直しは不要です）',
    '紙とメール':
      '紙の台帳の項目をそのまま画面に写し、入力はスマホからでもできるようにします',
    '既存のソフトがあるが使いにくい':
      'いまのソフトから必要なデータを書き出して移し、使いにくい画面だけを置き換えます',
    '何もしていない':
      '最初に入れる項目を一緒に決めて、まず1つの業務だけで動かし始めます'
  };

  var BUILD_Q3 = {
    '1〜3人': '人数が少ないので、権限の設定は簡単なものにして、画面を増やしすぎないようにします',
    '4〜10人': '担当ごとに、見える範囲と直せる範囲を分けられるようにします',
    '11〜30人': '部署と役職で権限を分け、誰がいつ直したかの記録を残します',
    '31人以上': '全社で使う前提で、権限・操作の記録・同時に使ったときの速さを設計します'
  };

  var BUILD_Q5 = {
    '会計ソフト':
      '会計ソフトへは、まずCSVの書き出しでつなぎます（直接つなげるかは、お使いのソフトを確認してから判断します）',
    '販売管理':
      '販売管理とは、どのデータをどちら向きに渡すかを先に決めてからつなぎます',
    'チャットツール':
      'ChatworkやSlackなどへ、必要な通知を自動で流せるようにします',
    'つなぎたいものはない':
      '外部とはつながず、1つの中で完結させます（後からつなぐこともできます）',
    'わからない':
      'つなぐ先は、ご相談の中で一緒に洗い出します。何ともつながなくても単独で使えるように作ります'
  };

  var BUILD_Q4 = {
    '今すぐ': 'お急ぎなので、いちばん効く1機能だけを先にお渡しし、残りは後から足します',
    '1〜2ヶ月': '設計から運用開始までを、この期間に収まるよう区切ってお渡しします',
    '3ヶ月以降': '時間に余裕があるので、業務の流れの見直しも一緒に設計できます',
    'まだ決めていない': '時期が未定でも、まず費用と効果だけ確かめてからご判断いただけます'
  };

  /* ================================================================== *
   *  4. 回答の保存（途中で止めても戻れる）
   * ================================================================== */
  var state = { answers: {}, index: 0, done: false };

  function save() {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
        answers: state.answers, index: state.index, done: state.done
      }));
    } catch (e) { /* 保存できなくても診断は続けられる */ }
  }

  function restore() {
    try {
      var raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      var d = JSON.parse(raw);
      if (!d || typeof d !== 'object') return;
      // 保存されている回答のうち、いまの選択肢に実在するものだけ受け入れる
      QUESTIONS.forEach(function (q) {
        var v = d.answers && d.answers[q.key];
        if (typeof v !== 'string') return;
        for (var i = 0; i < q.options.length; i++) {
          if (q.options[i].v === v) { state.answers[q.key] = v; return; }
        }
      });
      state.done = d.done === true && answeredCount() === QUESTIONS.length;
      var idx = parseInt(d.index, 10);
      state.index = (isFinite(idx) && idx >= 0 && idx < QUESTIONS.length) ? idx : 0;
    } catch (e) { /* 壊れていたら最初から */ }
  }

  function answeredCount() {
    var n = 0;
    QUESTIONS.forEach(function (q) { if (state.answers[q.key]) n++; });
    return n;
  }

  /* ================================================================== *
   *  5. 診断（回答が欠けていても必ず何か出す）
   * ================================================================== */
  function answerOf(q) {
    var v = state.answers[q.key];
    for (var i = 0; i < q.options.length; i++) {
      if (q.options[i].v === v) return q.options[i];
    }
    // 未回答のときは、いちばん小さく見積もる選択肢を使う（行き止まりを作らない）
    var min = q.options[0];
    q.options.forEach(function (o) { if (o.score < min.score) min = o; });
    return min;
  }

  function diagnose() {
    var score = 0, picked = {};
    QUESTIONS.forEach(function (q) {
      var o = answerOf(q);
      picked[q.key] = o.v;
      score += o.score;
    });

    var tier = TIERS[TIERS.length - 1];
    for (var i = 0; i < TIERS.length; i++) {
      if (score <= TIERS[i].max) { tier = TIERS[i]; break; }
    }

    var builds = [];
    if (BUILD_Q1[picked.q1]) builds.push(BUILD_Q1[picked.q1]);
    if (BUILD_Q2[picked.q2]) builds.push(BUILD_Q2[picked.q2]);
    if (BUILD_Q3[picked.q3]) builds.push(BUILD_Q3[picked.q3]);
    if (BUILD_Q5[picked.q5]) builds.push(BUILD_Q5[picked.q5]);
    if (BUILD_Q4[picked.q4]) builds.push(BUILD_Q4[picked.q4]);

    return { score: score, tier: tier, picked: picked, builds: builds };
  }

  /* ================================================================== *
   *  6. 画面：質問
   * ================================================================== */
  var stage, progressCount, progressFill, progressNote;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function renderProgress() {
    var n = state.index + 1;
    progressCount.innerHTML = '5問中<b>' + n + '</b>問目';
    progressFill.style.width = (n / QUESTIONS.length * 100) + '%';
    progressNote.textContent = '残り' + (QUESTIONS.length - n) + '問・約' + (QUESTIONS.length - n) * 10 + '秒';
  }

  function renderQuestion(focusIt) {
    var q = QUESTIONS[state.index];
    var cur = state.answers[q.key] || '';
    var html = ''
      + '<fieldset class="ms-q">'
      + '  <legend class="ms-q-legend">' + esc(q.legend) + '</legend>'
      + '  <p class="ms-q-hint">' + esc(q.hint) + '</p>'
      + '  <p class="ms-q-error" data-ms-error hidden>どれか1つお選びください。</p>'
      + '  <div class="ms-opts">';
    q.options.forEach(function (o, i) {
      var id = q.key + '-' + i;
      html += ''
        + '<div class="ms-opt">'
        + '  <input type="radio" name="' + q.key + '" id="' + id + '" value="' + esc(o.v) + '"'
        + (cur === o.v ? ' checked' : '') + ' />'
        + '  <label class="ms-opt-face" for="' + id + '">' + esc(o.v) + '</label>'
        + '</div>';
    });
    html += ''
      + '  </div>'
      + '</fieldset>'
      + '<div class="ms-nav">'
      + (state.index > 0 ? '<button type="button" class="ms-back" data-ms-back>← 戻る</button>' : '')
      + '  <button type="button" class="ms-next" data-ms-next>'
      + (state.index === QUESTIONS.length - 1 ? '結果を見る' : '次へ')
      + '</button>'
      + '</div>'
      + '<p class="ms-nav-note">メールアドレスの入力は、結果が出たあとです。<br />'
      + '途中で閉じても、同じブラウザで開き直せば続きから進められます。</p>';

    stage.innerHTML = html;
    renderProgress();

    if (focusIt) {
      var first = $('input[type="radio"]', stage);
      var checked = $('input[type="radio"]:checked', stage);
      var target = checked || first;
      if (target) { target.focus({ preventScroll: true }); }
    }
  }

  /* ================================================================== *
   *  7. 画面：結果
   * ================================================================== */
  function renderResult() {
    var r = diagnose();
    var answerRows = QUESTIONS.map(function (q) {
      return '<div><dt>' + esc(q.short) + '</dt><dd>'
        + esc(state.answers[q.key] || r.picked[q.key] + '（未回答のため、小さく見積もりました）')
        + '</dd></div>';
    }).join('');

    var buildItems = r.builds.map(function (b) {
      return '<li>' + esc(b) + '</li>';
    }).join('');

    stage.innerHTML = ''
      + '<div class="ms-result-head">'
      + '  <p class="ms-result-eyebrow">診断結果</p>'
      + '  <h2>ご回答の内容だと、この規模になりそうです</h2>'
      + '  <span class="ms-plan-chip">' + esc(r.tier.plan) + '</span>'
      + '  <p class="ms-figure-sub" style="margin-top:8px;">' + esc(r.tier.planNote) + '</p>'
      + '</div>'

      + '<div class="ms-figures">'
      + '  <div class="ms-figure">'
      + '    <p class="ms-figure-label">費用の目安</p>'
      + '    <p class="ms-figure-value">' + esc(r.tier.cost) + '</p>'
      + '    <p class="ms-figure-sub">初期の開発費用です</p>'
      + '  </div>'
      + '  <div class="ms-figure">'
      + '    <p class="ms-figure-label">期間の目安</p>'
      + '    <p class="ms-figure-value">' + esc(r.tier.period) + '</p>'
      + '    <p class="ms-figure-sub">' + esc(r.tier.periodNote) + '</p>'
      + '  </div>'
      + '</div>'

      + '<div class="ms-block">'
      + '  <h3>御社の場合、作ることになるもの</h3>'
      + '  <ul class="ms-build">' + buildItems + '</ul>'
      + '</div>'

      + '<div class="ms-basis">'
      + '  <h3>この金額と期間の出しかた（正直に書きます）'
      + '</h3>'
      + '  <p><strong>これは目安です。詳しくお話を伺うと変わります。</strong>'
      + '     いまの画面では、御社の業務を5問しか伺えていません。'
      + '     実際の金額は、扱うデータの量・いまお使いのソフト・社内の決まりごとで前後します。</p>'
      + '  <p>土台にしている料金は、当社の料金プランそのものです。'
      + '     <strong>プランAは10万円〜</strong>（単機能のMVP・最短2週間）、'
      + '     <strong>プランBは50万円〜</strong>（複数機能の本格システム・2〜2.5ヶ月で本番運用）、'
      + '     <strong>プランCはお見積</strong>（複数システム連携・全社DX基盤）です。</p>'
      + '  <p>ご回答から、作る範囲の広さを<strong>' + r.score + '点（0〜10点）</strong>と見ました。'
      + '     人数が多いほど、つなぐ先が多いほど、点数が上がる数え方です。'
      + '     その点数を上の3プランの区切りに当てて、上の金額と期間を出しています。</p>'
      + '  <p>なお、この診断だけでご契約をお願いすることはありません。'
      + '     ご相談・お見積り・デモ画面のご提示まで無料です。</p>'
      + '</div>'

      + '<div class="ms-block">'
      + '  <h3>ご回答の内容</h3>'
      + '  <dl class="ms-answers">' + answerRows + '</dl>'
      + '</div>'

      + '<button type="button" class="ms-redo" data-ms-redo>↺ もう一度やり直す</button>';

    progressCount.innerHTML = '5問すべて<b>完了</b>';
    progressFill.style.width = '100%';
    progressNote.textContent = '結果が出ました';

    // 送信する内容をフォームの隠し欄に入れておく
    fillHidden(r);
    showSentSummary(r);

    // 結果が出たら、相談フォームの存在を知らせる（押しつけずに下に置く）
    var formSec = $('#soudan');
    if (formSec) { formSec.hidden = false; }
    var stickyTxt = $('[data-ms-sticky] .ms-sticky-txt');
    if (stickyTxt) {
      stickyTxt.innerHTML = '<b>この結果のまま、相談を送れます</b>';
    }

    track('result');
  }

  function fillHidden(r) {
    var form = $('[data-ms-form]');
    if (!form) return;

    var lines = [];
    lines.push('【かんたん見積診断のご回答】');
    QUESTIONS.forEach(function (q, i) {
      var a = state.answers[q.key];
      lines.push('  ' + (i + 1) + '. ' + q.legend.replace(/。$/, '') + ' → '
        + (a ? a : r.picked[q.key] + '（未回答。小さい側で算出）'));
    });
    lines.push('');
    lines.push('【診断結果（サイト上の自動算出・目安）】');
    lines.push('  おすすめプラン : ' + r.tier.plan);
    lines.push('  費用の目安　　 : ' + r.tier.cost);
    lines.push('  期間の目安　　 : ' + r.tier.period);
    lines.push('  規模の点数　　 : ' + r.score + ' / 10');
    lines.push('');
    lines.push('【この方の場合に作ることになるもの】');
    r.builds.forEach(function (b) { lines.push('  ・' + b); });
    lines.push('');
    lines.push('【算出の根拠】');
    lines.push('  プランA 10万円〜 / プランB 50万円〜 / プランC お見積 を土台に、');
    lines.push('  5問の回答から出した規模の点数（' + r.score + '/10）を当てて算出した目安です。');
    lines.push('  ※金額・期間はいずれも目安です。ヒアリングで変わります。');

    var free = form.elements['ms_free'];
    var freeText = free && free.value ? free.value.trim() : '';
    if (freeText) {
      lines.push('');
      lines.push('【ご本人からの補足】');
      lines.push(freeText.split('\n').map(function (l) { return '  ' + l; }).join('\n'));
    }

    setHidden(form, 'message', lines.join('\n'));
    setHidden(form, 'budget', r.tier.cost);
    setHidden(form, 'timing', state.answers.q4 || r.picked.q4);
    setHidden(form, 'page', location.href);
    setHidden(form, 'referrer', (document.referrer || '直接アクセス').slice(0, 300));
    setHidden(form, 'entry', buildEntry());
  }

  function setHidden(form, name, value) {
    var el = form.elements[name];
    if (!el) {
      el = document.createElement('input');
      el.type = 'hidden';
      el.name = name;
      form.appendChild(el);
    }
    el.value = value;
  }

  /* 当日の日付を先頭に置き、あわせて流入元も残す（送信先は自社のみ） */
  function buildEntry() {
    var d = new Date();
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    var today = d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
    var parts = [today];
    try {
      var qs = new URLSearchParams(location.search);
      ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach(function (k) {
        var v = qs.get(k);
        if (v) parts.push(k.replace('utm_', '') + '=' + v.slice(0, 60));
      });
      if (qs.get('gclid')) parts.push('gclid=あり');
    } catch (e) { /* noop */ }
    parts.push('参照元=' + (document.referrer ? document.referrer.slice(0, 160) : '直接アクセス'));
    parts.push('着地=' + location.pathname);
    return parts.join(' / ').slice(0, 400);
  }

  function showSentSummary(r) {
    var box = $('[data-ms-sent-summary]');
    if (!box) return;
    box.innerHTML = 'この内容を、そのままお送りします：<br />'
      + '<b>' + esc(r.tier.plan) + '</b>／費用の目安 <b>' + esc(r.tier.cost) + '</b>'
      + '／期間の目安 <b>' + esc(r.tier.period) + '</b><br />'
      + '5問のご回答と、作ることになるものも一緒にお送りします。';
  }

  /* ================================================================== *
   *  8. 進む・戻る
   * ================================================================== */
  function goNext() {
    var q = QUESTIONS[state.index];
    if (!state.answers[q.key]) {
      var err = $('[data-ms-error]', stage);
      if (err) {
        err.hidden = false;
        err.setAttribute('role', 'alert');
      }
      var first = $('input[type="radio"]', stage);
      if (first) first.focus();
      return;
    }
    if (state.index < QUESTIONS.length - 1) {
      state.index++;
      save();
      renderQuestion(true);
      scrollCardIntoView();
    } else {
      state.done = true;
      save();
      renderResult();
      scrollCardIntoView();
    }
  }

  function goBack() {
    if (state.index > 0) {
      state.index--;
      state.done = false;
      save();
      renderQuestion(true);
      scrollCardIntoView();
    }
  }

  function scrollCardIntoView() {
    var card = $('[data-ms-card]');
    if (!card) return;
    var top = card.getBoundingClientRect().top + window.pageYOffset - 64;
    if (window.pageYOffset > top + 4 || window.pageYOffset < top - 240) {
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  }

  /* ================================================================== *
   *  9. 操作のつなぎこみ
   *     指で押したときは自動で次へ進む。キーボードの矢印では進めない
   *     （矢印で選択肢を見比べている途中に勝手に進むのを防ぐ）。
   * ================================================================== */
  var lastPointer = 0;

  function initStage() {
    document.addEventListener('pointerdown', function () { lastPointer = Date.now(); }, true);

    stage.addEventListener('change', function (ev) {
      var el = ev.target;
      if (!el || el.type !== 'radio') return;
      var q = QUESTIONS[state.index];
      if (!q || el.name !== q.key) return;
      state.answers[q.key] = el.value;
      save();
      var err = $('[data-ms-error]', stage);
      if (err) err.hidden = true;
      // 指やマウスで選んだ直後だけ、少し待ってから次へ
      if (Date.now() - lastPointer < 700) {
        setTimeout(function () {
          if (state.answers[q.key] === el.value && !state.done) goNext();
        }, 180);
      }
    });

    stage.addEventListener('click', function (ev) {
      if (ev.target.closest('[data-ms-next]')) { goNext(); return; }
      if (ev.target.closest('[data-ms-back]')) { goBack(); return; }
      if (ev.target.closest('[data-ms-redo]')) {
        state.answers = {};
        state.index = 0;
        state.done = false;
        save();
        var formSec = $('#soudan');
        if (formSec) formSec.hidden = true;
        var st = $('[data-ms-sticky] .ms-sticky-txt');
        if (st) st.innerHTML = '<b>費用と期間の目安は、5問・約60秒で出ます</b>';
        renderQuestion(true);
        scrollCardIntoView();
        return;
      }
    });

    // Enterキーで次へ（選択肢にいるとき）
    stage.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Enter') return;
      if (ev.target && ev.target.type === 'radio') {
        ev.preventDefault();
        goNext();
      }
    });
  }

  /* ================================================================== *
   *  10. 相談フォームの送信
   * ================================================================== */
  function initForm() {
    var form = $('[data-ms-form]');
    if (!form) return;

    var free = form.elements['ms_free'];
    if (free) {
      free.addEventListener('input', function () {
        if (state.done) fillHidden(diagnose());
      });
    }

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (form.dataset.sending === '1') return;
      if (!validate(form)) return;

      // 送る直前に、診断結果をもう一度入れ直す（やり直しに追従させる）
      fillHidden(diagnose());

      var btn = $('[data-ms-submit]', form);
      var note = $('[data-ms-result]', form);
      var original = btn ? btn.innerHTML : '';
      form.dataset.sending = '1';
      if (btn) { btn.disabled = true; btn.innerHTML = '送信しています…'; }
      if (note) { note.className = 'tjf-result'; note.textContent = ''; }

      var fd = new FormData(form);
      fd.delete('ms_free'); // 補足は message に入れてあるので、二重には送らない

      fetch(ENDPOINT, { method: 'POST', body: fd })
        .then(function (r) {
          return r.json().catch(function () { return { success: false }; });
        })
        .then(function (res) {
          if (res && res.success) {
            showThanks(form);
            fireLeadEvents(form);
            track('lead');
          } else {
            form.dataset.sending = '';
            if (btn) { btn.disabled = false; btn.innerHTML = original; }
            if (note) {
              note.className = 'tjf-result is-error';
              note.innerHTML = '送信できませんでした。恐れ入りますが、'
                + '<a href="mailto:info@trustep-japan.co.jp">info@trustep-japan.co.jp</a>'
                + ' または <a href="tel:0368695250">03-6869-5250</a> までご連絡ください。';
            }
          }
        })
        .catch(function () {
          form.dataset.sending = '';
          if (btn) { btn.disabled = false; btn.innerHTML = original; }
          if (note) {
            note.className = 'tjf-result is-error';
            note.innerHTML = '通信に失敗しました。電波状況をご確認のうえ、もう一度お試しください。'
              + 'お急ぎの場合は <a href="tel:0368695250">03-6869-5250</a> までお電話ください。';
          }
        });
    });
  }

  function setError(el, msg) {
    var wrap = el.closest('[data-ms-field]') || el.parentNode;
    var slot = wrap.querySelector('[data-ms-err]');
    if (!slot) {
      slot = document.createElement('p');
      slot.setAttribute('data-ms-err', '');
      slot.className = 'tjf-err';
      wrap.appendChild(slot);
    }
    slot.textContent = msg || '';
    if (msg) { el.classList.add('is-invalid'); el.setAttribute('aria-invalid', 'true'); }
    else { el.classList.remove('is-invalid'); el.removeAttribute('aria-invalid'); }
  }

  function validate(form) {
    var ok = true, first = null;
    // 必須はお名前とメールアドレスの2つだけ
    var name = form.elements['name'];
    var email = form.elements['email'];

    if (name) {
      if (!(name.value || '').trim()) {
        setError(name, 'お名前をご入力ください'); ok = false; first = first || name;
      } else { setError(name, ''); }
    }
    if (email) {
      var v = (email.value || '').trim();
      if (!v || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
        setError(email, 'メールアドレスをご確認ください'); ok = false; first = first || email;
      } else { setError(email, ''); }
    }
    var tel = form.elements['phone'];
    if (tel && (tel.value || '').trim()) {
      var t = tel.value.replace(/[\s\-()]/g, '');
      if (!/^(0\d{9,10}|\+?81\d{9,10})$/.test(t)) {
        setError(tel, '電話番号の形式をご確認ください（例: 03-1234-5678）');
        ok = false; first = first || tel;
      } else { setError(tel, ''); }
    }
    if (first) {
      first.focus();
      first.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    return ok;
  }

  function showThanks(form) {
    var box = form.closest('[data-ms-formbox]') || form.parentNode;
    box.innerHTML = ''
      + '<div class="tjf-thanks" role="status" aria-live="polite">'
      + '  <div class="tjf-thanks-mark">✓</div>'
      + '  <h3>送信いたしました。ありがとうございます。</h3>'
      + '  <p>ご入力いただいたメールアドレスに、受付確認のメールをお送りしました。<br />'
      + '     診断の結果（費用と期間の目安）も一緒に担当者へ届いています。</p>'
      + '  <p class="tjf-thanks-sub">担当者より<strong>原則1営業日以内</strong>にご返信いたします。'
      + '     お急ぎの場合は <a href="tel:0368695250">03-6869-5250</a>（平日 9:00〜18:00）までお電話ください。</p>'
      + '  <ul class="tjf-next">'
      + '    <li><span>1</span>診断の内容を見たうえで、担当者からご連絡します</li>'
      + '    <li><span>2</span>45分のオンライン相談で、御社の業務を伺います</li>'
      + '    <li><span>3</span>費用と効果を確かめてから、ご発注をご判断ください</li>'
      + '  </ul>'
      + '  <p class="tjf-thanks-sub">ご相談・お見積り・デモ画面のご提示まで無料です。'
      + '     この時点でご契約をお願いすることはありません。</p>'
      + '</div>';
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    try { sessionStorage.removeItem(STORAGE_KEY); } catch (e) { /* noop */ }
  }

  /* 計測（未定義でもエラーにしない） */
  function fireLeadEvents(form) {
    try {
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'generate_lead', {
          form_id: form.id || 'ms-lead',
          lead_source: (form.elements['source'] || {}).value || '',
          lead_topic: (form.elements['topic'] || {}).value || '',
          page_path: location.pathname
        });
      }
    } catch (e) { /* 計測できなくても送信は成立している */ }
    try {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        event: 'lead_submit',
        form_id: form.id || 'ms-lead',
        lead_source: (form.elements['source'] || {}).value || '',
        page: location.pathname
      });
    } catch (e) { /* noop */ }
  }

  /* 自社サーバー内の記録。形式は assets/js/lead-form.js に合わせる */
  function track(type) {
    try {
      var fd = new FormData();
      fd.append('type', type);
      fd.append('path', location.pathname);
      fd.append('from', document.referrer ? (document.referrer.split('/')[2] || '') : '');
      fd.append('w', String(window.innerWidth || 0));
      if (navigator.sendBeacon) {
        navigator.sendBeacon('/track.php', fd);
      } else {
        fetch('/track.php', { method: 'POST', body: fd, keepalive: true }).catch(function () {});
      }
    } catch (e) { /* 記録できなくても何も起きない */ }
  }

  /* ================================================================== *
   *  11. 追従バー
   * ================================================================== */
  function initSticky() {
    var bar = $('[data-ms-sticky]');
    if (!bar) return;
    var target = $('#soudan');

    function update() {
      var show = (window.pageYOffset || document.documentElement.scrollTop) > 240;
      if (show && target && !target.hidden) {
        var r = target.getBoundingClientRect();
        if (r.top < window.innerHeight * 0.9 && r.bottom > 0) show = false;
      }
      bar.classList.toggle('is-visible', show);
    }
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
  }

  /* ================================================================== *
   *  起動
   * ================================================================== */
  function boot() {
    stage = $('[data-ms-stage]');
    progressCount = $('[data-ms-count]');
    progressFill = $('[data-ms-fill]');
    progressNote = $('[data-ms-pnote]');
    if (!stage) return;

    restore();
    initStage();
    initForm();
    initSticky();

    if (state.done && answeredCount() === QUESTIONS.length) {
      renderResult();
    } else {
      renderQuestion(false);
      var formSec = $('#soudan');
      if (formSec) formSec.hidden = true;
    }

    track('view');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
