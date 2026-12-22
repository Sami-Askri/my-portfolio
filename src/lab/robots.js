// Five agents at work.
import { THREE, TAU, V, clamp, lerp, ease, ramp, rng, paint, metal, glass, light, setLight, mesh, box, ball, rod, pill, ring, group, label, studio } from './kit.js';
import { bot, walk } from './bot.js';

const coder = {
  id: 'desk-agent', name: 'Night shift', kind: 'Agent robots', bg: '#ffc629', ink: 'dark', cam: [4.9, 4, 7.6], look: [.2, 1.95, .2],
  line: 'A coding agent at its desk. It types, runs the tests, sees one fail, fixes it, and gets to green.',
  build(c) {
    studio(c, { sun: 3, fill: 1.3, ground: '#c98a00', shadow: .24, size: 6 });
    const r = bot(c.scene, { body: '#fff8e6', accent: '#ef3e2e', dark: '#25201a', eye: '#8dffcf', head: 'tv', z: -.55 });
    const W = paint('#ffffff'), D = paint('#25201a'); box(4.3, .14, 1.7, .06, W, c.scene, 0, 1.12, .95); [[-1.9, .3], [1.9, .3], [-1.9, 1.6], [1.9, 1.6]].forEach(([x, z]) => rod(.055, 1.06, D, c.scene, x, .53, z));
    box(1.35, .06, .8, .03, D, c.scene, 0, 1.22, .75); for (let i = 0; i < 27; i++) box(.1, .03, .1, .012, W, c.scene, -.52 + i % 9 * .13, 1.265, .55 + (i / 9 | 0) * .14);
    const mug = group(c.scene, 1.55, 1.19, .95); rod(.17, .34, paint('#ef3e2e'), mug, 0, .17, 0); ring(.11, .03, paint('#ef3e2e'), mug, .19, .18, 0);
    const pot = group(c.scene, -1.7, 1.19, .75); rod(.16, .28, paint('#ef3e2e'), pot, 0, .14, 0, .21); for (let i = 0; i < 7; i++) { const l = ball(.12, paint('#1f8a5b'), pot, Math.cos(i * .9) * .13, .42 + i % 3 * .09, Math.sin(i * .9) * .13); l.scale.set(.55, 1.7, .3); l.rotation.set(Math.sin(i) * .5, i, Math.cos(i) * .5); }
    const tests = group(c.scene, 1.75, 3.1, -.5); tests.rotation.y = -.32; box(1.5, 1.7, .08, .04, D, tests); const L = Array.from({ length: 5 }, (_, i) => { const m = light('#555', 1), q = box(.17, .17, .05, .05, m, tests, -.52, .58 - i * .29, .05); q.castShadow = false; box(.4 + (i * 37 % 5) * .1, .07, .03, .012, paint('#8d8270'), tests, .06, .58 - i * .29, .05); return m; });
    return t => { const u = t % 9, fail = u > 3.2 && u < 5.2, ok = u > 7, k = ok ? 0 : 1;
      L.forEach((m, i) => { const on = u > 1.6 + i * .3; m.color.set(!on ? '#4c453b' : i === 3 && u < 6.4 ? '#ff4433' : '#37e08a'); });
      const ty = s => V(s * .26 + Math.sin(t * 9 + s) * .13, 1.38 + Math.abs(Math.sin(t * 13 + s * 1.3)) * .07 * k, 1.12), up = s => V(s * .95, 2.75 + Math.sin(t * 9) * .1, .5), h = ramp(u, 7, 7.4) * (1 - ramp(u, 8.5, 8.95));
      r.tick(t, { hands: [-1, 1].map(s => ty(s).lerp(up(s), h)), yaw: fail ? .42 : lerp(Math.sin(t) * .06, .3, u > 1.6 && u < 3.2 ? .6 : 0), pitch: fail ? .02 : .13 * k, tilt: fail ? .16 : 0, happy: h, bob: h * Math.abs(Math.sin(t * 9)) * .1 });
      r.eyes.m.color.set(fail ? '#ffb020' : '#8dffcf').multiplyScalar(1.6); };
  }
};

