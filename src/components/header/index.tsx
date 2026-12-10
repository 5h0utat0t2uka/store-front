import { Logo } from "@/components/logo";
import { STORE_ENABLED } from "@/constants";
import { getDictionary } from "@/i18n/dictionary";
import { Cart } from "./cart";
import { Search } from "./search";
import styles from "./index.module.css";

export async function Header() {
  const { page } = await getDictionary();

  return (
    <header className={styles.header}>
      <div className={styles.content}>
        <Logo />
        {STORE_ENABLED && (
          <div>
            <Search />
            <Cart page={page["/cart"]} />
          </div>
        )}
      </div>
    </header>
  );
}
