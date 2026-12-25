import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
} from "react";
import type { Project } from "./data";
import type { Room } from "./room";
import { Artwork } from "./reading";
import s from "./projects.module.css";

type Props = {
  projects: Project[];
  project: Project;
  focus: boolean;
  step: (direction: number) => void;
  select: (index: number) => void;
};

export function Exhibition({ projects, project, focus, step, select }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const room = useRef<Room | null>(null);
  const [live, setLive] = useState(false);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const index = project.index;
  useEffect(() => {
    const el = canvas.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const sheet = new Image();
    sheet.src = "/design/projects.png";
    let stopped = false;
    function stop() {
      room.current?.dispose();
      room.current = null;
      setLive(false);
    }
    async function start() {
      if (reduced.matches) {
        stop();
        return;
      }
      try {
        const [{ createRoom }] = await Promise.all([
          import("./room"),
          sheet.decode(),
          document.fonts.load("900 86px Kanit"),
          document.fonts.load(
            '700 58px "Noto Sans SC Variable"',
            projects.map((p) => p.name).join(""),
          ),
        ]);
        if (stopped || reduced.matches || room.current) return;
        room.current = createRoom(el, sheet, projects);
        setLive(true);
      } catch {
        // The original Figma scenes remain interactive without a GPU.
        stop();
      }
    }
    void start();
    reduced.addEventListener("change", start);
    el.addEventListener("webglcontextlost", stop);
    return () => {
      stopped = true;
      reduced.removeEventListener("change", start);
      el.removeEventListener("webglcontextlost", stop);
      room.current?.dispose();
      room.current = null;
    };
  }, [projects]);
  useLayoutEffect(() => {
    room.current?.go(index, focus);
  }, [index, focus, live]);

  function move(e: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    if (!start) {
      if (room.current)
        e.currentTarget.style.cursor =
          room.current.pick(e.clientX, e.clientY) != null ? "pointer" : "grab";
      return;
    }
    const dx = e.clientX - start.x;
    if (
      !focus &&
      Math.abs(dx) > 8 &&
      Math.abs(dx) > Math.abs(e.clientY - start.y)
    )
      room.current?.drag(
        -dx / Math.min(420, e.currentTarget.clientWidth * 0.55),
      );
  }
  function release(e: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    if (!start || !e.isPrimary) return;
    drag.current = null;
    const dx = e.clientX - start.x,
      dy = e.clientY - start.y;
    if (Math.abs(dx) > 32 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
    else {
      if (Math.hypot(dx, dy) > 9) {
        room.current?.go(index, focus);
        return;
      }
      const hit =
        room.current?.pick(e.clientX, e.clientY, true) ??
        (e.target as HTMLElement).closest<HTMLElement>("[data-hit]")?.dataset
          .hit;
      if (hit != null) select(Number(hit));
    }
  }
  const scene = focus ? "focus" : "walk-" + project.artwork;
  // The static projection is arranged by artwork, independent of the API sort order.
  const slots = [0, 2, 1, 2].map(
    (offset) =>
      projects.find((p) => p.artwork === (project.artwork + offset) % 3)?.index,
  );
  return (
    <div
      className={s.space}
      onDragStart={(e) => e.preventDefault()}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0) return;
        drag.current = { x: e.clientX, y: e.clientY };
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
      }}
      onPointerMove={move}
      onPointerUp={release}
      onPointerCancel={() => {
        drag.current = null;
        room.current?.go(index, focus);
      }}
    >
      {!live && (
        <div className={s.still} data-focus={focus}>
          <picture>
            <source
              media="(orientation:portrait)"
              srcSet={"/design/projects/" + scene + "-mobile.png"}
            />
            <img
              alt=""
              draggable={false}
              src={"/design/projects/" + scene + ".png"}
            />
          </picture>
          {focus ? (
            <div data-hit={index}>
              <Artwork project={project} />
            </div>
          ) : (
            slots.map((n, i) => <div key={i} data-hit={n} />)
          )}
        </div>
      )}
      <canvas aria-hidden="true" ref={canvas} data-live={live} />
    </div>
  );
}
