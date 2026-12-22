// Shared building blocks: materials, rounded shapes, two-bone limbs, labels, studio light.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { THREE };

export const TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
/** 0 before a, 1 after b, smooth in between. */
export const ramp = (t, a, b) => ease((t - a) / (b - a));
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const rng = seed => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/* ---- materials ---- */
export const paint = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .46, metalness: .25, clearcoat: .35, clearcoatRoughness: .35, ...o });
export const metal = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .28, metalness: .9, ...o });
export const glass = (color, opacity = .2) => new THREE.MeshPhysicalMaterial({ color, roughness: .08, transparent: true, opacity, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide });
export const light = (color, k = 1.6) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k) });
export const setLight = (m, color, k) => m.color.set(color).multiplyScalar(k);

/* ---- shapes (all cast and receive shadows) ---- */
export const mesh = (geo, mat, parent, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = !mat.transparent; parent?.add(m); return m; };
export const box = (w, h, d, r, mat, parent, x, y, z) => mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), mat, parent, x, y, z);
export const ball = (r, mat, parent, x, y, z) => mesh(new THREE.SphereGeometry(r, 32, 22), mat, parent, x, y, z);
export const rod = (r, h, mat, parent, x, y, z, r2 = r) => mesh(new THREE.CylinderGeometry(r2, r, h, 32), mat, parent, x, y, z);
export const pill = (r, h, mat, parent, x, y, z) => mesh(new THREE.CapsuleGeometry(r, h, 8, 20), mat, parent, x, y, z);
export const ring = (r, tube, mat, parent, x, y, z) => mesh(new THREE.TorusGeometry(r, tube, 14, 56), mat, parent, x, y, z);
export const group = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent?.add(g); return g; };

/* ---- limbs ---- */
const UP = V(0, 1, 0), d_ = V(), n_ = V(), p_ = V();
/** Stretch a unit-high mesh between two points. */
export const span = (m, a, b) => { d_.subVectors(b, a); const L = d_.length() || 1e-4; m.position.copy(a).addScaledVector(d_, .5); m.scale.y = L; m.quaternion.setFromUnitVectors(UP, d_.multiplyScalar(1 / L)); };
/** Elbow or knee position for a two-bone limb from a to b, bending toward pole. */
export const joint = (a, b, l1, l2, pole, out) => {
  d_.subVectors(b, a); const L = clamp(d_.length(), .01, (l1 + l2) * .999); d_.normalize();
  const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  n_.copy(pole).addScaledVector(d_, -pole.dot(d_)).normalize();
  return out.copy(a).addScaledVector(d_, x).addScaledVector(n_, h);
};
/** An arm or leg: two rods, three round joints. Call pose(from, to). */
export const limb = (parent, l1, l2, r, mat, jointMat, pole) => {
  const a = rod(r, 1, mat, parent), b = rod(r * .85, 1, mat, parent), j = [0, 1, 2].map(i => ball(r * [1.35, 1.4, 1.2][i], jointMat, parent)), k = V(), end = V();
  return { end, pose(from, to) {
    p_.subVectors(to, from); const max = (l1 + l2) * .999; if (p_.length() > max) p_.setLength(max);
    end.copy(from).add(p_); joint(from, end, l1, l2, pole, k);
    span(a, from, k); span(b, k, end); j[0].position.copy(from); j[1].position.copy(k); j[2].position.copy(end);
  } };
};

/* ---- eyes that blink ---- */
export const eyes = (parent, gap, r, color, z, y = 0, k = 1.8) => {
  const m = light(color, k), g = group(parent, 0, y, z), e = [-1, 1].map(s => { const q = pill(r, r * 1.1, m, g, s * gap / 2); q.castShadow = false; q.scale.z = .35; return q; });
  return { g, m, tick(t, happy = 0) { const b = (t * .31) % 1, shut = b > .965 ? .12 : 1; e.forEach(q => { q.scale.y = lerp(shut, .4, happy); }); } };
};

