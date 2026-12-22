// Three more ideas: optimisation, a swarm, and diffusion.
import { THREE, TAU, V, clamp, lerp, ease, ramp, rng, paint, metal, light, mesh, box, ball, rod, ring, group, many, glyph, studio } from './kit.js';

/* 10. Real gradient descent on a real surface: plain steps against momentum. */
const descent = {
  id: 'gradient-descent', name: 'Downhill', kind: 'More ideas', bg: '#ffb8a3', ink: 'dark', cam: [7, 7.4, 9.4], look: [0, .1, 0],
  line: 'Gradient descent as a marble run. Red marbles take plain steps and can stop in a shallow dip; blue ones have momentum and often roll past it.',
  build(c) {
    studio(c, { sun: 3.2, fill: 1.1, sky: '#fff0ea', ground: '#d8795f', shadow: .2, floor: -1.75, from: [6, 8, 3] });
    const h = (x, z) => .055 * (x * x + z * z) - 1.5 * Math.exp(-((x - 1.7) ** 2 + (z + .9) ** 2) / 1.5) - .85 * Math.exp(-((x + 1.9) ** 2 + (z - 1.2) ** 2) / .9) - .6 * Math.exp(-((x + .6) ** 2 + (z + 2.4) ** 2) / .7) + .16 * Math.sin(x * 2.1) * Math.cos(z * 1.9);
    const N = 150, g = new THREE.PlaneGeometry(8, 8, N, N).rotateX(-Math.PI / 2), p = g.attributes.position, col = new Float32Array(p.count * 3), a = ['#5a1f4a', '#c33a5c', '#ff7d5a', '#ffd08a', '#fff4dc'].map(q => new THREE.Color(q)), k = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const y = h(p.getX(i), p.getZ(i)); p.setY(i, y); const v = clamp((y + 1.45) / 2.9), b = Math.floor(v * 13) / 13 * 3.99; k.copy(a[b | 0]).lerp(a[(b | 0) + 1], b % 1); col.set([k.r, k.g, k.b], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); mesh(g, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .5, clearcoat: .3, side: THREE.DoubleSide }), c.scene);
    const R = rng(3), B = Array.from({ length: 10 }, (_, i) => { const m = i % 2, color = m ? '#1d3cff' : '#e3120b', b = ball(.17, paint(color, { roughness: .15, clearcoat: 1 }), c.scene), T = 90, tr = many(new THREE.SphereGeometry(.045, 8, 6), new THREE.MeshBasicMaterial({ color }), T, c.scene, false); return { m, b, tr, T, pts: [], x: 0, z: 0, vx: 0, vz: 0, wait: 0 }; });
    let next = 0; const drop = () => { for (let i = 0; i < B.length; i += 2) { const A = i / B.length * TAU + R() * 1.1, r = 3.1 + R() * .6; [B[i], B[i + 1]].forEach((q, j) => { q.x = Math.cos(A) * r + j * .14; q.z = Math.sin(A) * r; q.vx = q.vz = 0; q.pts = []; }); } };
    return (t, dt) => {
      if (t >= next || next - t > 10) { drop(); next = t + 9; }
      B.forEach(q => { for (let s = 0; s < 2; s++) { const e = .01, gx = (h(q.x + e, q.z) - h(q.x - e, q.z)) / .02, gz = (h(q.x, q.z + e) - h(q.x, q.z - e)) / .02, d = dt / 2; if (q.m) { q.vx = (q.vx - gx * 2.6 * d) * Math.exp(-.75 * d); q.vz = (q.vz - gz * 2.6 * d) * Math.exp(-.75 * d); q.x += q.vx * d; q.z += q.vz * d; } else { q.x -= gx * .95 * d; q.z -= gz * .95 * d; } }
        const y = h(q.x, q.z); q.b.position.set(q.x, y + .17, q.z); const l = q.pts.at(-1); if (!l || Math.hypot(l.x - q.x, l.z - q.z) > .09) { q.pts.push(V(q.x, y + .035, q.z)); if (q.pts.length > q.T) q.pts.shift(); } for (let i = 0; i < q.T; i++) { const o = q.pts[i]; o ? q.tr.set(i, o.x, o.y, o.z, 1) : q.tr.set(i, 0, -99, 0, .001); } q.tr.done(); });
    };
  }
};

