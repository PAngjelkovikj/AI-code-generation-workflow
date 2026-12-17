import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Hero } from "./Hero";

// Values from the ticket (SCRUM-7), written out here on purpose.
const props = {
  badgeText: "Now available",
  badgeHref: "#",
  heading: "Build something great.",
  subtitle: "A short sentence that explains what your product does.",
  buttonLabel: "Get started",
  buttonHref: "#",
};

const comesBefore = (first: HTMLElement, second: HTMLElement) =>
  Boolean(
    first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING,
  );

describe("Hero", () => {
  it("AC-1 (SC-1, T-1): shows the badge text, heading, subtitle and button label in this order", () => {
    render(<Hero {...props} />);

    const badge = screen.getByText("Now available");
    const heading = screen.getByRole("heading", {
      level: 1,
      name: "Build something great.",
    });
    const subtitle = screen.getByText(
      "A short sentence that explains what your product does.",
    );
    const button = screen.getByText("Get started");

    expect(comesBefore(badge, heading)).toBe(true);
    expect(comesBefore(heading, subtitle)).toBe(true);
    expect(comesBefore(subtitle, button)).toBe(true);
  });

  it("AC-2 (SC-2, T-2): the badge and the button are links to the given targets", () => {
    render(
      <Hero
        {...props}
        badgeHref="/badge-target"
        buttonHref="/button-target"
      />,
    );

    const badgeLink = screen.getByRole("link", { name: "Now available" });
    const buttonLink = screen.getByRole("link", { name: "Get started" });

    expect(badgeLink.getAttribute("href")).toBe("/badge-target");
    expect(buttonLink.getAttribute("href")).toBe("/button-target");
  });

  it("AC-3 (SC-3, T-3): the heading is the only level 1 heading and shows the heading text", () => {
    render(<Hero {...props} />);

    const headings = screen.getAllByRole("heading", { level: 1 });

    expect(headings).toHaveLength(1);
    expect(headings[0].textContent).toBe("Build something great.");
  });

  it("AC-3 (SC-3, T-3): the button link is named by its label and its icon is hidden from assistive technology", () => {
    render(<Hero {...props} />);

    // An exact name match fails if the icon adds any text to the link's name.
    const buttonLink = screen.getByRole("link", { name: "Get started" });
    // No accessible query exists for a decorative icon, so it is read from the link.
    const icon = buttonLink.querySelector("svg");

    expect(icon).not.toBeNull();
    expect(icon?.getAttribute("aria-hidden")).toBe("true");
  });
});
