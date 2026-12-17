import { Space_Grotesk } from "next/font/google";

import { OurNetwork } from "./OurNetwork";
import styles from "./OurNetworkPreview.module.css";
import { sampleOurNetwork } from "./ourNetworkSample";

// The font is loaded here and not in OurNetwork, because the font loader only
// works inside Next.js and the component tests run without it.
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
});

/** Shows OurNetwork with its sample content on the black background it is designed for. */
export function OurNetworkPreview() {
  return (
    <div
      className={`${styles["our-network-preview"]} ${spaceGrotesk.variable}`}
    >
      <OurNetwork {...sampleOurNetwork} />
    </div>
  );
}
