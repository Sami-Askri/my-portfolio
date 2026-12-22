// One robot rig, many robots. Feet at y=0, about 2.9 units tall, facing +z.
import { THREE, V, lerp, paint, metal, light, box, ball, rod, pill, ring, group, limb, eyes } from './kit.js';

/**
 * head: 'box' | 'round' | 'tv' | 'dome'   legs: 'feet' | 'wheel' | 'hover'
 * Returns { g, torso, head, eyes, chest, tick(t, pose) }.
 * pose: { hands:[V,V], feet:[V,V], yaw, pitch, tilt, lean, bob, happy } in the robot's own space.
 */
export const bot = (parent, { body = '#ffffff', accent = '#ff5a36', dark = '#20242e', eye = '#7ff0ff', head = 'box', legs = 'feet', scale = 1, x = 0, y = 0, z = 0, ry = 0, antenna = true } = {}) => {
  const g = group(parent, x, y, z); g.scale.setScalar(scale); g.rotation.y = ry;
  const B = paint(body), A = paint(accent), D = paint(dark, { roughness: .3 }), M = metal('#aeb6c4');
  const torso = group(g, 0, 1.3, 0), H = group(torso, 0, .98, 0);
  if (head === 'dome' || head === 'round') { const b = ball(.6, B, torso, 0, 0, 0); b.scale.set(1, .98, .86); } else box(1.12, 1.02, .8, .24, B, torso, 0, 0, 0);
  box(1.0, .16, .74, .07, A, torso, 0, -.44, 0);
  const chest = light(eye, 1.4), cl = rod(.11, .05, chest, torso, 0, .1, head === 'dome' || head === 'round' ? .51 : .41); cl.rotation.x = Math.PI / 2; cl.castShadow = false;
  rod(.15, .22, M, torso, 0, .56, 0);
  let fz = .5;
  if (head === 'box') { box(1.42, 1, .96, .28, B, H); box(1.16, .66, .1, .05, D, H, 0, 0, .46); fz = .52; }
  if (head === 'tv') { box(1.6, 1.12, .8, .12, A, H, 0, .04, 0); box(1.3, .82, .1, .05, D, H, 0, .04, .38); [-1, 1].forEach(s => { const r = rod(.025, .62, M, H, s * .22, .86, 0); r.rotation.z = -s * .5; ball(.06, M, H, s * .37, 1.13, 0); }); fz = .445; }
  if (head === 'round') { ball(.68, B, H, 0, .1, 0); const f = ball(.6, D, H, 0, .1, .17); f.scale.set(.92, .72, .9); fz = .73; }
  if (head === 'dome') { rod(.62, .34, B, H, 0, -.18, 0); const d = ball(.62, D, H, 0, -.02, 0); d.scale.y = .95; ring(.63, .05, A, H, 0, -.02, 0).rotation.x = Math.PI / 2; fz = .6; }
  if (head !== 'tv') [-1, 1].forEach(s => { const e = rod(.17, .14, A, H, s * (head === 'box' ? .76 : .68), head === 'round' ? .1 : 0, 0); e.rotation.z = Math.PI / 2; });
  const tip = light(eye, 1.6); if (antenna && head !== 'tv') { const top = head === 'box' ? .5 : head === 'round' ? .76 : .58; rod(.03, .3, M, H, 0, top + .13, 0); ball(.09, tip, H, 0, top + .32, 0).castShadow = false; }
  const E = eyes(H, head === 'tv' ? .56 : .5, .1, eye, fz, head === 'round' ? .12 : head === 'dome' ? .1 : .03);
  const arms = [-1, 1].map(s => limb(g, .52, .5, .1, M, A, V(s * .7, -.5, -.6))), hands = [-1, 1].map(() => { const h = group(g); ball(.17, B, h); [-1, 0, 1].forEach(k => { const f = pill(.045, .11, D, h, k * .085, -.02, .16); f.rotation.x = Math.PI / 2; }); return h; });
  const lg = legs === 'feet' ? [-1, 1].map(s => limb(g, .4, .4, .12, M, A, V(0, 0, 1))) : null, feet = lg ? [-1, 1].map(() => box(.4, .2, .62, .09, A, g)) : null;
  let wheel; if (legs === 'wheel') { wheel = group(g, 0, .42, 0); const w = rod(.42, .3, D, wheel); w.rotation.z = Math.PI / 2; const r = rod(.2, .34, A, wheel); r.rotation.z = Math.PI / 2; for (let i = 0; i < 6; i++) { const b = box(.31, .1, .06, .02, M, wheel); b.position.set(0, Math.cos(i * 1.047) * .4, Math.sin(i * 1.047) * .4); b.rotation.x = i * 1.047; } [-1, 1].forEach(s => box(.07, .62, .16, .03, B, g, s * .25, .62, 0)); }
  let jet; if (legs === 'hover') { rod(.2, .34, D, torso, 0, -.66, 0, .4); jet = light(eye, 1.8); const j = rod(.13, .1, jet, torso, 0, -.86, 0); j.castShadow = false; }
  const sh = V(), hip = V(), R = [V(-.86, .78, .2), V(.86, .78, .2)], F = [V(-.27, .1, .06), V(.27, .1, .06)], hv = V();
  return { g, torso, head: H, eyes: E, chest, tip, hands, wheel, mats: { B, A, D, M }, tick(t, p = {}) {
    const bob = p.bob ?? Math.sin(t * 2.2) * .025; torso.position.set(p.sway || 0, 1.3 + bob + (legs === 'hover' ? .12 + Math.sin(t * 1.7) * .08 : 0), 0); torso.rotation.set(p.lean || 0, p.twist || 0, p.roll || 0);
    H.rotation.set(p.pitch || 0, p.yaw ?? Math.sin(t * .7) * .18, p.tilt || 0); E.tick(t, p.happy || 0); torso.updateMatrix();
    [-1, 1].forEach((s, i) => { sh.set(s * .64, .28, 0).applyMatrix4(torso.matrix); hv.copy(p.hands?.[i] || R[i]); if (!p.hands?.[i]) hv.y += bob; arms[i].pose(sh, hv); hands[i].position.copy(arms[i].end);
      if (lg) { hip.set(s * .27, -.5, 0).applyMatrix4(torso.matrix); const f = p.feet?.[i] || F[i]; hv.set(f.x, f.y + .14, f.z - .06); lg[i].pose(hip, hv); feet[i].position.set(f.x, f.y, f.z + .04); feet[i].rotation.x = p.toe?.[i] || 0; } });
    if (wheel) wheel.rotation.x = p.spin || 0;
  } };
};
/** Foot targets and body bob for a walk cycle, phase in radians. */
export const walk = (ph, stride = .42, lift = .26) => ({ feet: [0, Math.PI].map((o, i) => { const a = ph + o; return V(i ? .27 : -.27, .1 + Math.max(0, Math.sin(a)) * lift, -Math.cos(a) * stride); }), toe: [0, Math.PI].map(o => -Math.sin(ph + o) * .25), bob: Math.abs(Math.sin(ph)) * .07 - .06, roll: Math.sin(ph) * .035 });
