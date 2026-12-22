// Four neural networks, four different looks.
import { THREE, TAU, V, clamp, lerp, ease, ramp, rng, paint, metal, glass, light, mesh, box, ball, rod, pill, ring, group, label, many, studio } from './kit.js';

/* 1. Feed-forward: panes of glass, a signal going forward, the error coming back. */
const panes = {
  id: 'glass-layers', name: 'Glass layers', kind: 'Neural networks', bg: '#f1f3f8', ink: 'dark', cam: [7.4, 4.2, 9.6], look: [0, 1.9, 0],
  line: 'A feed-forward network. The signal goes forward in cobalt, then the error comes back in red and nudges the weights.',
  build(c) {
    studio(c, { sun: 2.6, fill: 1.5, shadow: .16 });
    const R = rng(4), dims = [[4, 4], [6, 5], [6, 5], [4, 4], [1, 3]], X = i => (i - 2) * 2.05, L = [], all = [];
    dims.forEach(([w, h], li) => {
      const W = Math.max(w * .56 + .3, 1), H = h * .56 + .3;
      box(.09, H, W, .04, glass('#b9caff', .2), c.scene, X(li), 1.95, 0);
      box(.34, .12, W + .1, .05, paint('#ffffff'), c.scene, X(li), 1.95 - H / 2 - .06, 0);
      rod(.05, 1.95 - H / 2 - .1, metal('#c9cfdd'), c.scene, X(li), (1.95 - H / 2 - .1) / 2, 0);
      const a = []; for (let i = 0; i < w * h; i++) { const n = { p: V(X(li), 1.95 + ((i / w | 0) - (h - 1) / 2) * .56, (i % w - (w - 1) / 2) * .56), k: .2 + R() * .8, li, i: all.length }; a.push(n); all.push(n); } L.push(a);
    });
    const N = many(new THREE.SphereGeometry(.15, 24, 16), paint('#ffffff', { roughness: .25 }), all.length, c.scene);
    const E = []; for (let li = 0; li < 4; li++) L[li].forEach(a => { for (let j = 0; j < 4; j++) E.push({ a, b: L[li + 1][R() * L[li + 1].length | 0], li, w: R() }); });
    const W = many(new THREE.CylinderGeometry(.011, .011, 1, 6), new THREE.MeshBasicMaterial(), E.length, c.scene, false), q = new THREE.Object3D(), up = V(0, 1, 0);
    E.forEach((e, i) => { const d = e.b.p.clone().sub(e.a.p), len = d.length(); q.position.copy(e.a.p).addScaledVector(d, .5); q.scale.set(1, len, 1); q.quaternion.setFromUnitVectors(up, d.normalize()); q.updateMatrix(); W.m.setMatrixAt(i, q.matrix); });
    const S = many(new THREE.SphereGeometry(.055, 12, 8), new THREE.MeshBasicMaterial(), E.length, c.scene, false);
    return t => {
      const u = t % 7, back = u > 3.6, f = back ? 4.6 - (u - 3.6) * 1.75 : u * 1.55 - .4, col = back ? '#ff3b30' : '#1240e0';
      all.forEach(n => { const v = Math.exp(-((n.li - f) ** 2) * 3) * n.k; N.set(n.i, n.p.x, n.p.y, n.p.z, 1 + v * .45); N.tint(n.i, '#ffffff', col, Math.min(1, v * 1.5)); }); N.done();
      E.forEach((e, i) => { const k = f - e.li, on = k > 0 && k < 1 && e.w > .35; W.tint(i, '#b7c0d6', col, on ? .85 * e.w : 0); const p = clamp(k); S.set(i, lerp(e.a.p.x, e.b.p.x, p), lerp(e.a.p.y, e.b.p.y, p), lerp(e.a.p.z, e.b.p.z, p), on ? .6 + e.w * .8 : 0); S.tint(i, col); }); W.done(); S.done();
    };
  }
};

