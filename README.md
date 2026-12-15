This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## 技術スタック

```mermaid
flowchart TD
    browser["ブラウザ"]
    
    subgraph domain["Cloudflare"]
        dns["DNS"]
    end

    subgraph hosting["Vercel"]
        app["Next.js"]
    end

    shopify["Shopify (EC)"]
    microcms["microCMS (Contents)"]
    resend["Resend (Form)"]

    browser -->|HTTPS| app
    app -->|商品取得・カート操作| shopify
    app -->|カルーセルとお知らせを取得| microcms
    app -->|問い合わせ内容を送信| resend

    dns -.->|サイトのドメイン| hosting
    dns -.->|メールのドメイン| resend
    classDef default stroke:#8b949e
    linkStyle default font-size:12px
```

## microCMS

サーバー環境変数 `MICROCMS_SERVICE_DOMAIN` と `MICROCMS_API_KEY` をローカルとデプロイ先に設定します。API キーには `carousel` と `information` の読み取り権限を付与します。

どちらも `STORE_ENABLED` にかかわらず表示します。取得した一覧は5分ごとに再検証の対象になり、公開期間はリクエストごとに判定します。`start` 以降、`end` 未満が掲載期間です。`end` は省略できます。

### トップのカルーセル

- microCMS の管理画面の順序で表示します。EC を停止する際は、商品などへのリンクも管理画面で調整してください。画像の配信元を変更する場合は `next.config.ts` の `images.remotePatterns` も更新してください。
- `banner`、表示言語の `title`、`link`、`label` を使います。`description` も `ja` / `en` から選び、`label` は共通です。リンクには `/` から始まるサイト内パスか外部の HTTPS URL を指定します。

### お知らせ

- トップの Information には `date` の新しい順に、日本時間の日付と表示言語の `title`、`description` を表示します。
- 表示言語の `body` に本文がある場合だけ、タイトルから `/information/[id]`（英語は `/en/information/[id]`）に移動できます。空の段落・改行だけの本文や掲載期間外のお知らせは、詳細URLを直接開いても表示しません。
- 本文中のサイト内リンクは `/contact` のように入力します。英語で閲覧している場合は `/en/contact` に変換します。本文のHTMLから許可した要素と属性だけを表示し、スクリプトや埋め込みフレームは除外します。

### microCMS の型生成

API スキーマを変更したら、`pnpm generate:microcms` で [microcms-typegen](https://github.com/microcmsio/microcms-ts-typegen) を実行し、生成された `src/lib/microcms/types.ts` をコミットします。対象の API は `microcms-typegen.config.ts` の `endpoints` で指定します。

型生成には `.enc.env` の `MICROCMS_SERVICE_DOMAIN` と `MICROCMS_API_KEY` を使います。型生成を実行する環境では、キーにマネジメント API の[「API情報の取得」権限](https://document.microcms.io/management-api/get-api-info)が必要です。ビルドやサイトの表示にはこの権限は不要です。
