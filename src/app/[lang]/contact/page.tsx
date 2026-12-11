import type { Metadata, ResolvingMetadata } from "next";
import { PrivacyPolicy } from "@/app/[lang]/policies/privacy-policy/content";
import { getLocale, getDictionary } from "@/i18n/server";
import { createPageMetadata } from "@/lib/metadata";
import { ContactForm } from "./_components/form";
import styles from "./page.module.css";

const pathname = "/contact";

// export const ensureStatic = "navigation";

export async function generateMetadata(
  _props: PageProps<`/[lang]${typeof pathname}`>,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const { page } = await getDictionary();
  return createPageMetadata(
    {
      title: page[pathname].title,
      url: pathname,
      robots: { index: false, follow: false },
    },
    parent,
  );
}

export default async function ContactPage(_props: PageProps<`/[lang]${typeof pathname}`>) {
  const lang = await getLocale();
  const { page } = await getDictionary();
  const { title } = page[pathname];
  return (
    <main className={styles.main}>
      <article>
        <hgroup>
          <h1
          // id="contact-heading"
          >
            {title}
          </h1>
          <p>
            {lang === "ja"
              ? "お問い合わせいただいた内容は、確認後3営業日以内に入力されたメールアドレス宛に返信します。"
              : "We will respond to your inquiry within 3 business days after confirming the content of your inquiry."}
          </p>
        </hgroup>
        <ContactForm>
          <PrivacyPolicy />
        </ContactForm>
      </article>
    </main>
  );
}
