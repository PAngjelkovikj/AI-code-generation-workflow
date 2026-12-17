import { expect, test, type Locator, type Page } from "@playwright/test";

// Values from the ticket (SCRUM-7), written out here on purpose.
const BADGE_TEXT = "Now available";
const HEADING = "Build something great.";
const SUBTITLE = "A short sentence that explains what your product does.";
const BUTTON_LABEL = "Get started";

// The catalog follows the browser's color scheme. Fix it, so that the
// background check below cannot pass because of the page's own dark mode.
test.use({ colorScheme: "light" });

async function openHero(page: Page, width: number) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto("/component-catalog");
  await page.evaluate(async () => {
    await document.fonts.ready;
  });

  const entry = page.getByRole("region", { name: "Hero", exact: true });
  await expect(entry).toBeVisible();

  return {
    entry,
    badge: entry.getByRole("link", { name: BADGE_TEXT, exact: true }),
    heading: entry.getByRole("heading", { level: 1, name: HEADING }),
    subtitle: entry.getByText(SUBTITLE, { exact: true }),
    button: entry.getByRole("link", { name: BUTTON_LABEL, exact: true }),
  };
}

async function boxOf(locator: Locator) {
  await expect(locator).toBeVisible();
  const box = await locator.boundingBox();
  if (!box) throw new Error("The element has no box.");
  return box;
}

// The extent of the text itself. A block element spans the whole width even
// when its text is left-aligned, so its own box says nothing about centering.
function textExtent(locator: Locator) {
  return locator.evaluate((element) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    const rect = range.getBoundingClientRect();
    return {
      left: rect.left,
      right: rect.right,
      center: rect.left + rect.width / 2,
    };
  });
}

function expectWithin(actual: number, expected: number, tolerance = 1) {
  expect(actual).toBeGreaterThanOrEqual(expected - tolerance);
  expect(actual).toBeLessThanOrEqual(expected + tolerance);
}

async function tabTo(page: Page, target: Locator) {
  for (let presses = 0; presses < 40; presses += 1) {
    const focused = await target.evaluate(
      (element) => element === document.activeElement,
    );
    if (focused) break;
    await page.keyboard.press("Tab");
  }
  await expect(target).toBeFocused();
}

