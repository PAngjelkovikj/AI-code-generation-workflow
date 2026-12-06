import type { Metadata } from "next";

import ComponentCatalog from "@/components/ComponentCatalog/ComponentCatalog";
import { catalogEntries } from "@/components/ComponentCatalog/catalogEntries";

export const metadata: Metadata = {
  title: "Component Catalog",
};

export default function ComponentCatalogPage() {
  return <ComponentCatalog entries={catalogEntries} />;
}