/* 2. Convolution: real 3x3 filters run over a real 14x14 drawing. */
const conv = {
  id: 'convolution', name: 'Convolution city', kind: 'Neural networks', bg: '#1240e0', ink: 'light', cam: [8.6, 9.4, 11.4], look: [.3, 0, .2],
  line: 'A 3×3 window slides over a drawing and builds feature maps. The filters and the arithmetic are real, and height is activation.',
  build(c) {
    studio(c, { sun: 3, fill: 1.3, sky: '#dfe6ff', ground: '#1b38a8', shadow: .3 });
    const cv = document.createElement('canvas'); cv.width = cv.height = 14; const x = cv.getContext('2d', { willReadFrequently: true });
    x.strokeStyle = '#fff'; x.lineWidth = 2.1; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(3, 3); x.lineTo(10.5, 3); x.lineTo(6.5, 6.6); x.arc(7, 8.7, 2.9, -1.4, 2.5); x.stroke();
    const px = x.getImageData(0, 0, 14, 14).data, img = Array.from({ length: 196 }, (_, i) => px[i * 4 + 3] / 255);
    const F = [[1, 2, 1, 0, 0, 0, -1, -2, -1], [1, 0, -1, 2, 0, -2, 1, 0, -1], [0, 1, 2, -1, 0, 1, -2, -1, 0]].map(k => k.map(v => v / 4));
    const maps = F.map(k => Array.from({ length: 144 }, (_, i) => { let s = 0; for (let a = 0; a < 9; a++) s += k[a] * img[((i / 12 | 0) + (a / 3 | 0)) * 14 + i % 12 + a % 3]; return clamp(Math.abs(s)); }));
    const pool = maps.map(m => Array.from({ length: 36 }, (_, i) => { const r = (i / 6 | 0) * 2, q = i % 6 * 2; return Math.max(m[r * 12 + q], m[r * 12 + q + 1], m[r * 12 + 12 + q], m[r * 12 + 13 + q]); }));
    const cube = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), M = () => paint('#ffffff', { roughness: .5 }), cols = ['#ffd23f', '#ff6b5e', '#7ff0dc'];
    const tile = (n, s, cx, cz) => { box(n * s + .22, .14, n * s + .22, .06, paint('#0d2fae'), c.scene, cx, .07, cz); const I = many(cube, M(), n * n, c.scene); return { I, n, s, at: i => [cx + (i % n - (n - 1) / 2) * s, cz + ((i / n | 0) - (n - 1) / 2) * s] }; };
    const A = tile(14, .3, -3.9, 0), B = maps.map((_, m) => tile(12, .2, 1.1, (m - 1) * 2.95)), P = pool.map((_, m) => tile(6, .27, 4.4, (m - 1) * 2.95));
    const put = (T, i, v, a, b) => { const [X, Z] = T.at(i); T.I.set(i, X, .14, Z, T.s * .9, .05 + v * 1.05, T.s * .9); T.I.tint(i, a, b, clamp(v * 1.3)); };
    img.forEach((v, i) => put(A, i, v * .8, '#3a62ff', '#ffffff')); A.I.done();
    const win = box(.92, .1, .92, .04, glass('#ffd23f', .5), c.scene), beams = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(72), 3)), new THREE.LineBasicMaterial({ color: '#ffd23f', transparent: true, opacity: .75 })); c.scene.add(beams); beams.frustumCulled = false;
    return t => {
      const u = t % 13, step = Math.min(143, u / 8 * 144), si = step | 0, r = si / 12 | 0, fall = 1 - ramp(u, 12.1, 13);
      const wx = -3.9 + (step % 12 + 1 - 6.5) * .3, wz = (r + 1 - 6.5) * .3; win.position.set(wx, 1.12, wz); win.visible = beams.visible = u < 8.1;
      B.forEach((T, m) => { for (let i = 0; i < 144; i++) put(T, i, maps[m][i] * ease((step - i) / 3) * fall, '#3157f0', cols[m]); T.I.done(); });
      P.forEach((T, m) => { for (let i = 0; i < 36; i++) put(T, i, pool[m][i] * ramp(u, 8.3 + i * .05, 8.9 + i * .05) * fall, '#3157f0', cols[m]); T.I.done(); });
      const a = beams.geometry.attributes.position; let k = 0; B.forEach((T, m) => { const [X, Z] = T.at(si), top = .2 + maps[m][si] * 1.05; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([p, q]) => { a.setXYZ(k++, wx + p * .45, 1.12, wz + q * .45); a.setXYZ(k++, X, top, Z); }); }); a.needsUpdate = true;
    };
  }
};