const tools = {
  id: 'tool-caller', name: 'Tool caller', kind: 'Agent robots', bg: '#0f7b6c', ink: 'light', cam: [0, 3.3, 8.4], look: [0, 1.95, 0],
  line: 'An agent choosing its next tool. Search, code, database, mail: it reaches for one, uses it, and puts it back.',
  build(c) {
    studio(c, { sun: 3, fill: 1.1, sky: '#d9fff6', ground: '#0a4f46', shadow: .32, size: 6 });
    const r = bot(c.scene, { body: '#fdf3df', accent: '#ff9d2e', dark: '#12322d', eye: '#ffd66b', head: 'round' }), Y = paint('#ffd66b'), P = paint('#ff7a66'), W = paint('#fdf3df'), M = metal('#c9d4d1'), D = paint('#12322d');
    const T = [g => { ring(.27, .07, Y, g, 0, .1, 0); const l = rod(.24, .03, glass('#ffffff', .35), g, 0, .1, 0); l.rotation.x = Math.PI / 2; const h = pill(.06, .3, D, g, .3, -.24, 0); h.rotation.z = .8; },
      g => { [0, 1, 2].forEach(i => { rod(.3, .17, i % 2 ? W : P, g, 0, (i - 1) * .2, 0); }); },
      g => { box(.78, .52, .14, .06, W, g); [-1, 1].forEach(s => { const f = box(.47, .04, .03, .01, P, g, s * .18, .07, .08); f.rotation.z = s * .55; }); },
      g => { const s = box(.13, .62, .1, .05, M, g, 0, -.08, 0); const a = ring(.17, .065, M, g, 0, .33, 0); a.geometry = new THREE.TorusGeometry(.17, .065, 14, 40, 4.6); a.rotation.z = 2.4; g.rotation.z = -.5; }].map((f, i) => { const o = group(c.scene), g = group(o); f(g); const a = [-2.3, -1.45, 1.45, 2.3][i], h = [1.75, 3.35, 3.35, 1.75][i]; o.userData.home = V(a, h, .55); const b = ring(.55, .018, light('#ffd66b', 1), o); b.castShadow = false; o.userData.halo = b; return o; });
    const spark = light('#fff2b8', 2), sp = Array.from({ length: 10 }, () => { const s = ball(.05, spark, c.scene); s.castShadow = false; return s; }), hold = V(), h2 = V();
    return t => { const u = t / 3.2, i = [1, 3, 0, 2][(u | 0) % 4], f = u % 1, side = i < 2 ? 0 : 1, s = side ? 1 : -1, reach = ramp(f, .05, .25) * (1 - ramp(f, .88, .99)), use = ramp(f, .3, .45) * (1 - ramp(f, .7, .85));
      T.forEach((o, k) => { const H = o.userData.home; o.position.copy(H); o.position.y += Math.sin(t * 1.4 + k * 1.7) * .07; o.children[0].rotation.y = Math.sin(t * .8 + k) * .45; const on = k === i; o.userData.halo.scale.setScalar(on ? 1 + reach * .15 : .85); o.userData.halo.visible = on; if (on) { hold.set(s * .8, 1.3, 1.25); o.position.lerp(hold, use); if (use > .9) o.position.x += Math.sin(t * 22) * .025; } });
      const o = T[i], rest = V(s * .86, .78, .2); h2.copy(rest).lerp(V(o.position.x - s * .3, o.position.y - .25, o.position.z), reach); const other = V(-s * (.86 - use * .3), .78 + use * .75, .2 + use * .7);
      r.tick(t, { hands: side ? [other, h2] : [h2, other], yaw: s * .55 * reach * (1 - use * .6), pitch: -.18 * reach * (o.userData.home.y > 3 ? 1 - use : 0) + use * .15, twist: s * .16 * reach, happy: use > .95 ? 1 : 0 });
      sp.forEach((q, k) => { const p = (f * 5 + k * .37) % 1; q.visible = use > .9; q.position.copy(o.position).add(V(Math.cos(k * 2.4) * p * .8, Math.sin(k * 2.4) * p * .8, .2)); q.scale.setScalar(1 - p); }); };
  }
};

