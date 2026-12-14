import styles from "./layout.module.css";

export default function PoliciesLayout({ children }: LayoutProps<"/[lang]/policies">) {
  return (
    <main className={styles.main}>
      <article>{children}</article>
    </main>
  );
}
