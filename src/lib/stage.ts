// Runs any number of 3D scenes on one page with a single WebGL context.
// One hidden renderer draws each scene in turn; the result is copied into that
// scene's own 2D canvas, so scenes scroll, clip and stack like normal elements.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";

/** The page's black. Every scene is drawn on it. */
export const BLACK = "#0a0a0a";

// One grade for every scene: colours collapse to graphite and white, and only
// strong warm tones survive, as the site's orange.
THREE.ShaderChunk.tonemapping_pars_fragment =
  THREE.ShaderChunk.tonemapping_pars_fragment.replace(
    "vec3 CustomToneMapping( vec3 color ) { return color; }",
    `vec3 CustomToneMapping( vec3 color ) {
      color = max( color * toneMappingExposure, vec3( 0. ) );
      float mx = max( color.r, max( color.g, color.b ) );
      float mn = min( color.r, min( color.g, color.b ) );
      float sat = ( mx - mn ) / max( mx, 1e-4 );
      float warm = smoothstep( .7, .9, sat ) * step( color.g, color.r * 1.02 ) * smoothstep( -.12, .02, ( color.g - color.b ) / max( mx, 1e-4 ) );
      float l = dot( color, vec3( .2126, .7152, .0722 ) );
      l = l / ( 1. + .32 * l );
      vec3 grey = vec3( l, l * .985, l * .965 );
      vec3 orange = vec3( 1., .105, .014 ) * min( mx, 1.15 );
      return mix( grey, orange, warm );
    }`,
  );

type Tick = ((t: number, dt: number) => void) & {
  /** Optional: called once the camera is placed, before drawing. */
  after?(cam: THREE.PerspectiveCamera): void;
};
export type SceneDef = {
  id: string;
  bg: string;
  cam: number[];
  look: number[];
  drift?: number;
  bloom?: number;
  env?: number;
  still?: number;
  build(c: Record<string, unknown>): Tick;
  /** Optional: takes over camera framing. */
  frame?(cam: THREE.PerspectiveCamera, w: number, h: number): void;
};

// One chunk per file, so a page only downloads the scenes it shows.
const MODULES: Record<string, () => Promise<{ default: unknown }>> = {
  nets: () => import("@/lab/nets"),
  nets2: () => import("@/lab/nets2"),
  robots: () => import("@/lab/robots"),
  extras: () => import("@/lab/extras"),
  projects: () => import("@/lab/projects"),
  concepts: () => import("@/lab/concepts"),
  more: () => import("@/lab/more"),
  last: () => import("@/lab/last"),
  styles: () => import("@/lab/styles"),
  worlds: () => import("@/lab/worlds"),
};

type Live = {
  scene: THREE.Scene;
  tick: Tick;
  composer: EffectComposer | null;
  /** Point clouds, with the size each was designed at. */
  points: [THREE.PointsMaterial, number][];
  t: number;
  ready: boolean;
};
type Slot = {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  id: string;
  mod: string;
  transparent: boolean;
  extra?: Record<string, unknown>;
  still: boolean;
  orbit: boolean;
  onLive?: () => void;
  def: SceneDef | null;
  live: Live | null;
  near: boolean;
  shown: boolean;
  dead: boolean;
  drawn: boolean;
  failed: boolean;
  hover: boolean;
  dist: number;
  used: number;
  yaw: number;
  pitch: number;
  toYaw: number;
  toPitch: number;
};
export type SlotOptions = {
  id: string;
  mod: string;
  transparent?: boolean;
  /** Draw one frame only (reduced motion). */
  still?: boolean;
  /** Drag to turn the scene. */
  orbit?: boolean;
  extra?: Record<string, unknown>;
  onLive?: () => void;
};

const MAX_BUILT = 12;
const slots = new Set<Slot>();
const byCanvas = new Map<Element, Slot>();
let renderer: THREE.WebGLRenderer | null = null;
let broken = false;
let env: THREE.Texture;
let cam: THREE.PerspectiveCamera;
let raf = 0;
let last = 0;
let W = 0;
let H = 0;
let lastScroll = 0;
let building = false;
let coarse = false;
/** How many scenes may move at once; drops when frames get slow. */
let budget = 8;
let slow = 0;
let fast = 0;
let nearIO: IntersectionObserver;
let seenIO: IntersectionObserver;

const start = () => {
  if (renderer || broken) return !broken;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
  } catch {
    broken = true;
    return false;
  }
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.CustomToneMapping;
  renderer.setPixelRatio(1);
  renderer.setScissorTest(true);
  const pm = new THREE.PMREMGenerator(renderer);
  env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  pm.dispose();
  cam = new THREE.PerspectiveCamera(34, 1, 0.1, 80);
  coarse = window.matchMedia("(pointer: coarse)").matches;
  budget = coarse ? 2 : 8;
  nearIO = new IntersectionObserver(
    (es) => {
      for (const e of es) {
        const s = byCanvas.get(e.target);
        if (s) s.near = e.isIntersecting;
      }
    },
    { rootMargin: "50% 0px" },
  );
  seenIO = new IntersectionObserver((es) => {
    for (const e of es) {
      const s = byCanvas.get(e.target);
      if (s) s.shown = e.isIntersecting;
    }
  });
  window.addEventListener(
    "scroll",
    () => {
      lastScroll = performance.now();
    },
    { passive: true },
  );
  // If the GPU drops the context, stop: every canvas keeps its last picture.
  renderer.domElement.addEventListener("webglcontextlost", () => {
    broken = true;
    cancelAnimationFrame(raf);
    raf = 0;
  });
  return true;
};

