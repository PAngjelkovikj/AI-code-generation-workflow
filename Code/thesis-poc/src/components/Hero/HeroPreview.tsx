import { Hero } from "./Hero";
import styles from "./HeroPreview.module.css";
import { sampleHero } from "./heroSample";

/** Shows Hero with its sample content on the dark background it is designed for. */
export function HeroPreview() {
  return (
    <div className={styles["hero-preview"]}>
      <Hero {...sampleHero} />
    </div>
  );
}