const conductor = {
  id: 'orchestrator', name: 'The orchestrator', kind: 'Agent robots', bg: '#d8d0ff', ink: 'dark', cam: [0, 5, 10.4], look: [0, 1.55, .4],
  line: 'One lead agent, four workers. It splits the job, hands out the parts, and stacks up what comes back.',
  build(c) {
    studio(c, { sun: 2.9, fill: 1.5, ground: '#8d7fd6', shadow: .22, size: 8 });
    const lead = bot(c.scene, { body: '#2b1d5c', accent: '#ff6f3c', dark: '#120a2e', eye: '#ffe27a', head: 'box', z: -1.5, y: .3, scale: 1.12 }); rod(1.3, .3, paint('#ffffff'), c.scene, 0, .15, -1.5);
    const cols = ['#ff6f3c', '#19b394', '#f2b400', '#e0468c'], hd = ['dome', 'round', 'tv', 'dome'], W = cols.map((q, i) => { const x = (i - 1.5) * 1.95, z = 1.2 + (Math.abs(i - 1.5) < 1 ? .55 : 0); return { x, z, q, b: bot(c.scene, { body: '#ffffff', accent: q, dark: '#2b1d5c', eye: '#ffffff', head: hd[i], legs: i % 2 ? 'feet' : 'wheel', scale: .5, x, z, ry: -x * .08 }), k: box(.42, .42, .42, .08, paint(q), c.scene) }; });
    const A = V(), B = V();
    return t => { const u = t % 10;
      W.forEach((w, i) => { const s = i * .32, out = ramp(u, .8 + s, 1.7 + s), back = ramp(u, 5 + s, 6 + s), end = ramp(u, 9.2, 9.9), work = u > 1.8 + s && u < 5 + s; A.set(0, 3.95, -.9); B.set(w.x, 1.02, w.z + .55); w.k.position.copy(A).lerp(B, out); w.k.position.y += Math.sin(out * Math.PI) * .9; A.set((i % 2 - .5) * .44, .52 + (i >> 1) * .44, -.02).add(V(0, 0, .35)); if (back > 0) { w.k.position.copy(B).lerp(A, back); w.k.position.y += Math.sin(back * Math.PI) * 1.4; }
        w.k.rotation.y = work ? t * 4 : (out + back) * Math.PI; w.k.scale.setScalar((u < .8 + s ? ramp(u, .1 + s, .6 + s) * .6 : .6 + .4 * ramp(u, 2 + s, 4.6 + s)) * (1 - end));
        const j = work ? Math.abs(Math.sin(t * 8 + i)) * .16 : 0; w.b.tick(t + i, { hands: work ? [V(-.48, 1.65 + j, 1.0), V(.48, 1.8 - j, 1.0)] : [V(-.7, 1.25, .7), V(.7, 1.25, .7)], pitch: work ? .1 : -.2, yaw: work ? 0 : -w.x * .05, happy: u > 6.8 && u < 9.3 ? 1 : 0, spin: Math.sin(t + i) * .2, bob: u > 6.8 && u < 9.3 ? Math.abs(Math.sin(t * 7 + i)) * .2 : undefined }); });
      const cu = u < 3.2 || u > 6.8 ? 1 : .35, up = u > 6.8 ? 1 : 0; lead.tick(t, { hands: [V(-1.0 - Math.sin(t * 3.1) * .16 * cu, 1.9 + Math.cos(t * 3.1) * .32 * cu + up * .3, .62), V(1.0 + Math.sin(t * 3.1) * .16 * cu, 1.9 + Math.cos(t * 3.1 + .6) * .32 * cu + up * .3, .62)], yaw: Math.sin(t * 1.3) * .35, pitch: .12, happy: up }); };
  }
};

