import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { STORE_ENABLED } from "@/constants";
import { seedCart } from "@/lib/shopify/cart-server";
import { CartDetails } from "./cart-details";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Cart",
  robots: { index: false, follow: false },
};

async function LoadedCart() {
  const { errors } = await seedCart();
  return <CartDetails loadFailed={Boolean(errors?.length)} />;
}

export default function CartPage() {
  if (!STORE_ENABLED) notFound();
  return (
    <main className={styles.main}>
      <article>
        <Suspense
          fallback={
            <>
              <hgroup>
                <h1>カート</h1>
                <p role="status">カートを読み込んでいます…</p>
              </hgroup>
              <div className={styles.skelton}></div>
            </>
          }
        >
          <LoadedCart />
        </Suspense>
      </article>
    </main>
  );
}
