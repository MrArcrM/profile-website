import { loadProjects } from "./data";
import { Gallery } from "./gallery";
import s from "./projects.module.css";

export const dynamic = "force-static";
export const metadata = { title: "项目画廊 · 许嘉禾" };

export default async function Projects() {
  const projects = await loadProjects();
  return (
    <main className={s.page}>
      <Gallery projects={projects} />
    </main>
  );
}