const courier = {
  id: 'courier', name: 'Special delivery', kind: 'Agent robots', bg: '#ff6242', ink: 'light', cam: [6.4, 3, 6.6], look: [0, 1.6, .2],
  line: 'An agent on its way with a finished task. The walk is worked out from foot positions, with real knees.',
  build(c) {
    studio(c, { sun: 3.1, fill: 1.2, sky: '#ffe9df', ground: '#b32c12', shadow: .26, size: 8 });
    const r = bot(c.scene, { body: '#fff1e0', accent: '#1d2b6b', dark: '#1d2b6b', eye: '#ffffff', head: 'round' }), R = rng(5);
    const bx = group(c.scene), k = paint('#ffc94d'); box(1.05, .8, .8, .06, k, bx); box(1.07, .14, .82, .03, paint('#fff1e0'), bx); box(.14, .82, .82, .03, paint('#fff1e0'), bx);
    const W = Array.from({ length: 16 }, (_, i) => { const s = i % 2 ? 1 : -1, g = group(c.scene), z = i * 1.15 - 9, kind = i % 3; if (kind === 0) { rod(.09, .8, paint('#7a1c08'), g, 0, .4, 0); ball(.55, paint('#ff8a5c'), g, 0, 1.15, 0); ball(.36, paint('#ffa57a'), g, .22, 1.65, .1); } else if (kind === 1) { ball(.26 + R() * .16, paint('#ffa57a'), g, 0, .15, 0).scale.y = .7; } else { rod(.05, 1.7, paint('#1d2b6b'), g, 0, .85, 0); ball(.17, light('#fff3c4', 1.3), g, 0, 1.8, 0); } return { g, x: s * (1.9 + R() * 1.6), z }; });
    const dash = Array.from({ length: 12 }, (_, i) => box(.16, .03, .7, .01, paint('#ffa57a'), c.scene, 1.25, .015, i * 1.5));
    return t => { const ph = t * 5.4, w = walk(ph), d = t * 1.45; w.hands = [V(-.52, 1.28 + w.bob, .72), V(.52, 1.28 + w.bob, .72)]; w.yaw = Math.sin(t * .8) * .3; w.pitch = -.04; w.lean = .05; r.tick(t, w); bx.position.set(0, 1.46 + w.bob * 1.3, 1.0); bx.rotation.z = Math.sin(ph) * .03;
      const wrap = z => ((z - d + 9) % 18.4 + 18.4) % 18.4 - 9; W.forEach(q => q.g.position.set(q.x, 0, wrap(q.z))); dash.forEach((q, i) => { q.position.z = ((i * 1.5 - d) % 18 + 18) % 18 - 9; }); };
  }
};

