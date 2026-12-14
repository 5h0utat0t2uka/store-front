import type { ReactNode } from "react";
import styles from "./index.module.css";

export function ContentBody({ children }: { children: ReactNode }) {
  return <div className={styles.body}>{children}</div>;
}
