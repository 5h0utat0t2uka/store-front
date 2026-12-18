"use client";

import { buildProductSelectionSearchParams, canAddToCart, type SelectedOption } from "@shopify/hydrogen";
import { createProductComponents } from "@shopify/hydrogen/react";
import type { Route } from "next";
import { useRouter, useSearchParams } from "next/navigation";
import { useId, useTransition } from "react";
import { CartLoadError, useCartLoad } from "@/components/cart/initial-load";
import { ResourceView } from "@/components/cookie/tracking";
import Link, { useLocale } from "@/i18n/client";
import { getLocalizedHref } from "@/i18n/routing";
import type { ProductDetail } from "@/lib/shopify";
import { useCart } from "@/lib/shopify/cart";
import { formatPrice, formatPriceRange } from "@/lib/shopify/money";
import styles from "./add-to-cart.module.css";

// 商品ページ全体のデータではなく、商品フォームが使う項目だけをクライアントへ渡す。
export type ProductFormInput = Pick<
  ProductDetail,
  | "id"
  | "title"
  | "handle"
  | "vendor"
  | "priceRange"
  | "requiresSellingPlan"
  | "encodedVariantExistence"
  | "encodedVariantAvailability"
  | "options"
  | "selectedOrFirstAvailableVariant"
  | "adjacentVariants"
>;

const { ProductProvider, useProductForm } = createProductComponents<ProductFormInput>();

type Props = {
  product: ProductFormInput;
};

function variantHref(
  product: ProductFormInput,
  selectedOptions: readonly SelectedOption[],
  base: URLSearchParams,
  handle = product.handle,
) {
  const query = buildProductSelectionSearchParams({
    selectedOptions,
    optionNames: product.options.map((option) => option.name),
    base,
  });
  return `/products/${encodeURIComponent(handle)}?${query}` as const;
}

// 別の商品のページに移ると Link が再マウントされるため、選択した値にフォーカスを戻す。
let pendingFocus: { handle: string; option: string; value: string } | null = null;

function VariantPicker({
  product,
  options,
  register,
}: Props & Pick<ReturnType<typeof useProductForm>, "options" | "register">) {
  const searchParams = useSearchParams();

  return options.map((option) => (
    <div className={styles.option} key={option.name}>
      <fieldset className={styles.fieldset}>
        <legend className={styles.key}>{option.name}</legend>
        <div className={styles.values}>
          {option.values.map((value) => {
            if (!value.exists) {
              // 例: 赤/S と 青/M だけの商品でも、実在する組み合わせには直接移れるようにする。
              const alternative = product.options
                .find(({ name }) => name === option.name)
                ?.optionValues.find(({ name }) => name === value.name)?.firstSelectableVariant;
              return (
                <div className={styles.alternative} key={value.name}>
                  <button className={styles.value} type="button" disabled>
                    {value.name}（組み合わせなし）
                  </button>
                  {alternative && (
                    <Link
                      href={variantHref(product, alternative.selectedOptions, searchParams, alternative.product.handle)}
                      data-available={alternative.availableForSale}
                      prefetch={false}
                      replace
                      scroll={false}
                      onNavigate={() => {
                        pendingFocus = { handle: alternative.product.handle, option: option.name, value: value.name };
                      }}
                    >
                      {alternative.title} を選択{!alternative.availableForSale && "（売り切れ）"}
                    </Link>
                  )}
                </div>
              );
            }
            return (
              <Link
                key={value.name}
                className={styles.value}
                href={variantHref(product, value.selectedOptions, searchParams, value.handle)}
                scroll={false}
                prefetch={false}
                aria-current={value.selected ? "true" : undefined}
                aria-label={value.available ? undefined : `${value.name}（売り切れ）`}
                data-available={value.available}
                ref={(link) => {
                  if (
                    link &&
                    pendingFocus?.handle === product.handle &&
                    pendingFocus.option === option.name &&
                    pendingFocus.value === value.name
                  ) {
                    pendingFocus = null;
                    link.focus({ preventScroll: true });
                  }
                }}
                onNavigate={(event) => {
                  if (value.handle !== product.handle) {
                    pendingFocus = { handle: value.handle, option: option.name, value: value.name };
                    return;
                  }
                  event.preventDefault();
                  if (!value.selected)
                    register("optionValue", { optionName: option.name, value: value.name }).onClick();
                }}
              >
                {value.name}
                {/*{!value.available && "（売り切れ）"}*/}
              </Link>
            );
          })}
        </div>
      </fieldset>
    </div>
  ));
}

