// The assistant's 3D robot: one small transparent canvas, no assets.
// Feet at y = 0, about 3 units tall, facing +z. Loaded on demand.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

/** sign: attract mode. peek: looks over the chat's top edge. */
export type Mood = "sign" | "rest" | "peek" | "think" | "talk" | "happy";
export type Mascot = {
  mood(m: Mood): void;
  sign(text: string): void;
  dispose(): void;
};

type V3 = THREE.Vector3;
type Pose = {
  hands: [V3, V3];
  feet: [V3, V3];
  y: number;
  bob: number;
  turn: number;
  yaw: number;
  pitch: number;
  tilt: number;
  lean: number;
  toe: number;
  happy: number;
};

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ramp = (t: number, a: number, b: number) => {
  const x = clamp((t - a) / (b - a));
  return x * x * (3 - 2 * x);
};
/** 0 → 1 → 0 between a and b, with soft edges of length e. */
const during = (t: number, a: number, b: number, e = 0.35) =>
  ramp(t, a, a + e) * (1 - ramp(t, b - e, b));

/**
 * Hex to a linear colour, done by hand: the hero scene turns Three's global
 * colour management off, which would wash out every colour set the usual way.
 */
const tint = (hex: string) => {
  const c = new THREE.Color();
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  c.r = r;
  c.g = g;
  c.b = b;
  return c;
};

const CORAL = "#ff6b4a";
const TEAL = "#5fd3c4";

