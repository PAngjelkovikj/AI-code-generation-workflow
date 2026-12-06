import Link from "next/link";
import styles from "./FeaturesSection.module.css";
import type { FeatureCardProps } from "./types";

const DEFAULT_LINK_LABEL = "Learn more";

/**
 * One clickable card. The whole card is a single link; the link label is
 * plain text inside it, so no link is nested in another link.
 */
export default function FeatureCard({
  icon,
  title,
  description,
  href,
  linkLabel = DEFAULT_LINK_LABEL,
}: FeatureCardProps) {
  return (
    <Link href={href} className={styles["feature-card"]}>
      <span className={styles["feature-card__icon"]} aria-hidden="true">
        {icon}
      </span>
      <span className={styles["feature-card__title"]}>{title}</span>
      <span className={styles["feature-card__description"]}>{description}</span>
      <span className={styles["feature-card__label"]}>{linkLabel}</span>
    </Link>
  );
}
