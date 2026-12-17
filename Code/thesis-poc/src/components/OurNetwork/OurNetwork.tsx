import styles from "./OurNetwork.module.css";

export type OurNetworkProps = {
  /** Small label above the statement. Shown in capitals by the styles. */
  eyebrow: string;
  /** First part of the statement, in a light weight. Keep the trailing space. */
  statementLead: string;
  /** Second part of the statement, in bold. */
  statementEmphasis: string;
  /** Label of the primary (gradient) button. Shown in capitals by the styles. */
  primaryLabel: string;
  /** Target of the primary button. */
  primaryHref: string;
  /** Label of the secondary (outlined) button. Shown in capitals by the styles. */
  secondaryLabel: string;
  /** Target of the secondary button. */
  secondaryHref: string;
};

export function OurNetwork({
  eyebrow,
  statementLead,
  statementEmphasis,
  primaryLabel,
  primaryHref,
  secondaryLabel,
  secondaryHref,
}: OurNetworkProps) {
  return (
    <div className={styles["our-network"]}>
      <p className={styles["our-network__eyebrow"]}>
        <svg
          className={styles["our-network__icon"]}
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 10 10"
          width="10"
          height="10"
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          <g
            opacity="0.9"
            stroke="currentColor"
            strokeWidth="1.81818"
            strokeMiterlimit="20"
            strokeLinecap="square"
          >
            <path
              transform="translate(1.24 1.24)"
              d="M0.909091 7.52H7.52V0.909091"
            />
            <path
              transform="translate(0.863 0.863)"
              d="M1.28565 1.28565L7.23565 7.23565"
            />
          </g>
        </svg>
        {eyebrow}
      </p>
      <p className={styles["our-network__statement"]}>
        {statementLead}
        <strong className={styles["our-network__emphasis"]}>
          {statementEmphasis}
        </strong>
      </p>
      <div className={styles["our-network__actions"]}>
        <a
          className={`${styles["our-network__button"]} ${styles["our-network__button--primary"]}`}
          href={primaryHref}
        >
          {primaryLabel}
        </a>
        <a
          className={`${styles["our-network__button"]} ${styles["our-network__button--secondary"]}`}
          href={secondaryHref}
        >
          {secondaryLabel}
        </a>
      </div>
    </div>
  );
}
