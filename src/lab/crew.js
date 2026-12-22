// The hero: nine robots, one per project, dancing in formation.
import { THREE, TAU, V, lerp, ramp, paint, metal, light, box, ball, rod, ring, group, studio } from './kit.js';
import { bot } from './bot.js';

const K = '#17110d', W = '#fff8ef', O = '#ff5a1f', Y = '#ffc21a';
// Same order as PROJECTS in content/site.ts. Each robot wears a hint of its project.
const LOOKS = [
  { body: W, accent: K, eye: '#ffb35c', head: 'box' },
  { body: Y, accent: K, eye: '#fff2c9', head: 'round', legs: 'wheel' },
  { body: K, accent: Y, dark: '#000000', eye: '#ffc21a', head: 'box' },
  { body: W, accent: K, eye: '#8dffb0', head: 'tv' },
  { body: K, accent: W, dark: '#000000', eye: '#ff8a4d', head: 'box' },
  { body: W, accent: Y, eye: '#ffc21a', head: 'dome' },
  { body: Y, accent: K, eye: '#ffffff', head: 'round', legs: 'hover' },
  { body: W, accent: K, eye: '#ffb35c', head: 'box' },
  { body: K, accent: Y, dark: '#000000', eye: '#ffffff', head: 'dome', legs: 'wheel' },
];
const props = [
  (h, x) => { const m = bot(h, { body: O, accent: K, eye: '#ffffff', scale: .3, y: .5 }); x.mini = m; },
  h => { const m = paint(K); const s = ball(.7, m, h, 0, .3, -.06); s.scale.set(.98, .72, 1.1); [-1, 0, 1].forEach(k => { const b = box(.09, .06, 1.2, .03, paint(W), h, k * .26, .8 - Math.abs(k) * .07, -.06); b.rotation.x = -.04; }); },
  h => { const m = paint('#e02b1d'); rod(.92, .07, m, h, 0, .5, .04); const d = ball(.68, m, h, 0, .52, 0); d.scale.set(1, .85, 1.05); box(.12, .3, 1.1, .05, m, h, 0, 1.03, 0); box(.36, .34, .08, .04, paint(Y), h, 0, .78, .66); },
  h => { const m = paint(K, { roughness: .3 }); rod(.62, .07, m, h, 0, .66, 0); rod(.4, .62, m, h, 0, .98, 0, .44); rod(.425, .12, paint(O), h, 0, .76, 0); },
  h => { const r = new THREE.Mesh(new THREE.ConeGeometry(1.08, .72, 4), paint('#ff8a3c')); r.rotation.y = Math.PI / 4; r.position.y = .86; r.castShadow = true; h.add(r); box(.24, .5, .24, .03, paint(W), h, .42, .98, -.2); },
  h => { box(.62, .4, .62, .07, paint(K), h, 0, .72, 0).rotation.y = .2; box(.48, .36, .48, .07, paint(W), h, .04, 1.1, 0).rotation.y = -.35; box(.34, .3, .34, .06, paint(Y), h, -.02, 1.43, 0).rotation.y = .5; },
  (h, x) => { const g = group(h, 0, .1, 0); ring(1.05, .035, paint(K), g).rotation.x = Math.PI / 2; [0, 1, 2].forEach(i => ball(.15, paint(i ? K : W), g, Math.cos(i * TAU / 3) * 1.05, 0, Math.sin(i * TAU / 3) * 1.05)); x.orbit = g; },
  (h, x, r) => { box(1.46, .2, 1, .08, paint(O), h, 0, .3, 0); r.hands.forEach(q => { const b = rod(.05, .62, metal('#cfd3d8'), q, 0, -.02, .12); b.rotation.z = Math.PI / 2; [-1, 1].forEach(s => { const p = rod(.2, .15, paint(K), q, s * .32, -.02, .12); p.rotation.z = Math.PI / 2; }); }); },
  (h, x) => { rod(.2, .1, paint(K), h, 0, .62, 0); x.beacon = light('#ff3b1f', 1.5); ball(.17, x.beacon, h, 0, .74, 0).castShadow = false; },
];
const S = .86;
/** One line when there is room, three tiers on a narrow screen. */
const spots = narrow => LOOKS.map((_, i) => narrow ? { x: (i % 3 - 1) * 1.72, y: (2 - (i / 3 | 0)) * 1.72, z: ((i / 3 | 0) - 2) * 1.7, s: .49 } : { x: (i - 4) * 1.4, y: 0, z: i % 2 ? -.55 : .35, s: S });

