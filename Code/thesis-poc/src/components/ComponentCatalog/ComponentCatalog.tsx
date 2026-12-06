import Link from "next/link";

import styles from "./ComponentCatalog.module.css";
import type { CatalogEntry } from "./types";

type ComponentCatalogProps = {
  entries: CatalogEntry[];
};

export default function ComponentCatalog({ entries }: ComponentCatalogProps) {
  return (
    <main className={styles["component-catalog"]}>
      <h1 className={styles["component-catalog__title"]}>Component Catalog</h1>
      <p className={styles["component-catalog__intro"]}>
        Every component created with the workflow, shown with its sample data.
      </p>

      {entries.length === 0 ? (
        <p className={styles["component-catalog__empty"]}>
          No components yet. They appear here when the workflow creates them.
        </p>
      ) : (
        <div className={styles["component-catalog__list"]}>
          {entries.map((entry) => (
            <section
              key={entry.slug}
              className={styles["component-catalog__item"]}
              aria-labelledby={`catalog-${entry.slug}-title`}
            >
              <h2
                id={`catalog-${entry.slug}-title`}
                className={styles["component-catalog__item-title"]}
              >
                {entry.title}
              </h2>
              <p className={styles["component-catalog__item-description"]}>
                {entry.description}
              </p>
              <p className={styles["component-catalog__item-meta"]}>
                {entry.ticket ? <span>Ticket: {entry.ticket}</span> : null}
                {entry.hasOwnPage ? (
                  <Link
                    className={styles["component-catalog__link"]}
                    href={`/component-catalog/${entry.slug}`}
                  >
                    Open on its own page
                  </Link>
                ) : null}
              </p>
              <div className={styles["component-catalog__preview"]}>
                {entry.render()}
              </div>
            </section>
          ))}
        </div>
      )}
    </main>
  );
}
