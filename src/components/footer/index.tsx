import Image from "next/image";
import Link from "next/link";
import { ContentBody } from "@/components/content";
import { CookieSettingsButton } from "@/components/cookie";
import { Logo } from "@/components/header";
import { NewsletterForm } from "@/components/newsletter/form";
// import { FluidSimulation } from "@/components/test/fluid-simulation";
import { BayerDithering } from "@/components/test/bayer-dithering";
import styles from "./index.module.css";

// const policyLabels = new Map([
//   ["terms-of-service", "利用規約"],
//   ["terms-of-sale", "販売条件"],
//   ["privacy-policy", "プライバシーポリシー"],
//   ["refund-policy", "返品・返金ポリシー"],
//   ["shipping-policy", "配送ポリシー"],
//   ["legal-notice", "特定商取引法に基づく表記"],
// ]);

type Props = {
  name: string;
  // Shopify の管理画面（設定 → ポリシー）で作成済みのポリシー。
  policies: { handle: string; title: string }[];
  contactHtml: string;
};

export function Footer({ name, policies, contactHtml }: Props) {
  const legalLinks = [];
  const policyLinks = [];

  for (const { handle, title } of policies) {
    if (handle === "contact-information") continue; // 連絡先は <address> に表示する。
    const link = (
      <li key={handle}>
        {/*<Link href={`/policies/${encodeURIComponent(handle)}`}>{policyLabels.get(handle) ?? title}</Link>*/}
        <Link href={`/policies/${encodeURIComponent(handle)}`}>{title}</Link>
      </li>
    );
    if (handle === "terms-of-service" || handle === "legal-notice") {
      legalLinks.push(link);
    } else {
      policyLinks.push(link);
    }
  }

  return (
    <footer id="footer" className={styles.footer}>
      <BayerDithering
        className={styles.newsletter}
        palettes={{
          light: { background: "transparent", accent: "#cdcdcd" },
          dark: { background: "transparent", accent: "#282828" },
        }}
      >
        <Image src="/bg.webp" width={1920} height={1067} alt="" loading="lazy" />
        <section className={styles.form}>
          <hgroup>
            <h2>Subscribe to our newsletter</h2>
            <p>Stay in the loop with drops, events, and in-stock alerts.</p>
          </hgroup>
          <NewsletterForm />
        </section>
      </BayerDithering>

      {/*<FluidSimulation
        palettes={{
          light: { background: "transparent", accent: "#cdcdcd" },
          dark: { background: "transparent", accent: "#303030" },
        }}
        className={styles.newsletter}
      >
        <Image src="/bg.webp" width={1920} height={1067} alt="" loading="lazy" />
        <section className={styles.form}>
          <hgroup>
            <h2>Subscribe to our newsletter</h2>
            <p>Stay in the loop with drops, events, and in-stock alerts.</p>
          </hgroup>
          <NewsletterForm />
        </section>
      </FluidSimulation>*/}

      {/*<div className={styles.newsletter}>
        <Image src="/bg.webp" width={1600} height={1067} alt="" loading="lazy" />
        <section className={styles.form}>
          <hgroup>
            <h2>Subscribe to our newsletter</h2>
            <p>Stay in the loop with drops, events, and in-stock alerts.</p>
          </hgroup>
          <NewsletterForm />
        </section>
      </div>*/}

      <div className={styles.common}>
        <div className={styles.content}>
          <section className={styles.store}>
            <Logo name={name} className={styles.logo} />
            {contactHtml && (
              <address>
                <ContentBody html={contactHtml} />
              </address>
            )}
          </section>
          {legalLinks.length > 0 && (
            <section className={styles.legal}>
              <h4 id="footer-legal" className={styles.heading}>
                Legal
              </h4>
              <nav aria-labelledby="footer-legal">
                <ul role="list">{legalLinks}</ul>
              </nav>
            </section>
          )}
          <section className={styles.policy}>
            <h4 id="footer-policy" className={styles.heading}>
              Policy
            </h4>
            <nav aria-labelledby="footer-policy">
              {/* list-style: none による Safari のリスト認識の喪失を防ぐ。 */}
              <ul role="list">
                {policyLinks}
                <li>
                  <CookieSettingsButton>クッキー設定</CookieSettingsButton>
                </li>
              </ul>
            </nav>
          </section>
          <section className={styles.social}>
            <h4 className={styles.heading}>Social</h4>
            <nav aria-labelledby="footer-social">
              <ul role="list">
                <li>
                  <Link href="https://www.instagram.com/" target="_blank" rel="noreferrer">
                    Instagram
                  </Link>
                </li>
                <li>
                  <Link href="https://www.facebook.com/" target="_blank" rel="noreferrer">
                    Facebook
                  </Link>
                </li>
                <li>
                  <Link href="https://x.com/" target="_blank" rel="noreferrer">
                    X
                  </Link>
                </li>
              </ul>
            </nav>
          </section>
        </div>
        <small className={styles.copy}>© 2026 {name}</small>
      </div>
    </footer>
  );
}