const crew = {
  id: 'crew', name: 'The crew', bg: O, cam: [0, 3, 20], look: [0, 3, 0], drift: 0, still: 1,
  frame(cam, w, h) {
    const a = w / h, narrow = a < 1; cam.fov = narrow ? 20 : 22;
    const vw = narrow ? 5.35 : Math.max(14.3, 6.6 * a), vh = vw / a, low = narrow ? -.55 : -.72;
    const d = vh / 2 / Math.tan(cam.fov * Math.PI / 360), y = low + vh / 2;
    const x = narrow ? 0 : .55; // room on the right for the assistant
    cam.position.set(x, y, d + .4); cam.lookAt(x, y, 0);
  },
  build(c) {
    const st = c.state, sun = studio(c, { sun: 3.1, fill: 1.25, sky: '#fff1e2', ground: '#b23a08', shadow: .3, size: 9, floor: null, from: [4, 9, 8] });
    sun.shadow.camera.top = 7;
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.ShadowMaterial({ opacity: .3 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; c.scene.add(fl);
    const step = paint(K), tiers = [1, 2].map(i => box(9, 1.72 * i, 1.7, .05, step, c.scene, 0, 1.72 * i / 2 - .02, -1.7 * i));
    const R = LOOKS.map((l, i) => { const r = bot(c.scene, { antenna: false, dark: '#1d1613', scale: S, ...l }), x = {}; props[i](r.head, x, r); return { r, x, i, up: 0, spin: 0 }; });
    let narrow = null, P = [];
    const p = V();
    const tick = (t, dt) => {
      const n = st.narrow; if (n !== narrow) { narrow = n; P = spots(n); tiers.forEach(m => { m.visible = n; }); R.forEach(({ r }, i) => { r.g.position.set(P[i].x, P[i].y, P[i].z); r.g.scale.setScalar(P[i].s); }); }
      // Two steps a second, four routines, handed down the line.
      const b = t * 1.9, part = Math.floor(b / 8) % 4;
      R.forEach(o => {
        const { r, x, i } = o, d = part === 3 ? i * .3 : part === 1 ? i % 2 : 0, s = Math.sin((b - d) * Math.PI), on = st.hover === i;
        o.up = lerp(o.up, on ? 1 : 0, 1 - Math.exp(-dt * 10)); o.spin = on ? Math.min(1, o.spin + dt * 1.6) : 0;
        let h;
        if (part === 0) h = [V(-1, 1.5 + s * .55, .35), V(1, 1.5 - s * .55, .35)];
        else if (part === 1) h = s > 0 ? [V(-.95, 2.3, .25), V(.6, 1, .5)] : [V(-.6, 1, .5), V(.95, 2.3, .25)];
        else if (part === 2) h = [V(-.4 + s * .3, 1.35, .85), V(.4 + s * .3, 1.35, .85)];
        else h = [V(-1, 1.4 + Math.max(0, s) * .95, .25), V(1, 1.4 + Math.max(0, s) * .95, .25)];
        const wave = V(1.05 + Math.sin(t * 11) * .22, 2.35, .35), cheer = V(-1.05, 2.2, .3); h[1].lerp(wave, o.up); h[0].lerp(cheer, o.up);
        o.hands ??= h; o.hands.forEach((q, k) => q.lerp(h[k], 1 - Math.exp(-dt * 14)));
        const hop = o.up * Math.abs(Math.sin(t * 7)) * .32;
        r.g.position.y = P[i].y + hop; r.g.rotation.y = -P[i].x * .035 + ramp(o.spin, 0, 1) * TAU;
        r.tick(t, { hands: o.hands, sway: s * .09, roll: -s * .06, yaw: lerp(s * .15 + st.look * .35, 0, o.up), happy: o.up, bob: -.1 + Math.abs(Math.cos((b - d) * Math.PI)) * .11, feet: [V(-.27, .1 + Math.max(0, s) * .16, .06), V(.27, .1 + Math.max(0, -s) * .16, .06)], spin: t * 3 });
        if (x.mini) x.mini.tick(t, { hands: [V(-1, 2.2 + s * .2, .2), V(1, 2.2 - s * .2, .2)], happy: s > 0 ? 1 : 0, bob: Math.abs(s) * .1 - .08 });
        if (x.orbit) { x.orbit.rotation.set(.22, t * 1.4, .12); }
        if (x.beacon) x.beacon.color.set('#ff3b1f').multiplyScalar(.7 + Math.max(0, Math.sin(t * 6)) * 1.4);
      });
    };
    // Tell the page where each robot stands: feet and head, in 0..1.
    tick.after = cam => {
      R.forEach((_, i) => { const q = st.at[i], z = P[i].z + .5; p.set(P[i].x, P[i].y, z).project(cam); q.x = p.x * .5 + .5; q.y = .5 - p.y * .5; p.set(P[i].x, P[i].y + 3.2 * P[i].s, z).project(cam); q.top = .5 - p.y * .5; });
      st.onFrame?.();
    };
    return tick;
  },
};
export default [crew];
