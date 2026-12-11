import { getLocale } from "@/i18n/server";
import styles from "./toc.module.css";

export type Toc<Id extends string = string> = Readonly<Record<Id, string>>;

export function createSectionHeading<Id extends string>(toc: Toc<Id>, { withId = true } = {}) {
  return function SectionHeading({ heading }: { heading: Id }) {
    return (
      <h2 id={withId ? heading : undefined} tabIndex={-1}>
        {toc[heading]}
      </h2>
    );
  };
}

export async function TableOfContents({ toc }: { toc: Toc }) {
  const locale = await getLocale();
  const label = locale === "ja" ? "目次" : "Table of contents";
  return (
    <nav className={styles.nav} aria-label={label}>
      <details open>
        <summary>{label}</summary>
        <ul role="list">
          {Object.entries(toc).map(([id, text]) => (
            <li key={id}>
              <a href={`#${encodeURIComponent(id)}`}>{text}</a>
            </li>
          ))}
        </ul>
      </details>
    </nav>
  );
}
