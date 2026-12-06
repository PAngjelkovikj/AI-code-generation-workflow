import FeaturesSection from "@/components/FeaturesSection/FeaturesSection";
import { sampleFeatures } from "@/components/FeaturesSection/sampleFeatures";
import type { CatalogEntry } from "./types";

/**
 * Registry of the components shown on the Component Catalog page.
 *
 * The code-generator skill adds one entry per UI component it creates:
 * import the component and its sample data at the top of this file, then
 * append an entry to the array below. See the skill's
 * references/component-catalog.md for the exact rules.
 */
export const catalogEntries: CatalogEntry[] = [
  {
    slug: "features-section",
    title: "Features section",
    description:
      "A responsive grid of clickable feature cards with a heading and a link to all features.",
    ticket: "SCRUM-6",
    hasOwnPage: false,
    render: () => <FeaturesSection {...sampleFeatures} />,
  },
];

export function getCatalogEntry(slug: string): CatalogEntry | undefined {
  return catalogEntries.find((entry) => entry.slug === slug);
}
