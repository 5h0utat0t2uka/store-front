import { Logo } from "@/components/logo";
import { STORE_ENABLED } from "@/constants";
import { Cart } from "./cart";
import { Search } from "./search";
import styles from "./index.module.css";

export function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.content}>
        <Logo />
        {STORE_ENABLED && (
          <div>
            <Search />
            <Cart />
          </div>
        )}
      </div>
    </header>
  );
}
