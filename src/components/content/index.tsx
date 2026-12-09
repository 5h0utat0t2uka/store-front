import type { ReactNode } from "react";
import styles from "@/styles/content.module.css";

type Props = {
  title: string;
  navigation?: ReactNode;
  children: ReactNode;
};

export function ContentBody({ children }: { children: ReactNode }) {
  return <div className={styles.body}>{children}</div>;
}

export function Content({ title, navigation, children }: Props) {
  return (
    <main className={styles.main}>
      <article>
        <header>
          <h1>{title}</h1>
          {navigation}
        </header>
        {children}
      </article>
    </main>
  );
}
