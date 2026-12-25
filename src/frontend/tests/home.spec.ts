import { test, expect, type Page } from "@playwright/test";
import { readdirSync } from "node:fs";

async function ready(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (res) => {
    if (res.status() >= 400) errors.push(res.url());
  });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const portrait = page.locator(".portrait");
  await expect(portrait).toHaveAttribute("data-pose", "closed");
  const poses = readdirSync("public/portrait").filter((f) =>
    f.endsWith(".webp"),
  );
  expect(poses.length).toEqual(58);
  await page.waitForFunction(
    (n) =>
      performance
        .getEntriesByType("resource")
        .filter((r) => r.name.includes("/portrait/")).length >= n,
    poses.length,
  );
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .every(
        (a) =>
          a.effect?.getTiming().iterations === Infinity ||
          a.playState === "finished",
      ),
  );
  const box = (await portrait.boundingBox())!;
  const xy = (x: number, y: number): [number, number] => [
    box.x + x * box.width,
    box.y + y * box.height,
  ];
  expect(errors).toEqual([]);
  return {
    portrait,
    xy,
    errors,
    pose: (s: string) =>
      expect(portrait).toHaveAttribute("data-pose", s, { timeout: 1700 }),
  };
}
test("视线跟随、五官悬停、联系按钮和向下看", async ({ page }) => {
  const { xy, pose, errors } = await ready(page);
  const mouse = page.mouse;
  await mouse.move(...xy(0.05, 0.46));
  await pose("left");
  await mouse.move(...xy(0.95, 0.46));
  await pose("right");
  await mouse.move(...xy(0.4, 0.45));
  await pose("winkl");
  await mouse.move(...xy(0.6, 0.45));
  await pose("winkr");
  await mouse.move(...xy(0.5, 0.55));
  await pose("cross");
  await mouse.move(...xy(0.5, 0.65));
  await pose("kiss");
  await page.locator(".hero .contact-btn").hover();
  await pose("hearts");
  await mouse.move(50, 60);
  await pose("grin");
  await page.waitForTimeout(750);
  await mouse.wheel(0, 110);
  await pose("down");
  expect(errors).toEqual([]);
});
test("点击眉眼、嘴、脸颊、下巴和鼻子", async ({ page }) => {
  const { xy, pose, errors } = await ready(page);
  for (const [x, y, s] of [
    [0.5, 0.31, "angry"],
    [0.4, 0.45, "ouch"],
    [0.5, 0.65, "tongue"],
    [0.64, 0.56, "puff"],
    [0.5, 0.735, "laugh"],
    [0.5, 0.54, "sneeze1"],
  ] as const) {
    await page.mouse.click(...xy(x, y));
    await pose(s);
  }
  await pose("sneeze2");
  expect(errors).toEqual([]);
});
test("拖拽形变、松开、重复拉扯", async ({ page }) => {
  const { xy, pose, errors } = await ready(page);
  for (let i = 1; i <= 8; i++) {
    await page.mouse.move(...xy(0.56, 0.57));
    await page.mouse.down();
    if (i === 1) {
      await pose("shock");
      await page.mouse.move(...xy(0.74, 0.57));
      await pose("ouch");
    }
    await page.mouse.move(...xy(0.99, 0.57));
    if (i === 1) await pose("scared");
    await page.mouse.up();
    if (i === 1) await pose("scrunch");
    if (i === 5) await pose("angry");
  }
  await pose("cry");
  expect(errors).toEqual([]);
});
test("移动触摸与发色循环", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();
  const { xy, pose, errors } = await ready(page);
  for (const color of ["pink", "blue", "blonde", "rest"]) {
    await page.touchscreen.tap(...xy(0.3, 0.2));
    await pose(color);
  }
  await page.touchscreen.tap(...xy(0.5, 0.65));
  await pose("tongue");
  expect(errors).toEqual([]);
  await context.close();
});
test("滚动时画廊反向移动、项目卡片错位堆叠、项目摘要可关闭", async ({
  page,
}) => {
  await page.goto("/");
  const tracks = page.locator(".track");
  const positions = () =>
    tracks.evaluateAll((rows) => rows.map((r) => r.getBoundingClientRect().x));
  await page.evaluate(() => scrollTo(0, 750));
  await expect
    .poll(() =>
      page
        .locator("video")
        .evaluateAll(
          (vs) => vs.filter((v) => !(v as HTMLVideoElement).paused).length,
        ),
    )
    .toBeGreaterThan(1);
  const before = await positions();
  await page.evaluate(() => scrollBy(0, 100));
  await expect
    .poll(async () => (await positions())[0])
    .toBeGreaterThan(before[0]);
  expect((await positions())[1]).toBeLessThan(before[1]);
  await page.evaluate(() => scrollTo(0, 0));
  await page.locator('nav a[href="#projects"]').click();
  await expect
    .poll(async () =>
      Math.abs((await page.locator("#projects").boundingBox())!.y),
    )
    .toBeLessThan(1);
  await page.getByRole("button", { name: "查看项目：AI 求职助手" }).click();
  await expect(page.getByRole("dialog")).toContainText("面试复盘");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await page
    .locator(".card-2")
    .evaluate((el) => scrollBy(0, el.getBoundingClientRect().top - 160));
  await expect
    .poll(async () =>
      page
        .locator(".card")
        .evaluateAll((cards) =>
          Math.round(
            cards[1].getBoundingClientRect().top -
              cards[0].getBoundingClientRect().top,
          ),
        ),
    )
    .toBe(28);
});
for (const width of [320, 390, 768, 1024, 1440]) {
  test("布局、素材、减少动态效果 " + width, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height: width === 768 ? 879 : 832 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator(".portrait")).toBeDisabled();
    await page.evaluate(async () => {
      await Promise.all(
        [...document.images].map((i) => {
          i.loading = "eager";
          return i.decode();
        }),
      );
    });
    const issues = await page.evaluate(() => {
      const bad = [
        ...document.querySelectorAll(
          "nav a, h1, .portrait, .intro>*, .bio, #about img, h2, ol, .card, .poster, footer a",
        ),
      ].filter((n) => {
        const rect = n.getBoundingClientRect();
        return (
          rect.width <= 0 ||
          rect.height <= 0 ||
          rect.left < -1 ||
          rect.right > innerWidth + 1
        );
      });
      return bad.map((n) => n.className || n.nodeName);
    });
    expect(issues).toEqual([]);
    await expect(page.locator(".card")).toHaveCount(3);
    await expect(page.locator("footer a")).toHaveAttribute("href", /^mailto:/);
    await page.locator(".hero .contact-btn").click();
    await expect(page.locator("#contact")).toBeInViewport();
  });
}
test("空闲时打哈欠，收到指针输入立即恢复", async ({ page }) => {
  test.setTimeout(52000);
  const { pose, xy, portrait } = await ready(page);
  await expect(portrait).toHaveAttribute("data-pose", /^yawn/, {
    timeout: 46000,
  });
  await page.mouse.move(...xy(0.05, 0.46));
  await pose("left");
});
test("无 WebGL 时显示静态头像，导航仍可用", async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: function (name: string, ...options: unknown[]) {
        return name === "webgl"
          ? null
          : Reflect.apply(original, this, [name, ...options]);
      },
    });
  });
  await page.goto("/");
  await expect(page.locator(".portrait")).toBeDisabled();
  await expect(page.locator(".portrait img")).toBeVisible();
  await page.locator('nav a[href="#about"]').click();
  await expect(page.locator("#about")).toBeInViewport();
  await expect(page.locator(".bio span").last()).toHaveCSS("opacity", "1");
});
test("首次指针唤醒后会自动眨眼，键盘可更换发色", async ({ page }) => {
  const { portrait, xy, pose } = await ready(page);
  await portrait.evaluate((el) => {
    const seen = new MutationObserver(() => {
      if (el.getAttribute("data-pose") === "closed") {
        el.setAttribute("data-blink-observed", "true");
        seen.disconnect();
      }
    });
    seen.observe(el, { attributes: true, attributeFilter: ["data-pose"] });
  });
  await page.mouse.move(...xy(0.05, 0.46));
  await pose("left");
  await expect(portrait).toHaveAttribute("data-blink-observed", "true", {
    timeout: 8000,
  });
  await portrait.press("Enter");
  await pose("pink");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(portrait).toBeDisabled();
  await expect(page.locator(".portrait img")).toBeVisible();
});
