// One robot rig, many robots: a slim humanoid with a dark visor and a thin line of light.
// Feet at y=0, about 2.75 units tall, facing +z. Scenes only choose light or dark shells.
import { THREE, V, lerp, paint, metal, light, mesh, box, ball, rod, pill, ring, group, span } from './kit.js';

const lum = c => { const k = new THREE.Color(c); return .21 * k.r + .72 * k.g + .07 * k.b; };
const lathe = pts => new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(p => new THREE.Vector2(...p))).getPoints(36), 40);
const TY = 1.45;
const seg = pts => new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(p => new THREE.Vector2(...p))).getPoints(20), 24);
/** Tapered shells, height 1, thick end up. */
const UPPER = seg([[.03, -.5], [.05, -.44], [.062, -.1], [.076, .25], [.066, .43], [.03, .5]]), LOWER = seg([[.028, -.5], [.042, -.44], [.05, -.1], [.066, .22], [.056, .42], [.03, .5]]);
/** Two bones; pose() bends the middle joint toward `pole`. */
const limb = (parent, l1, l2, k, B, D, pole) => {
  const part = (geo, m) => { const q = mesh(geo.clone(), m, parent); q.geometry.scale(k, 1, k); return q; };
  const a = part(UPPER, B), b = part(LOWER, B), ca = rod(.03 * k, 1, D, parent), cb = rod(.026 * k, 1, D, parent), j = [.052, .056, .042].map(q => ball(q * k, D, parent)), d = V(), n = V(), mid = V(), end = V(), p = V(), q = V();
  const inset = (m, x, y, f) => { p.copy(x).lerp(y, f); q.copy(x).lerp(y, 1 - f); span(m, q, p); };
  return { end, pose(from, to) { d.subVectors(to, from); const L = Math.min(Math.max(d.length(), .01), (l1 + l2) * .999); d.normalize(); end.copy(from).addScaledVector(d, L); const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); n.copy(pole).addScaledVector(d, -pole.dot(d)).normalize(); mid.copy(from).addScaledVector(d, x).addScaledVector(n, h); inset(a, from, mid, .1); inset(b, mid, end, .1); span(ca, from, mid); span(cb, mid, end); j[0].position.copy(from); j[1].position.copy(mid); j[2].position.copy(end); } };
};

/**
 * Returns { g, torso, head, eyes, chest, tick(t, pose) }.
 * pose: { hands:[V,V], feet:[V,V], yaw, pitch, tilt, lean, bob } in the robot's own space.
 */
