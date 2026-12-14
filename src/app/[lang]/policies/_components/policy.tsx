import type { ReactNode } from "react";
import { ContentBody } from "@/components/content";
import type { Locale } from "@/i18n/config";
import { getLocale } from "@/i18n/server";
import styles from "./policy.module.css";

export async function getPolicyContent<T>(loaders: Record<Locale, () => Promise<T>>) {
  return loaders[await getLocale()]();
}

type Toc<Id extends string = string> = Readonly<Record<Id, string>>;

async function TableOfContents({ toc }: { toc: Toc }) {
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

type Props<Id extends string> = { title?: string } & (
  | { renderBody: () => ReactNode }
  | { toc: Toc<Id>; renderBody: (heading: (id: Id) => ReactNode) => ReactNode }
);

export function Policy<Id extends string>(props: Props<Id>) {
  const { title } = props;
  const hasToc = "toc" in props;
  const body = hasToc
    ? props.renderBody((id) => (
        <h2 id={title === undefined ? undefined : id} tabIndex={-1}>
          {props.toc[id]}
        </h2>
      ))
    : props.renderBody();

  return (
    <>
      {title !== undefined && (
        <header>
          <h1>{title}</h1>
          {hasToc && <TableOfContents toc={props.toc} />}
        </header>
      )}
      <ContentBody>{body}</ContentBody>
    </>
  );
}
