"use client";

import { getPredictiveSearchItemUrl, readPredictiveSearchFormTerm } from "@shopify/hydrogen";
import {
  PredictiveSearchProvider,
  usePredictiveSearch,
  usePredictiveSearchActions,
  usePredictiveSearchForm,
} from "@shopify/hydrogen/react";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";
import { useConsent } from "@/components/cookie/consent";
import { LightDismissDialog } from "@/components/dialog/light-dismiss";
import { ShopifyImage } from "@/components/image/shopify";
import Link, { useLocale } from "@/i18n/client";
import { getLocalizedHref } from "@/i18n/routing";
import { formatPrice } from "@/lib/shopify/money";
import {
  getSearchUrl,
  MAX_SEARCH_TERM_LENGTH,
  routeTemplates,
  SEARCH_PATH,
  SEARCH_SUGGESTIONS_PATH,
} from "@/lib/shopify/search";
import styles from "./index.module.css";

// 入力の間引きと古い応答の破棄は Hydrogen のストアが処理する。
export function Search() {
  return (
    <PredictiveSearchProvider predictiveSearchEndpoint={SEARCH_SUGGESTIONS_PATH}>
      <SearchDialog />
    </PredictiveSearchProvider>
  );
}

function SearchDialog() {
  const locale = useLocale();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [pointerFocus, setPointerFocus] = useState(false);
  const dialogId = useId();
  const inputId = useId();
  const router = useRouter();
  const { clear } = usePredictiveSearchActions();
  const { formProps, register } = usePredictiveSearchForm();

  // ヘッダーはページを移動しても残るため、候補のリンクで移動するときは自分で閉じる。
  const close = () => dialogRef.current?.close();

  // 閉じ方（ボタン、Esc、外側のクリック、リンク）にかかわらず、次に開いたときは空の状態から始める。
  const reset = () => {
    formRef.current?.reset();
    clear();
  };

  return (
    <>
      <button
        type="button"
        className={styles.search}
        aria-label="検索を開く"
        aria-haspopup="dialog"
        aria-controls={dialogId}
        {...{ commandfor: dialogId, command: "show-modal" }}
        onClick={(event) => setPointerFocus(event.detail > 0)}
      >
        <svg role="img" aria-hidden="true" width={24} height={24} viewBox="0 0 24 24">
          <path
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="m21 21l-4.343-4.343m0 0A8 8 0 1 0 5.343 5.343a8 8 0 0 0 11.314 11.314"
          ></path>
        </svg>
      </button>

      <LightDismissDialog
        id={dialogId}
        ref={dialogRef}
        className={styles.dialog}
        aria-label="商品を検索"
        onPointerDownCapture={() => setPointerFocus(true)}
        onKeyDownCapture={() => setPointerFocus(false)}
        onClose={reset}
      >
        {/* JavaScript が動いているときはページを読み込み直さず、現在の言語の検索結果に移動する。 */}
        {/* formProps() が返す onSubmit は既定では何もしないため、送信の処理は onSubmit で上書きする。 */}
        {/* ref を読む関数を描画中に formProps() へ渡すと、React Compiler がこのコンポーネントを最適化しない。 */}
        <form
          ref={formRef}
          className={styles.form}
          data-pointer-focus={pointerFocus || undefined}
          {...formProps()}
          action={getLocalizedHref(SEARCH_PATH, locale)}
          onSubmit={(event) => {
            event.preventDefault();
            const trimmed = readPredictiveSearchFormTerm(new FormData(event.currentTarget)).trim();
            if (!trimmed) return;
            router.push(getLocalizedHref(getSearchUrl(trimmed), locale) as Route);
            close();
          }}
        >
          <label className={styles.label} htmlFor={inputId}>
            <svg role="img" aria-hidden="true" width={20} height={20} viewBox="0 0 24 24">
              <path
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="m21 21l-4.343-4.343m0 0A8 8 0 1 0 5.343 5.343a8 8 0 0 0 11.314 11.314"
              ></path>
            </svg>
            <span className={styles.visuallyHidden}>検索キーワード</span>
          </label>
          {/* 開いたときのフォーカスは、ダイアログ内で最初にフォーカスできるこの入力欄に当たる。 */}
          <input
            {...register("query", {
              id: inputId,
              className: styles.input,
              placeholder: "商品を検索",
              maxLength: MAX_SEARCH_TERM_LENGTH,
              enterKeyHint: "search",
              autoCorrect: "off",
            })}
          />
          <button
            type="button"
            className={styles.close}
            aria-label="検索を閉じる"
            {...{ commandfor: dialogId, command: "close" }}
          >
            <svg role="img" aria-hidden="true" width={20} height={20} viewBox="0 0 24 24">
              <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}>
                <path d="m5 5 14 14"></path>
                <path d="M19 5 5 19"></path>
              </g>
            </svg>
          </button>
        </form>
        <Suggestions onNavigate={close} />
      </LightDismissDialog>
    </>
  );
}

