import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { STORE_ENABLED } from "@/constants";
import { getDictionary } from "@/i18n/dictionary";
import { CartDetails } from "./cart-details";
import styles from "./page.module.css";

export async function generateMetadata(): Promise<Metadata> {
  const { page } = await getDictionary();
  return { title: page["/cart"].title, robots: { index: false, follow: false } };
}

export default async function CartPage() {
  if (!STORE_ENABLED) notFound();
  const page = (await getDictionary()).page["/cart"];
  return (
    <main className={styles.main}>
      <article>
        <CartDetails page={page} />
      </article>
    </main>
  );
}
