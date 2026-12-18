import type { Metadata, ResolvingMetadata } from "next";
import { notFound } from "next/navigation";
import { STORE_ENABLED } from "@/constants";
import { getDictionary } from "@/i18n/server";
import { createPageMetadata } from "@/lib/metadata";
import { CartDetails } from "./cart-details";
import styles from "./page.module.css";

const pathname = "/cart";

export async function generateMetadata(
  _props: PageProps<`/[lang]${typeof pathname}`>,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const { page } = await getDictionary();
  return createPageMetadata(
    { title: page[pathname].title, url: pathname, robots: { index: false, follow: false } },
    parent,
  );
}

export default function CartPage() {
  if (!STORE_ENABLED) notFound();
  return (
    <main className={styles.main}>
      <article>
        <CartDetails />
      </article>
    </main>
  );
}
