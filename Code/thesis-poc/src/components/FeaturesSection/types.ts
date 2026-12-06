import type { ReactNode } from "react";

/** One card in the features section. */
export type FeatureCardData = {
  /** Unique within the list. Used as the React key. */
  id: string;
  /** Content shown inside the round icon badge, for example an inline SVG. */
  icon: ReactNode;
  title: string;
  description: string;
  /** Link destination of the whole card. */
  href: string;
  /** Label shown at the bottom of the card. Defaults to "Learn more". */
  linkLabel?: string;
};

export type FeatureCardProps = Omit<FeatureCardData, "id">;

export type FeaturesSectionProps = {
  heading: string;
  cards: FeatureCardData[];
  seeAllLabel: string;
  seeAllHref: string;
};
