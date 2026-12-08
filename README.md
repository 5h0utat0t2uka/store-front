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
    browser["ユーザーのブラウザ"]
    dns["Cloudflare DNS ONLY"]

    subgraph hosting["Vercel"]
        app["Next.js"]
    end

    shopify["Shopify（EC）"]
    microcms["microCMS（ブログ）"]
    resend["Resend（問い合わせ）"]

    browser -->|HTTPS| app
    app -->|Storefront API で商品取得・カート操作| shopify
    app -->|ブログ記事を取得| microcms
    app -->|問い合わせ内容をメール送信| resend

    dns -.->|ショップの独自ドメイン・導入予定| hosting
    dns -.->|メールドメインの送信認証・受信設定| resend
```
