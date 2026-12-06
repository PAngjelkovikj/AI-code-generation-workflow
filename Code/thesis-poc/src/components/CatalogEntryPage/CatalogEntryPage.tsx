import Link from "next/link";

import type { CatalogEntry } from "@/components/ComponentCatalog/types";

import styles from "./CatalogEntryPage.module.css";

type CatalogEntryPageProps = {
  entry: CatalogEntry;
};

export default function CatalogEntryPage({ entry }: CatalogEntryPageProps) {
  return (
    <main className={styles["catalog-entry-page"]}>
      <Link className={styles["catalog-entry-page__back"]} href="/component-catalog">
        Back to the Component Catalog
      </Link>
      <h1 className={styles["catalog-entry-page__title"]}>{entry.title}</h1>
      <p className={styles["catalog-entry-page__description"]}>
        {entry.description}
      </p>
      {entry.ticket ? (
        <p className={styles["catalog-entry-page__meta"]}>Ticket: {entry.ticket}</p>
      ) : null}
      <div className={styles["catalog-entry-page__preview"]}>{entry.render()}</div>
    </main>
  );
}
