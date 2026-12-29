/* 最新リリースから配布ファイルを選ぶ。ビルド（Node）とページ（ブラウザ）の両方で同じものを使う。
   古い Mac の Safari でも動くよう、新しすぎる構文（?. や ?? など）は使わない。 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Kura = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* "App-{version}.dmg" のような書き方を正規表現にする。
     {version} は 1.2.3 のような版番号、{n} は 14 のような数字ひとつ。 */
  function compile(pattern) {
    var names = [];
    var source = pattern.split(/(\{[a-z]+\})/).map(function (part) {
      if (part === '{version}') { names.push('version'); return '([0-9]+(?:\\.[0-9]+)*)'; }
      if (part === '{n}') { names.push('n'); return '([0-9]+)'; }
      if (/^\{[a-z]+\}$/.test(part)) throw new Error('使えない目印です: ' + part);
      return part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }).join('');
    return { re: new RegExp('^' + source + '$'), names: names };
  }

  function findIn(release, download, repo) {
    if (!release || release.draft || release.prerelease) return null;
    var c = compile(download.file);
    var assets = release.assets || [];
    for (var i = 0; i < assets.length; i++) {
      var m = c.re.exec(assets[i].name);
      if (!m) continue;
      var url = assets[i].browser_download_url;
      var home = 'https://github.com/' + repo + '/releases/download/';
      if (url.toLowerCase().indexOf(home.toLowerCase()) !== 0) continue;
      var got = {};
      c.names.forEach(function (name, k) { got[name] = m[k + 1]; });
      return {
        url: url,
        file: assets[i].name,
        size: assets[i].size,
        version: got.version || String(release.tag_name).replace(/^v/, ''),
        os: (download.os || '').replace('{n}', got.n || ''),
        date: release.published_at
      };
    }
    return null;
  }

  /* 最新リリースを見て、なければ過去のリリースを新しい順に見る
     （レガシー版だけ前の版のまま、ということがあるため）。 */
  function pick(latest, older, download, repo) {
    var hit = findIn(latest, download, repo);
    if (hit || !older) return hit;
    var sorted = older.slice().sort(function (a, b) {
      return a.published_at < b.published_at ? 1 : -1;
    });
    for (var i = 0; i < sorted.length; i++) {
      hit = findIn(sorted[i], download, repo);
      if (hit) return hit;
    }
    return null;
  }

  /* getJson(url) は JSON を返す Promise。downloads と同じ並びの配列を返す。 */
  function look(repo, downloads, getJson) {
    var api = 'https://api.github.com/repos/' + repo + '/releases';
    return getJson(api + '/latest').then(function (latest) {
      var first = downloads.map(function (d) { return pick(latest, null, d, repo); });
      if (first.every(Boolean)) return first;
      return getJson(api + '?per_page=50').then(function (older) {
        return downloads.map(function (d) { return pick(latest, older, d, repo); });
      });
    });
  }

  function size(bytes) {
    if (bytes < 1000000) return Math.max(1, Math.round(bytes / 1000)) + ' KB';
    return (bytes / 1000000).toFixed(1) + ' MB';
  }

  function day(iso) {
    var d = new Date(new Date(iso).getTime() + 9 * 3600 * 1000); /* 日本時間 */
    return d.getUTCFullYear() + '年' + (d.getUTCMonth() + 1) + '月' + d.getUTCDate() + '日';
  }

  return { compile: compile, pick: pick, look: look, size: size, day: day };
});
