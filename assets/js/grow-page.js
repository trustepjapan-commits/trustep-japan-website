/* ============================================================================
   TRUSTEP GROW ／ 配下ページ（FAQ・ブログ）の共通の動き
   ----------------------------------------------------------------------------
   本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
   Generated with SoloptiLinkAI (c) SoloptiLink
   著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
   当社のテンプレート等に相当する部分の権利は当社に留保されます。
   ----------------------------------------------------------------------------
   ・スクロールで要素を出す
   ・スマホ下部の固定ボタンの出し入れ
   ・相談フォームの検証・送信・完了表示
   ・GA4 への記録（cta_click / form_start / generate_lead）
   個人情報は解析ツールへ送らない。送信の成功は1回だけ数える。
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function ga(name, params) {
    try { if (typeof window.gtag === 'function') { window.gtag('event', name, params || {}); } } catch (e) {}
  }

  /* ---------- スクロールで出す ---------- */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var targets = $$('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    targets.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    targets.forEach(function (el) { io.observe(el); });
  }

  /* ---------- スマホ下部の固定ボタン ---------- */
  var sticky = $('#growSticky');
  if (sticky) {
    var formBox = $('#growFormBox');
    var update = function () {
      var past = window.scrollY > 520;
      var formVisible = false;
      if (formBox) {
        var r = formBox.getBoundingClientRect();
        formVisible = r.top < window.innerHeight && r.bottom > 0;
      }
      sticky.classList.toggle('show', past && !formVisible);
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---------- 用件をあらかじめ入れておく ----------
     「資料を受け取る」のように用件がはっきりしているボタンから来た方は、
     ご相談内容の欄に用件を先に入れておく。打ち込む手間が減るほど、
     最後まで送っていただける。すでに書かれている内容は上書きしない。 */
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest ? ev.target.closest('[data-prefill]') : null;
    if (!b) return;
    var ta = document.querySelector('#growForm textarea[name="message"]');
    if (!ta || ta.value.trim()) return;
    ta.value = b.getAttribute('data-prefill') || '';
    ta.dispatchEvent(new Event('input', { bubbles: true }));
  });

  /* ---------- ボタンの押下を記録 ---------- */
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest ? ev.target.closest('[data-cta]') : null;
    if (!a) return;
    ga('cta_click', { cta_position: a.getAttribute('data-cta'), page_path: location.pathname });
  });

  /* ---------- 相談フォーム ---------- */
  var form = $('#growForm');
  if (!form) return;

  var pageField = form.elements['page'];
  if (pageField && !pageField.value) { pageField.value = location.pathname + (location.search || ''); }
  var refField = form.elements['referrer'];
  if (refField && !refField.value) { refField.value = (document.referrer || '直接アクセス').slice(0, 300); }

  /* 初回に着地したときの流入元（UTM・参照元）を保持し、問い合わせに添える。
     個人情報は入れない。解析ツールへは送らず、管理者宛メールにのみ載せる。 */
  var entryField = form.elements['entry'];
  if (entryField) {
    var STORE = 'growEntrySource';
    var saved = null;
    try { saved = sessionStorage.getItem(STORE); } catch (e) { saved = null; }
    if (!saved) {
      var qs = new URLSearchParams(location.search);
      var keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
      var parts = [];
      for (var ki = 0; ki < keys.length; ki++) {
        var kv = qs.get(keys[ki]);
        if (kv) { parts.push(keys[ki].replace('utm_', '') + '=' + kv.slice(0, 60)); }
      }
      if (qs.get('gclid')) { parts.push('gclid=あり'); }
      if (qs.get('fbclid')) { parts.push('fbclid=あり'); }
      parts.push('参照元=' + (document.referrer ? document.referrer.slice(0, 160) : '直接アクセス'));
      parts.push('着地=' + location.pathname);
      saved = parts.join(' / ').slice(0, 400);
      try { sessionStorage.setItem(STORE, saved); } catch (e) {}
    }
    entryField.value = saved;
  }

  var sourceField = form.elements['source'];
  var leadSource = (sourceField && sourceField.value) || 'grow-page';

  /* 入力開始を1回だけ記録 */
  var started = false;
  function markStart() {
    if (started) return;
    started = true;
    ga('form_start', { form_id: 'growForm', page_path: location.pathname });
  }
  $$('input,textarea', form).forEach(function (el) {
    el.addEventListener('focus', markStart, { once: true });
  });

  function setErr(el, msg) {
    var wrap = el.closest('.field') || el.closest('.consent') || el.parentNode;
    var slot = wrap.querySelector('[data-err]');
    if (slot) { slot.textContent = msg || ''; }
    if (msg) { el.classList.add('is-invalid'); el.setAttribute('aria-invalid', 'true'); }
    else { el.classList.remove('is-invalid'); el.removeAttribute('aria-invalid'); }
  }

  function validate() {
    var ok = true, first = null;
    var name = form.elements['name'];
    var email = form.elements['email'];
    var consent = form.elements['consent'];

    if (!name.value.trim()) { setErr(name, 'お名前をご入力ください。'); ok = false; first = first || name; }
    else { setErr(name, ''); }

    var mail = email.value.trim();
    if (!mail) { setErr(email, 'メールアドレスをご入力ください。'); ok = false; first = first || email; }
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) { setErr(email, 'メールアドレスの形式をご確認ください。'); ok = false; first = first || email; }
    else { setErr(email, ''); }

    if (consent && !consent.checked) { setErr(consent, '個人情報の取り扱いにご同意ください。'); ok = false; first = first || consent; }
    else if (consent) { setErr(consent, ''); }

    if (first) { first.focus(); first.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    return ok;
  }

  function showThanks() {
    var box = $('#growFormBox');
    box.innerHTML =
      '<div class="thanks">' +
      '<div class="ic" aria-hidden="true">✓</div>' +
      '<h3>お問い合わせありがとうございます。</h3>' +
      '<p>内容を確認のうえ、担当者より無料相談の日程についてご連絡いたします。<br />' +
      '原則1営業日以内にご返信します。確認のメールもお送りしていますので、迷惑メールフォルダもあわせてご確認ください。</p>' +
      '<p style="margin-top:14px;">お急ぎの場合は <a href="tel:0368695250" style="color:var(--blue);text-decoration:underline;">03-6869-5250</a>（平日 9:00-18:00）までお電話ください。</p>' +
      '</div>';
    box.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (form.dataset.sending === '1') return;   // 二重送信を防ぐ
    if (!validate()) return;

    var btn = $('#growSubmit');
    var note = $('#growResult');
    var original = btn.textContent;
    form.dataset.sending = '1';
    btn.disabled = true;
    btn.textContent = '送信しています…';
    note.className = 'result';
    note.textContent = '';

    fetch(form.getAttribute('action'), { method: 'POST', body: new FormData(form) })
      .then(function (r) { return r.json().catch(function () { return { success: false }; }); })
      .then(function (res) {
        if (res && res.success) {
          ga('generate_lead', {
            form_id: 'growForm',
            lead_source: leadSource,
            lead_topic: 'grow',
            page_path: location.pathname
          });
          try {
            window.dataLayer = window.dataLayer || [];
            window.dataLayer.push({ event: 'lead_submit', form_id: 'growForm', page: location.pathname });
          } catch (e) {}
          try {
            var fd = new FormData(); fd.append('type', 'lead'); fd.append('page', location.pathname);
            fetch('/track.php', { method: 'POST', body: fd, keepalive: true }).catch(function () {});
          } catch (e) {}
          showThanks();
        } else {
          form.dataset.sending = '';
          btn.disabled = false; btn.textContent = original;
          note.className = 'result is-error';
          note.innerHTML = '送信できませんでした。恐れ入りますが、もう一度お試しいただくか、'
            + '<a href="mailto:info@trustep-japan.co.jp">info@trustep-japan.co.jp</a> または '
            + '<a href="tel:0368695250">03-6869-5250</a> までご連絡ください。';
        }
      })
      .catch(function () {
        form.dataset.sending = '';
        btn.disabled = false; btn.textContent = original;
        note.className = 'result is-error';
        note.innerHTML = '通信に失敗しました。電波状況をご確認のうえ、もう一度お試しください。'
          + 'お急ぎの場合は <a href="tel:0368695250">03-6869-5250</a> までお電話ください。';
      });
  });
})();
