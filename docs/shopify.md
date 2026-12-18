# Shopify 

- `@shopify/cli` の読み取り権限で接続後、認証済みのCLIからデータ取得のテストを行う  
``` sh
pnpm exec shopify store auth \
  --store store-front-9clxicd4.myshopify.com \
  --scopes read_products
```  
``` sh
pnpm exec shopify store execute \
  --store store-front-9clxicd4.myshopify.com \
  --version 2026-10 \
  --query 'query CheckStore {
    shop {
      name
      myshopifyDomain
    }
    products(first: 1) {
      nodes {
        id
        title
      }
    }
  }' \
  --json
```

- [Shopify App Store](https://apps.shopify.com/headless?locale=ja) にアクセスしてHeadless販売チャネルをインストール  
- 「Create storefront」をクリックしてトークンを取得する
- トークンを `SHOPIFY_STOREFRONT_PRIVATE_TOKEN` として `.enc.env` に暗号化して保存する
``` sh
sops edit .enc.env
```
- `pnpm dev`, `pnpm build`, `pnpm start` は `sops exec-env` で復号した値を環境変数として渡すようにする  
``` json
"scripts": {
  "dev": "sops exec-env --same-process .enc.env 'next dev'",
  "build": "sops exec-env --same-process .enc.env 'next build'",
  "start": "sops exec-env --same-process .enc.env 'next start'"
},
```

ビルドに使う `PUBLIC_STORE_DOMAIN`、`SHOPIFY_STOREFRONT_PRIVATE_TOKEN`、`MICROCMS_SERVICE_DOMAIN`、`MICROCMS_API_KEY` は Vercel の Preview と Production に設定します。GitHub Actions への登録は不要です。

## 問い合わせフォーム

`/contact` は Resend で問い合わせをメール送信します。

| サーバー環境変数 | 設定する値 |
|---|---|
| `RESEND_API_KEY` | 送信権限のある Resend API キー |
| `CONTACT_EMAIL_FROM` | Resend で送信認証済みのドメインのアドレス |
| `CONTACT_EMAIL_TO` | 担当者が問い合わせを確認する受信アドレス1件 |

ローカルでは `sops edit .enc.env` で設定し、デプロイ先でも同じ環境変数を設定します。メールに返信すると、フォームに入力されたアドレスが宛先になります。Resend の受信箱で運用する場合は、その受信箱のアドレスを `CONTACT_EMAIL_TO` に指定します。[Resend の送信 API](https://resend.com/docs/api-reference/emails/send-email)・[Resend での受信](https://resend.com/docs/dashboard/receiving/introduction)

## メールマガジン

`STORE_ENABLED` が有効な場合、Shopify Admin API の `write_customers` と顧客のメールアドレスへのアクセスが必要です。`PUBLIC_STORE_DOMAIN`、`SHOPIFY_ADMIN_CLIENT_ID`、`SHOPIFY_ADMIN_CLIENT_SECRET` に加え、問い合わせと同じ `RESEND_API_KEY` と `CONTACT_EMAIL_FROM` を使います。`CONTACT_EMAIL_TO` は問い合わせ専用です。

1. 新規顧客の作成時は、購読状態を `PENDING`（確認待ち）、[確認方式](https://shopify.dev/docs/api/admin-graphql/latest/enums/CustomerMarketingOptInLevel)を `CONFIRMED_OPT_IN`（ダブルオプトイン）にします。既存顧客の配信設定は維持し、購読済みの宛先には送信しません。
2. 顧客のアプリ専用メタフィールド `$app:newsletter` の `verification` に確認コードのハッシュ、発行時刻、送信状態を保存します。管理画面での定義作成は不要です。再発行すると旧リンクは無効になります。
3. 確認メールのリンク先はローカルが `http://localhost:3000`、Vercel Preview が `https://<VERCEL_URL>`、本番が `https://<META.domain>` です。日本語のパスは `/newsletter/confirm`、英語は `/en/newsletter/confirm` です。確認時にもサイトの Basic 認証が必要です。
4. 申込者が1時間以内にリンク先で確認ボタンを押すと、[metafieldsSet](https://shopify.dev/docs/api/admin-graphql/latest/mutations/metafieldsSet) の `compareDigest` で使用済みに更新し、確認方式を `CONFIRMED_OPT_IN` として[購読状態](https://shopify.dev/docs/api/admin-graphql/latest/mutations/customerEmailMarketingConsentUpdate)を `SUBSCRIBED` にします。メールのリンクを開くだけでは購読は始まりません。確認には JavaScript が必要です。

通信障害などの一時的なエラーでは、同じ申込処理内で確認メールの本文と [Resend の冪等性キー](https://resend.com/docs/dashboard/emails/idempotency-keys) を変えずに最大1回再試行します。[送信頻度の制限](https://resend.com/docs/api-reference/rate-limit) による待ち時間が2秒を超える場合や、日次・月次の送信上限に達した場合は自動再試行しません。

| 送信状態 | 確認リンク | 再申込による再発行 |
| --- | --- | --- |
| `sending` 送信中・結果未確定 | 届いていれば使用可能 | 発行から5分後 |
| `sent` Resend 受付済み（旧データで状態がない場合も同様） | 使用可能 | 発行から5分後 |
| `failed` 未送信が確定 | 無効 | すぐに可能 |

Vercel では [Enable access to System Environment Variables](https://vercel.com/docs/environment-variables/system-environment-variables) を有効にします。`VERCEL` と `VERCEL_ENV` が両方とも未設定の場合はローカルとして扱います。`VERCEL_ENV=preview` で `VERCEL_URL` が未設定・不正な場合は仮登録と送信を中止します。

同じ Shopify ストアとアプリを使う環境では、顧客の配信設定と確認コードの発行状況を共有します。リンクの期限切れで顧客レコードは自動削除されません。期限切れや確認処理の失敗時は、フォームから再度申し込みます。

## ポリシー

サイトのプライバシーポリシーは `src/app/[lang]/policies/privacy-policy/` の `content.ja.tsx` と `content.en.tsx` で編集します。詳細ページと問い合わせ・ニュースレターの同意モーダルが同じ本文を使います。

EC用のポリシーは `src/app/[lang]/policies/(store)/<handle>/` にあります。利用規約、特定商取引法に基づく表記、返品・返金ポリシー、配送ポリシーの本文は `content.ja.tsx` と `content.en.tsx`、連絡先情報は `content.tsx` で編集します。この5ページは `STORE_ENABLED` が有効なときに公開されます。Shopify のチェックアウトにも適用する変更は、Shopify 管理画面にも反映してください。

## キャッシュ
| データ | キャッシュの単位 | `stale` | `revalidate` | `expire` |
|---|---|---:|---:|---:|
| トップの商品4件 | `getHomeProducts()` の結果 | 1分 | 1分 | 5分 |
| `/products` の商品ID一覧 | `getCatalogIndex(tag)` でタグ別に表示順の全IDをリモートキャッシュ | 1分 | 1分 | 5分 |
| `/products` と `/collections/[handle]` の商品カード | `getProductCards(ids)` に渡す商品IDの並びごとにキャッシュ | 1分 | 1分 | 5分 |
| 特集ページに掲載する商品カード | `getProductCardByHandle()` の商品ハンドル別 | 1分 | 1分 | 5分 |
| 商品詳細・価格・販売可否・バリアント・関連商品 | `getProductByHandle()` の商品ハンドル・選択肢別。関連商品は選択肢指定のない取得に含む | 1分 | 1分 | 5分 |
| `/collections/[handle]` の詳細・商品ID一覧 | `getCollectionIndex(handle)` でハンドル別に詳細と表示順の全IDをリモートキャッシュ | 1分 | 1分 | 5分 |
| `/collections` の一覧・静的生成用ハンドル | `getCollectionListPage()` のカーソル別。両用途が同じ取得結果を利用 | 5分 | 5分 | 1時間 |
| 計測用のショップ情報 | `getShopAnalyticsInfo()` で取得するショップ ID と現在のマーケットの通貨 | 5分 | 5分 | 1時間 |

## ページ送り

`/features`、`/products`、`/collections/[handle]`、`/search` は `src/lib/pagination.ts` でページ番号を検証し、前後のページへのリンクと正規URLを生成します。1ページ目では `page` を省略します。2ページ目は `/products?tag=Outer&page=2`、`/collections/outer?page=2`、`/search?q=Outer&page=2` のようになります。旧URLの `after` と `before` は無視します。

- 商品一覧とコレクションは1ページ8件です。Shopify の表示順で商品IDを最大250件ずつ取得し、全IDから総ページ数を計算します。商品カードは表示するページの分だけ取得します。
- 検索結果は1ページ3件です。購入者ごとのリクエストで検索し、結果は共有キャッシュに保存しません。2ページ目以降は指定位置までカーソルを進めてから商品カードを取得します。総ページ数は Shopify の [`totalCount`（最大1,000件）](https://shopify.dev/docs/api/storefront/latest/connections/SearchResultItemConnection) を使って計算します。

<!--
## Next.js での商品表示

`pnpm dev` で起動すると、トップページに商品を最大3件表示します。

- `src/lib/shopify.ts` は `server-only` で保護し、非公開トークンをサーバー内で扱います。HTTP エラーと GraphQL エラーは例外として扱い、商品0件とは区別します。
- 商品表示は Server Component です。`Suspense` で読み込み中の表示を用意し、取得失敗時は `error.tsx` から再試行できます。
- `io()` より後で取得するため、ビルド時には Shopify へ接続しません。実行環境には `SHOPIFY_STOREFRONT_PRIVATE_TOKEN` が必要です。
- `use cache` と `cacheLife({ stale: 60, revalidate: 60, expire: 300 })` を使用します。サーバーでは60秒経過後のアクセスでバックグラウンド更新し、300秒経過後のアクセスでは新しい結果を待ちます。ブラウザー側のルーターキャッシュの有効期間は60秒です。定期実行ではありません。
- このキャッシュは標準のメモリーキャッシュです。サーバーレス環境ではリクエスト間の保持を保証しません。

参考: [Server Components と server-only](https://nextjs.org/docs/app/getting-started/server-and-client-components#preventing-environment-poisoning)、[io](https://nextjs.org/docs/app/api-reference/functions/io)、[cacheLife](https://nextjs.org/docs/app/api-reference/functions/cacheLife)。-->