/* 3. Attention: which words the current word is looking at. */
const attention = {
  id: 'attention', name: 'Attention loom', kind: 'Neural networks', bg: '#141013', ink: 'light', cam: [0, 5, 13], look: [0, 1.7, 0], bloom: .5,
  line: 'A transformer reading a sentence. Each word looks back at the others, and thicker threads mean more attention. The weights are illustrative.',
  build(c) {
    studio(c, { sun: 1.6, fill: .5, warm: '#ffd9c2', sky: '#ffcfb8', ground: '#30141c', shadow: .5 });
    const words = ['the', 'robot', 'opened', 'the', 'toolbox', 'because', 'it', 'needed', 'a', 'wrench'], n = words.length;
    const look = [[0], [0, 1], [1, 2], [2, 0], [2, 3, 1], [2, 4], [1, 1, 4], [6, 1, 5], [7], [7, 4, 8]], heads = ['#ff8f5a', '#ff4f7b', '#ffe0a8'];
    const at = i => { const a = lerp(-1.02, 1.02, i / (n - 1)); return V(Math.sin(a) * 6.1, 0, 3.1 - Math.cos(a) * 4.2); };
    const T = words.map((w, i) => { const p = at(i), g = group(c.scene, p.x, 0, p.z); g.rotation.y = -Math.atan2(p.x, 7) * .8;
      const m = paint('#3a2a30'); box(1.02, .5, .5, .14, m, g, 0, .27, 0); const l = label(w, { size: .32, color: '#fff3ea', pad: .1 }); l.position.set(0, .29, .262); if (l.geometry.parameters.width > .92) l.scale.setScalar(.92 / l.geometry.parameters.width); g.add(l);
      const bars = heads.map((h, k) => { const b = box(.16, 1, .16, .05, light(h, .5), g, (k - 1) * .26, .5, 0); return b; }); return { p, g, m, bars }; });
    const arcs = []; look.forEach((js, i) => heads.forEach((h, k) => { const j = js[k % js.length]; if (j === i) return; const a = T[i].p, b = T[j].p, H = .9 + a.distanceTo(b) * .42 + k * .22;
      const cu = new THREE.CubicBezierCurve3(V(a.x + (k - 1) * .22, .55, a.z), V(a.x, H * 1.3, a.z - .3), V(b.x, H * 1.3, b.z - .3), V(b.x + (k - 1) * .22, .55, b.z));
      const w = [1, .62, .38][k], m = light(h, 1.25), o = mesh(new THREE.TubeGeometry(cu, 60, .018 + .05 * w, 8), m, c.scene); o.castShadow = o.receiveShadow = false; const total = o.geometry.index.count; const pulse = ball(.09, light(h, 3), c.scene); pulse.castShadow = false; arcs.push({ i, j, k, w, cu, o, total, pulse, m, h }); }));
    return t => {
      const u = t / 1.5 % n, i = u | 0, f = u % 1;
      T.forEach((w, j) => { const got = arcs.filter(a => a.i === i && a.j === j).reduce((s, a) => Math.max(s, a.w), 0) * ramp(f, .3, .6), on = i === j; w.g.position.y = lerp(w.g.position.y, on ? .28 : 0, .14); w.m.color.set('#3a2a30').lerp(new THREE.Color('#e8542f'), on ? 1 : got * .55);
        w.bars.forEach((b, k) => { const v = arcs.filter(a => a.i === i && a.j === j && a.k === k).reduce((s, a) => s + a.w, 0) * ramp(f, .3, .6); b.scale.y = lerp(b.scale.y, .02 + v * .5, .15); b.position.y = .5 + b.scale.y / 2; }); });
      arcs.forEach(a => { const v = a.i === i ? ramp(f, 0, .45) : a.i === (i + n - 1) % n ? 0 : 0; a.o.visible = a.pulse.visible = v > .01; if (!a.o.visible) return; a.o.geometry.setDrawRange(0, Math.floor(a.total * v / 6) * 6); a.m.color.set(a.h).multiplyScalar(1.25 * (1 - ramp(f, .85, 1) * .9)); a.pulse.position.copy(a.cu.getPoint(clamp(1 - (f * 1.7 + a.k * .13) % 1))); });
    };
  }
};

