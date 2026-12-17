import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { OurNetwork } from "./OurNetwork";

// Values from the ticket (SCRUM-8), written out here on purpose.
const props = {
  eyebrow: "OUR NETWORK",
  statementLead: "Designed with the latest technology for ",
  statementEmphasis: "performance, flexibility and high capacity.",
  primaryLabel: "FIND OUT MORE",
  primaryHref: "#",
  secondaryLabel: "Our Looking Glass",
  secondaryHref: "#",
};

const comesBefore = (first: HTMLElement, second: HTMLElement) =>
  Boolean(
    first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING,
  );

describe("OurNetwork", () => {
  it("AC-1 (SC-1, T-1): shows the eyebrow, the statement and the two buttons in this order", () => {
    render(<OurNetwork {...props} />);

    const eyebrow = screen.getByText("OUR NETWORK");
    // The statement paragraph holds the lead as its own text and the
    // emphasis in a child element, so each part is found by its own text.
    const statementLead = screen.getByText(
      "Designed with the latest technology for",
    );
    const statementEmphasis = screen.getByText(
      "performance, flexibility and high capacity.",
    );
    const primary = screen.getByRole("link", { name: "FIND OUT MORE" });
    const secondary = screen.getByRole("link", { name: "Our Looking Glass" });

    expect(comesBefore(eyebrow, statementLead)).toBe(true);
    expect(comesBefore(statementLead, statementEmphasis)).toBe(true);
    expect(comesBefore(statementEmphasis, primary)).toBe(true);
    expect(comesBefore(primary, secondary)).toBe(true);
  });

  it("AC-1 (SC-1, T-1): the lead and the emphasis make up one statement paragraph", () => {
    render(<OurNetwork {...props} />);

    const statementLead = screen.getByText(
      "Designed with the latest technology for",
    );

    expect(statementLead.tagName).toBe("P");
    expect(statementLead.textContent).toBe(
      "Designed with the latest technology for performance, flexibility and high capacity.",
    );
  });

  it("AC-1 (SC-1, REQ-9, addition): the eyebrow icon is an svg hidden from assistive technology and adds no text", () => {
    render(<OurNetwork {...props} />);

    const eyebrow = screen.getByText("OUR NETWORK");
    // No accessible query exists for a decorative icon, so it is read from the eyebrow.
    const icon = eyebrow.querySelector("svg");

    expect(icon).not.toBeNull();
    expect(icon?.getAttribute("aria-hidden")).toBe("true");
    expect(eyebrow.textContent).toBe("OUR NETWORK");
  });

  it("AC-1 (SC-1, REQ-1, addition): every text and link target comes from the props", () => {
    render(
      <OurNetwork
        eyebrow="Another label"
        statementLead="A first part "
        statementEmphasis="and a second part."
        primaryLabel="Primary label"
        primaryHref="/primary-target"
        secondaryLabel="Secondary label"
        secondaryHref="/secondary-target"
      />,
    );

    expect(screen.getByText("Another label")).toBeTruthy();
    expect(screen.getByText("A first part")).toBeTruthy();
    expect(screen.getByText("and a second part.")).toBeTruthy();
    expect(
      screen
        .getByRole("link", { name: "Primary label" })
        .getAttribute("href"),
    ).toBe("/primary-target");
    expect(
      screen
        .getByRole("link", { name: "Secondary label" })
        .getAttribute("href"),
    ).toBe("/secondary-target");
    expect(screen.queryByText("OUR NETWORK")).toBeNull();
  });

  it("AC-3 (SC-3, T-3): both buttons are links with the target # when given #", () => {
    render(<OurNetwork {...props} />);

    const primary = screen.getByRole("link", { name: "FIND OUT MORE" });
    const secondary = screen.getByRole("link", { name: "Our Looking Glass" });

    expect(primary.getAttribute("href")).toBe("#");
    expect(secondary.getAttribute("href")).toBe("#");
  });
});
