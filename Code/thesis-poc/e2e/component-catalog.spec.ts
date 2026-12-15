import { expect, test } from "@playwright/test";

test("the Component Catalog page opens and shows its title", async ({
  page,
}) => {
  await page.goto("/component-catalog");

  await expect(
    page.getByRole("heading", { level: 1, name: "Component Catalog" }),
  ).toBeVisible();
});

test("an unknown catalog entry returns a 404", async ({ page }) => {
  const response = await page.goto("/component-catalog/does-not-exist");

  expect(response?.status()).toBe(404);
});
