import { notFound } from "next/navigation";
import { loadProject, loadProjects } from "../data";
import { galleryUrl } from "../links";
import { DifyChatbot } from "./dify-chatbot";
import { Reading } from "../reading";
import s from "../projects.module.css";

export const dynamic = "force-static";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await loadProjects()).map(({ slug }) => ({ slug }));
}

async function getPage({ params }: Props) {
  const { slug } = await params;
  const data = await loadProject(slug);
  if (!data) notFound();
  return data;
}

export async function generateMetadata(props: Props) {
  const { project } = await getPage(props);
  return {
    title: project.name + " · 许嘉禾",
    description: project.description,
  };
}

export default async function Detail(props: Props) {
  const { project, next } = await getPage(props);
  return (
    <main className={s.page}>
      <header className={s.detailNav}>
        <a className={s.pill} href={galleryUrl(project.slug, "focus")}>
          返回画廊
        </a>
        <div>
          <span>{project.type}</span>
          <span>{project.date}</span>
        </div>
      </header>
      <Reading project={project} next={next} />
      {project.slug === "pet-store-support" && <DifyChatbot />}
    </main>
  );
}