type SuggestionsProps = {
  onNavigate: () => void;
};

function Suggestions({ onNavigate }: SuggestionsProps) {
  // term は入力中のキーワード、result は最後に成功した検索の結果。
  // 次の結果が届くまでは前の結果が残るため、読み込み中は薄く表示する。
  const { term, status, result } = usePredictiveSearch();
  const { analytics } = useConsent();
  const { products, queries } = result.items;
  const failed = status === "error";

  let message = "";
  if (status === "loading" || status === "success") {
    if (products.length > 0) {
      message = `商品の候補 ${products.length} 件`;
    } else if (status === "loading") {
      message = "検索しています…";
    } else {
      message = `「${result.term}」に一致する商品の候補はありません。`;
    }
  }

  return (
    <div className={styles.results} aria-busy={status === "loading"}>
      {/* 読み上げに変化を伝えるため、空のときも要素は残す。 */}
      <p className={styles.status} role="status">
        {message}
      </p>
      {failed && (
        <p className={styles.error} role="alert">
          候補を取得できませんでした。そのまま検索すると、検索結果のページを開けます。
        </p>
      )}
      {!failed && queries.length > 0 && (
        <ul
          className={styles.queries}
          // list-style: none による Safari のリスト認識の喪失を防ぐ。
          role="list"
          aria-label="キーワードの候補"
        >
          {queries.map((query) => (
            <li key={query.text}>
              <Link
                href={
                  analytics
                    ? (getPredictiveSearchItemUrl(query, { routes: routeTemplates }) as Route)
                    : getSearchUrl(query.text)
                }
                onClick={onNavigate}
              >
                {query.text}
              </Link>
            </li>
          ))}
        </ul>
      )}
      {!failed && products.length > 0 && (
        // list-style: none による Safari のリスト認識の喪失を防ぐ。
        <ul className={styles.products} role="list" aria-label="商品の候補">
          {products.map((product) => {
            const variant = product.selectedOrFirstAvailableVariant;
            const image = variant?.image;
            return (
              <li key={product.id}>
                <Link
                  className={styles.product}
                  href={
                    analytics
                      ? (getPredictiveSearchItemUrl(product, { routes: routeTemplates, term: result.term }) as Route)
                      : `/products/${encodeURIComponent(product.handle)}`
                  }
                  onClick={onNavigate}
                >
                  <span className={styles.thumbnail}>
                    {/* 商品名を隣に表示するため、画像は装飾として扱う。 */}
                    {image?.url && (
                      <ShopifyImage
                        src={image.url}
                        alt={image.altText ?? product.title}
                        width={56}
                        height={56}
                        loading="lazy"
                        sizes="auto"
                      />
                    )}
                    {/*<ShopifyImage
                      src={image?.url ?? "/placehold.svg"}
                      alt=""
                      width={56}
                      height={56}
                      loading="lazy"
                      sizes="auto"
                    />*/}
                  </span>
                  <span className={styles.title}>{product.title}</span>
                  {variant && <span className={styles.price}>{formatPrice(variant.price)}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      {status !== "idle" && term && (
        <Link className={styles.all} href={getSearchUrl(term)} onClick={onNavigate}>
          「{term}」の検索結果をすべて見る
        </Link>
      )}
    </div>
  );
}
