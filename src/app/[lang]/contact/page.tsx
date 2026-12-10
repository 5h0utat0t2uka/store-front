import type { Metadata } from "next";
import { PrivacyPolicy } from "@/app/[lang]/policies/privacy-policy/content";
import { getDictionary } from "@/i18n/dictionary";
import { ContactForm } from "./_components/form";
import styles from "./page.module.css";

// export const ensureStatic = "navigation";

export async function generateMetadata(): Promise<Metadata> {
  const { page } = await getDictionary();
  return { title: page["/contact"].title, robots: { index: false, follow: false } };
}

export default async function ContactPage() {
  const { page, policies, common } = await getDictionary();
  const { title, subtitle } = page["/contact"];
  return (
    <main className={styles.main}>
      <article>
        <hgroup>
          <h1 id="contact-heading">{title}</h1>
          <p>{subtitle}</p>
        </hgroup>
        <ContactForm privacyTitle={policies.privacy} form={common.form}>
          <PrivacyPolicy />
        </ContactForm>
      </article>
    </main>
  );
}