export function createMascot(
  canvas: HTMLCanvasElement,
  opts: { reduce: boolean; sign: string },
): Mascot | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
    });
  } catch {
    return null;
  }
  renderer.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  pm.dispose();
  scene.environment = env;
  scene.environmentIntensity = 0.4;
  const sun = new THREE.DirectionalLight(tint("#fff3e2"), 2.6);
  sun.position.set(4, 8, 7);
  scene.add(
    sun,
    new THREE.HemisphereLight(tint("#dbe9ff"), tint("#4a5668"), 1.2),
  );
  const cam = new THREE.PerspectiveCamera(22, 1, 0.1, 60);

  /* ---------- parts ---------- */
  const paint = (color: string, roughness = 0.42) =>
    new THREE.MeshPhysicalMaterial({
      color: tint(color),
      roughness,
      clearcoat: 0.5,
      clearcoatRoughness: 0.3,
    });
  const body = paint("#f3f5f8");
  const coral = paint(CORAL);
  const dark = paint("#161c25", 0.3);
  const steel = new THREE.MeshStandardMaterial({
    color: tint("#aeb6c4"),
    roughness: 0.28,
    metalness: 0.9,
  });
  const glow = new THREE.MeshBasicMaterial({ color: tint(TEAL) });

  const add = (
    parent: THREE.Object3D,
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    x = 0,
    y = 0,
    z = 0,
  ) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  const group = (parent: THREE.Object3D, x = 0, y = 0, z = 0) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  };
  const box = (w: number, h: number, d: number, r: number) =>
    new RoundedBoxGeometry(
      w,
      h,
      d,
      4,
      Math.min(r, w / 2.01, h / 2.01, d / 2.01),
    );
  const ball = (r: number) => new THREE.SphereGeometry(r, 24, 18);
  const rod = (r: number, h: number) => new THREE.CylinderGeometry(r, r, h, 24);
  const pill = (r: number, h: number) => new THREE.CapsuleGeometry(r, h, 6, 16);

  const bot = group(scene);
  const torso = group(bot, 0, 1.3, 0);
  add(torso, box(1.12, 1.02, 0.8, 0.24), body);
  add(torso, box(1, 0.16, 0.74, 0.07), coral, 0, -0.44, 0);
  add(torso, rod(0.11, 0.05), glow, 0, 0.1, 0.41).rotation.x = Math.PI / 2;
  add(torso, rod(0.15, 0.22), steel, 0, 0.56, 0);
  const head = group(torso, 0, 0.98, 0);
  add(head, box(1.42, 1, 0.96, 0.28), body);
  add(head, box(1.16, 0.66, 0.1, 0.05), dark, 0, 0, 0.46);
  for (const s of [-1, 1])
    add(head, rod(0.17, 0.14), coral, s * 0.76).rotation.z = Math.PI / 2;
  add(head, rod(0.03, 0.3), steel, 0, 0.63, 0);
  const tip = add(head, ball(0.09), glow, 0, 0.82, 0);
  const eyes = [-1, 1].map((s) => {
    const e = add(head, pill(0.1, 0.11), glow, s * 0.25, 0.03, 0.52);
    e.scale.z = 0.35;
    return e;
  });

  const UP = V(0, 1, 0);
  const d = V();
  const n = V();
  const span = (m: THREE.Mesh, a: V3, b: V3) => {
    d.subVectors(b, a);
    const l = d.length() || 1e-4;
    m.position.copy(a).addScaledVector(d, 0.5);
    m.scale.y = l;
    m.quaternion.setFromUnitVectors(UP, d.multiplyScalar(1 / l));
  };
  /** Two bones and three joints; pose() bends the middle joint toward `pole`. */
  const limb = (l1: number, l2: number, r: number, pole: V3) => {
    const a = add(bot, rod(r, 1), steel);
    const b = add(bot, rod(r * 0.85, 1), steel);
    const j = [1.35, 1.4, 1.2].map((k) => add(bot, ball(r * k), coral));
    const mid = V();
    const end = V();
    return {
      end,
      pose(from: V3, to: V3) {
        d.subVectors(to, from);
        const max = (l1 + l2) * 0.999;
        const L = clamp(d.length(), 0.01, max);
        d.normalize();
        end.copy(from).addScaledVector(d, L);
        const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L);
        const h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
        n.copy(pole).addScaledVector(d, -pole.dot(d)).normalize();
        mid.copy(from).addScaledVector(d, x).addScaledVector(n, h);
        span(a, from, mid);
        span(b, mid, end);
        j[0].position.copy(from);
        j[1].position.copy(mid);
        j[2].position.copy(end);
      },
    };
  };
  const arms = [-1, 1].map((s) => limb(0.52, 0.5, 0.1, V(s * 0.7, -0.5, -0.6)));
  const legs = [-1, 1].map(() => limb(0.4, 0.4, 0.12, V(0, 0, 1)));
  const hands = [0, 1].map(() => {
    const h = group(bot);
    add(h, ball(0.17), body);
    for (const k of [-1, 0, 1])
      add(h, pill(0.045, 0.11), dark, k * 0.085, -0.02, 0.16).rotation.x =
        Math.PI / 2;
    return h;
  });
  const feet = [0, 1].map(() => add(bot, box(0.4, 0.2, 0.62, 0.09), coral));

  // A soft disc instead of real shadows: cheap, and it works on transparency.
  const shade = document.createElement("canvas");
  shade.width = shade.height = 64;
  const sx = shade.getContext("2d");
  if (sx) {
    const g = sx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(0,0,0,.6)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    sx.fillStyle = g;
    sx.fillRect(0, 0, 64, 64);
  }
  const shadow = add(
    scene,
    new THREE.PlaneGeometry(2.6, 1.7),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(shade),
      transparent: true,
      depthWrite: false,
    }),
    0,
    0.005,
    0.1,
  );
  shadow.rotation.x = -Math.PI / 2;

  /* ---------- the sign ---------- */
  const SW = 2.5;
  const SH = 1.2;
  const board = document.createElement("canvas");
  board.width = 640;
  board.height = Math.round((640 * SH) / SW);
  const tex = new THREE.CanvasTexture(board);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const sign = group(scene);
  add(sign, box(SW + 0.14, SH + 0.14, 0.1, 0.09), coral);
  add(
    sign,
    new THREE.PlaneGeometry(SW, SH),
    new THREE.MeshBasicMaterial({ map: tex }),
    0,
    0,
    0.056,
  );
  let words = opts.sign;
  let nextWords = words;
  let flip = 1; // 0 → 1 while the sign turns over to new words
  const drawSign = () => {
    const x = board.getContext("2d");
    if (!x) return;
    const font = getComputedStyle(document.documentElement)
      .getPropertyValue("--font-grotesk")
      .trim();
    x.fillStyle = "#fffaf3";
    x.fillRect(0, 0, board.width, board.height);
    x.fillStyle = "#14191f";
    x.textAlign = "center";
    x.textBaseline = "middle";
    let size = 118;
    let lines: string[] = [];
    for (; size > 40; size -= 4) {
      x.font = `600 ${size}px ${font ? `${font}, ` : ""}sans-serif`;
      lines = [];
      let line = "";
      for (const w of words.split(" ")) {
        const t = line ? `${line} ${w}` : w;
        if (line && x.measureText(t).width > 570) {
          lines.push(line);
          line = w;
        } else line = t;
      }
      lines.push(line);
      if (
        lines.length * size * 1.08 < 270 &&
        lines.every((l) => x.measureText(l).width <= 570)
      )
        break;
    }
    lines.forEach((l, i) => {
      x.fillText(
        l,
        board.width / 2,
        board.height / 2 + (i - (lines.length - 1) / 2) * size * 1.08 + 4,
      );
    });
    tex.needsUpdate = true;
  };
  drawSign();

  /* ---------- a laptop for the quiet moments, dots for thinking ---------- */
  const laptop = group(bot, 0, 0.62, 0.98);
  const shell = paint("#4a586c");
  add(laptop, box(0.95, 0.05, 0.62, 0.02), shell);
  const lid = group(laptop, 0, 0.02, 0.3);
  lid.rotation.x = 0.35;
  add(lid, box(0.95, 0.64, 0.04, 0.02), shell, 0, 0.33, 0);
  add(lid, ball(0.07), coral, 0, 0.33, 0.03).scale.z = 0.3;
  const dots = [0, 1, 2].map((i) =>
    add(scene, ball(0.09 + i * 0.03), glow, 0.8 + i * 0.27, 3.0 + i * 0.2, 0.3),
  );

  /* ---------- poses ---------- */
  const rest = (): Pose => ({
    hands: [V(-0.86, 0.78, 0.2), V(0.86, 0.78, 0.2)],
    feet: [V(-0.27, 0.1, 0.06), V(0.27, 0.1, 0.06)],
    y: 0,
    bob: 0,
    turn: 0,
    yaw: 0,
    pitch: 0,
    tilt: 0,
    lean: 0,
    toe: 0,
    happy: 0,
  });
  let mood: Mood = "sign";
  let since = 0; // seconds in this mood
  let signUp = 1; // how present the sign is, 0..1
  let lapUp = 0;
  let dotUp = 0;
  const signAt = V(0, 1.12, 1);
  const look = { x: 0, y: 0 };
  const cur = rest();

  const LOOP = 17;
  const target = (t: number): Pose => {
    const p = rest();
    p.bob = Math.sin(t * 2.2) * 0.025;
    if (mood === "sign") {
      // One loop: hold, lift and bounce, wave, lean out and look, small dance.
      const u = opts.reduce ? 0 : since % LOOP;
      const lift = during(u, 3, 6.2, 0.45);
      const wave = during(u, 8, 10.6, 0.4);
      const peer = during(u, 12.2, 14.2, 0.4);
      const dance = during(u, 14.8, 16.8, 0.3);
      const hop = lift * Math.abs(Math.sin((u - 3) * 5.2)) * 0.22;
      p.y = hop + dance * Math.abs(Math.sin(u * 8)) * 0.08;
      signAt.set(
        wave * -0.35 + peer * 0.2,
        1.12 + lift * 1.95 + p.bob + p.y,
        1 - lift * 0.55,
      );
      sign.rotation.z =
        Math.sin(t * 1.4) * 0.025 +
        lift * Math.sin(u * 5.2) * 0.07 +
        wave * 0.16 +
        dance * Math.sin(u * 8) * 0.12;
      const hy = 1.3 + p.bob + lift * 1.2;
      p.hands = [
        V(-1.02 + lift * 0.2, hy, 0.72 - lift * 0.4),
        V(1.02 - lift * 0.2, hy, 0.72 - lift * 0.4),
      ];
      p.hands[1].lerp(V(1.05 + Math.sin(t * 9) * 0.2, 2.3, 0.35), wave);
      p.tilt = wave * 0.12 + peer * -0.22 + dance * Math.sin(u * 8) * 0.12;
      p.happy = Math.max(lift, wave, dance);
      p.turn = peer * -0.25 + dance * Math.sin(u * 4) * 0.2;
      if (lift > 0.1 && hop > 0.08) p.toe = 0.3;
    } else if (mood === "rest") {
      // Sits down with a laptop, glances up now and then.
      const glance = during(since % 9, 6, 7.8, 0.3);
      p.bob = -0.63 + Math.sin(t * 2) * 0.012;
      p.feet = [V(-0.42, 0.12, 1.05), V(0.42, 0.12, 1.05)];
      p.toe = -0.5;
      const type = 1 - glance;
      p.hands = [
        V(-0.2, 0.72 + Math.abs(Math.sin(t * 13)) * 0.05 * type, 0.86),
        V(0.2, 0.72 + Math.abs(Math.cos(t * 12)) * 0.05 * type, 0.86),
      ];
      p.pitch = 0.26 * type;
      p.lean = 0.08;
      p.turn = -0.35;
    } else {
      // Behind the chat panel's top edge, which hides everything below ~1.55.
      const edge = 1.62;
      p.hands = [V(-0.86, edge, 0.62), V(0.86, edge, 0.62)];
      if (mood === "think") {
        p.hands[1] = V(0.36, 1.78, 0.78);
        p.tilt = -0.16;
        p.yaw = -0.2;
        p.pitch = -0.1;
      } else if (mood === "talk") {
        p.hands[1] = V(1.02, 1.95 + Math.sin(t * 5) * 0.12, 0.6);
        p.tilt = Math.sin(t * 2.6) * 0.06;
        p.pitch = Math.sin(t * 6) * 0.04;
      } else if (mood === "happy") {
        p.y = Math.abs(Math.sin(since * 6)) * 0.14;
        p.hands = [V(-1, 2.3, 0.2), V(1, 2.3, 0.2)];
        p.happy = 1;
      }
    }
    return p;
  };

  const sh = V();
  const to = V();
  const apply = (p: Pose, t: number, k: number) => {
    const mix = (a: number, b: number) => a + (b - a) * k;
    cur.y = mix(cur.y, p.y);
    cur.bob = mix(cur.bob, p.bob);
    cur.turn = mix(cur.turn, p.turn);
    cur.yaw = mix(cur.yaw, p.yaw + look.x);
    cur.pitch = mix(cur.pitch, p.pitch + look.y);
    cur.tilt = mix(cur.tilt, p.tilt);
    cur.lean = mix(cur.lean, p.lean);
    cur.toe = mix(cur.toe, p.toe);
    cur.happy = mix(cur.happy, p.happy);
    bot.position.y = cur.y;
    bot.rotation.y = cur.turn;
    torso.position.set(0, 1.3 + cur.bob, 0);
    torso.rotation.x = cur.lean;
    torso.updateMatrix();
    head.rotation.set(cur.pitch, cur.yaw, cur.tilt);
    const blink = (t * 0.31) % 1 > 0.965 ? 0.12 : 1;
    for (const e of eyes) e.scale.y = blink + (0.4 - blink) * cur.happy;
    [-1, 1].forEach((s, i) => {
      cur.hands[i].lerp(p.hands[i], k);
      cur.feet[i].lerp(p.feet[i], k);
      sh.set(s * 0.64, 0.28, 0).applyMatrix4(torso.matrix);
      arms[i].pose(sh, cur.hands[i]);
      hands[i].position.copy(arms[i].end);
      sh.set(s * 0.27, -0.5, 0).applyMatrix4(torso.matrix);
      const f = cur.feet[i];
      legs[i].pose(sh, to.set(f.x, f.y + 0.14, f.z - 0.06));
      feet[i].position.set(f.x, f.y, f.z + 0.04);
      feet[i].rotation.x = cur.toe;
    });

    signUp = mix(signUp, mood === "sign" ? 1 : 0);
    sign.visible = signUp > 0.02;
    sign.scale.setScalar(Math.max(0.001, signUp));
    sign.position.lerp(signAt, k);
    lapUp = mix(lapUp, mood === "rest" ? 1 : 0);
    laptop.visible = lapUp > 0.02;
    laptop.scale.setScalar(Math.max(0.001, lapUp));
    dotUp = mix(dotUp, mood === "think" ? 1 : 0);
    dots.forEach((o, i) => {
      o.visible = dotUp > 0.02;
      const pulse = opts.reduce ? 1 : 0.75 + 0.35 * Math.sin(t * 5 - i * 0.9);
      o.scale.setScalar(Math.max(0.001, dotUp * pulse));
    });
    tip.scale.setScalar(
      mood === "think" && !opts.reduce ? 1.1 + Math.sin(t * 8) * 0.3 : 1,
    );
    shadow.scale.setScalar(1 - cur.y * 0.6);
  };

  /* ---------- framing ---------- */
  let peeking = false;
  const frame = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    // Peeking: the canvas bottom is the chat's top edge, at y = 1.55.
    const lo = peeking ? 1.55 : -0.1;
    const hi = peeking ? 3.55 : 4.1;
    const mid = (lo + hi) / 2;
    const tan = Math.tan((cam.fov * Math.PI) / 360);
    const dist = Math.max((hi - lo) / 2, 1.5 / cam.aspect) / tan + 0.9;
    cam.position.set(0, mid + (peeking ? 0 : 0.5), dist);
    cam.lookAt(0, mid, 0);
    cam.updateProjectionMatrix();
  };

  /* ---------- loop ---------- */
  let raf = 0;
  let last = 0;
  let time = 0;
  let onScreen = true;
  const step = (dt: number, k: number) => {
    time += dt;
    since += dt;
    apply(target(time), time, k);
    if (flip < 1) {
      const before = flip;
      flip = Math.min(1, flip + (opts.reduce ? 1 : dt * 2.2));
      if (before < 0.5 && flip >= 0.5) {
        words = nextWords;
        drawSign();
      }
      sign.rotation.y = flip < 0.5 ? flip * Math.PI : (flip - 1) * Math.PI;
    }
    shadow.visible = !peeking;
    renderer.render(scene, cam);
  };
  /** One settled frame, for reduced motion. */
  const still = () => step(0, 1);
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    // 30 fps is plenty for a small character and halves the work.
    if (now - last < 31) return;
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    step(dt, 1 - Math.exp(-dt * 9));
  };
  const run = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    if (opts.reduce) still();
    else if (!document.hidden && onScreen) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  };

  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    look.x = clamp((e.clientX - r.left - r.width / 2) / 700, -0.6, 0.6);
    look.y = clamp((e.clientY - r.top - r.height / 3) / 1100, -0.3, 0.25);
  };
  const ro = new ResizeObserver(() => {
    frame();
    if (opts.reduce) still();
  });
  ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting;
    run();
  });
  io.observe(canvas);
  document.addEventListener("visibilitychange", run);
  if (!opts.reduce)
    window.addEventListener("pointermove", onMove, { passive: true });
  // Web fonts can land after the first drawing.
  document.fonts?.ready.then(() => {
    drawSign();
    if (opts.reduce) still();
  });

  frame();
  apply(target(0), 0, 1);
  run();

  return {
    mood(m) {
      if (m === mood) return;
      const was = peeking;
      mood = m;
      since = 0;
      peeking = m !== "sign" && m !== "rest";
      if (was !== peeking) {
        frame();
        cur.y = peeking ? -1.4 : 0; // pops up from behind the edge
        signUp = 0;
        signAt.set(0, 1.12, 1);
        sign.position.copy(signAt);
        apply(target(time), time, 0.2);
      }
      if (opts.reduce) still();
    },
    sign(text) {
      if (text === nextWords) return;
      nextWords = text;
      if (flip >= 0.5) flip = 0;
      if (opts.reduce) still();
    },
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", run);
      window.removeEventListener("pointermove", onMove);
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          for (const m of [o.material].flat()) {
            m.map?.dispose();
            m.dispose();
          }
        }
      });
      env.dispose();
      renderer.dispose();
    },
  };
}
