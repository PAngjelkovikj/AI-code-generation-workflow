import Link from "next/link";
import FeatureCard from "./FeatureCard";
import styles from "./FeaturesSection.module.css";
import type { FeaturesSectionProps } from "./types";

/**
 * A heading, a responsive grid of clickable feature cards (3, 2 or 1 columns)
 * and a "See all features" link. All texts and destinations are props.
 */
export default function FeaturesSection({
  heading,
  cards,
  seeAllLabel,
  seeAllHref,
}: FeaturesSectionProps) {
  return (
    <section className={styles["features-section"]}>
      <h2 className={styles["features-section__heading"]}>{heading}</h2>
      {cards.length > 0 && (
        <ul className={styles["features-section__list"]}>
          {cards.map(({ id, ...card }) => (
            <li key={id} className={styles["features-section__item"]}>
              <FeatureCard {...card} />
            </li>
          ))}
        </ul>
      )}
      <Link href={seeAllHref} className={styles["features-section__see-all"]}>
        {seeAllLabel}
      </Link>
    </section>
  );
}
