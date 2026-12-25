import { test, expect } from "@playwright/test";

const detail = "/projects/pet-store-support/";
const embed = "https://udify.app/embed.min.js";

test.use({ reducedMotion: "reduce" });
if (process.env.DIFY_TEST_URL) test.use({ baseURL: process.env.DIFY_TEST_URL });

test("仅宠物店独立详情页加载 Dify，加载失败仍可阅读、翻页", async ({
  page,
}) => {
  const requests: string[] = [];
  await page.route(embed, (route) => {
    requests.push(page.url());
    return route.abort();
  });
  const script = page.locator(`script[src="${embed}"]`);
  for (const path of [
    "/",
    "/projects/?project=pet-store-support&view=focus",
    "/projects/?view=list",
    "/projects/job-assistant/",
  ]) {
    await page.goto(path);
    await expect(page.locator("h1")).toBeVisible();
    await expect(script).toHaveCount(0);
  }
  await page.goto(detail);
  await expect(script).toHaveCount(1);
  await expect(page.locator("article li")).toHaveCount(3);
  await page.getByRole("link", { name: /下一个项目/ }).click();
  await expect(page).toHaveURL("/projects/entertainment-assistant/");
  await expect(script).toHaveCount(0);
  expect(requests.map((url) => new URL(url).pathname)).toEqual([detail]);
});

test.describe("Dify 在线验证", () => {
  test.skip(!process.env.DIFY_TEST_URL, "需指定待测站点并能访问 udify.app");

  test("详情页滚动后用键盘开关聊天窗，返回画廊后移除", async ({ page }) => {
    await page.goto(detail);
    const button = page.getByRole("button", {
      name: "打开或关闭宠物店客服对话",
    });
    const panel = page.locator("#dify-chatbot-bubble-window");
    await expect(button).toHaveCSS("background-color", "rgb(28, 100, 242)");
    await page.evaluate(() => window.scrollBy(0, innerHeight));
    await button.press("Enter");
    await expect(panel).toBeInViewport({ ratio: 1 });
    await expect(panel).toHaveCSS("width", "384px");
    await expect(panel).toHaveCSS("height", "640px");
    await expect(panel.contentFrame().getByRole("textbox")).toBeEditable({
      timeout: 15000,
    });
    await button.press("Space");
    await expect(panel).toBeHidden();
    await page.getByRole("link", { name: "返回画廊" }).click();
    await expect(page.locator("h1 a")).toHaveText("AI 智能客服");
    await expect(button).toHaveCount(0);
    await expect(panel).toHaveCount(0);
  });

  test("小屏聊天窗不越界，Esc 可关闭", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto(detail);
    const panel = page.locator("#dify-chatbot-bubble-window");
    await page.locator("#dify-chatbot-bubble-button").click();
    await expect(panel).toBeInViewport({ ratio: 1 });
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
  });
});
