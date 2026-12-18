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
    resend["Resend (Email)"]

    browser -->|HTTPS| app
    app -->|商品取得・カート操作・購読管理| shopify
    app -->|バナーとインフォメーションを取得| microcms
    app -->|問い合わせと購読確認メールを送信| resend

    dns -.->|サイトのドメイン| hosting
    dns -.->|メールのドメイン| resend
    classDef default stroke:#8b949e
    linkStyle default font-size:12px
```

## microCMS

Shopifyへの依存を減らすため、バナーとインフォメーションは microCMS の[スケジュール機能](https://document.microcms.io/manual/edit-content)で管理します。


### キャッシュ

予約によるコンテンツの公開開始・公開終了、公開中の並び替えなどの操作に応じて `/api/revalidate` に POST リクエストが送信されキャッシュの再検証が行われます。


### 型生成

API スキーマを変更したら、`pnpm generate:microcms` で [microcms-typegen](https://github.com/microcmsio/microcms-ts-typegen) を実行し、生成された `src/lib/microcms/types.ts` をコミットします。対象の API は `microcms-typegen.config.ts` の `endpoints` で指定します。

型生成には `.enc.env` の `MICROCMS_SERVICE_DOMAIN` と `MICROCMS_API_KEY` を使います。型生成を実行する環境では、キーにマネジメント API の[「API情報の取得」権限](https://document.microcms.io/management-api/get-api-info)が必要です。ビルドやサイトの表示にはこの権限は不要です。

## Resend

問い合わせとメールマガジンの購読確認メールを Resend で送信します。その後申込者がメールのリンク先で購読を確定した後、Shopify の配信設定を更新します。[メールマガジンの設定](docs/shopify.md#メールマガジン)

購読確認メールは `pnpm dev:email` で [React Email のプレビュー](http://localhost:3001/preview/email)を起動して確認できます。右上の「Props panel」で `locale` を `ja` または `en` に変更します。確認用の `link` は `#preview-only` のままで構いません。

---

## BotID 

Vercel の Preview と Production では `src/instrumentation-client.ts` で [BotID](https://vercel.com/docs/botid/get-started) を初期化します。ローカルでは初期化しません。

ブラウザから同一オリジンに `fetch` または `XMLHttpRequest` で送るすべての POST に BotID の検証用ヘッダーが付きます。

サーバー側で [`checkBotId()`](https://vercel.com/docs/botid/advanced-configuration) による判定を行うのは、問い合わせ・メルマガ申込・購読確定の Server Actions です。Bot と判定された場合や判定に失敗した場合は Shopify と Resend に送信しません。購読確認ページの閲覧には判定を行わず、購読ボタンを押したときに検証します。ローカルの `next dev` と `next start` では判定を省略します。

Vercel ではブラウザの JavaScript とプロジェクトの [OIDC Federation](https://vercel.com/docs/oidc) が必要です。

## Firewall
![Firewall](./docs/firewall.png)  
下記 Server Actions に対して、同一リージョン・同一 IP からの送信が5分間に10回を超えた場合[レート制限ルール](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting)を適用して、超過した場合は429を返すようにします。
  - `src/app/[lang]/contact/_components/form/submit.ts#submitContact`
  - `src/components/newsletter/subscribe.ts#subscribeToNewsletter`
  - `src/components/newsletter/subscribe.ts#confirmNewsletter`

Server Action のファイルを移動したり関数名を変更したりした場合は、ダッシュボードの[照合条件](https://vercel.com/docs/vercel-firewall/vercel-waf/rule-configuration)にある `ファイルパス#関数名` も更新してください。
