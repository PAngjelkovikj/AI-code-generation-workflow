import type { FeaturesSectionProps } from "./types";

const iconProps = {
  width: 40,
  height: 40,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

/** Sample content with the texts from the design (Figma frame "Features"). */
export const sampleFeatures: FeaturesSectionProps = {
  heading: "Stacks unleashed Bitcoin",
  seeAllLabel: "See all features",
  seeAllHref: "/component-catalog",
  cards: [
    {
      id: "proof-of-transfer",
      icon: (
        <svg {...iconProps}>
          <path d="M4 8h13l-4-4M20 16H7l4 4" />
        </svg>
      ),
      title: "Proof of transfer",
      description: "The consensus mechanism that connects stacks and bitcoin.",
      href: "/component-catalog",
      linkLabel: "Learn more",
    },
    {
      id: "bitcoin-to-nfts",
      icon: (
        <svg {...iconProps}>
          <rect x="4" y="4" width="16" height="16" rx="3" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      ),
      title: "Bitcoin to NFTs",
      description: "NFTs is secured by bitcoin by exploding on the network",
      href: "/component-catalog",
      linkLabel: "Learn more",
    },
    {
      id: "bitcoin-to-defi",
      icon: (
        <svg {...iconProps}>
          <path d="M12 3v18M16 7H10a3 3 0 000 6h4a3 3 0 010 6H8" />
        </svg>
      ),
      title: "Bitcoin to DeFi",
      description:
        "Stacks bring DeFi to bitcoin, unlocking over $2 trillion in capital.",
      href: "/component-catalog",
      linkLabel: "Learn more",
    },
  ],
};
