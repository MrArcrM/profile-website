import { cache } from "react";
import homepage from "../../../shared/homepage.json";
import stories from "../../../shared/project-details.json";
import { getJSON, loadData } from "../api";
import { fetchHomepage, type Homepage } from "../homepage";

type Summary = Homepage["projects"][number];
export type Detail = Summary & (typeof stories)[keyof typeof stories];
export type Project = Detail & { index: number };

function snapshot() {
  return homepage.projects.map((project) => {
    const story = stories[project.slug as keyof typeof stories];
    if (!story) throw new Error("缺少项目详情稿 " + project.slug);
    return { ...project, ...story };
  });
}

// Each of the three fallback paintings must open one distinct project.
function checkGallery(projects: Summary[]) {
  if (
    projects.length !== 3 ||
    new Set(projects.map((p) => p.slug)).size !== 3 ||
    new Set(projects.map((p) => p.artwork)).size !== 3
  ) {
    throw new Error("画廊需要三个项目和三幅不同的画作");
  }
}

export async function loadProjects(): Promise<Project[]> {
  const projects = await loadData(async (origin) => {
    const items = await getJSON<Detail[]>(origin, "/api/projects");
    checkGallery(items);
    return items;
  }, snapshot);
  return projects.map((project, index) => ({ ...project, index }));
}

function pageData(detail: Detail, projects: Summary[]) {
  const index = projects.findIndex((p) => p.slug === detail.slug);
  if (index < 0) throw new Error("主页缺少项目 " + detail.slug);
  return {
    project: { ...detail, index },
    next: projects[(index + 1) % projects.length],
  };
}

// Metadata and the page share a request, but never reuse data across builds.
export const loadProject = cache(async (slug: string) =>
  loadData(
    async (origin) => {
      const [detail, { projects }] = await Promise.all([
        getJSON<Detail>(
          origin,
          `/api/projects/${encodeURIComponent(slug)}/detail`,
        ),
        fetchHomepage(origin),
      ]);
      checkGallery(projects);
      if (detail.slug !== slug) throw new Error("详情与请求的项目不一致");
      return pageData(detail, projects);
    },
    () => {
      const items = snapshot();
      const detail = items.find((p) => p.slug === slug);
      return detail && pageData(detail, items);
    },
  ),
);
