import { test, expect, type Page } from "@playwright/test";
import { existsSync } from "node:fs";
import type { Homepage } from "../app/homepage";
import type { Detail } from "../app/projects/data";

test.use({
  baseURL: process.env.TEST_WEB_URL,
  channel: existsSync("/Applications/Google Chrome.app") ? "chrome" : undefined,
  reducedMotion: "reduce",
});

async function checkReading(page: Page, detail: Detail, next: Detail) {
  const article = page.getByRole("article", { name: detail.name });
  await expect(
    article.getByRole("heading", { name: detail.question }),
  ).toBeVisible();
  await expect(article).toHaveClass(new RegExp("card-" + detail.artwork));
  for (const value of [
    detail.intro,
    detail.tools,
    detail.metric,
    detail.secondLabel,
    detail.decision,
    detail.reason,
  ]) {
    await expect(article).toContainText(value);
  }
  await expect(article.locator("strong")).toHaveText([
    detail.number,
    detail.second,
  ]);
  await expect(article.locator("li h3")).toHaveText(
    detail.process.map((p) => p.title),
  );
  await expect(article.locator("li p")).toHaveText(
    detail.process.map((p) => p.body),
  );
  await expect(page.getByRole("link", { name: /下一个项目/ })).toHaveAttribute(
    "href",
    "/projects/" + next.slug + "/",
  );
}

for (const width of [1440, 390]) {
  test(`主页、画廊与独立详情和本地 API 一致 · ${width}px`, async ({
    page,
    request,
  }) => {
    const endpoint = process.env.HOMEPAGE_API_BASE_URL;
    const response = await request.get(`${endpoint}/api/homepage`);
    expect(response.ok()).toBeTruthy();
    const data: Homepage = await response.json();
    const { profile, gallery, skills, projects } = data;
    expect(profile.email).toBe("dev-check@example.org");
    expect(skills[0].title).toBe("联调技能");
    expect(projects[0].description).toBe("联调摘要");
    const result = await request.get(`${endpoint}/api/projects`);
    expect(result.ok()).toBeTruthy();
    const items: Detail[] = await result.json();
    expect(items.map((p) => p.slug)).toEqual(projects.map((p) => p.slug));
    expect(items[0].question).toBe("联调问题");
    expect(items[0].process.at(-1)?.body).toBe("联调说明");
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
      const summary = await request.get(
        `${endpoint}/api/projects/${project.slug}`,
      );
      expect(await summary.json()).toEqual(project);
      const single = await request.get(
        `${endpoint}/api/projects/${project.slug}/detail`,
      );
      const detail = items[index];
      const next = items[(index + 1) % items.length];
      expect(await single.json()).toEqual(detail);
      expect(detail).toMatchObject(project);
      const card = cards.nth(index);
      await expect(card).toHaveClass("card card-" + project.artwork);
      await expect(card.locator(".metric")).toContainText(project.metric);
      await expect(card.locator(".metric strong")).toHaveText(project.number);
      await expect(card.locator("li")).toHaveText(
        project.steps.map((s, i) => s + "0" + (i + 1)),
      );
      const link = card.getByRole("link", {
        name: "查看项目：" + project.name,
      });
      await expect(link).toHaveAttribute(
        "href",
        "/projects/?project=" + project.slug,
      );
      await link.click();
      await expect(page.locator("h1")).toHaveText(project.name);
      await expect(
        page.getByText(detail.date, { exact: false }).first(),
      ).toBeVisible();
      await checkReading(page, detail, next);
      await page.getByRole("link", { name: "查看详情" }).click();
      await expect(page).toHaveURL("/projects/" + project.slug + "/");
      await expect(page.locator("header")).toContainText(detail.date);
      await checkReading(page, detail, next);
      await expect(page.locator("meta[name=description]")).toHaveAttribute(
        "content",
        project.description,
      );
      await page.getByRole("link", { name: /下一个项目/ }).click();
      await expect(page.locator("h1")).toHaveText(next.name);
      await page.goto("/");
    }
    await page.goto("/projects/?view=list");
    await expect(
      page.getByRole("navigation", { name: "画廊导航" }),
    ).toBeVisible();
    const links = page.locator("main a:has(small)");
    await expect(links.locator("small")).toHaveText(items.map((p) => p.tools));
    for (const [i, item] of items.entries()) {
      await expect(links.nth(i)).toHaveAttribute(
        "href",
        "/projects/" + item.slug + "/",
      );
      await expect(links.nth(i)).toContainText(item.date);
    }
    expect(errors).toEqual([]);
  });
}
