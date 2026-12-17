import { expect, test, type Locator, type Page } from "@playwright/test";

// Values from the ticket (SCRUM-8), written out here on purpose.
const ENTRY_TITLE = "Our Network";
const EYEBROW = "OUR NETWORK";
const STATEMENT_LEAD = "Designed with the latest technology for";
const STATEMENT_EMPHASIS = "performance, flexibility and high capacity.";
const STATEMENT = `${STATEMENT_LEAD} ${STATEMENT_EMPHASIS}`;
const PRIMARY_LABEL = "FIND OUT MORE";
const SECONDARY_LABEL = "Our Looking Glass";

// The catalog follows the browser's color scheme. Fix it, so that the
// background check below cannot pass because of the page's own dark mode.
test.use({ colorScheme: "light" });

async function openOurNetwork(page: Page, width: number) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto("/component-catalog");
  await page.evaluate(async () => {
    await document.fonts.ready;
  });

  const entry = page.getByRole("region", { name: ENTRY_TITLE, exact: true });
  await expect(entry).toBeVisible();

  return {
    entry,
    eyebrow: entry.getByText(EYEBROW, { exact: true }),
    statement: entry.getByText(STATEMENT, { exact: true }),
    emphasis: entry.getByText(STATEMENT_EMPHASIS, { exact: true }),
    primary: entry.getByRole("link", { name: PRIMARY_LABEL, exact: true }),
    secondary: entry.getByRole("link", { name: SECONDARY_LABEL, exact: true }),
  };
}

async function boxOf(locator: Locator) {
  await expect(locator).toBeVisible();
  const box = await locator.boundingBox();
  if (!box) throw new Error("The element has no box.");
  return box;
}

// The extent of the text itself. A block element spans the whole width even
// when its text is centered, so its own box says nothing about centering.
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

