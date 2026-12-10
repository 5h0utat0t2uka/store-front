// import styles from "./index.module.css";
import styles from "@/styles/content.module.css";

// Shopify 管理画面で編集した商品説明・コレクション説明・固定ページの本文に使用する。
export function ShopifyHtml({ html }: { html: string }) {
  return (
    <div
      className={styles.body}
      // oxlint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: html }} // nosemgrep
    />
  );
}
