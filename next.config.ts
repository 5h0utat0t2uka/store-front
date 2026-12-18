import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  typedRoutes: true,
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  poweredByHeader: false,
  experimental: {
    serverActions: {
      // 添付ファイルはなく、最大の入力は問い合わせ本文（5,000文字、日本語で約15KB）。
      // 他の入力項目と multipart/form-data の付加情報を含めても余裕のある64KBに制限する。
      bodySizeLimit: "64kb",
    },
  },
  images: {
    remotePatterns: [new URL("https://images.microcms-assets.io/assets/a8bb479d8b8a45f7ac757f105dad24c4/**")],
    maximumRedirects: 0,
  },
  turbopack: {
    // ::scroll-button(*), ::scroll-marker:target-current などをパーサーがまだ認識しないため暫定的に追加
    // 対応したら外す
    ignoreIssue: [
      {
        path: "**/src/components/carousel/track.module.css",
        description: /is not recognized as a valid pseudo-element/,
      },
      {
        path: "**/src/components/carousel/track.module.css",
        description: /is not recognized as a valid pseudo-class/,
      },
      {
        path: /(?:^|\/)src\/app\/\[lang\]\/\(store\)\/products\/_components\/product-gallery\.module\.css$/,
        description: /is not recognized as a valid pseudo-element/,
      },
      {
        path: /(?:^|\/)src\/app\/\[lang\]\/policies\/_components\/policy\.module\.css$/,
        description: /'target-current' is not recognized as a valid pseudo-class/,
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow",
          },
          {
            key: "X-DNS-Prefetch-Control",
            value: "on",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "sameorigin",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "geolocation=(self), autoplay=(self), fullscreen=(self), picture-in-picture=(self)",
          },
          // {
          //   key: "Content-Security-Policy",
          //   value: CSP.replace(/\s{2,}/g, " ").trim(),
          // },
        ],
      },
    ];
  },
};

export default nextConfig;