test.describe("Our Network in the Component Catalog", () => {
  test("AC-1 (SC-1, REQ-9, addition): the eyebrow is 11 px, bold, uppercase and spaced 1.2 px", async ({
    page,
  }) => {
    const { eyebrow } = await openOurNetwork(page, 1440);

    await expect(eyebrow).toHaveCSS("font-size", "11px");
    await expect(eyebrow).toHaveCSS("font-weight", "700");
    await expect(eyebrow).toHaveCSS("text-transform", "uppercase");
    await expect(eyebrow).toHaveCSS("letter-spacing", "1.2px");
  });

  test("AC-2 (SC-2, T-2): the first part of the statement is light (weight 300)", async ({
    page,
  }) => {
    const { statement } = await openOurNetwork(page, 1440);

    await expect(statement).toHaveCSS("font-weight", "300");
  });

  test("AC-2 (SC-2, T-2): the second part of the statement is bold (weight 700)", async ({
    page,
  }) => {
    const { emphasis } = await openOurNetwork(page, 1440);

    await expect(emphasis).toHaveCSS("font-weight", "700");
  });

  test("AC-3 (SC-3, T-3b): the primary button has the green and blue gradient and white text", async ({
    page,
  }) => {
    const { primary } = await openOurNetwork(page, 1440);

    await expect(primary).toHaveCSS(
      "background-image",
      /linear-gradient\(.*rgb\(64, 219, 92\).*rgb\(3, 199, 253\).*rgb\(64, 219, 92\)/,
    );
    await expect(primary).toHaveCSS("color", "rgb(255, 255, 255)");
  });

  test("AC-3 (SC-3, T-3b): the secondary button is black with a 1 px border and white text", async ({
    page,
  }) => {
    const { secondary } = await openOurNetwork(page, 1440);

    await expect(secondary).toHaveCSS("background-color", "rgb(0, 0, 0)");
    await expect(secondary).toHaveCSS("border-top-width", "1px");
    await expect(secondary).toHaveCSS("border-top-style", "solid");
    await expect(secondary).toHaveCSS("color", "rgb(255, 255, 255)");
  });

  test("AC-3 (SC-3, T-3b, REQ-4): both buttons have a 50 px radius", async ({
    page,
  }) => {
    const { primary, secondary } = await openOurNetwork(page, 1440);

    await expect(primary).toHaveCSS("border-top-left-radius", "50px");
    await expect(secondary).toHaveCSS("border-top-left-radius", "50px");
  });

  test("AC-4 (SC-4, T-4): at 1440 px the eyebrow, the statement and the buttons are centered", async ({
    page,
  }) => {
    const { entry, eyebrow, statement, primary, secondary } =
      await openOurNetwork(page, 1440);

    const entryBox = await boxOf(entry);
    const primaryBox = await boxOf(primary);
    const secondaryBox = await boxOf(secondary);
    const axis = entryBox.x + entryBox.width / 2;
    const buttonsLeft = primaryBox.x;
    const buttonsRight = secondaryBox.x + secondaryBox.width;

    expectWithin((await textExtent(eyebrow)).center, axis);
    expectWithin((await textExtent(statement)).center, axis);
    expectWithin((buttonsLeft + buttonsRight) / 2, axis);
  });

  test("AC-4 (SC-4, T-4): at 1440 px the buttons are side by side with a 20 px gap", async ({
    page,
  }) => {
    const { primary, secondary } = await openOurNetwork(page, 1440);

    const primaryBox = await boxOf(primary);
    const secondaryBox = await boxOf(secondary);

    expectWithin(secondaryBox.y, primaryBox.y);
    expectWithin(secondaryBox.x - (primaryBox.x + primaryBox.width), 20);
  });

  test("AC-4 (SC-4, T-4): at 1440 px each button is 200 px wide and 61 px high", async ({
    page,
  }) => {
    const { primary, secondary } = await openOurNetwork(page, 1440);

    const primaryBox = await boxOf(primary);
    const secondaryBox = await boxOf(secondary);

    expectWithin(primaryBox.width, 200);
    expectWithin(primaryBox.height, 61);
    expectWithin(secondaryBox.width, 200);
    expectWithin(secondaryBox.height, 61);
  });

  test("AC-4 (SC-4, T-4): at 1440 px the statement is 38 px with a 48 px line height and at most 785 px wide", async ({
    page,
  }) => {
    const { statement } = await openOurNetwork(page, 1440);

    const statementBox = await boxOf(statement);

    await expect(statement).toHaveCSS("font-size", "38px");
    await expect(statement).toHaveCSS("line-height", "48px");
    // 785 px from the ticket, with the 1 px tolerance used for all sizes.
    expect(statementBox.width).toBeLessThanOrEqual(786);
  });

  test("AC-5 (SC-5, T-5): at 375 px the buttons are stacked, one under the other, with a 20 px gap", async ({
    page,
  }) => {
    const { primary, secondary } = await openOurNetwork(page, 375);

    const primaryBox = await boxOf(primary);
    const secondaryBox = await boxOf(secondary);

    expectWithin(secondaryBox.y - (primaryBox.y + primaryBox.height), 20);
    expectWithin(
      secondaryBox.x + secondaryBox.width / 2,
      primaryBox.x + primaryBox.width / 2,
    );
  });

  test("AC-5 (SC-5, T-5): at 375 px the statement is 26 px with a 32 px line height", async ({
    page,
  }) => {
    const { statement } = await openOurNetwork(page, 375);

    await expect(statement).toHaveCSS("font-size", "26px");
    await expect(statement).toHaveCSS("line-height", "32px");
  });

  test("AC-5 (SC-5, T-5): at 375 px every part stays at least 16 px from the viewport edges", async ({
    page,
  }) => {
    const width = 375;
    const { eyebrow, statement, primary, secondary } = await openOurNetwork(
      page,
      width,
    );

    const primaryBox = await boxOf(primary);
    const secondaryBox = await boxOf(secondary);
    const extents = [
      await textExtent(eyebrow),
      await textExtent(statement),
      { left: primaryBox.x, right: primaryBox.x + primaryBox.width },
      { left: secondaryBox.x, right: secondaryBox.x + secondaryBox.width },
    ];

    for (const { left, right } of extents) {
      expect(left).toBeGreaterThanOrEqual(16);
      expect(right).toBeLessThanOrEqual(width - 16);
    }
  });

  test("AC-5 (SC-5, edge case, addition): at 639 px, just below the breakpoint, the buttons are stacked and the statement is 26 px", async ({
    page,
  }) => {
    const { statement, primary, secondary } = await openOurNetwork(page, 639);

    const primaryBox = await boxOf(primary);
    const secondaryBox = await boxOf(secondary);

    expect(secondaryBox.y).toBeGreaterThanOrEqual(
      primaryBox.y + primaryBox.height,
    );
    await expect(statement).toHaveCSS("font-size", "26px");
  });

  test("AC-5 (SC-5, edge case, addition): at 640 px the buttons are in one row and the statement is 38 px", async ({
    page,
  }) => {
    const { statement, primary, secondary } = await openOurNetwork(page, 640);

    const primaryBox = await boxOf(primary);
    const secondaryBox = await boxOf(secondary);

    expectWithin(secondaryBox.y, primaryBox.y);
    expect(secondaryBox.x).toBeGreaterThanOrEqual(
      primaryBox.x + primaryBox.width,
    );
    await expect(statement).toHaveCSS("font-size", "38px");
  });

  test("AC-6 (SC-6, T-6): Tab reaches the primary button and then the secondary button", async ({
    page,
  }) => {
    const { primary, secondary } = await openOurNetwork(page, 1440);

    await tabTo(page, primary);
    await page.keyboard.press("Tab");

    await expect(secondary).toBeFocused();
  });

  test("AC-6 (SC-6, T-6): a focused button shows an outline", async ({
    page,
  }) => {
    const { primary, secondary } = await openOurNetwork(page, 1440);

    await tabTo(page, primary);
    await expect(primary).not.toHaveCSS("outline-style", "none");
    await expect(primary).not.toHaveCSS("outline-width", "0px");

    await page.keyboard.press("Tab");
    await expect(secondary).not.toHaveCSS("outline-style", "none");
    await expect(secondary).not.toHaveCSS("outline-width", "0px");
  });

  test("AC-7 (SC-7, T-7): the catalog shows the Our Network entry with the sample content", async ({
    page,
  }) => {
    const { eyebrow, statement, emphasis, primary, secondary } =
      await openOurNetwork(page, 1440);

    await expect(eyebrow).toBeVisible();
    await expect(statement).toBeVisible();
    await expect(emphasis).toBeVisible();
    await expect(primary).toBeVisible();
    await expect(secondary).toBeVisible();
  });

  test("AC-7 (SC-7, T-7): the background behind the statement is black (#000000)", async ({
    page,
  }) => {
    const { statement } = await openOurNetwork(page, 1440);

    const background = await statement.evaluate((element) => {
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
