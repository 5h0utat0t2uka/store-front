import { createHash, timingSafeEqual } from "node:crypto";
import { handleShopifyRoutes } from "@shopify/hydrogen";
import { type NextRequest, NextResponse, type ProxyConfig } from "next/server";
import { META, STORE_ENABLED } from "@/constants";
import { getPageRoute } from "@/i18n/routing";
import { LANG_COOKIE, readCookieChoice } from "@/lib/cookie-consent";
import { cartHandlers } from "@/lib/shopify/cart-handlers";
import { createBuyerClient, createBuyerRequestContext } from "@/lib/shopify/client";
import { searchHandlers } from "@/lib/shopify/search-handlers";
import { restrictShopifyCookies } from "@/lib/shopify/storefront-cookies";

export const config: ProxyConfig = {
  matcher: [
    // Next.js のアセットと、画像拡張子で終わるパスを除外する（拡張子の大文字・小文字は区別しない）。
    "/((?!_next/static|_next/image|.*\\.(?:[wW][eE][bB][pP]|[aA]?[pP][nN][gG]|[jJ][pP][eE]?[gG]|[sS][vV][gG][zZ]?|[gG][iI][fF]|[aA][vV][iI][fF]|[iI][cC][oO]|[bB][mM][pP]|[tT][iI][fF][fF]?)$).*)",
  ],
};

// 長さの違いも含めて比較時間から内容を推測されないよう、ハッシュ同士を比較する。
function isEqual(a: string, b: string): boolean {
  const hashA = createHash("sha256").update(a).digest();
  const hashB = createHash("sha256").update(b).digest();
  return timingSafeEqual(hashA, hashB);
}

function readCredentials(request: NextRequest): string | null {
  const [scheme, encoded] = request.headers.get("authorization")?.split(" ") ?? [];
  if (scheme?.toLowerCase() !== "basic" || !encoded) return null;
  return Buffer.from(encoded, "base64").toString("utf8");
}

// Hydrogen の AJAX カートは .js、.json、操作名のみの URL で受け付ける。
// /cart 自体への POST はページ内の Server Action なので含めない。
const AJAX_CART_PATH = /^\/cart(?:\.(?:js|json)|\/(?:add|update|change|clear)(?:\.(?:js|json))?)$/i;

function requiresCartOriginCheck({ method, nextUrl }: NextRequest) {
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") return false;

  // 汎用プロキシは /__shopify を除いて Shopify に転送するため、転送先のカートも保護する。
  const { pathname } = nextUrl;
  if (pathname.startsWith("/__shopify/")) {
    try {
      return /\/cart(?:[./]|$)/i.test(decodeURIComponent(pathname));
    } catch {
      // 解釈できないパスでは送信元の検証を省略しない。
      return true;
    }
  }

  const path = pathname.replace(/^\/[a-z]{2}(?:-[a-z]{2})?\//i, "/").replace(/\/$/, "");
  return path === cartHandlers.post.pathname || AJAX_CART_PATH.test(path);
}

function isSameOrigin({ headers, nextUrl }: NextRequest) {
  const site = headers.get("sec-fetch-site");
  const origin = headers.get("origin");
  // 同じサイトの別サブドメインも拒否する。片方がない場合も、もう片方の一致を必須にする。
  if (site !== null && site !== "same-origin") return false;
  return origin === null ? site === "same-origin" : origin === nextUrl.origin;
}

function routePage(request: NextRequest, headers: Headers, choice = readCookieChoice(request.headers.get("cookie"))) {
  const isNavigation = request.method === "GET" || request.method === "HEAD";
  const preferredLocale = isNavigation && choice?.preferences ? request.cookies.get(LANG_COOKIE)?.value : undefined;
  const route = getPageRoute(request.nextUrl.pathname, preferredLocale);
  if (!route) return NextResponse.next({ request: { headers } });

  const url = request.nextUrl.clone();
  url.pathname = route.pathname;
  if (route.type === "redirect") {
    const response = NextResponse.redirect(url, route.status);
    if (route.status === 307) response.headers.set("Cache-Control", "private, no-store");
    return response;
  }
  return NextResponse.rewrite(url, { request: { headers } });
}

// Shopify の経路と購入者のリクエスト情報は、書き換え前の公開URLで解決する。
function handleStorefront(request: NextRequest) {
  if (requiresCartOriginCheck(request) && !isSameOrigin(request)) {
    return new Response("Forbidden", {
      status: 403,
      headers: { "Cache-Control": "no-store", Vary: "Sec-Fetch-Site, Origin" },
    });
  }

  const cookie = request.headers.get("cookie");
  const choice = readCookieChoice(cookie);
  if (!choice?.analytics && request.nextUrl.pathname === "/__shopify/api/collect") {
    return new Response(null, { status: 204, headers: { "cache-control": "no-store" } });
  }
  const requestContext = createBuyerRequestContext(request);
  const shopifyRoute = handleShopifyRoutes({
    request,
    requestContext,
    storefrontClient: createBuyerClient(requestContext),
    handlers: [cartHandlers, searchHandlers],
    rateLimitHandling: "response",
  });
  if (shopifyRoute) return shopifyRoute.then((response) => restrictShopifyCookies(response, choice));

  // Next.js 自身には元の Cookie を引き継ぐ。Shopify への転送時だけ絞り込む。
  const headers = requestContext.getForwardedRequestHeaders();
  if (cookie) headers.set("cookie", cookie);
  const response = routePage(request, headers, choice);
  requestContext.applyResponseHeaders(response.headers);
  return response;
}

export function proxy(request: NextRequest) {
  // microCMS からの通知は Route Handler で署名を検証する。
  if (request.method === "POST" && request.nextUrl.pathname === "/api/revalidate") {
    return NextResponse.next();
  }

  const username = process.env.CREDENTIAL_USERNAME;
  const password = process.env.CREDENTIAL_PASSWORD;
  if (!username || !password) {
    console.error("CREDENTIAL_USERNAME and CREDENTIAL_PASSWORD are required.");
    return new NextResponse("Authentication is not configured.", {
      status: 500,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const credentials = readCredentials(request);
  if (credentials && isEqual(credentials, `${username}:${password}`)) {
    // 後続の処理には、このサイトの Basic 認証情報を渡さない。
    request.headers.delete("authorization");
    if (!STORE_ENABLED) {
      return routePage(request, request.headers);
    }
    return handleStorefront(request);
  }

  return new NextResponse("Authentication required.", {
    status: 401,
    headers: {
      "WWW-Authenticate": `Basic realm="${META.name}", charset="UTF-8"`,
      "Cache-Control": "no-store",
    },
  });
}
