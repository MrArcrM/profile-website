import * as T from "three";
import type { Project } from "./data";
type Paint = number | T.Texture;
type Context = CanvasRenderingContext2D;
export type Room = ReturnType<typeof createRoom>;

export function createRoom(
  canvas: HTMLCanvasElement,
  sheet: HTMLImageElement,
  projects: Project[],
) {
  const gl = new T.WebGLRenderer({ canvas, antialias: true });
  const mod = (n: number) =>
    ((n % projects.length) + projects.length) % projects.length;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(55, 1, 0.05, 55);
  scene.background = new T.Color(0x1d2028);
  scene.fog = new T.Fog(0x202431, 5, 18.75);
  // Dimensions in metres. Eighteen bays close the ring after six sets of the three projects.
  const R = 18,
    I = 12.6,
    H = 4.7,
    step = (2 * Math.PI) / 18,
    PW = 2.88,
    PH = 1.82,
    Y = 2.07,
    group = new T.Group();
  scene.add(group);
  const colors = ["#9ca7ff", "#ffb179", "#d38bff"];
  function tex(
    w: number,
    h: number,
    fn: (ctx: Context, w: number, h: number) => void,
  ) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d")!;
    fn(ctx, w, h);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }
  function grad(c: Context, w: number, h: number, stops: [number, string][]) {
    const g = c.createLinearGradient(0, 0, 0, h);
    for (const [d, k] of stops) g.addColorStop(d, k);
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  }
  function halo(
    c: Context,
    x: number,
    y: number,
    rx: number,
    ry: number,
    k: string,
  ) {
    c.save();
    c.translate(x, y);
    c.scale(rx, ry);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, k);
    g.addColorStop(0.45, k.slice(0, 7) + "30");
    g.addColorStop(1, k.slice(0, 7) + "00");
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }
  function noise(c: Context, w: number, h: number, n: number) {
    const img = c.getImageData(0, 0, w, h);
    let v = 35;
    for (let i = 0; i < img.data.length; i += 4) {
      v = (v * 16807) % 2147483647;
      const k = n * (v / 2147483647 - 0.5);
      for (let j = i; j < i + 3; j++) img.data[j] += k;
    }
    c.putImageData(img, 0, 0);
  }
  function mesh(
    parent: T.Group,
    geom: T.BufferGeometry,
    color: Paint,
    x = 0,
    y = 0,
    z = 0,
    props: T.MeshBasicMaterialParameters = {},
  ) {
    const params = color instanceof T.Texture ? { map: color } : { color };
    const o = new T.Mesh(
      geom,
      new T.MeshBasicMaterial({ ...params, side: T.DoubleSide, ...props }),
    );
    parent.add(o);
    o.position.set(x, y, z);
    return o;
  }
  // Bake the lamp falloff and floor reflections once, without a post-processing pass.
  const wall = tex(1024, 1024, (c, w, h) => {
    grad(c, w, h, [
      [0, "#101117"],
      [0.05, "#20222a"],
      [0.38, "#2c2d35"],
      [0.9, "#1e2026"],
      [0.98, "#111217"],
      [1, "#2b2b36"],
    ]);
    halo(c, 512, 330, 470, 470, "#d8e2ff64");
    halo(c, 512, 243, 292, 158, "#e5eeff86");
    c.fillStyle = "#ffffff0c";
    c.fillRect(1, 0, 2, h);
    c.fillStyle = "#0004";
    c.fillRect(0, 0, 1, h);
    noise(c, w, h, 10);
  });
  const floor = tex(1024, 1024, (c, w, h) => {
    grad(c, w, h, [
      [0, "#0c0d11"],
      [0.15, "#282a31"],
      [0.5, "#30333a"],
      [0.9, "#262932"],
      [1, "#13151a"],
    ]);
    halo(c, w / 2, 0, w * 0.49, h * 0.27, "#ddeaff52");
    halo(c, w / 2, h, w * 0.5, h * 0.32, "#e6efff56");
    noise(c, w, h, 12);
  });
  function cylinder(r: number, h: number, y: number, mat: Paint) {
    const geo = new T.CylinderGeometry(
      r,
      r,
      h,
      288,
      1,
      true,
      -Math.PI / 2 - step / 2,
      2 * Math.PI,
    );
    return mesh(group, geo, mat, 0, y);
  }
  wall.wrapS = T.RepeatWrapping;
  wall.repeat.x = 18;
  for (const r of [I, R]) {
    cylinder(r, H, H / 2, wall);
    const d = r === I ? 1 : -1;
    for (const [dy, thick, depth, col] of [
      [0.045, 0.09, 0.027, 0x101217],
      [0.105, 0.018, 0.03, 0xb6bed1],
      [0.122, 0.012, 0.03, 0x616c80],
      [4.32, 0.12, 0.05, 0x0b0c10],
      [4.25, 0.018, 0.052, 0x8590ab],
      [4.43, 0.025, 0.06, 0xe0e9fa],
    ])
      cylinder(r + d * depth, thick, dy, col);
  }
  function ring(a: number, b: number, y: number, mat: Paint) {
    const o = mesh(group, new T.RingGeometry(a, b, 288), mat, 0, y);
    o.rotation.x = -Math.PI / 2;
    return o;
  }
  const base = ring(I, R, 0, floor),
    uv = base.geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, (i % 289) / 288, i < 289 ? 0 : 1);
  floor.wrapS = T.RepeatWrapping;
  floor.repeat.x = 18;
  ring(I, R, H, 0x111217);
  for (const r of [I + 0.33, R - 0.33]) {
    ring(r - 0.05, r + 0.05, H - 0.016, 0x060709);
    ring(r - 0.02, r + 0.02, H - 0.024, 0xc8cfdc);
    ring(r - 0.06, r + 0.06, 0.003, 0x0f1014);
  }

  const exhibits: { g: T.Group; outer: boolean; s: number; tag: T.Mesh }[] = [];
  const hit: T.Mesh[] = [];
  const point = (r: number, a: number): [number, number, number] => [
    r * Math.cos(a),
    0,
    -r * Math.sin(a),
  ];
  function section(r: number, a: number, outer: boolean) {
    const g = new T.Group();
    group.add(g);
    g.position.set(...point(r, a));
    g.rotation.y = a + ((outer ? -1 : 1) * Math.PI) / 2;
    return g;
  }

  function makeExhibits() {
    const maps = projects.map((p) =>
      tex(768, 486, (c, w, h) =>
        c.drawImage(
          sheet,
          p.artwork === 1 ? 777 : 9,
          p.artwork === 2 ? 520 : 8,
          750,
          496,
          0,
          0,
          w,
          h,
        ),
      ),
    );
    const tags = projects.map((p, i) =>
      tex(1024, 128, (c) => {
        c.fillStyle = "#e8edf4";
        c.font = "900 86px Kanit, sans-serif";
        c.fillText("0" + (i + 1), 0, 90);
        c.font = 'bold 58px "Noto Sans SC Variable",sans-serif';
        c.fillText(p.name, 154, 86);
      }),
    );
    const halos = projects.map(({ artwork }) =>
      tex(512, 512, (c) => {
        halo(c, 256, 288, 256, 223, colors[artwork] + "5a");
        halo(c, 256, 220, 245, 210, "#dae2fa48");
      }),
    );
    const shadow = tex(512, 512, (c) => {
      c.shadowColor = "#000";
      c.shadowBlur = 22;
      c.fillStyle = "#000a";
      c.fillRect(66, 80, 380, 352);
    });
    const reflected = maps.map((t) =>
      tex(384, 256, (c) => {
        c.filter = "blur(15px)";
        c.globalAlpha = 0.48;
        c.drawImage(t.image, 10, 10, 364, 236);
        c.globalCompositeOperation = "destination-in";
        grad(c, 384, 256, [
          [0, "#fff0"],
          [0.3, "#fffc"],
          [1, "#fff0"],
        ]);
      }),
    );
    for (let s = -9; s < 9; s++)
      for (const outer of [true, false]) {
        const a = s * step + (outer ? 0 : 0.045),
          i = mod(s + (outer ? 0 : -1)),
          r = outer ? R - 0.13 : I + 0.055,
          sign = outer ? -1 : 1;
        const g = section(r, a, outer);
        const bent = (
          w: number,
          h: number,
          y: number,
          mat: Paint,
          z: number,
          opacity = 1,
        ) => {
          const geo = new T.PlaneGeometry(w, h, 50, 1),
            v = geo.attributes.position;
          for (let j = 0; j < v.count; j++) {
            const t = v.getX(j);
            v.setZ(j, -sign * (r - Math.sqrt(r * r - t * t)));
          }
          return mesh(g, geo, mat, 0, y, z, {
            transparent: true,
            depthWrite: false,
            opacity,
          });
        };
        bent(5.1, 4.45, Y + 0.21, halos[i], -0.032);
        bent(3.98, 2.91, Y - 0.07, shadow, -0.005, 0.85);
        const box = (
          w: number,
          h: number,
          d: number,
          z: number,
          col: number,
          y = Y,
        ) => mesh(g, new T.BoxGeometry(w, h, d), col, 0, y, z);
        box(PW + 0.155, PH + 0.155, 0.078, 0.042, 0x08090e);
        box(PW + 0.144, PH + 0.144, 0.026, 0.085, 0x9ba1ad);
        box(PW + 0.119, PH + 0.119, 0.021, 0.104, 0x1b1c22);
        box(PW + 0.012, PH + 0.012, 0.006, 0.119, 0x171923);
        const plane = mesh(
          g,
          new T.PlaneGeometry(PW, PH),
          maps[i],
          0,
          Y,
          0.124,
        );
        plane.userData = { i, outer, s };
        hit.push(plane);
        const tag = mesh(
          g,
          new T.PlaneGeometry(2.3, 0.2875),
          tags[i],
          -0.288,
          0.81,
          0.1,
          { transparent: true, depthWrite: false },
        );
        const mirror = mesh(
          g,
          new T.PlaneGeometry(PW + 1.2, PH + 1),
          reflected[i],
          0,
          -Y,
          0.126,
          { transparent: true, depthWrite: false },
        );
        mirror.scale.y = -1;
        box(1.35, 0.035, 0.17, 0.147, 0x101117, 3.52);
        box(1.32, 0.022, 0.022, 0.23, 0xeaf3ff, 3.494);
        exhibits.push({ g, outer, s, tag });
      }
    base.material.transparent = true;
    base.material.opacity = 0.6;
    base.renderOrder = 1;
  }
  makeExhibits();

  let width = 0,
    height = 0,
    focal = 0,
    turn = 0,
    focused = false;
  let frameId = 0;
  let inner = false;
  let picked: { turn: number; inner: boolean } | undefined;

  let pose: ReturnType<typeof target> | undefined;
  const ray = new T.Raycaster();

  function target(position: number, front: boolean) {
    if (!front)
      return {
        angle: 0.274 - position * step,
        radius: 15.34,
        eye: 1.84,
        yaw: -0.094,
      };
    // Keep the painting above the caption, scaling the projected width and height together.
    const size = Math.min(width * 0.81, height * 0.88);
    const distance = (focal * PW) / size;
    return {
      angle: -position * step - (inner ? step + 0.045 : 0),
      radius: inner ? I + 0.179 + distance : R - 0.254 - distance,
      eye: Y - ((width < height ? 0.06 : 0.085) * height * distance) / focal,
      yaw: inner ? -Math.PI / 2 : Math.PI / 2,
    };
  }
  function paint(v: ReturnType<typeof target>) {
    pose = v;
    group.rotation.y = v.angle;
    camera.position.set(v.radius, v.eye, 0);
    camera.rotation.y = -v.yaw;
    for (const e of exhibits) {
      e.tag.visible = !focused && (e.outer || width < height);
      e.g.visible = Math.cos(v.angle + e.s * step) > 0.16;
    }
    gl.render(scene, camera);
  }
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    cancelAnimationFrame(frameId);
    delete canvas.dataset.moving;
    focal = Math.min(
      height * 0.96,
      width * (width / height < 0.61 ? 0.6 : 0.565),
    );
    camera.fov = (2 * Math.atan(height / (2 * focal)) * 180) / Math.PI;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    gl.setPixelRatio(Math.min(2, window.devicePixelRatio));
    gl.setSize(width, height, false);
    if (pose) paint(target(turn, focused));
  }
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);

  function go(index: number, front: boolean) {
    cancelAnimationFrame(frameId);
    delete canvas.dataset.moving;
    const delta = mod(index - turn);
    turn += delta > projects.length / 2 ? delta - projects.length : delta;
    // Approach the physical print that was tapped, including repeats on the inner wall.
    if (front && picked && mod(picked.turn) === index) {
      turn = picked.turn;
      inner = picked.inner;
    } else if (!front) inner = false;
    picked = undefined;
    const duration = front !== focused ? 950 : 560;
    focused = front;
    const to = target(turn, front);
    if (!pose || (pose.angle === to.angle && pose.yaw === to.yaw)) {
      paint(to);
      return;
    }
    canvas.dataset.moving = "true";
    const from = pose,
      start = performance.now();
    function frame(now: number) {
      const t = Math.max(0, Math.min(1, (now - start) / duration));
      const mix = (a: number, b: number, power: number) =>
        b + (a - b) * (1 - t) ** power;
      paint({
        angle: mix(from.angle, to.angle, 4),
        radius: mix(from.radius, to.radius, 3),
        eye: mix(from.eye, to.eye, 3),
        yaw: mix(from.yaw, to.yaw, 2),
      });
      if (t < 1) frameId = requestAnimationFrame(frame);
      else delete canvas.dataset.moving;
    }
    frameId = requestAnimationFrame(frame);
  }

  function pick(x: number, y: number, select = false): number | undefined {
    const bounds = canvas.getBoundingClientRect();
    ray.setFromCamera(
      new T.Vector2(
        (2 * (x - bounds.left)) / width - 1,
        1 - (2 * (y - bounds.top)) / height,
      ),
      camera,
    );
    const first = ray.intersectObjects(hit, false)[0];
    if (!first || first.distance > 17.8) return;
    const { outer, s, i } = first.object.userData;
    // The inner wall occludes prints beyond its tangent.
    if (
      !outer &&
      Math.cos(s * step + group.rotation.y + 0.045) <
        I / camera.position.x - 0.012
    )
      return;
    if (select && !focused) {
      const bay = s + Math.round((turn - s) / 18) * 18;
      picked = { turn: outer ? bay : bay - 1, inner: !outer };
    }
    return i;
  }
  return {
    go,
    pick,
    drag(fraction: number) {
      cancelAnimationFrame(frameId);
      delete canvas.dataset.moving;
      paint(target(turn + Math.max(-1, Math.min(1, fraction)), false));
    },
    dispose() {
      cancelAnimationFrame(frameId);
      delete canvas.dataset.moving;
      observer.disconnect();
      const textures = new Set<T.Texture>();
      scene.traverse((obj) => {
        if (!(obj instanceof T.Mesh)) return;
        obj.geometry.dispose();
        if (obj.material.map) textures.add(obj.material.map);
        obj.material.dispose();
      });
      textures.forEach((t) => t.dispose());
      gl.dispose();
    },
  };
}
