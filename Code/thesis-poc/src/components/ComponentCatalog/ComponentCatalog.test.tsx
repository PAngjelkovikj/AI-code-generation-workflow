import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import ComponentCatalog from "./ComponentCatalog";
import type { CatalogEntry } from "./types";

const entry = (overrides: Partial<CatalogEntry> = {}): CatalogEntry => ({
  slug: "sample",
  title: "Sample component",
  description: "A sample.",
  ticket: "SCRUM-0",
  hasOwnPage: false,
  render: () => <p>Rendered sample</p>,
  ...overrides,
});

describe("ComponentCatalog", () => {
  it("shows the page title and an empty-state message without entries", () => {
    render(<ComponentCatalog entries={[]} />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Component Catalog" }),
    ).toBeTruthy();
    expect(screen.getByText(/No components yet/)).toBeTruthy();
  });

  it("shows each entry with its title, description, ticket and preview", () => {
    render(<ComponentCatalog entries={[entry()]} />);

    expect(
      screen.getByRole("heading", { level: 2, name: "Sample component" }),
    ).toBeTruthy();
    expect(screen.getByText("A sample.")).toBeTruthy();
    expect(screen.getByText("Ticket: SCRUM-0")).toBeTruthy();
    expect(screen.getByText("Rendered sample")).toBeTruthy();
    expect(screen.queryByText(/No components yet/)).toBeNull();
  });

  it("links to the own page only when the entry has one", () => {
    render(
      <ComponentCatalog
        entries={[
          entry({ slug: "with-page", title: "With page", hasOwnPage: true }),
          entry({ slug: "no-page", title: "No page", hasOwnPage: false }),
        ]}
      />,
    );

    const links = screen.getAllByRole("link", { name: "Open on its own page" });
    expect(links).toHaveLength(1);
    expect(links[0].getAttribute("href")).toBe("/component-catalog/with-page");
  });
});