/* ---- text on a plane ---- */
const siteFont = () => { const f = getComputedStyle(document.documentElement).getPropertyValue('--font-archivo').trim(); return f ? `${f},sans-serif` : 'sans-serif'; };
export const label = (text, { size = .3, color = '#fff', bg = null, weight = 600, pad = .35 } = {}) => {
  const c = document.createElement('canvas'), x = c.getContext('2d'), px = 72, font = `${weight} ${px}px ${siteFont()}`;
  x.font = font; c.width = Math.ceil(x.measureText(text).width + px * pad * 2); c.height = Math.ceil(px * (1 + pad * 1.3));
  if (bg) { x.fillStyle = bg; x.beginPath(); x.roundRect(0, 0, c.width, c.height, c.height * .3); x.fill(); }
  x.font = font; x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, c.width / 2, c.height / 2 + 4);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return new THREE.Mesh(new THREE.PlaneGeometry(size * c.width / c.height, size), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }));
};

/* ---- instanced helper ---- */
const o_ = new THREE.Object3D(), c_ = new THREE.Color();
export const many = (geo, mat, n, parent, shadow = true) => {
  const m = new THREE.InstancedMesh(geo, mat, n); m.castShadow = m.receiveShadow = shadow; m.frustumCulled = false; parent.add(m);
  for (let i = 0; i < n; i++) m.setColorAt(i, c_.set('#fff'));
  return { m, set(i, x, y, z, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) { o_.position.set(x, y, z); o_.scale.set(sx, sy, sz); o_.rotation.set(rx, ry, rz); o_.updateMatrix(); m.setMatrixAt(i, o_.matrix); },
    aim(i, p, dir, s) { o_.position.copy(p); o_.scale.setScalar(s); o_.quaternion.setFromUnitVectors(UP, dir); o_.updateMatrix(); m.setMatrixAt(i, o_.matrix); },
    tint(i, a, b, k = 0, gain = 1) { c_.set(a); if (b) c_.lerp(b instanceof THREE.Color ? b : new THREE.Color(b), k); m.setColorAt(i, c_.multiplyScalar(gain)); },
    done() { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } };
};

/** Points inside a drawn glyph, for swarms and shapes. */
export const glyph = (draw, n, rnd, scale) => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d', { willReadFrequently: true });
  x.fillStyle = x.strokeStyle = '#fff'; x.lineCap = x.lineJoin = 'round'; draw(x);
  const a = x.getImageData(0, 0, 128, 128).data, on = []; for (let i = 0; i < 128 * 128; i++) if (a[i * 4 + 3] > 128) on.push(i);
  return Array.from({ length: n }, () => { const i = on[(rnd() * on.length) | 0]; return V((i % 128 / 64 - 1 + rnd() / 64) * scale, (1 - (i >> 7) / 64) * scale, (rnd() - .5) * scale * .28); });
};

/** Radial falloff, so the floor fades into the black page. */
const falloff = () => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, '#fff'); g.addColorStop(.35, '#999'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); };
/** One key light, two rims from behind, very little fill, and a dark floor. Per-scene colours are ignored on purpose: every scene shares this look. */
export const studio = (c, { sun = 3, from = [5, 9, 6], size = 9, floor = 0 } = {}) => {
  const s = new THREE.DirectionalLight('#fff6ec', sun * .95); s.position.set(...from); s.castShadow = true; s.shadow.mapSize.set(c.big ? 2048 : 1024, c.big ? 2048 : 1024);
  Object.assign(s.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: .5, far: 40 }); s.shadow.radius = 5; s.shadow.normalBias = .03;
  const r1 = new THREE.DirectionalLight('#ff5a1f', 3.2); r1.position.set(-7, 1.6, -5); const r2 = new THREE.DirectionalLight('#ffffff', 2.2); r2.position.set(6, 5, -8);
  c.scene.add(s, r1, r2, new THREE.HemisphereLight('#ffffff', '#1a1512', .2));
  if (floor !== null) { const f = new THREE.Mesh(new THREE.PlaneGeometry(size * 3.4, size * 3.4), new THREE.MeshStandardMaterial({ color: '#1f1d1c', roughness: .6, metalness: .2, transparent: true, alphaMap: falloff(), depthWrite: false })); f.rotation.x = -Math.PI / 2; f.position.y = floor - .004; f.receiveShadow = true; f.renderOrder = -1; c.scene.add(f); }
  return s;
};
