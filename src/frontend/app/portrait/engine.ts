// Adapted from the supplied MotionSites Living Portrait Hero. Each pose
// is a complete, aligned image. Timings in the action table are milliseconds.
import { createSurface, OVER } from "./surface";
type Point = [number, number];
type Action = [
  pose: string,
  fade: number,
  duration: number,
  extra?: {
    jolt?: [number, number, number, number, number];
    lean?: Point;
    call?: (now: number) => void;
    wake?: number;
  },
];
const poses = [
  "rest",
  "closed",
  "half",
  "left",
  "right",
  "down",
  "up",
  "hearts",
  "grin",
  "pink",
  "blue",
  "blonde",
  "shock",
  "ouch",
  "scared",
  "winkl",
  "winkr",
  "cross",
  "kiss",
  "tongue",
  "puff",
  "laugh",
  "angry",
  "sneeze1",
  "sneeze2",
  "downleft",
  "upright",
  "downright",
  "scrunch",
  "raised",
  "yawn",
  "cry",
  "smug",
  "fish",
  "dizzy",
  "wind",
  "sse",
  "nnw",
  "ese",
  "ene",
  "wnw",
  "ssw",
  "wsw",
  "deadpan",
  "yawn1",
  "yawn2",
  "whistle1",
  "nne",
  "yawn4",
  "gum1",
  "gum2",
  "whistle2",
  "gum3",
  "gumpop",
  "stars",
  "snore",
  "shy",
  "sick",
];
const RING = [
  "e",
  "ene",
  "ne",
  "nne",
  "n",
  "nnw",
  "nw",
  "wnw",
  "w",
  "wsw",
  "sw",
  "ssw",
  "s",
  "sse",
  "se",
  "ese",
];
const EYEFILE: Record<string, string> = {
  e: "right",
  ene: "ene",
  ne: "upright",
  nne: "nne",
  n: "up",
  nnw: "nnw",
  nw: "wnw",
  wnw: "wnw",
  w: "left",
  wsw: "wsw",
  sw: "downleft",
  ssw: "ssw",
  s: "down",
  sse: "sse",
  se: "downright",
  ese: "ese",
  half: "half",
  closed: "closed",
};
const HAIRS = ["pink", "blue", "blonde"];

