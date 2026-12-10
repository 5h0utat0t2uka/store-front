import type { Metadata } from "next";
import { PrivacyPolicy } from "@/app/[lang]/policies/privacy-policy/content";
import { getDictionary } from "@/i18n/dictionary";
import { ContactForm } from "./_components/form";
import styles from "./page.module.css";

// export const ensureStatic = "navigation";

const dictionary = getDictionary();
const page = dictionary.page["/contact"];

export const metadata: Metadata = {
  title: page.title,
  robots: { index: false, follow: false },
};

export default function ContactPage() {
  return (
    <main className={styles.main}>
      <article>
        <hgroup>
          <h1 id="contact-heading">{page.title}</h1>
          <p>{page.subtitle}</p>
        </hgroup>
        <ContactForm privacyTitle={dictionary.policies.privacy} emailLabel={dictionary.common.form.email}>
          <PrivacyPolicy />
        </ContactForm>
      </article>
    </main>
  );
}
