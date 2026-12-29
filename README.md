# 黒猫の倉庫

**[黒猫の倉庫を開く](https://geology-cat.github.io/for-Momipon-Lab/)**

Web サイトへのリンクと、Mac 用ソフトの最新版のダウンロードを1ページにまとめたサイトです。
載っているものは、すべて `items.json` に書いてあります。

## 載せるものを足す

`items.json` に1件足して `main` に push すると、数分でページに並びます。載せる順番は、書いた順です。
GitHub の画面で `items.json` を開き、鉛筆のボタンから直しても同じです。

### Web サイトを足す（窓）

`sites` に足します。

```json
{
  "id": "example-site",
  "name": "サイトの名前",
  "text": "何ができるかを1〜2文で。",
  "url": "https://geology-cat.github.io/example-site/",
  "scene": "books"
}
```

`scene` は窓の中の絵です。`books`（本棚）、`moon`（月）、`weather`（夜空と雲）から選びます。新しい絵は `src/art.js` に足します。

### ソフトやスクリプトを足す（箱）

ソフトは `apps`、小さなスクリプトは `scripts` に足します。アイコンは `images/` に入れます（正方形、256px くらいの PNG か SVG）。

```json
{
  "id": "example-app",
  "name": "ソフトの名前",
  "text": "何ができるかを1〜2文で。",
  "icon": "example-app.png",
  "repo": "Geology-cat/example-app",
  "firstRun": "かんたんインストーラ",
  "downloads": [
    { "label": "通常版", "os": "macOS 13 以降", "file": "Example-{version}.dmg" },
    { "label": "レガシー版", "os": "macOS 10.12 以降（Intel）", "file": "ExampleLegacy-{version}.dmg", "legacy": true }
  ]
}
```

- `file` は、リリースに置いてあるファイルの名前です。版が変わると変わるところを目印に置き換えます。
  - `{version}`：`1.2.3` のような版番号
  - `{n}`：`14` のような数字ひとつ。`os` にも `{n}` と書くと、同じ数字が入ります
- 配るファイルがひとつなら、`label` は要りません。`"legacy": true` をつけると、荷札が青くなります。
- `firstRun` は、はじめて開くときの案内です。`かんたんインストーラ`、`Gatekeeper解除`、`ターミナル` のどれかを書くと決まった文になり、ほかの文を書くとそのまま出ます。要らなければ省きます。
- リポジトリが非公開だと、ほかの人はダウンロードできません。

書きまちがいがあると、公開の前に Actions が止まり、何を直せばよいかがログに出ます。そのあいだ、公開中のページは前のままです。

## 最新版への差し替わり

手を入れる必要はありません。二段構えになっています。

1. ページを開いたとき、そのブラウザが GitHub の最新リリースを見て、荷札の版とリンクを差し替えます（同じ人には30分に1回）。
2. GitHub につながらないときのために、毎日 4:17 に Actions が最新リリースを見て、ページそのものも作り直します。

- 最新リリースにレガシー版が入っていないときは、過去でいちばん新しいレガシー版を出します。
- 先行版（pre-release）と下書きは出しません。
- **ファイルの名前のつけ方を変えたとき**は、`items.json` の `file` も直してください。直すまでは、前の版が出たままになります。
- 公開リポジトリの定期実行は、60日間リポジトリに動きがないと GitHub が止めます。止まっても 1. の差し替えは動きます。戻すときは Actions の画面で有効にします。

## 手元で見る

```bash
npm test
npm run build
python3 -m http.server 8000 --directory dist
```

ほかに入れるものはありません（Node 20 以降）。

## 検索よけ

`src/index.html` の `<meta name="robots" content="noindex, nofollow">` で、検索に出ないようにしています。検索に出したくなったら、この1行を消します。
URL を知っている人は誰でも見られます。
