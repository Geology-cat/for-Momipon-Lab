/* items.json から dist/ にページを作る。
   使い方: node scripts/build.js [--data 保存済みのリリース情報.json] */
'use strict';
const fs = require('fs');
const path = require('path');
const Kura = require('../src/releases.js');
const art = require('../src/art.js');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'dist');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function check(items) {
  const wrong = [];
  const seen = new Set();
  const need = (it, keys) => keys.forEach((k) => { if (!it[k]) wrong.push(`${it.id || it.name || '名前のない項目'}: ${k} がありません`); });
  for (const key of ['sites', 'genres', 'apps', 'scripts']) if (!Array.isArray(items[key])) wrong.push(`${key} がありません`);
  if (wrong.length) throw new Error(wrong.join('\n'));
  for (const it of [...items.sites, ...items.apps, ...items.scripts]) {
    if (seen.has(it.id)) wrong.push(`${it.id}: id が重なっています`);
    seen.add(it.id);
  }
  for (const d of items.sites) {
    need(d, ['id', 'name', 'text', 'url', 'scene']);
    if (!/^https:\/\//.test(d.url || '')) wrong.push(`${d.id}: url は https:// から書いてください`);
    if (!art.scenes.includes(d.scene)) wrong.push(`${d.id}: scene は ${art.scenes.join(' / ')} のどれかです`);
  }
  for (const a of items.apps) {
    if (!items.genres.includes(a.genre)) wrong.push(`${a.id}: genre は ${items.genres.join(' / ')} のどれかです（新しいジャンルは genres に足してください）`);
  }
  for (const a of [...items.apps, ...items.scripts]) {
    need(a, ['id', 'name', 'text', 'icon', 'repo']);
    if (!/^[\w.-]+\/[\w.-]+$/.test(a.repo || '')) wrong.push(`${a.id}: repo は 持ち主/リポジトリ名 の形です`);
    if (a.icon && !fs.existsSync(path.join(ROOT, 'images', a.icon))) wrong.push(`${a.id}: images/${a.icon} がありません`);
    if (!Array.isArray(a.downloads) || !a.downloads.length) wrong.push(`${a.id}: downloads がありません`);
    else a.downloads.forEach((d) => { if (!d.file) wrong.push(`${a.id}: downloads の file がありません`); else Kura.compile(d.file); });
  }
  if (wrong.length) throw new Error('items.json を直してください\n' + wrong.join('\n'));
}

async function api(url) {
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'release-page-build' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const r = await fetch(url, { headers });
  if (!r.ok) throw new Error(`${url} が HTTP ${r.status} を返しました`);
  return r.json();
}

function saved(file) {
  const all = JSON.parse(fs.readFileSync(file, 'utf8'));
  return async (url) => {
    const m = /repos\/([^/]+\/[^/]+)\/releases(\/latest)?/.exec(url);
    const got = all[m[1]];
    if (!got) throw new Error(`${m[1]} の情報が ${file} にありません`);
    return m[2] ? got.latest : got.releases;
  };
}

function doorHtml(d) {
  return `
      <li><a class="door" href="${esc(d.url)}">
        ${art.door(d.scene)}
        <span class="door-name">${esc(d.name)}</span>
        <span class="door-text">${esc(d.text)}</span>
      </a></li>`;
}

function tagHtml(item, d, hit) {
  return `
            <a class="tag${d.legacy ? ' tag-old' : ''}" href="${esc(hit.url)}" data-file="${esc(d.file)}" data-os="${esc(d.os || '')}">
              <span class="tag-main"><span class="hidden">${esc(item.name)} </span>${d.label ? `${esc(d.label)} ` : ''}<span class="v">${esc(hit.version)}</span> <span class="keep">をダウンロード</span></span>
              <span class="tag-os os">${esc(hit.os)}</span>
              <span class="tag-sub"><span class="size">${Kura.size(hit.size)}</span><span class="day">${Kura.day(hit.date)}入荷</span></span>
            </a>`;
}

const FIRST = {
  'かんたんインストーラ': '初回は、中の「かんたんインストーラ」を使います。',
  'Gatekeeper解除': '初回は、中の「Gatekeeper解除」を使います。',
  '初回起動準備': '初回は、中の「初回起動準備」を使います。',
  'ターミナル': '初回だけ、ターミナルでの操作がいります。',
};

function boxHtml(item, hits, extra, h = 'h3') {
  const first = item.firstRun ? (FIRST[item.firstRun] || item.firstRun) : '';
  return `
        <li class="bay" id="${esc(item.id)}">
          ${extra || ''}
          <article class="box" data-repo="${esc(item.repo)}">
            <div class="box-head">
              <img src="images/${esc(item.icon)}" alt="" width="88" height="88">
              <${h} class="box-name">${esc(item.name)}</${h}>
              <span class="stamp">${art.paw}</span>
            </div>
            <p class="box-text">${esc(item.text)}</p>
            <div class="tags">${item.downloads.map((d, i) => tagHtml(item, d, hits[i])).join('')}
            </div>
            <p class="box-foot">${first ? `${esc(first)} ` : ''}<a class="keep" href="https://github.com/${esc(item.repo)}#readme">くわしい説明<span class="hidden">（${esc(item.name)}）</span></a></p>
          </article>
        </li>`;
}

async function main() {
  const at = process.argv.indexOf('--data');
  const getJson = at > 0 ? saved(process.argv[at + 1]) : api;
  const items = JSON.parse(fs.readFileSync(path.join(ROOT, 'items.json'), 'utf8'));
  check(items);

  const hits = {};
  const missing = [];
  for (const item of [...items.apps, ...items.scripts]) {
    hits[item.id] = await Kura.look(item.repo, item.downloads, getJson);
    hits[item.id].forEach((h, i) => {
      if (!h) missing.push(`${item.name}: 「${item.downloads[i].file}」に合うファイルが、どのリリースにもありません`);
      else console.log(`${item.name}  ${h.version}  ${h.file}`);
    });
  }
  if (missing.length) throw new Error(missing.join('\n'));

  /* ねこの居場所は並び順で決まるので、荷物を足しても手を入れなくてよい */
  const extras = [art.cat('peeking', 'cat-peek'), '', '', art.cat('sleeping', 'cat-sleep')];
  /* 箱が奇数の段は右半分があくので、そこにねこが座る（広い画面だけ） */
  let place = 0;
  const shelves = items.genres.map((genre) => {
    const apps = items.apps.filter((a) => a.genre === genre);
    if (!apps.length) return '';
    return `
    <section class="genre">
      <h3 class="sign">${esc(genre)}</h3>
      <ul class="rack">${apps.map((a) => boxHtml(a, hits[a.id], extras[place++ % 6] || '', 'h4')).join('')}
      </ul>${apps.length % 2 ? art.cat('sitting', 'cat-shelf') : ''}
    </section>`;
  });
  const now = new Date();
  const jst = new Date(now.getTime() + 9 * 3600 * 1000).toISOString();
  const fill = {
    MARK: art.mark,
    PAW: art.paw,
    SITTING: art.cat('sitting', 'cat-roof'),
    PORTER: art.cat('porter', 'cat-porter'),
    DOORS: items.sites.map(doorHtml).join(''),
    APPS: shelves.join(''),
    SCRIPTS: items.scripts.map((a) => boxHtml(a, hits[a.id])).join(''),
    NAPPER: art.cat('sleeping', 'cat-napper'),
    CHECKED: `${Kura.day(now.toISOString())} ${jst.slice(11, 16)}`,
  };
  const page = fs.readFileSync(path.join(ROOT, 'src/index.html'), 'utf8')
    .replace(/\{\{([A-Z]+)\}\}/g, (_, k) => {
      if (!(k in fill)) throw new Error(`src/index.html の {{${k}}} がわかりません`);
      return fill[k];
    });

  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, 'index.html'), page);
  for (const f of ['style.css', 'app.js', 'releases.js', 'favicon.svg']) fs.copyFileSync(path.join(ROOT, 'src', f), path.join(OUT, f));
  fs.cpSync(path.join(ROOT, 'images'), path.join(OUT, 'images'), { recursive: true });
  fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
}

if (require.main === module) main().catch((e) => { console.error(e.message); process.exit(1); });
module.exports = { check };