export function AddToCart({ product }: Props) {
  const locale = useLocale();
  const router = useRouter();
  const [isSelecting, startTransition] = useTransition();
  return (
    <ProductProvider
      product={product}
      onSelect={(result) => {
        const href = variantHref(product, result.selectedOptions, new URLSearchParams(window.location.search));
        startTransition(() => router.replace(getLocalizedHref(href, locale) as Route, { scroll: false }));
      }}
    >
      <PurchaseControls product={product} isSelecting={isSelecting} />
    </ProductProvider>
  );
}

function PurchaseControls({ product, isSelecting }: Props & { isSelecting: boolean }) {
  const { options, selectedVariant, register, formProps, errors, matchedLineItem, pending } = useProductForm();
  const errorId = useId();
  const { status } = useCartLoad();
  // 初回の refresh() 中は追加を待つ。JS 読み込み前の通常の POST は維持する。
  const refreshing = useCart((state) => state.revalidating) && status === "loading";
  const lineInCart = status === "ready" ? matchedLineItem : null;
  const cartErrors = status === "ready" ? [...errors.userErrors, ...errors.warnings, ...errors.networkErrors] : [];

  // バリアントが選択済みで、購入可能で、定期購入専用でないときだけ追加できる。
  const addable = canAddToCart(product, options);
  let availability = isSelecting ? "選択内容を確認中…" : "オプションを選択してください";
  if (selectedVariant) availability = addable ? "購入可能" : "現在購入できません";
  const price = selectedVariant
    ? formatPrice(selectedVariant.price)
    : formatPriceRange(product.priceRange.minVariantPrice, product.priceRange.maxVariantPrice);
  const messages = cartErrors.map((error) => error.message);

  const form = (
    // 送信はカートのストアが処理する。JavaScript が読み込まれる前は /api/cart へ通常の POST を行う。
    <form className={styles.form} {...formProps()}>
      <input type="hidden" {...register("merchandiseId", {})} />
      <input type="hidden" {...register("quantity", { value: 1 })} />
      <button
        {...register("addToCart", {})}
        className={styles.button}
        disabled={!addable || pending || refreshing || status === "error"}
        aria-busy={pending || refreshing}
        aria-describedby={status === "error" || messages.length > 0 ? errorId : undefined}
      >
        {addable ? "カートに追加" : availability}
      </button>
      <p role="status" className={styles.status}>
        {lineInCart && `カートに ${lineInCart.quantity} 点入っています`}
      </p>
      {status === "error" && <CartLoadError id={errorId} />}
      {messages.length > 0 && (
        <div className={styles.error} id={errorId} role="alert">
          {messages.map((message) => (
            <p key={message}>{message}</p>
          ))}
        </div>
      )}
    </form>
  );

  return (
    <>
      {selectedVariant && (
        <ResourceView
          kind="product"
          product={{
            id: product.id,
            title: product.title,
            vendor: product.vendor,
            variantId: selectedVariant.id,
            variantTitle: selectedVariant.title,
            price: selectedVariant.price,
            quantity: 1,
          }}
        />
      )}
      <div aria-live="polite" aria-atomic="true">
        <p className={styles.price}>{price}</p>
        {/*<p>{availability}</p>*/}
      </div>
      {options.some((option) => option.values.length > 1) && (
        <div className={styles.options}>
          <VariantPicker product={product} options={options} register={register} />
        </div>
      )}
      {form}
    </>
  );
}