/* 11. A swarm of small agents forming one answer. */
const swarm = {
  id: 'agent-swarm', name: 'Agent swarm', kind: 'More ideas', bg: '#ffffff', ink: 'dark', cam: [2.2, 2.9, 9.2], look: [0, 2.3, 0],
  line: 'Seven hundred small agents, one goal. They gather into a question, then a plan, then a finished answer.',
  build(c) {
    studio(c, { sun: 2.6, fill: 1.8, shadow: .2, size: 6 }); const R = rng(8), n = 700, cols = ['#ff5a36', '#1b1b1f', '#ffc21a', '#2f6bff'];
    const shapes = [x => { x.lineWidth = 17; x.beginPath(); x.arc(64, 42, 25, Math.PI * 1.02, Math.PI * .28); x.quadraticCurveTo(64, 72, 64, 86); x.stroke(); x.beginPath(); x.arc(64, 112, 10, 0, 7); x.fill(); },
      x => { x.lineWidth = 6; [[64, 22], [28, 66], [64, 66], [100, 66], [46, 108], [82, 108]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 12, 0, 7); x.fill(); }); x.beginPath(); [[64, 22, 28, 66], [64, 22, 64, 66], [64, 22, 100, 66], [28, 66, 46, 108], [64, 66, 46, 108], [100, 66, 82, 108]].forEach(([a, b, d, e]) => { x.moveTo(a, b); x.lineTo(d, e); }); x.stroke(); },
      x => { x.lineWidth = 21; x.beginPath(); x.moveTo(22, 70); x.lineTo(52, 100); x.lineTo(108, 30); x.stroke(); }].map(d => glyph(d, n, R, 2.35).map(p => p.add(V(0, 2.45, 0))));
    const A = Array.from({ length: n }, (_, i) => ({ p: V((R() - .5) * 8, R() * 5, (R() - .5) * 5), v: V(), d: V(0, 1, 0), s: .75 + R() * .5, c: cols[R() < .55 ? 0 : 1 + (R() * 3 | 0)], ph: R() * TAU, lag: R() })), I = many(new THREE.ConeGeometry(.055, .2, 5), paint('#ffffff', { roughness: .4 }), n, c.scene), f = V(); A.forEach((a, i) => I.tint(i, a.c));
    return (t, dt) => { const u = t % 15, k = u / 5 | 0, w = u % 5; A.forEach((a, i) => { const loose = w < .5 + a.lag * .7; if (loose) f.set(Math.sin(t * 1.1 + a.ph) * 3.6 - a.p.x * .4, 2.6 + Math.cos(t * .9 + a.ph * 2) * 1.9 - a.p.y, Math.cos(t * 1.3 + a.ph) * 2.6 - a.p.z).multiplyScalar(1.7).addScaledVector(a.v, -.9); else f.copy(shapes[k][i]).sub(a.p).multiplyScalar(16).addScaledVector(a.v, -6.4);
      a.v.addScaledVector(f, dt); a.p.addScaledVector(a.v, dt); const sp = a.v.length(); if (sp > .25) a.d.lerp(f.copy(a.v).multiplyScalar(1 / sp), .2).normalize(); else a.d.lerp(f.set(Math.sin(t * 2 + a.ph) * .3, 1, Math.cos(t * 2 + a.ph) * .3).normalize(), .06).normalize(); I.aim(i, a.p, a.d, a.s); }); I.done(); };
  }
};

