import type { ReactNode } from "react";

/**
 * One component shown on the Component Catalog page.
 */
export type CatalogEntry = {
  /** URL segment, lowercase words joined by hyphens, unique in the catalog. */
  slug: string;
  /** Name shown as the entry heading. */
  title: string;
  /** One or two sentences on what the component is for. */
  description: string;
  /** Jira key of the ticket that created the component, for example "SCRUM-6". */
  ticket?: string;
  /** When true the component also has its own page at /component-catalog/<slug>. */
  hasOwnPage: boolean;
  /** Renders the component with its sample data. */
  render: () => ReactNode;
};
