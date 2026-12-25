import Portrait from "./portrait/portrait";
import Motion from "./motion";
import ProjectButton from "./project-button";

const skills = [
  [
    "用户调研",
    "为了解大学生如何用 AI 辅助学习，我设计了问卷，收回约 400 份有效答卷，还访谈了 12 名同学。",
  ],
  [
    "产品设计",
    "把求职拆成五个环节，逐一写清 AI 可以做什么、哪些决定需要由求职者自己做。",
  ],
  [
    "智能体搭建",
    "把高频问题整理成知识库，给客服写下回答规则，遇到宠物生病或用药问题就转交店员。",
  ],
  [
    "工具与自动化",
    "用 MCP 检索旅行笔记，用飞书 CLI 管理日程和任务，让智能体能读到需要的信息。",
  ],
  [
    "交互原型",
    "用 HTML 做出能填写、能点击的原型。比如先问用户有多少空闲时间，再推荐看得完的内容。",
  ],
];
const projects = [
  {
    type: "个人项目",
    name: "AI 求职助手",
    number: "800+",
    metric: "本地职位库收录的岗位",
    steps: ["筛选岗位", "定制简历", "跟进投递"],
    description:
      "我用 Claude Code 和 Skills 把校招求职拆成自我梳理、岗位筛选、简历定制、投递跟踪、面试复盘五步。助手只能从本地职位库中推荐岗位。简历和求职记录留在本地，投递和对外沟通由求职者自己决定。",
  },
  {
    type: "社区宠物店",
    name: "AI 智能客服",
    number: "70%",
    metric: "约七成咨询无需店员介入",
    steps: ["洗护报价", "寄养预约", "转交店员"],
    description:
      "我和店主把约 120 条常见问答整理成知识库，再用 OpenClaw 接入企业微信。顾客预约时，助手收集宠物品种、体重和时间，由店员确认档期。四周试运行期间处理了约 300 次咨询。",
  },
  {
    type: "个人项目",
    name: "AI 娱乐助手",
    number: "7",
    metric: "可检索的内容平台",
    steps: ["确认时长", "跨平台检索", "核验链接"],
    description:
      "运行 /relax 后，先在表单里选心情和空闲时长。助手按本地保存的个人偏好，从视频和播客等平台检索内容，逐条核验链接与时长，生成 12 张可以直接打开的推荐卡片。",
  },
];
const bio = [
  "我叫许嘉禾，在苏州大学读信息管理与信息系统。我做了一个 AI 求职助手，把筛岗位、改简历和复盘面试串在一起。",
  "后来，我帮学校附近的宠物店做了智能客服，也和社团伙伴办了 8 场 AI 工具分享会。我喜欢从身边的小事开始，看一个想法能不能真的帮到人。",
];
const Contact = () => (
  <a className="contact-btn" href="#contact">
    联系我
  </a>
);
function Hero() {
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
          <strong>你好，我是许嘉禾。</strong>
          <p className="wide">
            苏州大学 2027 届本科生，
            <br />
            专注 AI 产品设计，
            <br />
            用智能体解决日常问题。
          </p>
          <p className="narrow">
            苏州大学 2027 届<br />
            专注 AI 产品设计
          </p>
        </div>
        <Contact />
      </div>
    </header>
  );
}
function Gallery() {
  return (
    <aside className="gallery" aria-label="设计灵感">
      {[
        [8, 1, 5, 10],
        [15, 14, 12, 18],
      ].map((row, i) => (
        <div className="track" key={i} aria-hidden="true">
          {[...row, ...row, ...row].map((id, j) =>
            id === 8 ? (
              <img key={j} src="/design/ref-8.jpg" loading="lazy" alt="" />
            ) : (
              <video
                key={j}
                muted
                loop
                playsInline
                disablePictureInPicture
                preload="none"
                poster={"/design/ref-" + id + ".jpg"}
                data-src={"/gallery/" + id + ".mp4"}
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
function About() {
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
function Skills() {
  return (
    <section id="skills">
      <h2>专业技能</h2>
      <ol>
        {skills.map(([name, desc], i) => (
          <li key={name}>
            <span className="number" aria-hidden="true">
              0{i + 1}
            </span>
            <div>
              <h3>{name}</h3>
              <p>{desc}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
function Projects() {
  return (
    <section id="projects">
      <h2>精选项目</h2>
      <div className="stack">
        {projects.map((project, i) => (
          <article key={project.name} className={"card card-" + i}>
            <header>
              <span className="number">0{i + 1}</span>
              <div>
                <p>{project.type}</p>
                <h3>{project.name}</h3>
              </div>
              <ProjectButton
                name={project.name}
                description={project.description}
              />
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
export default function Page() {
  return (
    <>
      <Hero />
      <main>
        <Gallery />
        <About />
        <div className="sheet">
          <Skills />
          <Projects />
        </div>
      </main>
      <footer id="contact">
        <h2>联系我</h2>
        <a href="mailto:xujiahe@example.com">xujiahe@example.com</a>
      </footer>
      <Motion />
    </>
  );
}
