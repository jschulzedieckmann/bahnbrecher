import styles from "./abgesagt-banner.module.css";

/** Rotes Banner „Abgesagt“. Als Aufkleber über dem Plakat oder als Band in einem Blatt. */
export function AbgesagtBanner({ ton = "band" }: { ton?: "band" | "aufkleber" }) {
  return <p className={`${styles.banner} ${ton === "aufkleber" ? styles.aufkleber : styles.band}`}>Abgesagt</p>;
}