const free = (s: Slot) => {
  if (!s.live) return;
  s.live.scene.traverse((o) => {
    if (o instanceof THREE.Mesh || o instanceof THREE.Points) {
      o.geometry?.dispose();
      for (const m of [o.material].flat()) {
        m?.map?.dispose();
        m?.dispose();
      }
    }
    if (o instanceof THREE.InstancedMesh) o.dispose();
    if (o instanceof THREE.DirectionalLight) o.shadow.map?.dispose();
  });
  s.live.composer?.dispose();
  s.live = null;
};

const build = async (s: Slot) => {
  if (!renderer) return;
  building = true;
  try {
    if (!s.def) {
      const list = (await MODULES[s.mod]()).default as SceneDef[];
      s.def = list.find((d) => d.id === s.id) ?? null;
      if (!s.def) throw new Error(`No scene ${s.id}`);
      await document.fonts?.ready;
    }
    if (s.dead) return;
    const def = s.def;
    const scene = new THREE.Scene();
    scene.environment = env;
    scene.environmentIntensity = (def.env ?? 0.35) * 0.6;
    if (!s.transparent) scene.background = new THREE.Color(BLACK);
    const live: Live = {
      scene,
      composer: null,
      points: [],
      t: 0,
      ready: false,
      tick: def.build({
        scene,
        cam,
        renderer,
        big: !coarse && s.canvas.clientWidth > 900,
        ...s.extra,
      }),
    };
    s.live = live;
    scene.traverse((o) => {
      // Labels and lights go through the same colour grade as everything else.
      if (o instanceof THREE.Mesh || o instanceof THREE.Line)
        for (const m of [o.material].flat()) m.toneMapped = true;
      if (
        o instanceof THREE.Points &&
        o.material instanceof THREE.PointsMaterial
      )
        live.points.push([o.material, o.material.size]);
    });
    if (def.bloom && !s.transparent) {
      const target = new THREE.WebGLRenderTarget(1, 1, {
        type: THREE.HalfFloatType,
        samples: coarse ? 0 : 4,
      });
      live.composer = new EffectComposer(renderer, target);
      live.composer.setPixelRatio(1);
      live.composer.addPass(new RenderPass(scene, cam));
      live.composer.addPass(
        new UnrealBloomPass(new THREE.Vector2(256, 256), def.bloom, 0.55, 1),
      );
      live.composer.addPass(new OutputPass());
    }
    // Start where the poster was taken, so the swap doesn't jump.
    const n = Math.round((def.still ?? 3) * 30);
    for (let i = 0; i < n; i++) {
      live.t += 1 / 30;
      live.tick(live.t, 1 / 30);
    }
    await renderer.compileAsync(scene, cam);
    live.ready = true;
    s.used = performance.now();
    if (s.dead) free(s);
  } catch (e) {
    console.warn("Scene failed", s.id, e);
    s.failed = true;
    free(s);
  } finally {
    building = false;
  }
};

const sph = new THREE.Spherical();
const off = new THREE.Vector3();
const look = new THREE.Vector3();

const draw = (s: Slot, dt: number) => {
  const { def, live, canvas } = s;
  if (!renderer || !def || !live) return;
  const cw = canvas.clientWidth;
  const ch = canvas.clientHeight;
  if (!cw || !ch) return;
  const dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 1.75);
  const w = Math.round(cw * dpr);
  const h = Math.round(ch * dpr);
  if (w > W || h > H) {
    W = Math.max(W, w);
    H = Math.max(H, h);
    renderer.setSize(W, H, false);
  }
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
    live.composer?.setSize(w, h);
  } else if (live.composer && !s.drawn) live.composer.setSize(w, h);

  live.t += dt;
  live.tick(live.t, dt);
  s.yaw += (s.toYaw - s.yaw) * 0.12;
  s.pitch += (s.toPitch - s.pitch) * 0.12;
  cam.aspect = w / h;
  cam.fov = 34;
  if (def.frame) def.frame(cam, cw, ch);
  else {
    look.fromArray(def.look);
    off.fromArray(def.cam).sub(look);
    sph.setFromVector3(off);
    sph.theta += s.yaw + Math.sin(live.t * 0.25) * (def.drift ?? 0.1);
    sph.phi = Math.max(0.15, Math.min(1.56, sph.phi + s.pitch));
    sph.radius *= cam.aspect < 1.5 ? Math.min(2.6, 1.5 / cam.aspect) : 1;
    cam.position.setFromSpherical(sph).add(look);
    cam.lookAt(look);
  }
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  live.tick.after?.(cam);
  // Three sizes points by the whole canvas, not by the part being drawn.
  for (const [m, size] of live.points) m.size = (size * h) / H;
  renderer.setViewport(0, 0, w, h);
  renderer.setScissor(0, 0, w, h);
  if (live.composer) live.composer.render(dt);
  else {
    renderer.setRenderTarget(null);
    renderer.render(live.scene, cam);
  }
  if (s.transparent) s.ctx.clearRect(0, 0, w, h);
  s.ctx.drawImage(renderer.domElement, 0, H - h, w, h, 0, 0, w, h);
  s.used = performance.now();
  if (!s.drawn) {
    s.drawn = true;
    s.onLive?.();
  }
};

