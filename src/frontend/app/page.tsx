import Portrait from "./portrait/portrait";
import Motion from "./motion";
import { galleryUrl } from "./projects/links";

import { Fragment } from "react";
import { loadHomepage, type Homepage } from "./homepage";

// Keep static export while fetching fresh API data on each build.
export const dynamic = "force-static";

function Lines({ lines }: { lines: string[] }) {
  return lines.map((line, i) => (
    <Fragment key={i}>
      {i > 0 && <br />}
      {line}
    </Fragment>
  ));
}

const Contact = () => (
  <a className="contact-btn" href="#contact">
    联系我
  </a>
);
function Hero({ profile }: { profile: Homepage["profile"] }) {
  return (
    <header className="hero">
      <nav aria-label="主页导航">
        <a href="#about">关于我</a>
        <a href="#skills">专业技能</a>
        <a href="#projects">精选项目</a>
        <a href="#contact">联系我</a>
      </nav>
      <div className="stage">
        <h1>
          <picture>
            <source
              media="(max-width:768px)"
              srcSet="/design/heading-mobile.svg"
            />
            <img
              src="/design/heading.svg"
              alt="HI, I'M JIAHE"
              fetchPriority="high"
            />
          </picture>
        </h1>
        <Portrait />
      </div>
      <div className="intro">
        <div>
          <strong>你好，我是{profile.name}。</strong>
          <p className="wide">
            <Lines lines={profile.intro_desktop} />
          </p>
          <p className="narrow">
            <Lines lines={profile.intro_mobile} />
          </p>
        </div>
        <Contact />
      </div>
    </header>
  );
}
function Gallery({ gallery }: { gallery: Homepage["gallery"] }) {
  return (
    <aside className="gallery" aria-label="设计灵感">
      {gallery.map((row, i) => (
        <div className="track" key={i} aria-hidden="true">
          {[...row, ...row, ...row].map(({ poster, video }, j) =>
            !video ? (
              <img key={j} src={poster} loading="lazy" alt="" />
            ) : (
              <video
                key={j}
                muted
                loop
                playsInline
                disablePictureInPicture
                preload="none"
                poster={poster}
                data-src={video}
              />
            ),
          )}
        </div>
      ))}
      <a
        href="https://motionsites.ai/design/living-portrait-hero"
        target="_blank"
        rel="noreferrer"
      >
        设计灵感 &nbsp;/&nbsp; MotionSites.ai
      </a>
    </aside>
  );
}
function About({ bio }: { bio: string[] }) {
  return (
    <section id="about">
      {["moon", "smile", "brick", "cursor"].map((name) => (
        <img
          key={name}
          className={name}
          loading="lazy"
          src={"/design/" + name + ".png"}
          alt=""
        />
      ))}
      <h2>关于我</h2>
      <div className="bio">
        {bio.map((s) => (
          <p key={s}>
            {Array.from(s).map((char, i) => (
              <span key={i}>{char}</span>
            ))}
          </p>
        ))}
      </div>
      <Contact />
    </section>
  );
}
function Skills({ skills }: { skills: Homepage["skills"] }) {
  return (
    <section id="skills">
      <h2>专业技能</h2>
      <ol>
        {skills.map(({ title, description }, i) => (
          <li key={title}>
            <span className="number" aria-hidden="true">
              0{i + 1}
            </span>
            <div>
              <h3>{title}</h3>
              <p>{description}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
function Projects({ projects }: { projects: Homepage["projects"] }) {
  return (
    <section id="projects">
      <h2>精选项目</h2>
      <div className="stack">
        {projects.map((project, i) => (
          <article
            key={project.slug}
            className={"card card-" + project.artwork}
          >
            <header>
              <span className="number">0{i + 1}</span>
              <div>
                <p>{project.type}</p>
                <h3>{project.name}</h3>
              </div>
              <a
                className="project-button"
                href={galleryUrl(project.slug)}
                aria-label={"查看项目：" + project.name}
              >
                查看项目
              </a>
            </header>
            <div className="grid">
              <div className="metric">
                <strong className="number">{project.number}</strong>
                {project.metric}
              </div>
              <ol>
                {project.steps.map((step, j) => (
                  <li key={step}>
                    {step}
                    <span aria-hidden="true">0{j + 1}</span>
                  </li>
                ))}
              </ol>
              <div className="poster">
                <img loading="lazy" alt="" src="/design/projects.png" />
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
export default async function Page() {
  const { profile, gallery, skills, projects } = await loadHomepage();
  return (
    <>
      <Hero profile={profile} />
      <main>
        <Gallery gallery={gallery} />
        <About bio={profile.bio} />
        <div className="sheet">
          <Skills skills={skills} />
          <Projects projects={projects} />
        </div>
      </main>
      <footer id="contact">
        <h2>联系我</h2>
        <a href={`mailto:${profile.email}`}>{profile.email}</a>
      </footer>
      <Motion />
    </>
  );
}
