/* 開いたときに GitHub の最新リリースを見に行き、荷札（ダウンロードリンク）を差し替える。
   つながらないときは、ページに書き込んである荷札をそのまま使う。 */
(function () {
  'use strict';
  var KEY = 'kuroneko-no-souko:releases'; /* ほかのサイトと混じらないよう、このサイトだけの名前にする */
  var KEEP = 30 * 60 * 1000;

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }
  function save(data) {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* 保存できなくても困らない */ }
  }
  function getJson(url) {
    return fetch(url, { headers: { Accept: 'application/vnd.github+json' } }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  }
  function text(el, selector, value) {
    var t = el.querySelector(selector);
    if (t && value) t.textContent = value;
  }
  function relabel(tag, hit) {
    if (!hit) return;
    tag.setAttribute('href', hit.url);
    text(tag, '.v', hit.version);
    text(tag, '.os', hit.os);
    text(tag, '.day', window.Kura.day(hit.date) + '入荷');
    text(tag, '.size', window.Kura.size(hit.size));
  }

  var store = load();
  var boxes = [].slice.call(document.querySelectorAll('[data-repo]'));
  var jobs = window.fetch ? boxes.map(function (box) {
    var repo = box.getAttribute('data-repo');
    var tags = [].slice.call(box.querySelectorAll('[data-file]'));
    var wants = tags.map(function (t) {
      return { file: t.getAttribute('data-file'), os: t.getAttribute('data-os') };
    });
    var sign = JSON.stringify(wants);
    function apply(hits) { tags.forEach(function (t, i) { relabel(t, hits[i]); }); }

    var kept = store[repo];
    if (kept && kept.sign === sign && Date.now() - kept.at < KEEP) {
      apply(kept.hits);
      return Promise.resolve(kept.at);
    }
    return window.Kura.look(repo, wants, getJson).then(function (hits) {
      apply(hits);
      var at = Date.now();
      store[repo] = { at: at, sign: sign, hits: hits };
      return at;
    });
  }) : [];

  if (jobs.length) Promise.all(jobs.map(function (j) {
    return j.catch(function () { return null; });
  })).then(function (times) {
    save(store);
    if (!times.every(Boolean)) return;
    var oldest = Math.min.apply(null, times);
    var t = new Date(oldest);
    var note = document.getElementById('checked');
    note.textContent = window.Kura.day(t.toISOString()) + ' ' +
      new Date(oldest + 9 * 3600 * 1000).toISOString().slice(11, 16);
  });

  /* ねこを押すと鳴く */
  var voices = ['ﾆｬ', 'ﾆｬｰﾝ', 'ｺﾞﾛｺﾞﾛ', 'ﾆｬ？'];
  var n = 0;
  document.addEventListener('click', function (e) {
    var cat = e.target.closest && e.target.closest('.cat');
    if (!cat) return;
    var old = cat.querySelector('.voice');
    if (old) old.parentNode.removeChild(old);
    var v = document.createElement('span');
    v.className = 'voice';
    v.textContent = voices[n++ % voices.length];
    cat.appendChild(v);
    setTimeout(function () { if (v.parentNode) v.parentNode.removeChild(v); }, 1400);
  });
})();