// ---- what she does ----
const SPOT: Record<string, Point> = {
  nose: [0.5, 0.54],
  brow: [0.5, 0.34],
  cheekR: [0.66, 0.57],
  cheekL: [0.34, 0.57],
  mouth: [0.505, 0.645],
};
// [picture or eye cell, crossfade ms, hold ms, extras]
const ACTS: Record<string, Action[] | "fly" | "tug" | "hair"> = {
  yawn: [
    ["yawn1", 140, 240],
    ["yawn2", 140, 200],
    ["yawn", 170, 900],
    ["yawn2", 150, 130],
    ["yawn4", 180, 700],
  ],
  whistle: [
    ["whistle1", 150, 700],
    ["whistle2", 100, 700],
    ["whistle1", 100, 620],
    ["whistle2", 100, 620],
  ],
  shifty: [
    ["eye:w", 60, 520],
    ["eye:e", 60, 600],
    ["eye:w", 60, 400],
    ["eye:rest", 60, 260],
  ],
  roll: [
    ["eye:w", 70, 200],
    ["eye:wnw", 50, 55],
    ["eye:nw", 50, 55],
    ["eye:nnw", 50, 60],
    ["eye:n", 50, 140],
    ["eye:nne", 50, 60],
    ["eye:ne", 50, 55],
    ["eye:ene", 50, 55],
    ["eye:e", 50, 240],
    ["eye:rest", 90, 200],
    ["deadpan", 120, 700],
  ],
  sneeze: [
    ["sneeze1", 130, 380],
    ["half", 90, 120],
    ["sneeze1", 90, 560],
    ["sneeze2", 50, 300, { jolt: [0.5, 0.6, 0, 1.5, 0.34], lean: [0, 0.03] }],
    ["dizzy", 110, 620],
    ["shy", 140, 650],
  ],
  gum: [
    ["gum1", 130, 800],
    ["gum2", 180, 460],
    ["gum3", 200, 760],
    ["gumpop", 40, 1300, { jolt: [0.5, 0.63, 0, -1.1, 0.3] }],
    ["deadpan", 200, 700],
    ["laugh", 130, 700],
  ],
  doze: [
    ["half", 450, 700, { lean: [0.006, 0.006] }],
    ["closed", 320, 500, { lean: [0.012, 0.012] }],
    ["half", 200, 340],
    ["closed", 400, 1100, { lean: [0.02, 0.02] }],
    ["snore", 260, 3400, { lean: [0.03, 0.03], wake: 1 }],
    ["shock", 50, 650, { jolt: [0.5, 0.5, 0, -0.9, 0.3] }],
  ],
  flirt: [
    ["smug", 130, 520],
    ["winkr", 80, 420],
    ["kiss", 120, 560],
    ["hearts", 120, 900],
    ["shy", 160, 620],
  ],
  cheeky: [
    ["winkl", 90, 340],
    ["tongue", 110, 900],
    ["grin", 120, 620],
  ],
  cross: [
    ["cross", 140, 800],
    ["fish", 130, 800],
    ["puff", 120, 700, { jolt: [0.5, 0.6, 0, -0.25, 0.3] }],
    ["laugh", 90, 800],
  ],
  sad: [
    ["raised", 140, 500],
    ["cry", 240, 1500],
    ["shy", 200, 520],
  ],
  wow: [
    ["stars", 130, 1000],
    ["grin", 140, 640],
  ],
  fly: "fly",
  tug: "tug",
  hair: "hair",
};
const ROTATION = [
  "yawn",
  "shifty",
  "gum",
  "fly",
  "flirt",
  "roll",
  "sneeze",
  "hair",
  "tug",
  "cross",
  "whistle",
  "doze",
  "cheeky",
  "wow",
  "sad",
];
// what each part of her answers to
const ZONES: Record<string, Record<string, string>> = {
  hover: { eyeL: "winkl", eyeR: "winkr", nose: "cross", mouth: "kiss" },
  tap: {
    brow: "angry",
    eyeL: "ouch",
    eyeR: "ouch",
    nose: "act:sneeze",
    mouth: "tongue",
    cheek: "puff",
    chin: "laugh",
  },
};
const zoneAt = (u: number, v: number) => {
  const a = (u - 0.505) / 0.225,
    b = (v - 0.485) / 0.33;
  if (a * a + b * b > 1 || v < 0.23) return "hair";
  if (v < 0.385) return "brow";
  if (Math.abs(v - 0.455) < 0.05 && u > 0.33 && u < 0.455) return "eyeL";
  if (Math.abs(v - 0.455) < 0.05 && u > 0.545 && u < 0.67) return "eyeR";
  if (Math.abs(u - 0.5) < 0.055 && v < 0.6) return "nose";
  if (v > 0.6 && v < 0.71 && Math.abs(u - 0.5) < 0.1) return "mouth";
  return v > 0.71 ? "chin" : "cheek";
};

