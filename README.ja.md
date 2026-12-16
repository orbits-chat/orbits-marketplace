# orbits marketplace

[English](README.md) · [한국어](README.ko.md) · [Deutsch](README.de.md) · **日本語**

[orbits](https://github.com/orbits-chat/orbits/blob/main/README.ja.md) サーバー向けのグローバルアプリ一覧です。サーバーは `ORBITS_MARKETPLACE_URL`（既定値 `https://orbits-apps.startupme.me/catalog.json`）から一覧を読み込み、サーバー › アプリ › マーケットプレイスで管理者にアプリを表示します。アプリ、マニフェスト、カタログの仕組みは [docs/marketplace.md](https://github.com/orbits-chat/orbits/blob/main/docs/marketplace.md) を参照してください。

独自のマーケットプレイスを運用するには、このリポジトリをフォークし、`apps.json` を編集してビルドします。`dist/catalog.json` を配信し、その URL を `ORBITS_MARKETPLACE_URL` に設定します（[独自のマーケットプレイスの運用](https://github.com/orbits-chat/orbits/blob/main/docs/marketplace.md#4a-running-your-own-marketplace)）。

## ファイル

- `apps.json`：レビュー済みの一覧です。各項目には `manifest_url`、`verified`、`featured` が含まれます。
- `scripts/build.mjs`：すべてのマニフェストを取得し、orbits サーバーと同じ規則で検証したうえで、各マニフェストのスナップショットを `dist/catalog.json` に書き出します。サーバーはアプリにアクセスする前にもこの情報を表示できます。

```sh
node scripts/build.mjs --offline   # apps.json を検証
node scripts/build.mjs             # マニフェストを取得して dist/catalog.json を生成
```

## アプリを掲載する

`apps.json` に `"verified": false, "featured": false` の項目を追加するプルリクエストを作成してください。アプリは次の条件を満たす必要があります。

1. HTTPS でマニフェストを配信し、`install_url`、`redirect_uris`、`webhook_url` をマニフェストと同じオリジンに置く。サーバーに自己登録するための `registration_key` も含める。
2. 必要なスコープだけを要求する。メッセージを保存または送信する場合はプライバシーポリシー（`privacy_url`）へのリンクを含める。
3. `node scripts/build.mjs` による検証を通過する。

**Verified** は、説明どおりに動作し、必要以上の権限を要求せず、データの送信先を明示し、継続的に保守されていることをメンテナーが確認した印です。`ORBITS_APP_POLICY=verified` のサーバーでは、サーバー管理者が事前に提供しなくても、ワークスペース管理者が検証済みアプリをインストールできます。**Featured** のアプリは先頭に表示されます。

ライセンス：[Apache-2.0](LICENSE)。Copyright 2026 Startup Meme Lab.
