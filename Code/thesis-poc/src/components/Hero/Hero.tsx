import styles from "./Hero.module.css";

export type HeroProps = {
  /** Text of the badge link above the heading. */
  badgeText: string;
  /** Target of the badge link. */
  badgeHref: string;
  /** The page's main heading (the only level 1 heading in the component). */
  heading: string;
  /** One short sentence under the heading. */
  subtitle: string;
  /** Label of the call-to-action link. */
  buttonLabel: string;
  /** Target of the call-to-action link. */
  buttonHref: string;
};

export function Hero({
  badgeText,
  badgeHref,
  heading,
  subtitle,
  buttonLabel,
  buttonHref,
}: HeroProps) {
  return (
    <div className={styles["hero"]}>
      <a className={styles["hero__badge"]} href={badgeHref}>
        {badgeText}
      </a>
      <h1 className={styles["hero__heading"]}>{heading}</h1>
      <p className={styles["hero__subtitle"]}>{subtitle}</p>
      <a className={styles["hero__button"]} href={buttonHref}>
        {buttonLabel}
        <svg
          className={styles["hero__icon"]}
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          width="24"
          height="24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M5 12h14" />
          <path d="m13 6 6 6-6 6" />
        </svg>
      </a>
    </div>
  );
}
