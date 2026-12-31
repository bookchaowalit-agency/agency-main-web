import { expect, open, ready, test } from "./fixtures";

// The two journeys a visitor makes: from the prices to the contact step, and booking in the salon demo. The LINE
// chat is another company's page, so the test stops that request and looks at what would have been opened.

test("a visitor finds a service and its price and reaches the contact step", async ({
  page,
  context,
}, testInfo) => {
  const opened: string[] = [];
  await context.route(/^https:\/\/(line\.me|buy\.stripe\.com)\//, (route) => {
    opened.push(route.request().url());
    return route.fulfill({ contentType: "text/html", body: "<title>stopped by the test</title>" });
  });
  await open(page);
  await page.getByRole("main").getByRole("link", { name: "ดูราคา", exact: true }).click();
  await expect(page).toHaveURL(/\/pricing\/$/);
  await ready(page);

  const card = page.locator("article.price-card").first();
  await expect(card.getByRole("heading")).toBeVisible();
  await expect(card.locator(".price-main")).toContainText("฿");
  await expect(card.getByRole("link", { name: /^ชำระมัดจำ/ })).toHaveAttribute(
    "href",
    /^https:\/\/buy\.stripe\.com\//,
  );
  await expect(page.getByRole("link", { name: "หรือส่งอีเมลสอบถาม" })).toHaveAttribute(
    "href",
    /^mailto:[^?]+\?subject=/,
  );

  // A phone opens the chat with the first sentence already typed; a computer gets the add-friend page.
  await card.getByRole("link", { name: "นัดคุยฟรี 20 นาที" }).click();
  await expect(page).toHaveTitle("stopped by the test");
  expect(opened).toHaveLength(1);
  if (testInfo.project.name === "phone") {
    expect(opened[0]).toContain("https://line.me/R/oaMessage/%40683skcww/?");
    expect(decodeURIComponent(opened[0])).toContain("อยากนัดคุยฟรี 20 นาที");
  } else {
    expect(opened[0]).toBe("https://line.me/R/ti/p/@683skcww");
  }
});

test("booking demo: book a time, move it, cancel it; nothing is sent and a reload starts again", async ({
  page,
  baseURL,
}) => {
  const sent: string[] = [];
  page.on("request", (request) => {
    const url = new URL(request.url());
    const reads = request.method() === "GET" || request.method() === "HEAD";
    if (!reads || url.origin !== new URL(baseURL!).origin) sent.push(`${request.method()} ${url}`);
  });
  await open(page, "/demos/booking/");
  const phone = page.getByRole("region", { name: "หน้าจองคิวตัวอย่าง" });
  const shop = page.locator("#shop-side");
  const mine = shop.locator("li.is-new");

  await phone.locator(".book-services button").first().click();
  await phone.locator(".book-times label.is-free").first().click();
  await phone.locator("button.book-go").click();
  await expect(phone.getByText("ข้อความที่ลูกค้าได้ใน LINE")).toBeVisible();
  await expect(mine).toContainText("คิวของคุณ");
  const booked = await mine.innerText();

  await phone.getByRole("button", { name: "เลื่อนนัด" }).click();
  await phone.locator(".book-times label.is-free").last().click();
  await phone.locator("button.book-go").click();
  await expect(mine).toHaveCount(1);
  await expect(mine).not.toHaveText(booked, { useInnerText: true });

  await phone.getByRole("button", { name: "ยกเลิกนัด" }).click();
  await expect(phone.getByRole("heading", { name: /ยกเลิกคิวให้แล้ว/ })).toBeVisible();
  await expect(mine).toHaveCount(0);

  await phone.getByRole("button", { name: "จองคิวใหม่" }).click();
  await phone.locator(".book-services button").first().click();
  await phone.locator(".book-times label.is-free").first().click();
  await phone.locator("button.book-go").click();
  await expect(mine).toHaveCount(1);
  await page.reload();
  await ready(page);
  await expect(mine).toHaveCount(0);
  expect(sent).toEqual([]);
});
