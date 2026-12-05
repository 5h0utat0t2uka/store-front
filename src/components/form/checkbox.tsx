import type { ComponentProps } from "react";
import { cx } from "@/utils/class";
import styles from "./checkbox.module.css";

export function Checkbox({ className, ...props }: Omit<ComponentProps<"input">, "type">) {
  return <input {...props} type="checkbox" className={cx(styles.input, className)} />;
}
