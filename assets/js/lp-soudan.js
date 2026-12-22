/* 途中の相談ボタン。押した内容を、フォームのご質問欄へ写す。送信するまで、どこにも送らない。 */
(function () {
  var all = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var txt = function (e) { return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; };
  var val = function (id) { var e = document.getElementById(id); return e ? e.value.trim() : ''; };
  /* 見本で選んだものを、短い文にして返す。選んだものだけで、貼り付けた表などは写さない */
  var PICK = {
    web: function () {
      var a = all('#wtList input:checked').map(function (c) { return txt(c.parentNode); });
      return a.length ? '止まっている仕事：' + a.join('、') : '';
    },
    hikitsugi: function () {
      var a = all('#hkRows fieldset').map(function (f) {
        var c = f.querySelector('input:checked');
        return c ? txt(f.querySelector('legend b')) + '＝' + txt(c.parentNode) : '';
      }).filter(Boolean);
      var r = document.querySelector('input[name="hk-reach"]:checked');
      if (r) a.unshift('作った会社との連絡＝' + txt(r.parentNode));
      return a.length ? '手元にあるもの：' + a.join('、') : '';
    },
    eigyo: function () {
      var a = all('#egList input:checked').map(function (c) { return txt(c.parentNode.querySelector('span')); });
      return a.length ? '残したい項目：' + a.join('、') : '';
    },
    kensaku: function () {
      var j = val('akJob'), a = val('akArea');
      return j ? '「' + (a ? a + 'で' : '') + j + '」とAIに聞かれたときに、自社が出るか調べたい' : '';
    }
  };
  /* 見本を触ったときだけ、選んだ内容を使う（最初から入っている見本の値は写さない） */
  var used = false;
  ['input', 'change'].forEach(function (k) {
    document.addEventListener(k, function (ev) {
      if (ev.target.closest && !ev.target.closest('form[data-tj-form]')) used = true;
    }, true);
  });
  var last = '';
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest ? ev.target.closest('[data-soudan]') : null;
    if (!b) return;
    var form = document.querySelector('form[data-tj-form]'), ta = form && form.elements.message;
    if (!ta) return;
    var p = PICK[b.getAttribute('data-pick')], line = '・' + ((used && p && p()) || b.getAttribute('data-soudan'));
    /* 前に写した1行だけを入れ替え、ご自身で書かれた文は残す */
    var rest = ta.value.split('\n').filter(function (l) { return l !== last && l !== line; }).join('\n').replace(/^\n+/, '');
    ta.value = line + '\n' + rest;
    last = line;
    var n = form.querySelector('.ls-note');
    if (!n) {
      n = document.createElement('p'); n.className = 'ls-note'; n.setAttribute('role', 'status');
      ta.parentNode.insertBefore(n, ta.nextSibling);
    }
    n.textContent = '選んだ内容を入れました。書き換えても、消しても構いません。';
  });
})();