/* 4. Spiking neurons: a leaky integrate-and-fire simulation with organic cells. */
const living = {
  id: 'living-neurons', name: 'Living neurons', kind: 'Neural networks', bg: '#3b0d24', ink: 'light', cam: [0, 2.2, 10.2], look: [0, 0, 0], bloom: .3,
  line: 'Closer to biology. Each cell charges up, fires, and sends a spike down its axon. This is a live simulation, so it never repeats.',
  build(c) {
    c.scene.fog = new THREE.Fog('#3b0d24', 8, 19); studio(c, { sun: 2.4, fill: .9, warm: '#ffc7b0', sky: '#ff9db4', ground: '#3b0d24', floor: null });
    const R = rng(11), n = 30, flesh = paint('#ff9a86', { roughness: .55, clearcoat: .8 }), C = [];
    for (let k = 0; C.length < n && k < 4000; k++) { const p = V((R() - .5) * 11, (R() - .5) * 5.6, (R() - .5) * 6.5); if (C.every(o => o.p.distanceTo(p) > 1.45)) C.push({ p, v: R() * .8, r: .2 + R() * .14, drive: .16 + R() * .3, glow: 0 }); }
    C.forEach(o => { o.g = group(c.scene, o.p.x, o.p.y, o.p.z); const s = ball(o.r, flesh, o.g); s.scale.set(1, .88 + R() * .25, 1); o.m = light('#ffd9a0', 0); const nuc = ball(o.r * .62, new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false }), o.g); nuc.scale.setScalar(1.75); o.m = nuc.material;
      for (let d = 0; d < 6; d++) { const a = V(R() - .5, R() - .5, R() - .5).normalize(), b = a.clone().multiplyScalar(o.r * 2 + R() * .35).add(V(R() - .5, R() - .5, R() - .5).multiplyScalar(.35)), e = a.clone().multiplyScalar(o.r * 3 + R() * .6).add(V(R() - .5, R() - .5, R() - .5).multiplyScalar(.7)); mesh(taper(new THREE.QuadraticBezierCurve3(a.multiplyScalar(o.r * .8), b, e), .055, .008), flesh, o.g); } });
    const ax = paint('#c9546a', { roughness: .6 }), S = []; C.forEach((o, i) => { [...C.keys()].filter(j => j !== i).sort((a, b) => o.p.distanceTo(C[a].p) - o.p.distanceTo(C[b].p)).slice(0, 3).forEach(j => { const q = C[j].p, m = o.p.clone().lerp(q, .5).add(V(R() - .5, R() - .5, R() - .5).multiplyScalar(1.3)), cu = new THREE.QuadraticBezierCurve3(o.p, m, q); mesh(taper(cu, .034, .018), ax, c.scene); S.push({ i, j, cu, len: cu.getLength() }); }); });
    const NP = 160, P = many(new THREE.SphereGeometry(.075, 12, 8), new THREE.MeshBasicMaterial(), NP, c.scene, false), live = [], pt = V();
    return (t, dt) => {
      C.forEach((o, i) => { o.v += (o.drive + .1 * Math.sin(t * .7 + i)) * dt - o.v * .06 * dt; o.glow *= Math.exp(-dt * 4); if (o.v > 1) { o.v = 0; o.glow = 1; S.filter(s => s.i === i).forEach(s => live.length < NP && live.push({ s, k: 0 })); } o.m.color.set('#ffcf8a').multiplyScalar(o.glow * 2.2 + o.v * .12); o.g.position.y = o.p.y + Math.sin(t * .6 + i) * .03; });
      for (let i = live.length - 1; i >= 0; i--) { const q = live[i]; q.k += dt * 2.1 / q.s.len; if (q.k >= 1) { C[q.s.j].v += .22; live.splice(i, 1); } }
      for (let i = 0; i < NP; i++) { const q = live[i]; if (q) { q.s.cu.getPoint(q.k, pt); P.set(i, pt.x, pt.y, pt.z, 1); P.tint(i, '#ffe2a6', null, 0, 2.4); } else P.set(i, 0, -99, 0, .001); } P.done();
    };
  }
};
function taper(curve, r0, r1, seg = 22, rad = 7) { const g = new THREE.TubeGeometry(curve, seg, 1, rad), p = g.attributes.position, q = V(); for (let i = 0; i <= seg; i++) { const o = curve.getPointAt(i / seg), r = lerp(r0, r1, i / seg) * (1 + Math.sin(i * 1.7) * .12); for (let j = 0; j <= rad; j++) { const k = i * (rad + 1) + j; q.fromBufferAttribute(p, k).sub(o).multiplyScalar(r).add(o); p.setXYZ(k, q.x, q.y, q.z); } } return g; }

export default [panes, conv, attention, living];
