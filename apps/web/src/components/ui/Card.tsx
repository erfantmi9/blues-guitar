import type { ComponentProps } from "react";
import styles from "./ui.module.css";

export function Card({ className = "", ...rest }: ComponentProps<"div">) {
  return <div className={`${styles.card} ${className}`} {...rest} />;
}
