import type { Metadata } from "next";
import { notFound } from "next/navigation";

import CatalogEntryPage from "@/components/CatalogEntryPage/CatalogEntryPage";
import { getCatalogEntry } from "@/components/ComponentCatalog/catalogEntries";

type ComponentCatalogEntryRouteProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: ComponentCatalogEntryRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const entry = getCatalogEntry(slug);

  return {
    title:
      entry && entry.hasOwnPage
        ? `${entry.title} - Component Catalog`
        : "Component Catalog",
  };
}

export default async function ComponentCatalogEntryRoute({
  params,
}: ComponentCatalogEntryRouteProps) {
  const { slug } = await params;
  const entry = getCatalogEntry(slug);

  if (!entry || !entry.hasOwnPage) {
    notFound();
  }

  return <CatalogEntryPage entry={entry} />;
}
