import { HeroPreview } from "@/components/Hero/HeroPreview";
import { OurNetworkPreview } from "@/components/OurNetwork/OurNetworkPreview";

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
    slug: "hero",
    title: "Hero",
    description:
      "A centered hero section with a badge link, heading, subtitle and call-to-action button.",
    ticket: "SCRUM-7",
    hasOwnPage: true,
    render: () => <HeroPreview />,
  },
  {
    slug: "our-network",
    title: "Our Network",
    description:
      "A centered call-to-action block with an eyebrow, a statement in two weights and two pill link buttons.",
    ticket: "SCRUM-8",
    hasOwnPage: false,
    render: () => <OurNetworkPreview />,
  },
];

export function getCatalogEntry(slug: string): CatalogEntry | undefined {
  return catalogEntries.find((entry) => entry.slug === slug);
}
