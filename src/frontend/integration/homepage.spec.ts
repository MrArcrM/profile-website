import { test, expect } from "@playwright/test";
import { existsSync } from "node:fs";
import type { Homepage } from "../app/homepage";

test.use({
  baseURL: process.env.TEST_WEB_URL,
  channel: existsSync("/Applications/Google Chrome.app") ? "chrome" : undefined,
  reducedMotion: "reduce",
});

for (const width of [1440, 390]) {
  test(`主页内容与本地 API 一致 · ${width}px`, async ({ page, request }) => {
    const endpoint = process.env.HOMEPAGE_API_BASE_URL;
    const response = await request.get(`${endpoint}/api/homepage`);
    expect(response.ok()).toBeTruthy();
    const data: Homepage = await response.json();
    const { profile, gallery, skills, projects } = data;
    expect(profile.email).toBe("dev-check@example.org");
    expect(skills[0].title).toBe("联调技能");
    expect(projects[0].description).toBe("联调摘要");
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    // Reduced motion disables the portrait once client effects are attached.
    await expect(page.locator(".portrait canvas")).toHaveCSS(
      "visibility",
      "hidden",
    );
    const intro = width === 390 ? profile.intro_mobile : profile.intro_desktop;
    await expect(page.locator(".intro p:visible")).toHaveText(intro.join(""), {
      useInnerText: false,
    });
    await expect(page.locator(".bio p")).toHaveText(profile.bio);
    await expect(page.locator("footer a")).toHaveAttribute(
      "href",
      "mailto:" + profile.email,
    );
    await expect(page.locator("#skills h3")).toHaveText(
      skills.map((s) => s.title),
    );
    await expect(page.locator("#skills p")).toHaveText(
      skills.map((s) => s.description),
    );
    for (const [index, row] of gallery.entries()) {
      const items = page.locator(".track").nth(index).locator("video,img");
      await expect(items).toHaveCount(row.length * 3);
      const sources = await items.evaluateAll((nodes) =>
        nodes.map((n) => ({
          poster: n.getAttribute("poster") ?? n.getAttribute("src"),
          video: n.getAttribute("data-src"),
        })),
      );
      expect(sources).toEqual([...row, ...row, ...row]);
    }
    const cards = page.locator(".card");
    await expect(cards).toHaveCount(projects.length);
    for (const [index, project] of projects.entries()) {
      const detail = await request.get(
        `${endpoint}/api/projects/${project.slug}`,
      );
      expect(await detail.json()).toEqual(project);
      const card = cards.nth(index);
      await expect(card).toHaveClass("card card-" + project.artwork);
      await expect(card.locator(".metric")).toContainText(project.metric);
      await expect(card.locator(".metric strong")).toHaveText(project.number);
      await expect(card.locator("li")).toHaveText(
        project.steps.map((s, i) => s + "0" + (i + 1)),
      );
      await card
        .getByRole("button", { name: "查看项目：" + project.name })
        .click();
      const dialog = page.getByRole("dialog", { name: project.name });
      await expect(dialog.locator("p")).toHaveText(project.description);
      await dialog.getByRole("button", { name: "关闭" }).click();
      await expect(dialog).toBeHidden();
    }
    expect(errors).toEqual([]);
  });
}
