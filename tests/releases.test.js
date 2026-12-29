'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const Kura = require('../src/releases.js');
const { check } = require('../scripts/build.js');

const REPO = 'me/App';
const rel = (tag, date, names, more) => ({
  tag_name: tag, published_at: date, draft: false, prerelease: false,
  assets: names.map((n) => ({ name: n, size: 1234567, browser_download_url: `https://github.com/${REPO}/releases/download/${tag}/${n}` })),
  ...more,
});
const main = { file: 'App-{version}.dmg', os: 'macOS 15 以降' };
const old = { file: 'AppLegacy-{version}.dmg', os: 'macOS 10.12 以降' };

test('最新リリースから、通常版とレガシー版を取り違えずに選ぶ', () => {
  const r = rel('v2.0.0', '2027-01-02T00:00:00Z', ['AppLegacy-1.5.0.dmg', 'App-2.0.0.dmg.sha256', 'App-2.0.0.dmg']);
  assert.equal(Kura.pick(r, null, main, REPO).file, 'App-2.0.0.dmg');
  assert.equal(Kura.pick(r, null, old, REPO).version, '1.5.0');
});

test('最新リリースにレガシー版がなければ、過去でいちばん新しいものを選ぶ', async () => {
  const a = rel('v1.0.0', '2026-01-01T00:00:00Z', ['App-1.0.0.dmg', 'AppLegacy-1.0.0.dmg']);
  const b = rel('v1.1.0', '2026-02-01T00:00:00Z', ['App-1.1.0.dmg', 'AppLegacy-1.0.1.dmg']);
  const c = rel('v1.2.0', '2026-03-01T00:00:00Z', ['App-1.2.0.dmg']);
  const hits = await Kura.look(REPO, [main, old], async (u) => (u.endsWith('/latest') ? c : [c, a, b]));
  assert.deepEqual(hits.map((h) => h.version), ['1.2.0', '1.0.1']);
});

test('下書きと先行版は選ばない', () => {
  const c = rel('v3.0.0', '2027-03-01T00:00:00Z', ['App-3.0.0.dmg'], { prerelease: true });
  assert.equal(Kura.pick(c, [c], main, REPO), null);
});

test('{n} の数字が対応 OS の表示に入る', () => {
  const r = rel('v2.1.0', '2027-01-02T00:00:00Z', ['S-2.1.0-macOS10.12-Universal.dmg', 'S-2.1.0-macOS15-Universal.dmg']);
  assert.equal(Kura.pick(r, null, { file: 'S-{version}-macOS{n}-Universal.dmg', os: 'macOS {n} 以降' }, REPO).os, 'macOS 15 以降');
  assert.equal(Kura.pick(r, null, { file: 'S-{version}-macOS10.{n}-Universal.dmg', os: 'macOS 10.{n} 以降' }, REPO).os, 'macOS 10.12 以降');
});

test('版番号のないファイル名は、リリースのタグを版にする', () => {
  const r = rel('v2.0.0', '2027-01-02T00:00:00Z', ['App.dmg']);
  assert.equal(Kura.pick(r, null, { file: 'App.dmg' }, REPO).version, '2.0.0');
});

test('ほかの場所へのリンクは使わない', () => {
  const r = rel('v2.0.0', '2027-01-02T00:00:00Z', ['App-2.0.0.dmg']);
  r.assets[0].browser_download_url = 'https://example.com/App-2.0.0.dmg';
  assert.equal(Kura.pick(r, null, main, REPO), null);
});

test('日付は日本時間、大きさは読みやすい単位', () => {
  assert.equal(Kura.day('2026-11-29T15:27:24Z'), '2026年11月30日');
  assert.equal(Kura.size(4120421), '4.1 MB');
  assert.equal(Kura.size(66452), '66 KB');
});

test('items.json に書きまちがいがない', () => {
  check(JSON.parse(fs.readFileSync(path.join(__dirname, '../items.json'), 'utf8')));
});
