import type { MenuKey, PolicyKey } from "@/constants";

export default {
  meta: {
    description: "HydrogenとNext.jsで構築したShopifyのヘッドレスストアフロントです。",
  },
  menu: {
    navigation: {
      home: "Home",
      products: "Products",
      features: "Features",
      collections: "Categories",
      about: "About",
      contact: "Contact",
    } satisfies Record<MenuKey, string>,
  },
  cookie: {
    settings: "設定",
    analytics: "アナリティクス",
    preferences: "パーソナライズ",
    marketing: "マーケティング",
    sale_of_data: "個人データの販売・共有",
    // saleDescription:
    //   "複数のストアやサイトでの行動に基づく広告のために、Shopifyや広告事業者への個人データの販売・共有を許可します。",
    // gpc: "ブラウザのGlobal Privacy Control（GPC）が有効なため、個人データの販売・共有は許可できません。",
  },
  common: {
    // form: {
    //   email: "メールアドレス",
    //   consentRequired: "プライバシーポリシーへの同意が必要です。",
    // },
    pagination: {
      prev: "前のページ",
      next: "次のページ",
      first: "最初のページ",
    },
  },
  page: {
    "/": {
      title: "Home",
    },
    "/about": {
      title: "私たちについて",
    },
    "/features": {
      title: "Features",
    },
    "/products": {
      title: "All Products",
    },
    "/collections": {
      title: "Categories",
    },
    "/search": {
      title: "Search",
    },
    "/cart": {
      title: "カート",
      subtitle: "税金と送料はチェックアウト時に計算されます。",
      loading: "カートを読み込んでいます…",
      empty: "カートに商品はありません。",
      error: "カートを取得できませんでした。",
    },
    "/newsletter/confirm": {
      title: "メールマガジン登録の確認",
    },
    "/contact": {
      title: "お問い合わせ",
      // subtitle: "お問い合わせいただいた内容は、確認後3営業日以内に入力されたメールアドレス宛に返信します。",
    },
  } satisfies Record<`/${string}`, Record<string, string>>,
  policies: {
    cookie: "クッキーポリシー",
    privacy: "プライバシーポリシー",
    refund: "返品・返金ポリシー",
    shipping: "配送ポリシー",
    terms: "利用規約",
    legal: "特定商取引法に基づく表記",
    contact: "連絡先情報",
  } satisfies Record<PolicyKey, string>,
};