export const bot = (parent, { body = '#ffffff', eye = '#ff7a3c', scale = 1, x = 0, y = 0, z = 0, ry = 0 } = {}) => {
  const g = group(parent, x, y, z); g.scale.setScalar(scale); g.rotation.y = ry;
  const pale = lum(body) > .3;
  const B = paint(pale ? '#a9a5a0' : '#2b2927', { roughness: .4, metalness: .45, clearcoat: .25 }), D = paint('#141312', { roughness: .34, metalness: .5, clearcoat: .8 }), M = metal('#6d6a67', { roughness: .36 }), A = paint('#ff5a1f');
  const glow = light(lum(eye) > .9 ? '#ffffff' : '#ff6a2a', 1.5);
  const torso = group(g, 0, TY, 0), H = group(torso, 0, .9, 0);
  // Chest shell over a dark core, then a segmented waist and hips.
  const ch = mesh(lathe([[.17, -.16], [.27, -.06], [.36, .12], [.395, .3], [.33, .43], [.13, .5]]), B, torso); ch.scale.z = .66;
  const core = mesh(lathe([[.15, -.4], [.175, -.3], [.16, -.2], [.2, -.1]]), D, torso); core.scale.z = .8;
  [-.34, -.25, -.16].forEach(k => { const r = ring(.165, .014, M, torso, 0, k, 0); r.rotation.x = Math.PI / 2; r.scale.y = .8; });
  const hip = box(.42, .17, .27, .07, B, torso, 0, -.42, 0); hip.castShadow = true;
  const plate = box(.3, .16, .05, .02, D, torso, 0, .16, .235); plate.rotation.x = -.1;
  const chest = light('#ff6a2a', 1.3), cl = box(.14, .016, .012, .005, chest, torso, 0, .16, .264); cl.castShadow = false;
  // Neck and head: a smooth shell with a black glass face.
  rod(.075, .3, D, torso, 0, .58, 0); ring(.095, .02, M, torso, 0, .52, 0).rotation.x = Math.PI / 2;
  const skull = ball(.27, B, H, 0, .02, -.02); skull.scale.set(.8, 1.06, .96);
  const face = ball(.25, D, H, 0, .0, .05); face.scale.set(.77, .96, .95);
  const jaw = box(.2, .07, .16, .03, M, H, 0, -.26, .05);
  [-1, 1].forEach(s => { const e = rod(.075, .04, M, H, s * .208, .02, -.01); e.rotation.z = Math.PI / 2; });
  const E = { g: group(H), m: glow, tick() {} }, bar = mesh(new THREE.TorusGeometry(.19, .012, 8, 30, 1.7), glow, E.g, 0, .05, .098); bar.rotation.set(Math.PI / 2, 0, Math.PI / 2 - .85); bar.castShadow = false;
  // Limbs: pale upper shells, dark joints.
  const arms = [-1, 1].map(s => limb(g, .52, .5, 1, B, D, V(s * .7, -.5, -.6))), pads = [-1, 1].map(s => { const p = mesh(new THREE.SphereGeometry(.135, 28, 16, 0, Math.PI * 2, 0, 1.75), B, torso, s * .42, .33, 0); p.scale.set(.82, .95, .92); p.rotation.z = -s * .35; return p; });
  const hands = [-1, 1].map(s => { const h = group(g), p = ball(.075, D, h, 0, 0, .02); p.scale.set(1.05, .6, 1.3); [-1.5, -.5, .5, 1.5].forEach(k => { const f = pill(.017, .1, D, h, k * .037, -.008, .16); f.rotation.x = Math.PI / 2 + .12; }); const th = pill(.018, .07, D, h, -s * .085, 0, .07); th.rotation.set(Math.PI / 2, 0, s * .6); return h; });
  const legs = [-1, 1].map(() => limb(g, .43, .43, 1.3, B, D, V(0, 0, 1))), feet = [-1, 1].map(() => box(.17, .1, .4, .045, D, g));
  const sh = V(), hv = V(), R = [V(-.56, .86, .14), V(.56, .86, .14)], F = [V(-.24, .05, .02), V(.24, .05, .02)];
  return { g, torso, head: H, eyes: E, chest, tip: glow, hands, mats: { B, A, D, M }, tick(t, p = {}) {
    const bob = p.bob ?? Math.sin(t * 1.4) * .012; torso.position.set((p.sway || 0) * .5, TY + bob, 0); torso.rotation.set(p.lean || 0, p.twist || 0, (p.roll || 0) * .5);
    H.rotation.set((p.pitch || 0) * .8, p.yaw ?? Math.sin(t * .5) * .16, (p.tilt || 0) * .4); torso.updateMatrix();
    [-1, 1].forEach((s, i) => { sh.set(s * .42, .32, 0).applyMatrix4(torso.matrix); hv.copy(p.hands?.[i] || R[i]); if (!p.hands?.[i]) hv.y += bob; arms[i].pose(sh, hv); hands[i].position.copy(arms[i].end);
      sh.set(s * .15, -.45, 0).applyMatrix4(torso.matrix); const f = p.feet?.[i] || F[i]; hv.set(f.x * .7, f.y + .06, f.z - .05); legs[i].pose(sh, hv); feet[i].position.set(f.x * .7, Math.max(f.y - .04, f.y * .9), f.z + .04); feet[i].rotation.x = p.toe?.[i] || 0; });
  } };
};
/** Foot targets and body bob for a walk cycle, phase in radians. */
export const walk = (ph, stride = .42, lift = .2) => ({ feet: [0, Math.PI].map((o, i) => { const a = ph + o; return V(i ? .24 : -.24, .06 + Math.max(0, Math.sin(a)) * lift, -Math.cos(a) * stride); }), toe: [0, Math.PI].map(o => -Math.sin(ph + o) * .25), bob: Math.abs(Math.sin(ph)) * .04 - .05, roll: Math.sin(ph) * .02 });
