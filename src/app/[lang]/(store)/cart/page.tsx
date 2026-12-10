import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { STORE_ENABLED } from "@/constants";
import { getDictionary, type Dictionary } from "@/i18n/dictionary";
import { seedCart } from "@/lib/shopify/cart-server";
import { CartDetails } from "./cart-details";
import styles from "./page.module.css";

export async function generateMetadata(): Promise<Metadata> {
  const { page } = await getDictionary();
  return { title: page["/cart"].title, robots: { index: false, follow: false } };
}

async function LoadedCart({ page }: { page: Dictionary["page"]["/cart"] }) {
  const { errors } = await seedCart();
  return <CartDetails loadFailed={Boolean(errors?.length)} page={page} />;
}

export default async function CartPage() {
  if (!STORE_ENABLED) notFound();
  const page = (await getDictionary()).page["/cart"];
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
          <LoadedCart page={page} />
        </Suspense>
      </article>
    </main>
  );
}
