// The homepage's 3D neural network, ported from the hand-tuned prototype.
// Highlighted neurons in the middle layer are projects; their HTML labels are
// positioned over the WebGL canvas every frame.

import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  ColorManagement,
  DoubleSide,
  Group,
  LinearSRGBColorSpace,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  RingGeometry,
  Scene,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  Vector3,
  WebGLRenderer,
} from "three";
import { iconSvg } from "@/components/Icon";
import type { Project } from "@/content/site";

export type NetworkOptions = {
  hero: HTMLElement;
  canvas: HTMLCanvasElement;
  labels: HTMLElement;
  fade: HTMLElement;
  projects: Project[];
  domains: readonly string[];
  reduce: boolean;
  contactHref: string;
  contactLabel: string;
  openLabel: string;
  onOpen: (id: string) => void;
};

type NodeT = {
  m: Mesh<SphereGeometry, MeshBasicMaterial>;
  gl: Sprite;
  li: number;
  i: number;
  k: number;
  pi: number;
  v: number;
  ring?: Mesh<RingGeometry, MeshBasicMaterial>;
};
type EdgeT = { a: NodeT; b: NodeT; li: number; w: number; ps: number[] };
type PartT = { i: number; e: EdgeT; k: number; dur: number };
type Zoom = {
  t: number;
  from: Vector3;
  to: Vector3;
  look: Vector3;
  id: string;
};
type Disposable = { dispose: () => void };

const ESC: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ESC[c] ?? c);