export function startPortrait(wrap: HTMLButtonElement) {
  const canvas = wrap.querySelector("canvas")!;
  const fallback = wrap.querySelector("img")!;
  const fly = wrap.querySelector<SVGElement>("#faceFly")!;
  const hand = wrap.querySelector<SVGElement>("#faceHand")!;
  const gl = canvas.getContext("webgl", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: true,
  });
  if (!gl) return;
  const images = new Map<string, HTMLImageElement>();
  const surface = createSurface(gl, images);
  const { poke, takeHold } = surface;

  const abort = new AbortController();
  let raf = 0;
  function on<K extends keyof WindowEventMap>(
    target: Window | HTMLElement,
    type: K,
    handler: (event: WindowEventMap[K]) => void,
  ) {
    target.addEventListener(type, handler as EventListener, {
      signal: abort.signal,
    });
  }
  function hitMap(img: HTMLImageElement) {
    const a = document.createElement("canvas");
    a.width = a.height = 128;
    const ac = a.getContext("2d", { willReadFrequently: true })!;
    ac.drawImage(img, 0, 0, 128, 128);
    alphaMap = ac.getImageData(0, 0, 128, 128).data;
  }

  // state
  let alphaMap: Uint8ClampedArray | null = null,
    tStart = 0,
    last = performance.now();
  let pu = 0.5,
    pv = 0.5,
    onHead = false,
    zone: string | null = null,
    zoneSince = 0;
  let lastInput = -1e9,
    awake = false,
    pressed = false,
    downAt = 0,
    downU = 0,
    downV = 0,
    lastX = 0,
    lastY = 0,
    speed = 0,
    shake = 0;
  let moodFace: string | null = null,
    moodUntil = 0,
    pulls: number[] = [],
    lookAt: (() => number[]) | null = null;
  let act: Action[] | null = null,
    actI = 0,
    actT = 0,
    rotation: string[] = [],
    nextIdle = 30000;
  let faceA = "rest",
    faceB = "rest",
    fadeT = 0,
    fadeMs = 1;
  let logical = "rest",
    logicalMs = 70,
    eyeNow = "rest",
    eyeNowMs = 40;
  let nextBlink = 0,
    blinkStep = -1,
    blinkT = 0;
  let leanX = 0,
    leanY = 0,
    lvX = 0,
    lvY = 0,
    wantLean = [0, 0];
  let hairI = -1; // -1 is her own hair, then each colour in turn

  const fileOf = (cell: string) => (cell === "rest" ? "rest" : EYEFILE[cell]);
  const setFace = (n: string, ms: number) => {
    logical = n;
    logicalMs = ms;
  };
  const setEye = (cell: string, ms: number) => {
    if (images.has(fileOf(cell))) {
      eyeNow = cell;
      eyeNowMs = ms;
    }
  };
  // one picture on screen at a time, always
  function show(n: string, ms: number, now: number) {
    if (!images.has(n) || n === faceB) return;
    faceA = (now - fadeT) / fadeMs > 0.5 ? faceB : faceA;
    faceB = n;
    wrap.dataset.pose = n;
    fadeT = now;
    fadeMs = Math.min(70, Math.max(1, ms));
  }
  function compose(now: number) {
    if (logical !== "rest") show(logical, logicalMs, now);
    else if (hairI >= 0)
      show(HAIRS[hairI], 70, now); // no gaze pictures exist in colour, so she faces front
    else show(fileOf(eyeNow), eyeNowMs, now);
  }
  const ringFor = (dx: number, dy: number) =>
    RING[
      Math.round(
        ((Math.atan2(-dy, dx) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 8),
      ) % 16
    ];

  let triggered = false;
  function startAct(name: string, now: number, byTap = false) {
    endAct();
    triggered = byTap;
    const a = ACTS[name];
    if (a === "fly") act = flyAct();
    else if (a === "tug") act = tugAct();
    else if (a === "hair") act = hairAct();
    else act = a;
    actI = -1;
    actT = now;
    advance(now);
  }
  function endAct() {
    act = null;
    wantEyes = null;
    wantLean = [0, 0];
    handGrip = false;
    fly.style.opacity = "0";
    hand.style.opacity = "0";
    lookAt = null;
    if (handHeld) {
      hand.classList.remove("shut");
      handHeld = false;
      surface.release();
    }
  }
  function advance(now: number) {
    actI++;
    if (!act || actI >= act.length) {
      endAct();
      return;
    }
    const [show, fade, , x] = act[actI];
    actT = now;
    if (show.startsWith("eye:")) {
      setFace("rest", fade);
      setEye(show.slice(4), fade);
      wantEyes = show.slice(4);
    } else if (show === "half" || show === "closed") {
      setFace("rest", fade);
      setEye(show, fade);
      wantEyes = show;
    } else {
      wantEyes = null;
      setFace(show, fade);
    }
    if (x) {
      if (x.jolt) poke(...x.jolt);
      wantLean = x.lean || [0, 0];
      if (x.call) x.call(now);
    } else wantLean = [0, 0];
  }
  let wantEyes: string | null = null,
    handHeld = false,
    handFrom = [1.4, 0.9],
    handTo = [1.4, 0.9],
    flyFrom = [1.4, 0],
    flyTo = [1.4, 0],
    moveT = 0,
    moveMs = 1;
  const place = (el: SVGElement, u: number, v: number) => {
    el.style.left = (u - 0.5) * 100 + 50 + "%";
    el.style.top = (v - 0.5) * 100 + 50 + "%";
  };
  const moveHand = (u: number, v: number, ms: number) => (now: number) => {
    handFrom = handTo;
    handTo = [u, v];
    moveT = now;
    moveMs = ms;
  };
  const moveFly = (u: number, v: number, ms: number) => (now: number) => {
    flyFrom = flyTo;
    flyTo = [u, v];
    moveT = now;
    moveMs = ms;
  };

  function flyAct(): Action[] {
    flyTo = [1.35, 0.02];
    fly.style.opacity = "1";
    lookAt = () => flyPos;
    const hop = (u: number, v: number, ms: number): Action => [
      "rest",
      40,
      ms,
      { call: moveFly(u, v, ms * 0.9) },
    ];
    return [
      hop(0.92, 0.2, 620),
      hop(0.1, 0.32, 680),
      hop(0.9, 0.66, 640),
      hop(0.16, 0.62, 600),
      hop(...SPOT.nose, 520),
      ["cross", 110, 950, { jolt: [0.5, 0.54, 0, 0.28, 0.05] }],
      ["whistle1", 90, 340, { call: moveFly(0.5, 0.3, 280) }],
      ["deadpan", 110, 480, { call: moveFly(...SPOT.nose, 320) }],
      ["cross", 90, 560, { jolt: [0.5, 0.54, 0, 0.28, 0.05] }],
      ["whistle2", 90, 620, { call: moveFly(1.5, -0.35, 600) }],
      ["smug", 120, 600],
    ];
  }
  function tugAct(): Action[] {
    handTo = [1.3, 0.86];
    hand.style.opacity = "1";
    hand.classList.remove("shut");
    const g = (
      u: number,
      v: number,
      ms: number,
      face: string,
      grip: string | boolean,
    ): Action => [
      face,
      90,
      ms,
      {
        call: (now) => {
          moveHand(u, v, ms * 0.8)(now);
          handGrip = grip;
        },
      },
    ];
    return [
      g(...SPOT.cheekR, 760, "eye:se", false),
      g(...SPOT.cheekR, 240, "shock", "on"),
      g(0.95, 0.5, 620, "ouch", "pull"),
      g(0.86, 0.56, 240, "ouch", "pull"),
      g(0.98, 0.48, 240, "ouch", "pull"),
      g(0.9, 0.52, 260, "ouch", "pull"),
      g(1.4, 0.22, 1000, "dizzy", "off"),
      ["angry", 120, 620],
    ];
  }
  let handGrip: string | boolean = false;
  function hairAct(): Action[] {
    return [
      ["pink", 70, 950],
      ["blue", 70, 850],
      ["blonde", 70, 950],
      ["rest", 70, 200],
    ];
  }

  // ---- input ----
  const toUv = (x: number, y: number) => {
    const r = canvas.getBoundingClientRect();
    return [
      ((x - r.left) / r.width - 0.5) * OVER + 0.5,
      ((y - r.top) / r.height - 0.5) * OVER + 0.5,
    ];
  };
  const solid = (u: number, v: number) =>
    !!alphaMap &&
    u >= 0 &&
    v >= 0 &&
    u < 1 &&
    v < 1 &&
    alphaMap[(((v * 128) | 0) * 128 + ((u * 128) | 0)) * 4 + 3] > 40;
  let openingUntil = 0;
  function wake(now: number) {
    lastInput = now;
    if (!awake) {
      awake = true;
      nextBlink = now + 1600;
      openingUntil = now + 110;
    }
    nextIdle = 30000 + Math.random() * 15000;
  }

  on(window, "pointermove", (e) => {
    if (!e.isPrimary || (!visible && !pressed)) return;
    const now = performance.now();
    const dx = awake ? e.clientX - lastX : 0,
      dy = awake ? e.clientY - lastY : 0;
    lastX = e.clientX;
    lastY = e.clientY;
    [pu, pv] = toUv(e.clientX, e.clientY);
    speed += Math.hypot(dx, dy) * 0.004;
    wake(now);
    if (act && !triggered && !pressed && act !== ACTS.doze) endAct();
    else if (act === ACTS.doze) {
      actI = act.length - 2;
      advance(now);
    }
    onHead = solid(pu, pv);
    const z = onHead ? zoneAt(pu, pv) : null;
    if (z !== zone) {
      zone = z;
      zoneSince = now;
    }
    wrap.style.cursor = pressed ? "grabbing" : onHead ? "grab" : "";
    // a cursor on the skin rubs it along
    if (onHead && !pressed) poke(pu, pv, dx * 0.00035, dy * 0.00035, 0.07);
    if (pressed && surface.brush) {
      let px = pu - surface.brush.u,
        py = pv - surface.brush.v;
      const L = Math.hypot(px, py),
        lim = 0.24;
      if (L > 0) {
        const k = (lim * (1 - Math.exp(-L / lim))) / L;
        px *= k;
        py *= k;
      }
      surface.brush.px = px;
      surface.brush.py = py;
    }
  });
  on(wrap, "pointerdown", (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    const now = performance.now(),
      [u, v] = toUv(e.clientX, e.clientY);
    if (!solid(u, v)) return;
    wake(now);
    endAct();
    pressed = true;
    downAt = now;
    downU = u;
    downV = v;
    takeHold(u, v);
    moodFace = null;
    wrap.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  function release(e: PointerEvent) {
    if (!e.isPrimary || !surface.brush) return;
    if (!pressed) return;
    const now = performance.now(),
      L = Math.hypot(surface.brush.px, surface.brush.py),
      z = zoneAt(downU, downV),
      held = now - downAt;
    pressed = false;
    surface.release();
    wrap.style.cursor = onHead ? "grab" : "";
    pulls = pulls.filter((t) => now - t < 14000);
    if (e.pointerType === "touch") zone = null;
    if (e.type === "pointercancel") return;
    if (L < 0.03 && held < 380) {
      // a tap
      if (z === "hair") hairI = hairI + 1 >= HAIRS.length ? -1 : hairI + 1;
      else {
        const r = ZONES.tap[z];
        if (r.startsWith("act:")) startAct(r.slice(4), now, true);
        else {
          moodFace = r;
          moodUntil = now + 1100;
        }
        poke(downU, downV, 0, 0.5, 0.06);
      }
      return;
    }
    pulls.push(now);
    const n = pulls.length;
    moodFace =
      n >= 8
        ? "cry"
        : n >= 5
          ? "angry"
          : L > 0.22
            ? "dizzy"
            : L > 0.1
              ? "scrunch"
              : "deadpan";
    moodUntil = now + (n >= 5 ? 2600 : 700 + L * 2800);
  }
  on(window, "pointerup", release);
  on(window, "pointercancel", release);
  on(document.documentElement, "pointerleave", () => {
    zone = null;
  });
  document.querySelectorAll<HTMLElement>(".contact-btn").forEach((b) => {
    on(b, "pointerenter", () => {
      moodFace = "hearts";
      moodUntil = performance.now() + 1e7;
    });
    on(b, "pointerleave", () => {
      moodFace = "grin";
      moodUntil = performance.now() + 700;
    });
  });
  let lastScroll = scrollY,
    scrollUntil = 0;
  on(window, "scroll", () => {
    if (!visible) return;
    if (act && !triggered) endAct();
    zone = null;
    const n = performance.now();
    if (Math.abs(scrollY - lastScroll) > 2) {
      scrollUntil = n + 500;
      lastScroll = scrollY;
    }
    wake(n);
  });

  function frame(now: number) {
    if (abort.signal.aborted) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.04, (now - last) / 1000);
    last = now;
    if (!visible) return;
    const f = (r: number) => 1 - Math.exp(-dt * r);

    speed *= Math.exp(-dt * 6);
    shake += ((speed > 1.5 ? 1 : 0) - shake) * f(speed > 1.5 ? 1.2 : 0.9);

    // acts when the page goes quiet
    if (act) {
      if (now - actT > act[actI][2]) advance(now);
    } else if (
      !pressed &&
      tStart &&
      now - Math.max(lastInput, tStart) > nextIdle
    ) {
      if (!rotation.length) rotation = [...ROTATION];
      startAct(rotation.shift()!, now);
      lastInput = now;
      nextIdle = 30000 + Math.random() * 15000;
      if (!awake) wake(now);
    }

    // moving props
    const mk = Math.min(1, (now - moveT) / moveMs),
      me = mk * mk * (3 - 2 * mk);
    flyPos = [
      flyFrom[0] +
        (flyTo[0] - flyFrom[0]) * me +
        Math.sin(now * 0.02) * 0.012 * (1 - (mk >= 1 ? 0.85 : 0)),
      flyFrom[1] +
        (flyTo[1] - flyFrom[1]) * me +
        Math.cos(now * 0.027) * 0.012 * (1 - (mk >= 1 ? 0.85 : 0)),
    ];
    if (fly.style.opacity === "1") place(fly, flyPos[0], flyPos[1]);
    const hp = [
      handFrom[0] + (handTo[0] - handFrom[0]) * me,
      handFrom[1] + (handTo[1] - handFrom[1]) * me,
    ];
    if (hand.style.opacity === "1") place(hand, hp[0], hp[1]);
    if (handGrip === "on" && !handHeld) {
      takeHold(hp[0], hp[1], 0.22);
      handHeld = true;
      hand.classList.add("shut");
      handGrip = "pull";
    }
    if (handHeld && surface.brush) {
      surface.brush.px = hp[0] - surface.brush.u;
      surface.brush.py = hp[1] - surface.brush.v;
    }
    if (handGrip === "off" && handHeld) {
      handHeld = false;
      surface.release();
      hand.classList.remove("shut");
      handGrip = false;
    }

    // which picture
    let want: string | null = "rest";
    const pull = surface.brush
      ? Math.hypot(surface.brush.px, surface.brush.py)
      : 0;
    if (act) want = null;
    else if (pressed)
      want =
        pull > 0.19
          ? "scared"
          : pull > 0.1
            ? "ouch"
            : pull > 0.02 || zoneAt(downU, downV) !== "hair"
              ? "shock"
              : "rest";
    else if (moodFace && now < moodUntil) want = moodFace;
    else if (shake > 0.55) want = shake > 0.92 ? "sick" : "wind";
    else if (zone && now - zoneSince > 80 && ZONES.hover[zone])
      want = ZONES.hover[zone];
    if (want) setFace(want, want === "rest" ? 110 : 90);

    // eyes: only over the resting face, and they go shut when she is left alone
    const neutral = logical === "rest";
    if (neutral) {
      if (wantEyes) setEye(wantEyes, 60);
      else if (!awake) setEye("closed", 200);
      else if (now < openingUntil) setEye("half", 40);
      else if (blinkStep >= 0) {
        const s = ((now - blinkT) / 62) | 0;
        if (s !== blinkStep) {
          blinkStep = s;
          if (s === 0) setEye("half", 20);
          else if (s === 1) setEye("closed", 20);
          else if (s === 2) setEye("half", 20);
          else blinkStep = -1;
        }
      } else {
        let target;
        if (lookAt) {
          const p = lookAt();
          target = [p[0] - 0.5, p[1] - 0.46];
        } else if (now < scrollUntil) target = [0, 1];
        else target = [pu - 0.5, pv - 0.46];
        setEye(
          Math.hypot(target[0], target[1]) < 0.13
            ? "rest"
            : ringFor(target[0], target[1]),
          50,
        );
        if (now > nextBlink) {
          blinkStep = 0;
          blinkT = now;
          setEye("half", 20);
          nextBlink = now + 2200 + Math.random() * 3400;
        }
      }
    }

    compose(now);

    // the head leans toward the pull, the cursor, and whatever the act asks
    const tx =
      (pressed || handHeld
        ? surface.brush
          ? surface.brush.px * 0.16
          : 0
        : awake
          ? (pu - 0.5) * 0.012
          : 0) +
      wantLean[0] +
      Math.sin(now * 0.0009) * 0.0015;
    const ty =
      (pressed || handHeld
        ? surface.brush
          ? surface.brush.py * 0.16
          : 0
        : awake
          ? (pv - 0.46) * 0.008
          : 0) +
      wantLean[1] +
      Math.sin(now * 0.0013) * 0.0022;
    lvX += ((tx - leanX) * 70 - lvX * 8) * dt;
    lvY += ((ty - leanY) * 70 - lvY * 8) * dt;
    leanX += lvX * dt;
    leanY += lvY * dt;

    surface.draw(
      dt,
      faceA,
      faceB,
      Math.min(1, (now - fadeT) / fadeMs),
      leanX,
      leanY,
    );
    if (fallback.style.visibility !== "hidden")
      fallback.style.visibility = "hidden";
  }
  let flyPos = [1.4, 0],
    visible = true;
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) {
      zone = null;
      if (act) endAct();
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    } else if (tStart && !raf) {
      last = performance.now();
      lastInput = last;
      raf = requestAnimationFrame(frame);
    }
  });
  io.observe(wrap);
  const ro = new ResizeObserver(() => {
    const r = canvas.getBoundingClientRect();
    const scale = Math.min(
      devicePixelRatio || 1,
      2,
      2048 / Math.max(1, r.width),
    );
    canvas.width = Math.round(r.width * scale);
    canvas.height = Math.round(r.height * scale);
    gl.viewport(0, 0, canvas.width, canvas.height);
  });
  ro.observe(wrap);
  on(wrap, "click", (e) => {
    if (!e.detail) {
      endAct();
      moodFace = null;
      zone = null;
      wake(performance.now());
      hairI = hairI === 2 ? -1 : hairI + 1;
    }
  });
  on(window, "blur", () => {
    pressed = false;
    zone = null;
    surface.release();
    moodFace = null;
  });
  async function take(name: string) {
    const image = new Image();
    if (name !== "rest" && name !== "closed" && name !== "half")
      image.fetchPriority = "low";
    image.src = "/portrait/" + name + ".webp";
    try {
      await image.decode();
    } catch {
      return;
    }
    if (!abort.signal.aborted) images.set(name, image);
  }
  async function init() {
    await Promise.all(poses.slice(0, 3).map(take));
    const base = images.get("rest");
    if (abort.signal.aborted) return;
    if (!base) {
      wrap.disabled = true;
      return;
    }
    hitMap(base);
    faceA = faceB = images.has("closed") ? "closed" : "rest";
    wrap.dataset.pose = faceB;

    tStart = performance.now();
    if (visible) raf = requestAnimationFrame(frame);
    let index = 3;
    await Promise.all(
      Array.from({ length: 5 }, async () => {
        while (!abort.signal.aborted && index < poses.length)
          await take(poses[index++]);
      }),
    );
  }
  void init();
  return () => {
    abort.abort();
    cancelAnimationFrame(raf);
    io.disconnect();
    ro.disconnect();
    surface.dispose();
    images.clear();
    fallback.style.visibility = "";
    fly.style.opacity = hand.style.opacity = "0";
    delete wrap.dataset.pose;
  };
}
