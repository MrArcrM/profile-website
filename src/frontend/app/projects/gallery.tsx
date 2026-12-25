"use client";
import { useEffect, useState } from "react";
import type { Project } from "./data";
import { detailUrl, galleryUrl, serial, type View } from "./links";
import { Reading, Artwork } from "./reading";
import { Exhibition } from "./exhibition";
import s from "./projects.module.css";

function ProjectList({ projects }: { projects: Project[] }) {
  return (
    <div className={s.directory}>
      <div className={s.heading}>
        <h1>精选项目</h1>
        <b className="number">{serial(projects.length)}</b>
      </div>
      <div className={s.cards}>
        {projects.map((p) => (
          <a
            key={p.slug}
            className={"card-" + p.artwork}
            href={detailUrl(p.slug)}
          >
            <Artwork project={p} />
            <div>
              <strong>
                <span>{serial(p.index + 1)}</span>
                {p.name}
              </strong>
              <p>
                {p.type}
                <span>{p.date}</span>
              </p>
              <small>{p.tools}</small>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}

export function Gallery({ projects }: { projects: Project[] }) {
  // Static exports have no query string. Read it only after hydration, including on history navigation.
  const [params, setParams] = useState<URLSearchParams | null>(null);
  useEffect(() => {
    const restore = () =>
      setParams(new URLSearchParams(window.location.search));
    restore();
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);

  const p =
    projects.find((p) => p.slug === params?.get("project")) ?? projects[0];
  const list = params?.get("view") === "list",
    focus = params?.get("view") === "focus";
  const count = projects.length;
  const relative = (offset: number) =>
    projects[(p.index + offset + count) % count];

  function show(project: Project, view: View) {
    const url = galleryUrl(project.slug, view);
    if (focus === (view === "focus") && list === (view === "list"))
      history.replaceState(null, "", url);
    else history.pushState(null, "", url);
    setParams(new URLSearchParams(window.location.search));
    window.scrollTo(0, 0);
  }
  function step(d: number) {
    show(relative(d), focus ? "focus" : "walk");
  }
  function select(index: number) {
    if (focus && p.index === index) window.location.assign(detailUrl(p.slug));
    else show(projects[index], "focus");
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        e.altKey ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.defaultPrevented
      )
        return;
      if (e.key === "Escape" && (focus || list)) show(p, "walk");
      if (list || window.scrollY > window.innerHeight * 0.6) return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        step(e.key === "ArrowRight" ? 1 : -1);
      }
      if (e.key === "Enter" && e.target === document.body) select(p.index);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  if (!params)
    return (
      <div className={s.loading}>
        <ProjectList projects={projects} />
      </div>
    );
  const nav = (
    <div role="navigation" aria-label="画廊导航" className={s.bar}>
      {focus ? (
        <button className={s.pill} onClick={() => show(p, "walk")}>
          返回画廊
        </button>
      ) : (
        <a className={s.pill} href="/#projects">
          返回主页
        </a>
      )}
      <strong>许嘉禾　/　项目画廊</strong>
      <div className={s.switch}>
        <button aria-pressed={!list} onClick={() => show(p, "walk")}>
          画廊
        </button>
        <button aria-pressed={list} onClick={() => show(p, "list")}>
          列表
        </button>
      </div>
    </div>
  );
  if (list)
    return (
      <>
        {nav}
        <ProjectList projects={projects} />
      </>
    );
  return (
    <>
      <div className={s.hall + " card-" + p.artwork}>
        {nav}
        <Exhibition
          projects={projects}
          project={p}
          focus={focus}
          step={step}
          select={select}
        />
        <div className={s.caption}>
          <div aria-live="polite" aria-atomic="true">
            <div className={s.meta}>
              <span>
                {serial(p.index + 1)}　/　{serial(count)}
              </span>
              {p.type}　·　{p.date}
            </div>
            <div className={s.entry}>
              <h1>
                {focus ? (
                  <a href={detailUrl(p.slug)}>{p.name}</a>
                ) : (
                  <button onClick={() => select(p.index)}>{p.name}</button>
                )}
              </h1>
              <a className={s.pill} href={detailUrl(p.slug)}>
                查看详情
              </a>
            </div>
          </div>
          <div className={s.controls}>
            <p>
              {focus
                ? "向下阅读，或点按画作查看详情"
                : "点击画作拉近，向下滚动阅读"}
            </p>
            <div>
              {[-1, 1].map((d) => (
                <button
                  key={d}
                  aria-label={d < 0 ? "上一个项目" : "下一个项目"}
                  onClick={() => step(d)}
                >
                  <picture>
                    <source
                      media="(max-width: 768px)"
                      srcSet="/design/projects/arrow-mobile.svg"
                    />
                    <img src="/design/projects/arrow.svg" alt="" />
                  </picture>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      <Reading project={p} next={relative(1)} inline />
    </>
  );
}
