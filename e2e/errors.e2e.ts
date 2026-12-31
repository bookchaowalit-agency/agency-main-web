import { expect, test } from "@playwright/test";

// Plain Playwright on purpose: a 404 is the expected answer here, so the shared fixture (which fails on any 4xx) is not used.

test("an unknown address gets the 404 page, and it leads on to the prices and home", async ({ page }) => {
  const response = await page.goto("/no-such-page/");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("ไม่พบหน้านี้");
  await expect(page.getByRole("main").getByRole("link", { name: "ดูราคา" })).toHaveAttribute("href", "/pricing/");
  await page.getByRole("main").getByRole("link", { name: "หน้าแรก", exact: true }).click();
  await expect(page).toHaveURL(/^http:\/\/localhost:\d+\/$/);
});
