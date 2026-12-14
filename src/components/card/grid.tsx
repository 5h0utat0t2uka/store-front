import { IMAGE_SIZES } from "@/constants";
import type { ProductSummary } from "@/lib/shopify";
import { type CardHeading, ItemCard } from "./item";
import styles from "./grid.module.css";

// 商品グリッドの最大列数に合わせて先頭行を優先する。
const EAGER_PRODUCT_IMAGE_COUNT = 4;

type ProductGridProps = {
  products: ProductSummary[];
  heading?: CardHeading;
  prioritizeFirstRow?: boolean;
};

export function ProductGrid({ products, heading = "h3", prioritizeFirstRow = true }: ProductGridProps) {
  return (
    // list-style: none による Safari のリスト認識の喪失を防ぐ。
    <ul className={styles.products} role="list">
      {products.map((product, index) => (
        <li key={product.id}>
          <ItemCard
            product={product}
            heading={heading}
            sizes={IMAGE_SIZES.productCard}
            loading={prioritizeFirstRow && index < EAGER_PRODUCT_IMAGE_COUNT ? "eager" : "lazy"}
          />
        </li>
      ))}
    </ul>
  );
}
