import type { ReactNode } from "react";
import { CookieSettingsButton } from "@/components/cookie";
import { META } from "@/constants";
import en from "@/i18n/dictionaries/en";
import { COOKIE_PURPOSES } from "@/lib/cookie-consent";
import type { toc as japaneseToc } from "./content.ja";
import styles from "./content.module.css";
import { BrowserLinks, ProviderLinks } from "./links";

export const toc = {
  "cookie-types": "Types of cookies",
  "cookie-details": "Cookie details",
  "cookie-settings": "Cookie settings",
} satisfies typeof japaneseToc;

export function renderBody(heading: (id: keyof typeof toc) => ReactNode) {
  return (
    <>
      <time dateTime="2026-12-01">Last updated December 1, 2026</time>
      <p>
        At {META.name}, we use cookies and similar technologies to make this site easier to use, improve our services,
        and show you ads.
      </p>

      {heading("cookie-types")}
      <p>
        Cookies are small text files that your browser stores on your device. This site may use any or all of the
        following four types of cookies.
      </p>
      <ul>
        <li>
          Essential
          <br />
          These cookies are necessary for the site to work and are always enabled.
        </li>
        {COOKIE_PURPOSES.map((purpose) => (
          <li key={purpose}>{en.cookie[purpose]}</li>
        ))}
      </ul>

      {heading("cookie-details")}
      <p>For details on how each service uses cookies and similar technologies, see the policies below.</p>
      <ProviderLinks />

      {heading("cookie-settings")}
      <p>
        Select <q>{en.cookie.settings}</q> below to turn nonessential cookies on or off. You can change your choices at
        any time. We save your choices for one year or until a related policy changes, whichever comes first.
      </p>
      <ul>
        <li>
          <CookieSettingsButton className={styles.button}>{en.cookie.settings}</CookieSettingsButton>
        </li>
      </ul>

      <p>You can also disable or delete cookies in your browser settings.</p>
      <BrowserLinks />
    </>
  );
}