const loop = (now: number) => {
  raf = requestAnimationFrame(loop);
  const gap = now - last;
  if (coarse && gap < 30) return;
  last = now;
  const dt = Math.min(gap / 1000, 0.05);
  if (gap > (coarse ? 55 : 30) && gap < 400) slow++;
  else fast++;
  if (slow + fast >= 50) {
    if (slow > 20 && budget > 1) budget--;
    else if (slow < 3 && budget < (coarse ? 2 : 8)) budget++;
    slow = fast = 0;
  }

  const mid = window.innerHeight / 2;
  const live: Slot[] = [];
  let next: Slot | null = null;
  let built = 0;
  let oldest: Slot | null = null;
  for (const s of slots) {
    if (s.live) {
      built++;
      if (!s.near && s.live.ready && (!oldest || s.used < oldest.used))
        oldest = s;
    }
    if (!s.near || s.failed) continue;
    const r = s.canvas.getBoundingClientRect();
    s.dist = s.orbit ? -2 : s.hover ? -1 : Math.abs(r.top + r.height / 2 - mid);
    if (s.live?.ready) {
      if (s.shown) live.push(s);
    } else if (!s.live && !(s.still && s.drawn)) {
      if (!next || s.dist < next.dist) next = s;
    }
  }
  if (oldest && built > MAX_BUILT) free(oldest);
  live.sort((a, b) => a.dist - b.dist);
  let used = 0;
  for (const s of live) {
    if (s.still) {
      if (!s.drawn) draw(s, 0);
    } else if (used < budget || !s.drawn) {
      draw(s, dt);
      used++;
    }
  }
  // Building takes a moment, so wait for a pause in scrolling.
  if (next && !building && now - lastScroll > 140) build(next);
};

export function mount(canvas: HTMLCanvasElement, o: SlotOptions) {
  const ctx = canvas.getContext("2d");
  if (!ctx || !start()) return null;
  const s: Slot = {
    canvas,
    ctx,
    id: o.id,
    mod: o.mod,
    transparent: !!o.transparent,
    extra: o.extra,
    still: !!o.still,
    orbit: !!o.orbit,
    onLive: o.onLive,
    def: null,
    live: null,
    near: false,
    shown: false,
    dead: false,
    drawn: false,
    failed: false,
    hover: false,
    dist: 0,
    used: 0,
    yaw: 0,
    pitch: 0,
    toYaw: 0,
    toPitch: 0,
  };
  slots.add(s);
  byCanvas.set(canvas, s);
  nearIO.observe(canvas);
  seenIO.observe(canvas);
  if (!raf && !broken) raf = requestAnimationFrame(loop);

  // Hovered scenes always run, and lean toward the pointer.
  const host = canvas.closest<HTMLElement>("[data-scene-host]") ?? canvas;
  let drag: { x: number; y: number; yaw: number; pitch: number } | null = null;
  const move = (e: PointerEvent) => {
    if (drag) {
      s.toYaw = drag.yaw - (e.clientX - drag.x) * 0.008;
      s.toPitch = Math.max(
        -0.6,
        Math.min(0.5, drag.pitch - (e.clientY - drag.y) * 0.005),
      );
      return;
    }
    if (o.orbit || e.pointerType === "touch") return;
    s.hover = true;
    const r = canvas.getBoundingClientRect();
    s.toYaw = -((e.clientX - r.left) / r.width - 0.5) * 0.5;
    s.toPitch = -((e.clientY - r.top) / r.height - 0.5) * 0.16;
  };
  const leave = () => {
    s.hover = false;
    if (!o.orbit) s.toYaw = s.toPitch = 0;
  };
  const down = (e: PointerEvent) => {
    if (!o.orbit) return;
    drag = { x: e.clientX, y: e.clientY, yaw: s.toYaw, pitch: s.toPitch };
    canvas.setPointerCapture(e.pointerId);
  };
  const up = () => {
    drag = null;
  };
  if (!o.still) {
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
  }
  return () => {
    s.dead = true;
    slots.delete(s);
    byCanvas.delete(canvas);
    nearIO.unobserve(canvas);
    seenIO.unobserve(canvas);
    host.removeEventListener("pointermove", move);
    host.removeEventListener("pointerleave", leave);
    canvas.removeEventListener("pointerdown", down);
    canvas.removeEventListener("pointerup", up);
    canvas.removeEventListener("pointercancel", up);
    // A scene still compiling frees itself when it finishes.
    if (s.live?.ready) free(s);
    if (!slots.size) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };
}