const guard = {
  id: 'guardrail', name: 'The guardrail', kind: 'Agent robots', bg: '#bfe3ff', ink: 'dark', cam: [3.4, 4.2, 8.6], look: [0, 1.5, .4],
  line: 'Every action gets checked before it goes out. Safe ones pass; the risky one is stopped and sent back.',
  build(c) {
    studio(c, { sun: 3, fill: 1.5, ground: '#6aa7d6', shadow: .22, size: 8 });
    const r = bot(c.scene, { body: '#ffffff', accent: '#0d47d9', dark: '#0b1f52', eye: '#7dffb0', head: 'dome', z: -.75, scale: 1.1 }), D = paint('#0b1f52'), M = metal('#c8d2e0');
    box(10.5, .2, 1.15, .1, D, c.scene, 0, .75, 1.1); [-4.4, -1.5, 1.5, 4.4].forEach(x => rod(.07, .7, M, c.scene, x, .35, 1.1)); const rl = Array.from({ length: 26 }, (_, i) => { const q = rod(.075, 1.06, M, c.scene, -5 + i * .4, .87, 1.1); q.rotation.x = Math.PI / 2; return q; });
    const gate = group(c.scene, .1, .8, 1.1); [-.72, .72].forEach(z => box(.16, 1.5, .16, .05, paint('#0d47d9'), gate, 0, .75, z)); box(.2, .2, 1.62, .06, paint('#0d47d9'), gate, 0, 1.55, 0); const lamp = light('#7dffb0', 1.5), lp = ball(.13, lamp, gate, 0, 1.76, 0); lp.castShadow = false; const scan = mesh(new THREE.PlaneGeometry(1.3, 1.4), new THREE.MeshBasicMaterial({ color: '#7dffb0', transparent: true, opacity: .3, side: THREE.DoubleSide, depthWrite: false }), gate, 0, .8, 0); scan.rotation.y = Math.PI / 2; scan.castShadow = false;
    const G = Array.from({ length: 6 }, (_, i) => { const bad = i === 3, g = group(c.scene), m = paint(bad ? '#ff3f34' : ['#ffcf3f', '#ffffff', '#6fd6b4'][i % 3]); if (bad) { box(.7, .7, .7, .06, m, g); for (let k = 0; k < 6; k++) { const s = mesh(new THREE.ConeGeometry(.1, .24, 10), D, g, [.45, -.45, 0, 0, 0, 0][k], [0, 0, .45, 0, 0, 0][k], [0, 0, 0, .45, -.45, 0][k]); if (k < 2) s.rotation.z = k ? 1.57 : -1.57; if (k > 2) s.rotation.x = k === 3 ? 1.57 : -1.57; s.visible = k < 5; } } else { box(.7, .7, .7, .12, m, g); const ck = group(g, 0, 0, .36); const a = box(.09, .22, .04, .02, D, ck, -.11, -.05, 0), b = box(.09, .4, .04, .02, D, ck, .06, .02, 0); a.rotation.z = .8; b.rotation.z = -.7; g.userData.ck = ck; } return { g, bad }; });
    return t => { const P = 12, S = P / 6, u = t % P; let red = 0;
      G.forEach((o, i) => { const k = ((u - i * S) % P + P) % P, x = -5.2 + k * 1.15; o.g.visible = true; o.g.scale.setScalar(ramp(k, 0, .4) * (1 - ramp(k, 8.6, 9.1))); o.g.position.set(x, 1.3, 1.1); o.g.rotation.set(0, 0, 0); if (o.g.userData.ck) o.g.userData.ck.visible = x > .1;
        if (o.bad) { const hit = k - 4.15; if (hit > -.35 && hit < 2.1) red = 1; if (hit > 0) { const f = clamp((hit - .75) / 1.1); o.g.position.x = lerp(-.42, -3.4, f); o.g.position.y = 1.3 + Math.sin(f * Math.PI) * 2.1 - f * .9; o.g.position.z = 1.1 + f * 2.3; o.g.rotation.set(f * 4, f * 5, f * 3); if (hit < .75) o.g.position.x += Math.sin(t * 50) * .02; o.g.scale.setScalar(1 - ramp(hit, 1.75, 2.1)); } } });
      rl.forEach(q => q.rotation.y = -t * 9); const col = red ? '#ff3f34' : '#7dffb0'; setLight(lamp, col, 1.6); scan.material.color.set(col); scan.material.opacity = red ? .55 : .22 + Math.sin(t * 4) * .06; r.eyes.m.color.set(col).multiplyScalar(1.7);
      r.tick(t, { hands: red ? [V(-.5, 1.9, 1.35), V(.95, 1.9, .5)] : [V(-.72, 1.15, .85), V(.72, 1.15, .85)], yaw: red ? -.15 : -.25 + Math.sin(t * Math.PI / 1) * .12, pitch: .2, lean: red * .1 }); };
  }
};
export default [coder, tools, conductor, courier, guard];
