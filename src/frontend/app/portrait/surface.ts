// Living Portrait Hero, adapted from the project reference. UVs and displacements
// are normalized to the portrait, independent of the enlarged drawing surface.
export const OVER = 1.7,
  N = 72,
  M = N + 1,
  SPAN = OVER / N,
  ORIGIN = 0.5 - OVER / 2;
const WOBBLE = 2.3 * 2 * Math.PI,
  REACH = 0.085 / SPAN,
  C = REACH * WOBBLE,
  GAMMA = 2 * 0.14 * WOBBLE,
  NU = 0.2 * C;

export function createSurface(
  gl: WebGLRenderingContext,
  images: Map<string, HTMLImageElement>,
) {
  const VS = `attribute vec2 a, d; attribute float s; varying vec2 vUv; varying float vS;
      uniform vec2 lean; uniform float overS;
      void main(){ vUv = a; vS = s; vec2 p = a + d + lean; gl_Position = vec4(vec2(p.x-.5, .5-p.y)*2./overS, 0., 1.); }`;
  const FS = `precision highp float; varying vec2 vUv; varying float vS;
      uniform sampler2D faceA, faceB;
      uniform float fade;
      void main(){
        if(vUv.x<0.||vUv.y<0.||vUv.x>1.||vUv.y>1.){ gl_FragColor = vec4(0.); return; }
        vec4 c = mix(texture2D(faceA,vUv), texture2D(faceB,vUv), fade);
        if(c.a<.004){ gl_FragColor = vec4(0.); return; }
        gl_FragColor = vec4(c.rgb*vS, c.a);
      }`;
  const sh = (t: number, s: string) => {
    const o = gl.createShader(t)!;
    gl.shaderSource(o, s);
    gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS))
      throw new Error(gl.getShaderInfoLog(o) ?? "WebGL shader");
    return o;
  };
  const pr = gl.createProgram()!;
  for (const shader of [sh(gl.VERTEX_SHADER, VS), sh(gl.FRAGMENT_SHADER, FS)]) {
    gl.attachShader(pr, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS))
    throw new Error("WebGL program");
  gl.useProgram(pr);
  const U: Record<string, WebGLUniformLocation | null> = {
    over_: gl.getUniformLocation(pr, "overS"),
  };
  for (const n of ["lean", "faceA", "faceB", "fade"])
    U[n] = gl.getUniformLocation(pr, n);
  gl.uniform1f(U.over_, OVER);
  gl.uniform1i(U.faceA, 0);
  gl.uniform1i(U.faceB, 1);

  // ---- the sheet: a damped wave equation on the displacement of each node ----
  const count = M * M,
    ux = new Float32Array(count),
    uy = new Float32Array(count),
    vx = new Float32Array(count),
    vy = new Float32Array(count);
  const rest = new Float32Array(count * 2),
    dyn = new Float32Array(count * 3);
  const sx = new Float32Array(count),
    sy = new Float32Array(count);
  for (let j = 0, k = 0; j < M; j++)
    for (let i = 0; i < M; i++) {
      rest[k++] = ORIGIN + i * SPAN;
      rest[k++] = ORIGIN + j * SPAN;
    }
  const idx = new Uint16Array(N * N * 6);
  for (let j = 0, k = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const a = j * M + i,
        b = a + 1,
        c = a + M,
        d = c + 1;
      idx[k++] = a;
      idx[k++] = c;
      idx[k++] = b;
      idx[k++] = b;
      idx[k++] = c;
      idx[k++] = d;
    }
  const staticBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, staticBuf);
  gl.bufferData(gl.ARRAY_BUFFER, rest, gl.STATIC_DRAW);
  const aa = gl.getAttribLocation(pr, "a");
  gl.enableVertexAttribArray(aa);
  gl.vertexAttribPointer(aa, 2, gl.FLOAT, false, 0, 0);
  const dynBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf);
  gl.bufferData(gl.ARRAY_BUFFER, dyn, gl.DYNAMIC_DRAW);
  const ad = gl.getAttribLocation(pr, "d"),
    as = gl.getAttribLocation(pr, "s");
  gl.enableVertexAttribArray(ad);
  gl.vertexAttribPointer(ad, 2, gl.FLOAT, false, 12, 0);
  gl.enableVertexAttribArray(as);
  gl.vertexAttribPointer(as, 1, gl.FLOAT, false, 12, 8);
  const elementBuf = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, elementBuf);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  // a handful of skin: nodes near the point follow the hand, fully at the centre
  type Brush = {
    u: number;
    v: number;
    list: number[][];
    px: number;
    py: number;
  };
  let brush: Brush | null = null;
  function takeHold(u: number, v: number, radius = 0.22) {
    const list = [];
    for (let k = 0; k < count; k++) {
      const dx = rest[k * 2] + ux[k] - u,
        dy = rest[k * 2 + 1] + uy[k] - v,
        w = Math.exp(-(dx * dx + dy * dy) / (radius * radius));
      if (w > 0.02) list.push([k, w, ux[k], uy[k]]);
    }
    brush = { u, v, list, px: 0, py: 0 };
  }
  // The sheet must never fold over itself: overlapping triangles draw as a comb of cuts.
  // Every frame, whatever the physics did, each row and column is forced back into order
  // with a minimum gap between neighbours, so the picture can squash but never cross.
  const GAP = SPAN * 0.34,
    lineA = new Float32Array(M),
    lineB = new Float32Array(M),
    lineP = new Float32Array(M);
  function order(
    start: number,
    stride: number,
    field: Float32Array,
    base: Float32Array,
  ) {
    for (let i = 0; i < M; i++) {
      const k = start + i * stride;
      lineP[i] = base[k] + field[k];
    }
    lineA[0] = lineP[0];
    for (let i = 1; i < M; i++)
      lineA[i] = Math.max(lineP[i], lineA[i - 1] + GAP);
    lineB[N] = lineP[N];
    for (let i = N - 1; i >= 0; i--)
      lineB[i] = Math.min(lineP[i], lineB[i + 1] - GAP);
    for (let i = 0; i < M; i++) {
      const k = start + i * stride;
      field[k] = (lineA[i] + lineB[i]) / 2 - base[k];
    }
  }
  const restX = new Float32Array(count),
    restY = new Float32Array(count);
  for (let k = 0; k < count; k++) {
    restX[k] = rest[k * 2];
    restY[k] = rest[k * 2 + 1];
  }
  function untangle() {
    for (let pass = 0; pass < 2; pass++) {
      for (let j = 0; j < M; j++) order(j * M, 1, sx, restX);
      for (let i = 0; i < M; i++) order(i, M, sy, restY);
    }
  }

  const H = 1 / 240;
  let simLeft = 0;
  function step(dt: number) {
    const c2 = C * C,
      wo2 = WOBBLE * WOBBLE;
    for (let j = 1; j < N; j++)
      for (let i = 1; i < N; i++) {
        const k = j * M + i,
          l = k - 1,
          r = k + 1,
          t = k - M,
          b = k + M;
        const lx = ux[l] + ux[r] + ux[t] + ux[b] - 4 * ux[k],
          ly = uy[l] + uy[r] + uy[t] + uy[b] - 4 * uy[k];
        const lvx = vx[l] + vx[r] + vx[t] + vx[b] - 4 * vx[k],
          lvy = vy[l] + vy[r] + vy[t] + vy[b] - 4 * vy[k];
        vx[k] += (c2 * lx - wo2 * ux[k] - GAMMA * vx[k] + NU * lvx) * dt;
        vy[k] += (c2 * ly - wo2 * uy[k] - GAMMA * vy[k] + NU * lvy) * dt;
      }
    if (brush)
      for (const [k, w, u0, v0] of brush.list) {
        const K = 3000 * w,
          D = 90 * w;
        vx[k] += ((u0 + brush.px * w - ux[k]) * K - vx[k] * D) * dt;
        vy[k] += ((v0 + brush.py * w - uy[k]) * K - vy[k] * D) * dt;
      }
    for (let k = 0; k < count; k++) {
      ux[k] += vx[k] * dt;
      uy[k] += vy[k] * dt;
    }
  }
  // a shove from nowhere: sneezes, jolts, a fly landing
  function poke(u: number, v: number, dx: number, dy: number, radius = 0.09) {
    for (let k = 0; k < count; k++) {
      const ax = rest[k * 2] - u,
        ay = rest[k * 2 + 1] - v,
        w = Math.exp(-(ax * ax + ay * ay) / (radius * radius));
      vx[k] += dx * w;
      vy[k] += dy * w;
    }
  }

  // Keep only a small working set of GPU textures, particularly on phones.
  const textures = new Map<string, WebGLTexture>();
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  function texture(name: string) {
    const existing = textures.get(name);
    if (existing) {
      textures.delete(name);
      textures.set(name, existing);
      return existing;
    }
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      images.get(name)!,
    );
    for (const dim of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, dim, gl.CLAMP_TO_EDGE);
    for (const filter of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D, filter, gl.LINEAR);
    textures.set(name, t);
    if (textures.size > 8) {
      const key = textures.keys().next().value!;
      gl.deleteTexture(textures.get(key)!);
      textures.delete(key);
    }
    return t;
  }
  function draw(
    dt: number,
    faceA: string,
    faceB: string,
    fade: number,
    leanX: number,
    leanY: number,
  ) {
    // skin
    simLeft += dt;
    let steps = 0;
    while (simLeft >= H && steps < 9) {
      step(H);
      simLeft -= H;
      steps++;
    }
    if (steps === 9) simLeft = 0;
    for (let j = 0; j < M; j++)
      for (let i = 0; i < M; i++) {
        const k = j * M + i,
          edge = i === 0 || j === 0 || i === N || j === N;
        sx[k] = edge
          ? ux[k]
          : (ux[k] * 4 + ux[k - 1] + ux[k + 1] + ux[k - M] + ux[k + M]) / 8;
        sy[k] = edge
          ? uy[k]
          : (uy[k] * 4 + uy[k - 1] + uy[k + 1] + uy[k - M] + uy[k + M]) / 8;
      }
    untangle();
    for (let k = 0, o = 0; k < count; k++) {
      dyn[o++] = sx[k];
      dyn[o++] = sy[k];
      const r = k % M,
        c = (k / M) | 0;
      let sh = 1;
      if (r > 0 && r < N && c > 0 && c < N)
        sh = Math.max(
          0.86,
          Math.min(
            1.16,
            1 - (sx[k + 1] - sx[k - 1] + (sy[k + M] - sy[k - M])) * 1.8,
          ),
        );
      dyn[o++] = sh;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, dynBuf);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, dyn);

    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture(faceA));
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, texture(faceB));
    gl.uniform1f(U.fade, fade);
    gl.uniform2f(U.lean, leanX, leanY);
    gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
  }

  return {
    draw,
    poke,
    takeHold,
    get brush() {
      return brush;
    },
    release() {
      brush = null;
    },
    dispose() {
      for (const t of textures.values()) gl.deleteTexture(t);
      for (const buf of [staticBuf, dynBuf, elementBuf]) gl.deleteBuffer(buf);
      gl.deleteProgram(pr);
    },
  };
}
