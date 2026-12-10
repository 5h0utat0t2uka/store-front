import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { STORE_ENABLED } from "@/constants";
import { getDictionary } from "@/i18n/dictionary";
import { seedCart } from "@/lib/shopify/cart-server";
import { CartDetails } from "./cart-details";
import styles from "./page.module.css";

const page = getDictionary().page["/cart"];

export const metadata: Metadata = {
  title: page.title,
  robots: { index: false, follow: false },
};

async function LoadedCart() {
  const { errors } = await seedCart();
  return <CartDetails loadFailed={Boolean(errors?.length)} page={page} />;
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
                <h1>{page.title}</h1>
                <p role="status">{page.loading}</p>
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
