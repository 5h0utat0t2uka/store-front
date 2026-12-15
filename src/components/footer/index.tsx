import Image from "next/image";
import { BayerDithering } from "@/components/experimental/bayer-dithering";
// import { FluidSimulation } from "@/components/experimental/fluid-simulation";
// import { FlutedGlassBackground } from "@/components/experimental/fractal-glass";
import { Logo } from "@/components/logo";
import { NewsletterForm } from "@/components/newsletter";
import { LEGAL_LINKS, META, POLICIES, POLICY_LINKS, SOCIAL_LINKS, STORE_ENABLED } from "@/constants";
import Link from "@/i18n/client";
import { getLocale, getDictionary } from "@/i18n/server";
import styles from "./index.module.css";

export async function Footer() {
  const { policies } = await getDictionary();
  const locale = await getLocale();

  return (
    <footer id="footer" className={styles.footer}>
      {STORE_ENABLED && (
        <BayerDithering
          className={styles.newsletter}
          palettes={{
            light: { background: "transparent", accent: "#d1d1d1" },
            dark: { background: "transparent", accent: "#0d0d0d" },
          }}
        >
          <Image src="/bg.webp" width={1920} height={1067} alt="" loading="lazy" />
          <section>
            <hgroup>
              <h2>Subscribe to our newsletter</h2>
              <p>
                {locale === "ja"
                  ? "新商品やセール・キャンペーン情報をお届けします。"
                  : "Keep updated on new products, sales, and special campaigns."}
              </p>
            </hgroup>
            <NewsletterForm />
          </section>
        </BayerDithering>
      )}

      {/*<FluidSimulation
        palettes={{
          light: { background: "transparent", accent: "#cdcdcd" },
          dark: { background: "transparent", accent: "#303030" },
        }}
        className={styles.newsletter}
      >
        <Image src="/bg.webp" width={1920} height={1067} alt="" loading="lazy" />
        <section>
          <hgroup>
            <h2>Subscribe to our newsletter</h2>
            <p>Stay in the loop with drops, events, and in-stock alerts.</p>
          </hgroup>
          <NewsletterForm />
        </section>
      </FluidSimulation>*/}

      {/*<div className={styles.newsletter}>
        <Image src="/bg.webp" width={1600} height={1067} alt="" loading="lazy" />
        <section>
          <hgroup>
            <h2>Subscribe to our newsletter</h2>
            <p>Stay in the loop with drops, events, and in-stock alerts.</p>
          </hgroup>
          <NewsletterForm />
        </section>
      </div>*/}

      <div className={styles.common}>
        <div className={styles.content}>
          <div className={styles.store}>
            <Logo className={styles.logo} />
          </div>
          {LEGAL_LINKS.length > 0 && (
            <section className={styles.legal}>
              <h4 id="footer-legal" className={styles.heading}>
                Legal
              </h4>
              <nav aria-labelledby="footer-legal">
                <ul role="list">
                  {LEGAL_LINKS.map((key) => (
                    <li key={key}>
                      <Link href={POLICIES[key]}>{policies[key]}</Link>
                    </li>
                  ))}
                </ul>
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
                {POLICY_LINKS.map((key) => (
                  <li key={key}>
                    <Link href={POLICIES[key]}>{policies[key]}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          </section>
          <section className={styles.social}>
            <h4 id="footer-social" className={styles.heading}>
              Social
            </h4>
            <nav aria-labelledby="footer-social">
              <ul role="list">
                {SOCIAL_LINKS.map(({ name, href }) => (
                  <li key={name}>
                    <Link href={href} target="_blank" rel="noreferrer">
                      {name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </section>
        </div>
        <small translate="no" className={styles.copy}>
          © {META.name}
        </small>
      </div>
    </footer>
  );
}
