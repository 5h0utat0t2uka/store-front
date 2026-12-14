import Image from "next/image";
import { IMAGE_SIZES } from "@/constants";
import type { Feature } from "../../_data";
import styles from "./index.module.css";

type Props = {
  feature: Feature;
};

export default function Header({ feature }: Props) {
  return (
    <header className={styles.header}>
      <h1>{feature.title}</h1>
      <time dateTime={feature.date}>{feature.date}</time>
      <Image {...feature.image} alt="" sizes={IMAGE_SIZES.main} loading="eager" />
    </header>
  );
}