/** Builds the scene. Returns a cleanup function, or null if WebGL is unavailable. */
export function createNetwork(o: NetworkOptions): (() => void) | null {
  const {
    hero,
    canvas: cv,
    labels,
    fade,
    projects: P,
    domains: DOM,
    reduce,
  } = o;
  const H = {
    vis: true,
    mx: 0,
    my: 0,
    tx: 0,
    ty: 0,
    t: 0,
    focus: -1,
    zoom: null as Zoom | null,
    narrow: false,
    w: 0,
    h: 0,
  };
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas: cv, antialias: true });
  } catch {
    return null;
  }
  // Match the prototype's look (tuned on Three.js r128, before colour management):
  // colours are used as-is, without sRGB/linear conversion.
  ColorManagement.enabled = false;
  renderer.outputColorSpace = LinearSRGBColorSpace;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x0a0a0a);
  const scene = new Scene();
  const cam = new PerspectiveCamera(42, 1, 0.1, 300);
  const grp = new Group();
  scene.add(grp);
  const disposables: Disposable[] = [];
  const keep = <T extends Disposable>(x: T): T => (disposables.push(x), x);

  const gt = keep(
    (() => {
      const c = document.createElement("canvas");
      c.width = c.height = 64;
      const x = c.getContext("2d") as CanvasRenderingContext2D;
      const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(0.2, "rgba(255,255,255,.45)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = g;
      x.fillRect(0, 0, 64, 64);
      return new CanvasTexture(c);
    })(),
  );
  const glow = (col: number, s: number, op: number) => {
    const m = new Sprite(
      keep(
        new SpriteMaterial({
          map: gt,
          color: col,
          transparent: true,
          opacity: op,
          blending: AdditiveBlending,
          depthWrite: false,
        }),
      ),
    );
    m.scale.setScalar(s);
    return m;
  };
  const CO = new Color(0xff5a1f),
    TE = new Color(0xfff1e4),
    DIM = new Color(0x3d3a38),
    EDG = new Color(0x1a1817),
    tmp = new Color();
  const L = [5, 12, 22, 10, 1],
    GAP = 3.5,
    SLOTS = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20];
  const ng = keep(new SphereGeometry(0.13, 16, 12)),
    pg = keep(new SphereGeometry(0.3, 24, 16)),
    og = keep(new SphereGeometry(0.42, 24, 16));
  const ringGeo = keep(new RingGeometry(0.5, 0.54, 48));
  const lay: NodeT[][] = [],
    labs: { nd: NodeT; el: HTMLElement }[] = [];
  L.forEach((n, li) => {
    const x = (li - (L.length - 1) / 2) * GAP,
      R = n === 1 ? 0 : 0.9 + 0.24 * n,
      arr: NodeT[] = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + li * 0.4;
      const pi = li === 2 ? SLOTS.indexOf(i) : -1,
        out = li === L.length - 1;
      const m = new Mesh(
        pi >= 0 ? pg : out ? og : ng,
        keep(
          new MeshBasicMaterial({
            color: pi >= 0 || out ? 0xff5a1f : 0x3d3a38,
          }),
        ),
      );
      m.position.set(x, Math.cos(a) * R, Math.sin(a) * R * 0.85);
      grp.add(m);
      const gl = glow(0xff5a1f, pi >= 0 ? 2.4 : out ? 3 : 1.3, 0);
      m.add(gl);
      const nd: NodeT = { m, gl, li, i, k: Math.random(), pi, v: 0 };
      arr.push(nd);
      if (pi >= 0) {
        const ring = new Mesh(
          ringGeo,
          keep(
            new MeshBasicMaterial({
              color: 0xff5a1f,
              transparent: true,
              opacity: 0.7,
              side: DoubleSide,
              depthWrite: false,
            }),
          ),
        );
        scene.add(ring);
        nd.ring = ring;
      }
    }
    lay.push(arr);
  });
  const E: EdgeT[] = [];
  for (let li = 0; li < L.length - 1; li++)
    lay[li].forEach((a) =>
      lay[li + 1].forEach((b) =>
        E.push({ a, b, li, w: (Math.random() * 2 - 1) * 0.7, ps: [] }),
      ),
    );
  const edge = (a: NodeT, b: NodeT) => E.find((e) => e.a === a && e.b === b);
  P.forEach((p, pi) => {
    const pn = lay[2][SLOTS[pi]];
    const mark = (e: EdgeT | undefined) => {
      if (!e) return;
      e.ps.push(pi);
      e.w = 0.85 + Math.random() * 0.15;
    };
    p.dom.forEach((d) => {
      const h = lay[1][(d * 2 + pi) % 12];
      mark(edge(lay[0][d], h));
      mark(edge(h, pn));
    });
    [(pi * 3) % 10, (pi * 3 + 4) % 10].forEach((j) => {
      mark(edge(pn, lay[3][j]));
      mark(edge(lay[3][j], lay[4][0]));
    });
  });
  const pos = new Float32Array(E.length * 6),
    col = new Float32Array(E.length * 6);
  E.forEach((e, i) => {
    const p = e.a.m.position,
      q = e.b.m.position;
    pos.set([p.x, p.y, p.z, q.x, q.y, q.z], i * 6);
  });
  const lg = keep(new BufferGeometry());
  lg.setAttribute("position", new BufferAttribute(pos, 3));
  lg.setAttribute("color", new BufferAttribute(col, 3));
  grp.add(
    new LineSegments(
      lg,
      keep(
        new LineBasicMaterial({
          vertexColors: true,
          transparent: true,
          blending: AdditiveBlending,
          depthWrite: false,
        }),
      ),
    ),
  );

  // Signals travelling along the edges.
  const NP = 700,
    ppos = new Float32Array(NP * 3),
    pcol = new Float32Array(NP * 3),
    parts: PartT[] = [],
    free: number[] = [];
  for (let i = 0; i < NP; i++) {
    free.push(i);
    ppos[i * 3 + 1] = 999;
  }
  const pgeo = keep(new BufferGeometry());
  pgeo.setAttribute("position", new BufferAttribute(ppos, 3));
  pgeo.setAttribute("color", new BufferAttribute(pcol, 3));
  grp.add(
    new Points(
      pgeo,
      keep(
        new PointsMaterial({
          size: 0.32,
          map: gt,
          vertexColors: true,
          transparent: true,
          depthWrite: false,
          blending: AdditiveBlending,
        }),
      ),
    ),
  );
  const spawn = (e: EdgeT, dur: number) => {
    if (!free.length) return;
    const i = free.pop() as number;
    parts.push({ i, e, k: 0, dur: dur * (0.85 + Math.random() * 0.3) });
  };

  // Background dust.
  const ND = 1400,
    dp = new Float32Array(ND * 3);
  for (let i = 0; i < ND; i++) {
    dp[i * 3] = (Math.random() - 0.5) * 60;
    dp[i * 3 + 1] = (Math.random() - 0.5) * 36;
    dp[i * 3 + 2] = -8 - Math.random() * 30;
  }
  const dg = keep(new BufferGeometry());
  dg.setAttribute("position", new BufferAttribute(dp, 3));
  const dust = new Points(
    dg,
    keep(
      new PointsMaterial({
        size: 0.08,
        color: 0x8a7d74,
        transparent: true,
        opacity: 0.6,
        depthWrite: false,
      }),
    ),
  );
  scene.add(dust);

  // HTML labels over the canvas.
  const mkLab = (nd: NodeT, html: string, cls: string, tag?: string) => {
    const el = document.createElement(tag || "div");
    el.className = cls;
    el.innerHTML = html;
    labels.appendChild(el);
    labs.push({ nd, el });
    return el;
  };
  lay[0].forEach((nd, d) => {
    const el = mkLab(nd, esc(DOM[d]), "lab");
    el.dataset.dx = String(d);
  });
  const outEl = mkLab(lay[4][0], esc(o.contactLabel), "lab out", "a");
  (outEl as HTMLAnchorElement).href = o.contactHref;
  const pns: HTMLButtonElement[] = [];
  /** Each project label: position this frame, and width of its name. */
  const at: [number, number][] = P.map(() => [0, 0]);
  let wide: number[] = P.map(() => 0);
  P.forEach((p, pi) => {
    const b = mkLab(
      lay[2][SLOTS[pi]],
      `<span class="lg">${iconSvg(p.icon)}</span><span class="nm">${esc(p.short)}</span>`,
      "pn",
      "button",
    ) as HTMLButtonElement;
    b.type = "button";
    b.setAttribute("aria-label", `${o.openLabel} ${p.name}`);
    b.addEventListener("pointerenter", () => (H.focus = pi));
    b.addEventListener("pointerleave", () => {
      if (H.focus === pi) H.focus = -1;
    });
    b.addEventListener("focus", () => (H.focus = pi));
    b.addEventListener("blur", () => {
      if (H.focus === pi) H.focus = -1;
    });
    b.addEventListener("click", () => zoomTo(pi));
    pns.push(b);
  });

  const home = { p: new Vector3(), l: new Vector3() };
  const fit = () => {
    const w = cv.clientWidth,
      h = cv.clientHeight;
    if (!w) return;
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    H.narrow = w < 800;
    H.w = w;
    wide = pns.map((b) => (b.lastElementChild as HTMLElement).offsetWidth);
    H.h = h;
    if (H.narrow) {
      home.p.set(0, 0, w < 420 ? 41 : 35);
      grp.rotation.z = -Math.PI / 2;
      cam.setViewOffset(w, h, 0, h * 0.21, w, h);
    } else {
      home.p.set(0, 1.2, w < 1200 ? 22 : 20);
      grp.rotation.z = 0;
      cam.setViewOffset(w, h, -w * 0.25, -h * 0.02, w, h);
    }
    cam.updateProjectionMatrix();
    if (!H.zoom) {
      cam.position.copy(home.p);
      cam.lookAt(home.l);
    }
    if (reduce) drawHero();
  };
  const ro = new ResizeObserver(fit);
  ro.observe(cv);
  const onMove = (e: PointerEvent) => {
    const b = hero.getBoundingClientRect();
    H.tx = ((e.clientX - b.left) / b.width) * 2 - 1;
    H.ty = ((e.clientY - b.top) / b.height) * 2 - 1;
  };
  const onLeave = () => {
    H.tx = H.ty = 0;
  };
  hero.addEventListener("pointermove", onMove);
  hero.addEventListener("pointerleave", onLeave);
  const wp = new Vector3(),
    pr = new Vector3();
  function zoomTo(pi: number) {
    if (reduce) {
      o.onOpen(P[pi].id);
      return;
    }
    const nd = lay[2][SLOTS[pi]];
    nd.m.getWorldPosition(wp);
    const dir = cam.position.clone().sub(wp).normalize();
    H.zoom = {
      t: 0,
      from: cam.position.clone(),
      to: wp.clone().add(dir.multiplyScalar(1.6)),
      look: wp.clone(),
      id: P[pi].id,
    };
    H.focus = pi;
    fade.classList.add("on");
  }

  const WS = 1.05,
    CYC = L.length + 1.2;
  let lastF = -9,
    cyc = -1;
  const act = (ph: number, x: number) => Math.exp(-((ph - x) ** 2) * 2.4);
  function stepHero(dt: number) {
    H.t += dt;
    const t = H.t;
    H.mx += (H.tx - H.mx) * 0.05;
    H.my += (H.ty - H.my) * 0.05;
    const T = t * WS,
      c = Math.floor(T / CYC),
      ph = (T % CYC) - 0.4;
    if (c !== cyc) {
      cyc = c;
      lay.forEach((a) => a.forEach((n) => (n.k = 0.25 + Math.random() * 0.75)));
      lastF = -9;
    }
    const f = Math.floor(ph);
    if (f !== lastF && f >= 0 && f < L.length - 1) {
      lastF = f;
      E.forEach((e) => {
        if (e.li === f && Math.random() < e.a.k * Math.abs(e.w) * 0.55)
          spawn(e, 1 / WS);
      });
    }
    const fp = H.focus;
    if (fp >= 0 && Math.random() < dt * 28) {
      const pe = E.filter((e) => e.ps.includes(fp));
      spawn(pe[(Math.random() * pe.length) | 0], 0.7);
    }
    lay.forEach((arr, li) =>
      arr.forEach((n) => {
        let v = act(ph, li) * n.k;
        if (n.pi >= 0) v = Math.max(v, 0.35 + 0.15 * Math.sin(t * 2 + n.pi));
        if (li === 4) v = Math.max(v, 0.4);
        if (fp >= 0) {
          const on =
            n.pi === fp ||
            E.some((e) => e.ps.includes(fp) && (e.a === n || e.b === n));
          v = on ? Math.max(v, 0.9) : v * 0.35;
        }
        n.v = v;
        if (n.pi < 0 && li < 4)
          n.m.material.color.copy(DIM).lerp(fp >= 0 && v > 0.8 ? TE : CO, v);
        n.gl.material.opacity = v * 0.75;
        n.m.scale.setScalar(1 + v * 0.4);
        if (n.ring) {
          n.m.getWorldPosition(wp);
          n.ring.position.copy(wp);
          n.ring.quaternion.copy(cam.quaternion);
          const on = n.pi === fp;
          n.ring.material.color.copy(on ? TE : CO);
          n.ring.scale.setScalar(on ? 1.35 : 1 + 0.06 * Math.sin(t * 2 + n.pi));
        }
      }),
    );
    E.forEach((e, i) => {
      let v = act(ph, e.li + 0.5) * e.a.k * Math.abs(e.w) * 0.8;
      let cc = e.w > 0 ? CO : TE;
      if (fp >= 0) {
        if (e.ps.includes(fp)) {
          v = 0.75;
          cc = TE;
        } else v *= 0.25;
      }
      tmp.copy(EDG).lerp(cc, v);
      col.set([tmp.r, tmp.g, tmp.b, tmp.r, tmp.g, tmp.b], i * 6);
    });
    lg.attributes.color.needsUpdate = true;
    for (let j = parts.length - 1; j >= 0; j--) {
      const q = parts[j];
      q.k += dt / q.dur;
      const i = q.i;
      if (q.k >= 1) {
        ppos[i * 3 + 1] = 999;
        pcol.fill(0, i * 3, i * 3 + 3);
        free.push(i);
        parts.splice(j, 1);
        continue;
      }
      const a = q.e.a.m.position,
        b = q.e.b.m.position;
      ppos[i * 3] = a.x + (b.x - a.x) * q.k;
      ppos[i * 3 + 1] = a.y + (b.y - a.y) * q.k;
      ppos[i * 3 + 2] = a.z + (b.z - a.z) * q.k;
      const cc = fp >= 0 && q.e.ps.includes(fp) ? TE : q.e.w > 0 ? CO : TE,
        fa = Math.sin(Math.PI * q.k);
      pcol[i * 3] = cc.r * fa;
      pcol[i * 3 + 1] = cc.g * fa;
      pcol[i * 3 + 2] = cc.b * fa;
    }
    pgeo.attributes.position.needsUpdate = true;
    pgeo.attributes.color.needsUpdate = true;
    dust.rotation.y = t * 0.01;
    grp.rotation.y =
      (H.narrow ? 0.25 : -0.32) + Math.sin(t * 0.12) * 0.12 + H.mx * 0.35;
    grp.rotation.x = (H.narrow ? 0.7 : 0.08) + H.my * 0.18;
    if (H.zoom) {
      const z = H.zoom;
      z.t += dt / 0.85;
      const e = z.t < 1 ? 1 - (1 - z.t) ** 3 : 1;
      cam.position.lerpVectors(z.from, z.to, e);
      pr.copy(home.l).lerp(z.look, e);
      cam.lookAt(pr);
      if (z.t >= 1) {
        H.zoom = null;
        o.onOpen(z.id);
      }
    }
  }
  function drawHero() {
    renderer.render(scene, cam);
    labs.forEach(({ nd, el }) => {
      nd.m.getWorldPosition(pr);
      pr.project(cam);
      const x = (pr.x * 0.5 + 0.5) * H.w,
        y = (-pr.y * 0.5 + 0.5) * H.h;
      const dv = el.dataset.dx
        ? H.w >= 1300 ||
          (H.focus >= 0 && P[H.focus].dom.includes(+el.dataset.dx))
        : true;
      el.style.visibility = pr.z < 1 && !H.zoom && dv ? "visible" : "hidden";
      if (el.dataset.dx)
        el.style.transform = `translate(${x - 14}px,${y - 9}px) translateX(-100%)`;
      else if (el.classList.contains("out"))
        el.style.transform = `translate(${x + 24}px,${y - 10}px)`;
      else {
        el.style.transform = `translate(${x}px,${y}px)`;
        at[nd.pi] = [x, y];
      }
    });
    // A name goes right of its neuron, else left, else waits for hover.
    const kept: [number, number, number][] = [];
    const fits = (i: number, x: number, y: number) =>
      at.every(
        ([ox, oy], j) =>
          j === i ||
          Math.abs(y - oy) > 34 ||
          ox + 26 < x ||
          ox - 26 > x + wide[i],
      ) &&
      kept.every(
        ([kx, ky, kw]) =>
          Math.abs(y - ky) > 28 || kx + kw < x || kx > x + wide[i],
      );
    pns.forEach((b, i) => {
      b.classList.toggle("on", H.focus === i);
      const [x, y] = at[i];
      const right = fits(i, x + 30, y);
      const left = !right && fits(i, x - 30 - wide[i], y);
      b.classList.toggle("left", left);
      b.classList.toggle("back", !right && !left);
      if (right || left)
        kept.push([right ? x + 30 : x - 30 - wide[i], y, wide[i]]);
    });
  }

  // Everything above was created with raw colours; the other scenes need this on.
  ColorManagement.enabled = true;
  fit();
  const io = new IntersectionObserver((es) => {
    H.vis = es[0].isIntersecting;
  });
  io.observe(hero);
  let raf = 0;
  if (reduce) {
    stepHero(2.2);
    drawHero();
  } else {
    let last = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (H.vis) {
        stepHero(dt);
        drawHero();
      }
    };
    raf = requestAnimationFrame(loop);
  }

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    hero.removeEventListener("pointermove", onMove);
    hero.removeEventListener("pointerleave", onLeave);
    labels.replaceChildren();
    for (const d of disposables) d.dispose();
    renderer.dispose();
  };
}