/* 12. Diffusion: noise becomes a robot, and goes back. */
const diffusion = {
  id: 'diffusion', name: 'From noise', kind: 'More ideas', bg: '#0f4a42', ink: 'light', cam: [3.6, 3.2, 8.9], look: [0, 2.15, 0],
  line: 'How image models draw. Start with pure noise and remove a little at every step, until a robot is standing there.',
  build(c) {
    studio(c, { sun: 3, fill: 1, sky: '#d8fff2', ground: '#0a332d', shadow: .34, size: 6 }); const R = rng(21), n = 5200, src = new THREE.Group(), add = (g, x, y, z, col) => { const m = new THREE.Mesh(g); m.position.set(x, y, z); m.userData.c = col; src.add(m); return m; }, B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
    const w = '#fff3d6', o = '#ff8a3c', dk = '#12302b', S = new THREE.SphereGeometry(1, 24, 16);
    add(B(2.1, 1.45, 1.4), 0, 3.05, 0, w); add(B(1.7, .85, .1), 0, 3.05, .74, dk); [-1, 1].forEach(s => { add(S, s * .42, 3.08, .84, o).scale.set(.17, .22, .08); add(S, s * 1.16, 3.05, 0, o).scale.set(.2, .34, .34); add(B(.34, 1.05, .4), s * 1.02, 1.42, .06, o); add(S, s * 1.02, .8, .1, w).scale.setScalar(.27); add(B(.45, .62, .5), s * .4, .4, 0, dk); add(B(.56, .22, .8), s * .4, .11, .12, o); });
    add(B(.1, .5, .1), 0, 4.0, 0, dk); add(S, 0, 4.35, 0, o).scale.setScalar(.19); add(B(1.5, 1.3, 1.05), 0, 1.4, 0, w); add(S, 0, 1.55, .55, o).scale.set(.24, .24, .06);
    src.updateMatrixWorld(true); const parts = src.children.map(m => { const g = m.geometry.toNonIndexed(), p = g.attributes.position, tri = []; let area = 0; for (let i = 0; i < p.count; i += 3) { const a = V().fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld), b = V().fromBufferAttribute(p, i + 1).applyMatrix4(m.matrixWorld), d = V().fromBufferAttribute(p, i + 2).applyMatrix4(m.matrixWorld); area += b.clone().sub(a).cross(d.clone().sub(a)).length(); tri.push([a, b, d, area]); } return { tri, area, c: m.userData.c }; }), total = parts.reduce((s, q) => s + q.area, 0);
    const Q = Array.from({ length: n }, () => { let r = R() * total, q; for (q of parts) { if (r < q.area) break; r -= q.area; } const T = q.tri.find(x => x[3] >= r) || q.tri[0]; let a = R(), b = R(); if (a + b > 1) { a = 1 - a; b = 1 - b; } const g = () => (R() + R() + R() + R() - 2) * 1.25; return { p: T[0].clone().addScaledVector(T[1].clone().sub(T[0]), a).addScaledVector(T[2].clone().sub(T[0]), b), n: V(g() * 2.6, 2.1 + g() * 1.55, g() * 2), c: q.c, r: new THREE.Color().setHSL(R(), .55, .6), a: R() * TAU }; });
    const I = many(new THREE.BoxGeometry(.075, .075, .075), paint('#ffffff', { roughness: .5 }), n, c.scene), z = V();
    return t => { const u = t % 12, STEPS = 14, raw = u < 1 ? 0 : u < 7 ? (u - 1) / 6 : u < 10 ? 1 : 1 - ramp(u, 10, 12), st = raw * STEPS, k = u < 7 ? (Math.floor(st) + ease(st % 1 * 1.6)) / STEPS : raw, s = 1 - ease(k); Q.forEach((q, i) => { const j = s * .16; z.copy(q.p).lerp(q.n, s); z.x += Math.sin(t * 5 + q.a * 9) * j; z.y += Math.cos(t * 6 + q.a * 5) * j; z.z += Math.sin(t * 4 + q.a * 7) * j; if (z.y < .04) z.y = .04; I.set(i, z.x, z.y, z.z, 1, 1, 1, q.a * s, q.a * 2 * s, 0); I.tint(i, q.c, q.r, s); }); I.done(); };
  }
};
export default [descent, swarm, diffusion];
