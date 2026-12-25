import { test, expect, type Page } from "@playwright/test";
import { projects } from "../../shared/homepage.json";

async function ready(page: Page, path = "/projects/") {
  await page.goto(path);
  await expect(
    page.getByRole("navigation", { name: "画廊导航" }),
  ).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}
const current = (page: Page) => page.locator("h1");

test("三个主页入口、聚焦、独立详情、循环阅读和返回", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("response", (res) => {
    if (res.status() >= 400) errors.push(res.url());
  });
  await page.goto("/#projects");
  for (const [index, p] of projects.entries()) {
    await page.getByRole("link", { name: "查看项目：" + p.name }).click();
    await expect(current(page)).toHaveText(p.name);
    await page.locator("[data-hit]").first().click();
    await expect(page.getByRole("button", { name: "返回画廊" })).toBeVisible();
    await expect(page.locator("[data-hit]")).toHaveCount(1);
    await page.locator("[data-hit]").click();
    await expect(page).toHaveURL("/projects/" + p.slug + "/");
    await page.reload();
    await expect(current(page)).toHaveText(p.name);
    await expect(page.locator("article li")).toHaveCount(3);
    await expect(page.locator("article strong").first()).toHaveText(p.number);
    await page.getByRole("link", { name: /下一个项目/ }).click();
    const next = projects[(index + 1) % projects.length];
    await expect(current(page)).toHaveText(next.name);
    expect(await page.evaluate(() => scrollY)).toBe(0);
    await page.getByText("返回画廊").click();
    await expect(page.locator("h1 a")).toHaveText(next.name);
    await page.keyboard.press("Escape");
    await page.getByText("返回主页").click();
    await expect(page).toHaveURL("/#projects");
    await expect(page.locator("#projects")).toBeInViewport();
  }
  expect(errors).toEqual([]);
});

test("WebGL 回廊支持横拖、键盘、点击远端画作以及原生纵向滚动", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await ready(page);
  await expect(page.locator("canvas")).toHaveCSS("opacity", "1");
  await page.mouse.move(780, 420);
  await page.mouse.down();
  await page.mouse.move(510, 420, { steps: 6 });
  await page.mouse.up();
  await expect(current(page)).toHaveText(projects[1].name);
  await page.keyboard.press("ArrowLeft");
  await expect(current(page)).toHaveText(projects[0].name);
  await expect(page.locator("canvas")).not.toHaveAttribute(
    "data-moving",
    "true",
  );
  await page.mouse.click(730, 438);
  await expect(page.locator("h1 a")).toHaveText(projects[1].name);
  await expect(page.locator("canvas")).not.toHaveAttribute(
    "data-moving",
    "true",
  );
  await page.mouse.wheel(0, 1000);
  await expect(page.locator("article h2").first()).toBeInViewport();
  await page.evaluate(() => scrollTo(0, 0));
  await page.mouse.click(710, 380);
  await expect(page).toHaveURL("/projects/pet-store-support/");
});

test("禁用 WebGL 后仍可切换、聚焦和打开列表中的任一项目", async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: function (name: string, ...options: unknown[]) {
        return name.includes("webgl")
          ? null
          : Reflect.apply(original, this, [name, ...options]);
      },
    });
  });
  await ready(page);
  await page.getByRole("button", { name: "上一个项目" }).click();
  await expect(current(page)).toHaveText(projects[2].name);
  await page.locator("[data-hit]").nth(1).click();
  await expect(page.locator("h1 a")).toHaveText(projects[1].name);
  await page.getByText("列表", { exact: true }).click();
  await expect(current(page)).toHaveText("精选项目");
  await page.getByText("画廊", { exact: true }).click();
  await expect(current(page)).toHaveText(projects[1].name);
  await page.getByText("列表", { exact: true }).click();
  await page.getByRole("link", { name: /AI 娱乐助手/ }).click();
  await expect(page).toHaveURL("/projects/entertainment-assistant/");
});

for (const [width, height] of [
  [320, 568],
  [390, 844],
  [768, 1024],
  [844, 390],
  [1024, 768],
  [1440, 900],
]) {
  test("双端版式、资源、阅读与列表 " + width, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height });
    async function checkLayout() {
      const issues = await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(Array.from(document.images, (i) => i.decode()));
        return Array.from(
          document.querySelectorAll("h1,h2,h3,li,button,a,[data-hit],.poster"),
        )
          .filter((n) => {
            const r = n.getBoundingClientRect();
            return (
              n.checkVisibility() &&
              (r.left < -1 ||
                r.right > innerWidth + 1 ||
                r.width <= 0 ||
                r.height <= 0)
            );
          })
          .map((n) => n.outerHTML.slice(0, 80));
      });
      expect(issues).toEqual([]);
    }
    for (const p of projects) {
      await ready(page, "/projects/?project=" + p.slug);
      await checkLayout();
      await expect(page.locator("h1")).toBeInViewport();
      await page.mouse.move(width / 2, height / 2);
      await page.mouse.wheel(0, height);
      await expect(page.locator("article h2").first()).toBeInViewport();
      await page.evaluate(() => scrollTo(0, 0));
      await page.locator("h1 button").click();
      await expect(page.locator("h1 a")).toHaveText(p.name);
      await checkLayout();
      await page.getByText("查看详情", { exact: true }).click();
      await expect(page).toHaveURL("/projects/" + p.slug + "/");
      await checkLayout();
    }
    await ready(page, "/projects/?view=list");
    await expect(current(page)).toHaveText("精选项目");
    await checkLayout();
  });
}

test("移动端触摸内侧画作、进入详情，浏览器后退时保留项目", async ({
  browser,
}) => {
  const context = await browser.newContext({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  try {
    await ready(page);
    await expect(page.locator("canvas")).toHaveAttribute("data-live", "true");
    await page.touchscreen.tap(39, 414);
    await expect(page.locator("h1 a")).toHaveText(projects[2].name);
    await expect(page.locator("canvas")).not.toHaveAttribute(
      "data-moving",
      "true",
    );
    await page.touchscreen.tap(192, 378);
    await expect(page).toHaveURL("/projects/entertainment-assistant/");
    await page.goBack();
    await expect(page.locator("h1 a")).toHaveText(projects[2].name);
    await page.goBack();
    await expect(page.locator("h1 button")).toHaveText(projects[0].name);
  } finally {
    await context.close();
  }
});
