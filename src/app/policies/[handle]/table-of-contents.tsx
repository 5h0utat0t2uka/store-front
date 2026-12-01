import type { PolicyHeading } from "./headings";
import styles from "./table-of-contents.module.css";

export function TableOfContents({ headings }: { headings: PolicyHeading[] }) {
  return (
    <nav className={styles.nav} aria-label="目次">
      <details open>
        <summary>目次</summary>
        <ul role="list">
          {headings.map(({ id, text }) => (
            <li key={id}>
              <a href={`#${encodeURIComponent(id)}`}>{text}</a>
            </li>
          ))}
        </ul>
      </details>
    </nav>
  );
}
