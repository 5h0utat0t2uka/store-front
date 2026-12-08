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
    app -->|ブログ記事などの取得| microcms
    app -->|問い合わせ内容を送信| resend

    dns -.->|サイトのドメイン| hosting
    dns -.->|メールのドメイン| resend
    classDef default stroke:#8b949e
    linkStyle default font-size:12px
```
