/*!
 * ============================================================================
 *  TRUSTEP JAPAN - Meta（Facebook / Instagram）広告の計測タグ
 *  (assets/js/meta-pixel.js)
 * ----------------------------------------------------------------------------
 *  本ファイルは TRUSTEP JAPAN株式会社 の制作物です。
 *  Generated with SoloptiLinkAI (c) SoloptiLink
 *  著作権はお客様（TRUSTEP JAPAN株式会社）に帰属します。
 * ----------------------------------------------------------------------------
 *
 *  ■ 使い方（設定するのはこの1行だけ）
 *     下の TJ_META_PIXEL_ID に、Metaビジネスマネージャで発行した
 *     ピクセルID（15〜16桁の数字）を入れて、公開し直してください。
 *     例: var TJ_META_PIXEL_ID = '1234567890123456';
 *
 *  ■ 空のままのとき
 *     何も読み込まず、何も送りません。ページの表示速度にも影響しません。
 *     （IDが決まるまで、このまま置いておいて害はありません）
 *
 *  ■ IDを入れると送られるもの
 *     ・PageView … ページが開かれたとき
 *     ・Lead     … 問い合わせ・申込フォームの送信が成功したとき
 *                  （lead-form.js が出す tj:lead の合図を受け取る）
 *
 *  ■ 注意
 *     Metaピクセルは Cookie を使います。自社計測(track.php)はCookieを使わない
 *     作りですが、こちらを有効にするとCookieの利用が始まります。
 *     プライバシーポリシーに、広告計測のためにCookieを使う旨の記載が必要です。
 * ============================================================================
 */
(function () {
  'use strict';

  // ★ここにピクセルIDを入れる（空なら何もしない）
  var TJ_META_PIXEL_ID = '';

  if (!TJ_META_PIXEL_ID || !/^\d{10,20}$/.test(TJ_META_PIXEL_ID)) {
    // 未設定、または形式が数字でない場合は、読み込みも送信も行わない。
    return;
  }

  /* Meta公式のピクセル読み込み（fbq を用意する） */
  (function (f, b, e, v, n, t, s) {
    if (f.fbq) return;
    n = f.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!f._fbq) f._fbq = n;
    n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
    t = b.createElement(e); t.async = true; t.src = v;
    s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
  })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');

  window.fbq('init', TJ_META_PIXEL_ID);
  window.fbq('track', 'PageView');

  /* 問い合わせ・申込の成功を「Lead」として送る。
     lead-form.js が送信成功時に window へ tj:lead を出すので、それを受け取る。
     （GA4側も同じ合図で generate_lead を送っている） */
  window.addEventListener('tj:lead', function () {
    try { window.fbq('track', 'Lead'); } catch (e) { /* 計測できなくても送信は成立している */ }
  });
})();
