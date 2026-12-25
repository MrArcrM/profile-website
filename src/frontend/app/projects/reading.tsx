import type { Project } from "./data";
import { detailUrl, serial } from "./links";
import s from "./projects.module.css";

export function Artwork({ project }: { project: Pick<Project, "artwork"> }) {
  return (
    <div className={s.art + " card-" + project.artwork}>
      <div className="poster">
        <img src="/design/projects.png" alt="" />
      </div>
    </div>
  );
}

export function Reading({
  project: p,
  next,
  inline = false,
}: {
  project: Project;
  next: Pick<Project, "slug" | "name" | "artwork">;
  inline?: boolean;
}) {
  return (
    <>
      <article aria-label={p.name} className={s.article + " card-" + p.artwork}>
        <div className={s.overview}>
          {!inline && (
            <div className={s.heading}>
              <h1>{p.name}</h1>
              <b className="number">{serial(p.index + 1)}</b>
            </div>
          )}
          <div className={s.summary} data-inline={inline}>
            <Artwork project={p} />
            <div className={s.about}>
              <h2>{p.question}</h2>
              <p>{p.intro}</p>
              <p className={s.tools}>{p.tools}</p>
              <div className={s.metrics}>
                <div>
                  <strong className="number">{p.number}</strong>
                  {p.metric}
                </div>
                <div>
                  <strong className="number">{p.second}</strong>
                  {p.secondLabel}
                </div>
              </div>
            </div>
          </div>
        </div>
        <section className={s.paper}>
          <div className={s.process}>
            <h2>设计过程</h2>
            <ol>
              {p.process.map(({ title, body }, i) => (
                <li key={title}>
                  <span className="number" aria-hidden="true">
                    {serial(i + 1)}
                  </span>
                  <div>
                    <h3>{title}</h3>
                    <p>{body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className={s.decision}>
            <span>设计取舍</span>
            <h3>{p.decision}</h3>
            <p>{p.reason}</p>
          </div>
        </section>
      </article>
      <a
        className={s.next + " card-" + next.artwork}
        href={detailUrl(next.slug)}
      >
        <Artwork project={next} />
        <div>
          <span>下一个项目</span>
          <strong>{next.name}</strong>
        </div>
        <span className={s.pill}>查看项目</span>
      </a>
    </>
  );
}