test.describe("Hero in the Component Catalog", () => {
  test("AC-4 (SC-4, T-4): at 1440 px the parts are stacked in order and centered", async ({
    page,
  }) => {
    const { entry, badge, heading, subtitle, button } = await openHero(
      page,
      1440,
    );

    const entryBox = await boxOf(entry);
    const badgeBox = await boxOf(badge);
    const headingBox = await boxOf(heading);
    const subtitleBox = await boxOf(subtitle);
    const buttonBox = await boxOf(button);
    const axis = entryBox.x + entryBox.width / 2;

    expect(badgeBox.y).toBeLessThan(headingBox.y);
    expect(headingBox.y).toBeLessThan(subtitleBox.y);
    expect(subtitleBox.y).toBeLessThan(buttonBox.y);
    expectWithin(badgeBox.x + badgeBox.width / 2, axis);
    expectWithin((await textExtent(heading)).center, axis);
    expectWithin((await textExtent(subtitle)).center, axis);
    expectWithin(buttonBox.x + buttonBox.width / 2, axis);
  });

  test("AC-4 (SC-4, T-4): at 1440 px the gaps are 48, 32 and 32 px", async ({
    page,
  }) => {
    const { badge, heading, subtitle, button } = await openHero(page, 1440);

    const badgeBox = await boxOf(badge);
    const headingBox = await boxOf(heading);
    const subtitleBox = await boxOf(subtitle);
    const buttonBox = await boxOf(button);

    expectWithin(headingBox.y - (badgeBox.y + badgeBox.height), 48);
    expectWithin(subtitleBox.y - (headingBox.y + headingBox.height), 32);
    expectWithin(buttonBox.y - (subtitleBox.y + subtitleBox.height), 32);
  });

  test("AC-4 (SC-4, T-4): at 1440 px the badge is 24 px high and the button is 48 px high and at least 192 px wide", async ({
    page,
  }) => {
    const { badge, button } = await openHero(page, 1440);

    const badgeBox = await boxOf(badge);
    const buttonBox = await boxOf(button);

    expectWithin(badgeBox.height, 24, 0.5);
    expectWithin(buttonBox.height, 48, 0.5);
    expect(buttonBox.width).toBeGreaterThanOrEqual(192);
  });

  test("AC-5 (SC-5, T-5): at 375 px every part stays inside the entry and 16 px from the viewport edges", async ({
    page,
  }) => {
    const width = 375;
    const { entry, badge, heading, subtitle, button } = await openHero(
      page,
      width,
    );

    const entryBox = await boxOf(entry);
    const badgeBox = await boxOf(badge);
    const buttonBox = await boxOf(button);
    const headingText = await textExtent(heading);
    const subtitleText = await textExtent(subtitle);
    const extents = [
      { left: badgeBox.x, right: badgeBox.x + badgeBox.width },
      headingText,
      subtitleText,
      { left: buttonBox.x, right: buttonBox.x + buttonBox.width },
    ];

    for (const { left, right } of extents) {
      expect(left).toBeGreaterThanOrEqual(16);
      expect(right).toBeLessThanOrEqual(width - 16);
      expect(left).toBeGreaterThanOrEqual(entryBox.x);
      expect(right).toBeLessThanOrEqual(entryBox.x + entryBox.width);
    }
  });

  test("AC-5 (SC-5, T-5): at 375 px the button is centered", async ({
    page,
  }) => {
    const { entry, button } = await openHero(page, 375);

    const entryBox = await boxOf(entry);
    const buttonBox = await boxOf(button);

    expectWithin(
      buttonBox.x + buttonBox.width / 2,
      entryBox.x + entryBox.width / 2,
    );
  });

  test("AC-5 (SC-5, T-5): at 375 px the heading is 40 px", async ({ page }) => {
    const { heading } = await openHero(page, 375);

    await expect(heading).toHaveCSS("font-size", "40px");
  });

  test("AC-5 (SC-5, addition): at 639 px, just below the breakpoint, the heading is 40 px", async ({
    page,
  }) => {
    const { heading } = await openHero(page, 639);

    await expect(heading).toHaveCSS("font-size", "40px");
  });

  test("AC-5 (SC-5, T-5): at 640 px the heading is 69 px", async ({ page }) => {
    const { heading } = await openHero(page, 640);

    await expect(heading).toHaveCSS("font-size", "69px");
  });

  test("AC-6 (SC-6, T-6): Tab reaches the badge link and then the button link", async ({
    page,
  }) => {
    const { badge, button } = await openHero(page, 1440);

    await tabTo(page, badge);
    await page.keyboard.press("Tab");

    await expect(button).toBeFocused();
  });

  test("AC-6 (SC-6, T-6): a focused link shows an outline", async ({
    page,
  }) => {
    const { badge, button } = await openHero(page, 1440);

    await tabTo(page, badge);
    await expect(badge).not.toHaveCSS("outline-style", "none");
    await expect(badge).not.toHaveCSS("outline-width", "0px");

    await page.keyboard.press("Tab");
    await expect(button).not.toHaveCSS("outline-style", "none");
    await expect(button).not.toHaveCSS("outline-width", "0px");
  });

  test("AC-7 (SC-7, T-7): the catalog shows the Hero entry with the sample content", async ({
    page,
  }) => {
    const { entry } = await openHero(page, 1440);

    await expect(entry.getByText(BADGE_TEXT, { exact: true })).toBeVisible();
    await expect(
      entry.getByRole("heading", { level: 1, name: HEADING }),
    ).toBeVisible();
    await expect(entry.getByText(SUBTITLE, { exact: true })).toBeVisible();
    await expect(entry.getByText(BUTTON_LABEL, { exact: true })).toBeVisible();
  });

  test("AC-7 (SC-7, T-7): the background behind the heading is black (#000000)", async ({
    page,
  }) => {
    const { heading } = await openHero(page, 1440);

    const background = await heading.evaluate((element) => {
      let node: Element | null = element;
      while (node) {
        const color = getComputedStyle(node).backgroundColor;
        if (color !== "rgba(0, 0, 0, 0)" && color !== "transparent") {
          return color;
        }
        node = node.parentElement;
      }
      return "none";
    });

    expect(background).toBe("rgb(0, 0, 0)");
  });
});
