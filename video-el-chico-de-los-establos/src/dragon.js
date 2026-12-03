// dragon.js: sets and props for "En este pueblo, todos nacen con un poder".
// Castle plaza (with battle ring), family feast hall, stable with horses, throne room, prophecy wall, river at night.
import * as THREE from 'three';
import { LIGHTS } from './core.js';
import { canvasTex, mat, tmat, glow, box, at, grp, sign, rng, shade, clamp, remap, lerp, E, PRE } from './util.js';
import { TEX, floor, bunting, lampPost, tree, bush, windowPane, sky } from './sets.js';
import { skyDome, hills } from './town.js';
import { VTEX, halfTimber, fountain, stall } from './village.js';

const PI = Math.PI;
const rep = (t, x, y) => { const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(x, y); c.needsUpdate = true; return c; };
Object.assign(LIGHTS, {
  townNight: { amb: 0.55, hemi: 0.5, sun: 0.95, dir: [-8, 14, 10], sunColor: '#c6d0f2', bg: '#1a2340', exposure: 1.08 },
  stable: { amb: 1.0, hemi: 0.6, sun: 1.2, dir: [8, 14, 10], sunColor: '#ffc982', bg: '#3a2414', exposure: 1.02 },
  storm: { amb: 0.85, hemi: 0.7, sun: 1.0, dir: [-10, 20, 9], sunColor: '#e8c8c0', bg: '#6a6f86', exposure: 0.98 },
  crypt: { amb: 0.35, hemi: 0.2, sun: 0.5, dir: [4, 10, 12], sunColor: '#ffb060', bg: '#0e0a08', exposure: 1.0 },
});
const STONE = (c = '#c9c2b4') => canvasTex(256, 256, (g, w, h) => { g.fillStyle = shade(c, -0.3); g.fillRect(0, 0, w, h); const r = rng(9);
  for (let j = 0; j < 8; j++) for (let i = -1; i < 5; i++) { g.fillStyle = shade(c, (r() - 0.5) * 0.16); g.fillRect(i * 64 + (j % 2) * 32 + 2, j * 32 + 2, 60, 28); } });
const stoneM = (c, x = 3, y = 3) => tmat(rep(STONE(c), x, y));

// ───────── power tag: dark pill with a coloured icon + word, floats above a head (billboard)
const ICON = {
  fire(g, x, y, s) { g.fillStyle = '#ff7a1a'; g.beginPath(); g.moveTo(x, y - s); g.bezierCurveTo(x + s * 0.9, y - s * 0.2, x + s * 0.7, y + s, x, y + s); g.bezierCurveTo(x - s * 0.7, y + s, x - s * 0.9, y - s * 0.1, x - s * 0.2, y - s * 0.4); g.closePath(); g.fill(); g.fillStyle = '#ffe14a'; g.beginPath(); g.ellipse(x, y + s * 0.45, s * 0.35, s * 0.45, 0, 0, 7); g.fill(); },
  earth(g, x, y, s) { g.fillStyle = '#b07a3a'; g.beginPath(); g.moveTo(x - s, y + s * 0.8); g.lineTo(x - s * 0.4, y - s * 0.6); g.lineTo(x + s * 0.2, y - s * 0.1); g.lineTo(x + s * 0.5, y - s * 0.8); g.lineTo(x + s, y + s * 0.8); g.closePath(); g.fill(); },
  wind(g, x, y, s) { g.strokeStyle = '#7fe3ff'; g.lineWidth = s * 0.28; g.lineCap = 'round'; for (const [dy, l] of [[-0.5, 1], [0.1, 0.7], [0.7, 0.9]]) { g.beginPath(); g.moveTo(x - s, y + dy * s); g.lineTo(x + s * (l - 0.3), y + dy * s); g.arc(x + s * (l - 0.3), y + dy * s - s * 0.25, s * 0.25, PI / 2, -PI / 2, true); g.stroke(); } },
  bolt(g, x, y, s) { g.fillStyle = '#ffe23a'; g.beginPath(); g.moveTo(x + s * 0.2, y - s); g.lineTo(x - s * 0.6, y + s * 0.15); g.lineTo(x - s * 0.05, y + s * 0.15); g.lineTo(x - s * 0.3, y + s); g.lineTo(x + s * 0.6, y - s * 0.2); g.lineTo(x + s * 0.05, y - s * 0.2); g.closePath(); g.fill(); },
  q(g, x, y, s) { g.fillStyle = '#ffffff'; g.font = `900 ${s * 2.1}px Montserrat`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', x, y + 4); },
};
export const POWERS = { fire: ['FUEGO', '#ff7a1a'], earth: ['TIERRA', '#c08a48'], wind: ['VIENTO', '#7fe3ff'], bolt: ['ELECTRICIDAD', '#ffe23a'], q: ['', '#ffffff'] };
export function tag(parent, kind) {
  const [word, col] = POWERS[kind]; const c = document.createElement('canvas'); c.width = 640; c.height = 128; const g = c.getContext('2d');
  g.font = '900 64px Montserrat'; const tw = word ? g.measureText(word).width : 0, w = (word ? tw + 150 : 110), x0 = (640 - w) / 2;
  g.fillStyle = '#17171c'; g.strokeStyle = col; g.lineWidth = 8; g.beginPath(); g.roundRect(x0, 14, w, 100, 22); g.fill(); g.stroke();
  ICON[kind](g, word ? x0 + 62 : 320, 64, 30); if (word) { g.fillStyle = '#ffffff'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(word, x0 + 112, 68); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false })); s.visible = false; parent.add(s); PRE.push(() => { s.visible = false; });
  s.on = (av, sc = 1, pop = 1, dy = 0) => { s.visible = pop > 0.01; const p = av.root.position, k = av.root.scale.x, e = E.back(clamp(pop)); s.position.set(p.x, p.y + (7.0 + dy) * k, p.z); s.scale.set(5.0 * sc * k * e, 1.0 * sc * k * e, 1); return s; };
  return s;
}

// ───────── horse: blocky, looks along +z. h.bow(k) lowers the head and kneels the front legs. h.nuzzle(k) reaches the head forward-down.
export function horse(color = '#7a4a2a', mane = '#2a1a10', o = {}) {
  const g = grp(), m = mat(color), dm = mat(shade(color, -0.2)), body = grp(); g.add(body);
  body.add(at(box(2.4, 2.4, 5.2, m, 0.3), 0, 4.2, 0));
  const legs = []; for (const [x, z] of [[-0.8, 1.9], [0.8, 1.9], [-0.8, -1.9], [0.8, -1.9]]) { const p = grp(at(box(0.8, 3.2, 0.8, dm, 0.12), 0, -1.6, 0), at(box(0.9, 0.5, 0.9, '#2a2420'), 0, -3.05, 0)); p.position.set(x, 3.2, z); body.add(p); legs.push(p); }
  const neck = grp(); neck.position.set(0, 5, 2.2); body.add(neck);
  const nk = box(1.4, 3.4, 1.6, m, 0.2); nk.position.set(0, 1.3, 0.5); nk.rotation.x = 0.45; neck.add(nk);
  const head = grp(); head.position.set(0, 2.9, 1.2); neck.add(head);
  head.add(at(box(1.4, 1.5, 2.8, m, 0.2), 0, 0, 1.0), at(box(1.3, 1.1, 0.4, shade(color, 0.1), 0.1), 0, -0.25, 2.45));
  for (const s of [-1, 1]) { head.add(at(box(0.35, 0.7, 0.3, m, 0.05), s * 0.45, 1.05, 0.1)); const e = box(0.08, 0.32, 0.32, '#111'); e.position.set(s * 0.72, 0.25, 1.0); head.add(e); const sh = box(0.05, 0.1, 0.1, '#fff'); sh.position.set(s * 0.76, 0.33, 1.06); head.add(sh); }
  if (o.blaze) head.add(at(box(0.5, 0.06, 2.0, '#ffffff'), 0, 0.76, 1.3));
  const mn = box(0.5, 3.4, 0.6, mane, 0.1); mn.position.set(0, 1.6, -0.25); mn.rotation.x = 0.45; neck.add(mn);
  const tail = box(0.5, 2.6, 0.5, mane, 0.15); tail.position.set(0, 3.6, -2.9); tail.rotation.x = -0.4; body.add(tail);
  if (o.saddle) body.add(at(box(2.6, 0.4, 2.2, o.saddle, 0.1), 0, 5.5, -0.2), at(box(2.7, 1.4, 1.6, shade(o.saddle, -0.2)), 0, 4.8, -0.2));
  g.traverse(x => { if (x.isMesh) x.castShadow = true; });
  g.reset = () => { body.position.set(0, 0, 0); body.rotation.set(0, 0, 0); neck.rotation.set(0, 0, 0); head.rotation.set(0, 0, 0); legs.forEach(l => l.rotation.set(0, 0, 0)); tail.rotation.z = 0; return g; };
  g.idle = t => { head.rotation.x = Math.sin(t * 1.4 + color.length) * 0.06; tail.rotation.z = Math.sin(t * 2.1) * 0.2; return g; };
  g.bow = k => { k = clamp(k); neck.rotation.x = 0.9 * k; head.rotation.x = 0.4 * k; legs[0].rotation.x = legs[1].rotation.x = -1.2 * k; body.rotation.x = 0.28 * k; body.position.y = -1.3 * k; body.position.z = 0.4 * k; return g; };
  g.nuzzle = k => { k = clamp(k); neck.rotation.x = 0.55 * k; head.rotation.x = 0.25 * k; return g; };
  g.walk = t => { legs.forEach((l, i) => { l.rotation.x = Math.sin(t * 6 + (i === 0 || i === 3 ? 0 : PI)) * 0.4; }); body.position.y = Math.abs(Math.sin(t * 6)) * 0.12; return g; };
  return g;
}

// ───────── crown, beard, cape, sword, glowing eyes, Zoro's gear
export function crown(c = '#f2c230', gem = '#e8243a', s = 1) { const g = grp(); const band = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.34, 24, 1, true), mat(c, { side: THREE.DoubleSide, emissive: '#5a3a00' })); band.position.y = 0.17; g.add(band);
  for (let i = 0; i < 8; i++) { const a = i * PI / 4, p = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.42, 4), mat(c, { emissive: '#5a3a00' })); p.position.set(Math.sin(a) * 0.6, 0.52, Math.cos(a) * 0.6); g.add(p); }
  g.add(at(box(0.18, 0.18, 0.1, glow(gem, 1.2)), 0, 0.18, 0.66)); g.scale.setScalar(s); return g; }
export function beard(av, c = '#f4f4f4') { const b = box(1.1, 0.75, 0.3, c, 0.12); b.position.set(0, 0.2, 0.55); av.head.add(b); const m = box(0.7, 0.16, 0.2, c, 0.05); m.position.set(0, 0.52, 0.62); av.head.add(m); return b; }
export function cape(av, c = '#b8323a', trim = '#f4f4f4') { const cp = box(2.3, 3.6, 0.15, c, 0.05); cp.position.set(0, 0.4, -0.62); av.hip.add(cp); const tr = box(2.5, 0.35, 1.3, trim, 0.1); tr.position.set(0, 2.05, -0.1); av.hip.add(tr); return cp; }
export function sword(blade = '#dfe6ee') { const g = grp(); const b1 = box(0.28, 2.0, 0.1, mat(blade, { emissive: '#222' })), b2 = box(0.28, 1.8, 0.1, mat(blade, { emissive: '#222' }));
  b1.position.y = 1.4; b2.position.y = 3.3; g.add(at(box(0.22, 0.8, 0.22, '#5a3620'), 0, 0, 0), at(box(1.1, 0.2, 0.3, '#d9b34a'), 0, 0.42, 0), b1, b2); g.blades = [b1, b2]; return g; }
export function goldEyes(av) { const g = grp(), m = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffc21a').multiplyScalar(2.2), toneMapped: false, transparent: true });
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CircleGeometry(0.11, 20), m); e.scale.y = 1.35; const a = s * 0.5; e.position.set(Math.sin(a) * 0.645, 0.72, Math.cos(a) * 0.645); e.rotation.y = a; g.add(e); }
  g.visible = false; av.head.add(g); PRE.push(() => { g.visible = false; }); g.on = (k = 1) => { g.visible = k > 0.02; m.opacity = clamp(k); return g; }; return g; }
const skullTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#eeeae0'; g.fillRect(0, 0, w, h); g.fillStyle = '#18100e';
  for (const s of [-1, 1]) { g.beginPath(); g.ellipse(128 + s * 52, 104, 34, 30, s * 0.25, 0, 7); g.fill(); }
  g.beginPath(); g.moveTo(128, 140); g.lineTo(114, 166); g.lineTo(142, 166); g.closePath(); g.fill();
  g.fillStyle = '#18100e'; g.fillRect(62, 186, 132, 44); g.fillStyle = '#eeeae0'; for (let i = 0; i < 8; i++) g.fillRect(66 + i * 16, 190, 12, 16), g.fillRect(66 + i * 16, 210, 12, 16);
  g.strokeStyle = '#6a6258'; g.lineWidth = 4; g.beginPath(); g.moveTo(150, 10); g.lineTo(140, 40); g.lineTo(158, 58); g.lineTo(146, 76); g.stroke(); });
export function zoroGear(av) {
  av.hair.visible = false; const H = av.head;
  const fm = new THREE.MeshLambertMaterial({ map: skullTex }), sm = mat('#e4dfd2'), mask = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.45, 1.45), [sm, sm, sm, sm, fm, sm]); mask.position.y = 0.66; mask.castShadow = true; H.add(mask);
  const eyeM = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff2a1a').multiplyScalar(2.4), toneMapped: false });
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CircleGeometry(0.1, 16), eyeM); e.position.set(s * 0.3, 0.84, 0.735); H.add(e);
    const horn = grp(); const h1 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 0.7, 10), mat('#2a1a14')); h1.position.y = 0.3; const h2 = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.9, 10), mat('#2a1a14')); h2.position.set(0, 1.0, 0); h2.rotation.z = -s * 0.35; horn.add(h1, h2); horn.position.set(s * 0.72, 1.2, 0); horn.rotation.z = -s * 0.75; H.add(horn); }
  // bone necklace + shoulder spikes
  const bm = mat('#f2eee2'); for (let i = 0; i < 9; i++) { const a = -1.15 + i * 2.3 / 8, b = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.55, 8), bm); b.position.set(Math.sin(a) * 0.95, 1.7 - Math.cos(a * 1.1) * 0.25 + 0.15, 0.55 + Math.cos(a) * 0.05); b.rotation.x = PI; b.rotation.z = a * 0.5; av.hip.add(b); }
  av.hip.add(at(box(1.9, 0.14, 0.2, '#6a5a48'), 0, 1.75, 0.53));
  for (const s of [-1, 1]) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.8, 8), bm); sp.position.set(s * 1.5, 2.15, 0); sp.rotation.z = -s * 0.5; av.hip.add(sp); }
  av.hip.add(at(box(2.05, 0.35, 1.05, '#2a1a14'), 0, 0.15, 0));
  return mask;
}

// ───────── effects (pure functions of time)
const glowDot = canvasTex(64, 64, g => { const r = g.createRadialGradient(32, 32, 1, 32, 32, 31); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.4, 'rgba(255,255,255,0.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
const addSprite = c => new THREE.Sprite(new THREE.SpriteMaterial({ map: glowDot, color: new THREE.Color(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
// flames: rising embers around a point / body. at(t, pos, sc, k) k = strength 0..1
export function flames(parent, n = 40, seed = 3) { const g = grp(), r = rng(seed), ps = []; for (let i = 0; i < n; i++) { const s = addSprite(['#ff5a10', '#ff9a20', '#ffd040'][i % 3]); s.userData = { a: r() * 6.28, rad: 0.3 + r() * 1.2, p: r(), v: 0.8 + r() * 0.8, s: 0.6 + r() * 0.9 }; g.add(s); ps.push(s); }
  const L = new THREE.PointLight('#ff8a30', 0, 14, 2); g.add(L); g.visible = false; parent.add(g); PRE.push(() => { g.visible = false; });
  return { at(t, pos, sc = 1, k = 1, h = 6) { g.visible = k > 0.01; if (!g.visible) return; g.position.set(pos[0], pos[1], pos[2]); g.scale.setScalar(sc); L.intensity = 60 * k; L.position.y = 2;
    for (const s of ps) { const u = s.userData, q = (u.p + t * u.v) % 1; s.position.set(Math.cos(u.a + t * 2) * u.rad * (1 - q * 0.6), q * h, Math.sin(u.a + t * 2) * u.rad * 0.6 * (1 - q * 0.6)); s.scale.setScalar(u.s * (1 - q) * 1.6 * k + 0.001); s.material.opacity = (1 - q) * k; } } }; }
// lightning: zigzag glowing bolts between a and b, re-randomised every 3 frames
export function bolts(parent, n = 3, color = '#bfe6ff') { const g = grp(), segs = []; const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(2.5), toneMapped: false });
  for (let i = 0; i < n * 7; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 1), m); g.add(b); segs.push(b); } g.visible = false; parent.add(g); PRE.push(() => { g.visible = false; });
  return { at(t, a, b, k = 1) { g.visible = k > 0.01; if (!g.visible) return; const fr = Math.floor(t * 10), r = rng(fr + 7);
    for (let j = 0; j < n; j++) { let p = new THREE.Vector3(...a); for (let i = 0; i < 7; i++) { const q = (i + 1) / 7, nx = new THREE.Vector3(lerp(a[0], b[0], q) + (i < 6 ? (r() - 0.5) * 1.6 : 0), lerp(a[1], b[1], q) + (i < 6 ? (r() - 0.5) * 1.6 : 0), lerp(a[2], b[2], q) + (i < 6 ? (r() - 0.5) * 1.0 : 0)), s = segs[j * 7 + i];
      s.position.copy(p).lerp(nx, 0.5); s.lookAt(nx); s.scale.set(k, k, p.distanceTo(nx) + 0.1); p = nx; } } } }; }
// wind swirl: translucent rotating rings
export function swirl(parent) { const g = grp(), rs = []; for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1.4 + i * 0.5, 0.08, 6, 40, PI * 1.3), new THREE.MeshBasicMaterial({ color: new THREE.Color('#c8f4ff').multiplyScalar(1.6), transparent: true, opacity: 0.7, toneMapped: false })); r.rotation.x = PI / 2; r.position.y = 0.8 + i * 1.3; g.add(r); rs.push(r); }
  g.visible = false; parent.add(g); PRE.push(() => { g.visible = false; }); return { at(t, pos, k = 1, sc = 1) { g.visible = k > 0.01; if (!g.visible) return; g.position.set(...pos); g.scale.setScalar(sc * (0.6 + 0.4 * k)); rs.forEach((r, i) => { r.rotation.z = t * (5 + i) + i; r.material.opacity = 0.7 * k; }); } }; }
// earth: rocks bursting up from the ground
export function rocks(parent, n = 10, seed = 4) { const g = grp(), r = rng(seed), rs = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.4 + r() * 0.4, 0), mat(['#8a6a48', '#a07a50', '#6a5038'][i % 3])); m.castShadow = true; m.userData = { a: r() * 6.28, d: 1 + r() * 2, v: 4 + r() * 4, del: r() * 0.2 }; g.add(m); rs.push(m); }
  g.visible = false; parent.add(g); PRE.push(() => { g.visible = false; }); return { at(dt, pos) { g.visible = dt >= 0; if (!g.visible) return; g.position.set(...pos); for (const m of rs) { const u = m.userData, q = Math.max(0, dt - u.del); const y = Math.max(0.3, u.v * q - 6 * q * q); m.position.set(Math.cos(u.a) * u.d * Math.min(1, q * 3), y, Math.sin(u.a) * u.d * Math.min(1, q * 3)); m.rotation.set(q * 3, q * 2, 0); } } }; }
// impact star burst (punches, knock-outs)
export function impact(parent) { const g = grp(), rays = []; for (let i = 0; i < 10; i++) { const b = box(0.25, 0.25, 1, glow('#fff2a0', 2.2)); b.rotation.y = i * PI / 5; g.add(b); rays.push(b); } const c = addSprite('#ffffff'); g.add(c);
  g.visible = false; parent.add(g); PRE.push(() => { g.visible = false; }); return { at(dt, pos, sc = 1) { g.visible = dt >= 0 && dt < 0.4; if (!g.visible) return; g.position.set(...pos); const k = dt / 0.4; g.scale.setScalar(sc); rays.forEach((b, i) => { const a = i * PI / 5; b.position.set(Math.sin(a) * (0.8 + k * 2.5), Math.cos(a) * (0.8 + k * 2.5), 0); b.rotation.set(0, 0, -a); b.scale.set(1 - k, (1 - k) * 3, 1); b.rotation.x = PI / 2; }); c.scale.setScalar(5 * (1 - k)); } }; }
// fireflies at night
export function fireflies(parent, n = 30, box3 = [[-20, 20], [1, 6], [-10, 10]]) { const g = grp(), r = rng(11), fs = []; for (let i = 0; i < n; i++) { const s = addSprite('#d8ff7a'); s.userData = [lerp(...box3[0], r()), lerp(...box3[1], r()), lerp(...box3[2], r()), r() * 6]; g.add(s); fs.push(s); } parent.add(g);
  return { at(t) { fs.forEach(s => { const [x, y, z, p] = s.userData; s.position.set(x + Math.sin(t * 0.5 + p) * 0.8, y + Math.sin(t * 0.8 + p * 2) * 0.5, z); s.scale.setScalar(0.35 + 0.25 * Math.sin(t * 3 + p * 5)); }); } }; }

// ───────── castle: stone keep with crenellations, gate, king's balcony, round towers with red roofs, banners
export function castle(o = {}) {
  const g = grp(), sM = stoneM('#d2cabb', 4, 3), crown = (w, y, z, d = 1) => { for (let x = -w / 2 + 0.8; x <= w / 2; x += 2.2) g.add(at(box(1.2, 1.4, d, sM), x, y + 0.7, z)); };
  g.add(at(box(28, 16, 10, sM), 0, 8, 0)); crown(28, 16, 4.6);
  g.add(at(box(7, 9, 0.6, '#1e1410'), 0, 4.5, 5.0), at(box(6, 8, 0.4, '#7a4a26'), 0, 4, 5.25)); for (const x of [-2, 0, 2]) g.add(at(box(0.25, 8, 0.3, '#3a2414'), x, 4, 5.5));
  // balcony at y 10
  g.add(at(box(10, 0.6, 4, sM), 0, 10, 6.6)); for (let x = -4.6; x <= 4.6; x += 0.92) g.add(at(box(0.35, 1.6, 0.35, '#efe8da'), x, 11.1, 8.4)); g.add(at(box(10, 0.35, 0.6, '#efe8da'), 0, 12, 8.4));
  g.add(at(box(4, 5, 0.3, '#2a1a14'), 0, 12.8, 5.05));
  for (const x of [-10, -6, 6, 10]) g.add(at(windowPane(1.6, 2.6, '#2a3550'), x, 12.4, 5.05));
  const ban = (x, y) => { const b = grp(at(box(2.4, 5, 0.1, '#b8323a'), 0, 0, 0)); const d = box(1.1, 1.1, 0.06, '#f2c230'); d.rotation.z = PI / 4; d.position.set(0, 0.4, 0.06); b.add(d, at(box(2.6, 0.3, 0.3, '#5a3620'), 0, 2.55, 0)); b.position.set(x, y, 5.12); g.add(b); };
  for (const x of [-11, -5.5, 5.5, 11]) ban(x, 7);
  for (const s of [-1, 1]) { const tw = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.5, 26, 24), stoneM('#c8c0b0', 6, 4)); tw.position.set(s * 16, 13, 1); tw.castShadow = tw.receiveShadow = true; g.add(tw);
    const rf = new THREE.Mesh(new THREE.ConeGeometry(5.2, 9, 24), mat(s < 0 ? '#3d6fe0' : '#b8323a')); rf.position.set(s * 16, 30.5, 1); rf.castShadow = true; g.add(rf);
    g.add(at(box(0.15, 4, 0.15, '#3a2a1a'), s * 16, 36.5, 1), at(box(2.4, 1.4, 0.08, '#f2c230'), s * 16 + 1.2, 37.6, 1)); g.add(at(windowPane(1.4, 2.4, '#2a3550'), s * 16, 18, 5.4)); }
  // central tower with gold cone
  g.add(at(box(9, 10, 7, sM), 0, 21, -1)); crown(9, 26, 2.4); const cn = new THREE.Mesh(new THREE.ConeGeometry(4.2, 7, 4), mat('#e0a92a', { emissive: '#3a2600' })); cn.rotation.y = PI / 4; cn.position.set(0, 29.5, -1); g.add(cn);
  g.balcony = [0, 10.3, 7.2]; return g;
}
// ───────── plaza in front of the castle; o.arena adds the battle ring and benches, o.time = 'night'
export function plaza(o = {}) {
  const night = o.time === 'night', g = grp(night ? skyDome('night') : sky(o.storm ? '#7a7f96' : '#3a9cf0', o.storm ? '#c9b8b8' : '#bfe6ff'), hills(night ? '#1d3320' : '#6fae52', -170));
  g.add(at(floor(240, 200, TEX.grass(night ? '#2b4a26' : '#6fbf52'), 6), 0, -0.04, -20), at(floor(70, 64, VTEX.cobble(night ? '#7c7a86' : '#c8bfae'), 3.2), 0, 0, 6));
  g.add(at(castle(), 0, 0, -30));
  const walls = ['#f3e6c8', '#f2c9c0', '#f6e0a0', '#cfe0ea', '#d6ead0', '#efd1e6'], roofs = ['#b5532f', '#6b3a2a', '#4a4f5c', '#a0452a']; let k = 0;
  const H = (x, z, ry) => { g.add(at(halfTimber({ w: 11, wall: walls[k % 6], roof: roofs[k % 4], seed: k + 5, floors: 2 + (k % 3 === 1 ? 1 : 0), lit: night ? 0.7 : 0 }), x, 0, z, ry)); k++; };
  for (const z of [-10, 2, 14, 26]) { H(-33, z, PI / 2); H(33, z, -PI / 2); } for (const x of [-18, -6, 6, 18]) H(x, 44, PI);
  const BC = ['#e94b5f', '#f2b01e', '#3d6fe0', '#2f9e55', '#ffffff', '#8a4fd0']; g.add(at(bunting(30, BC), -15, 10, -14), at(bunting(30, BC), 15, 10, -14));
  if (o.arena) { const sand = new THREE.Mesh(new THREE.CylinderGeometry(13, 13, 0.2, 48), tmat(rep(TEX.concrete('#e8d29a'), 4, 4))); sand.position.set(0, 0.1, 4); sand.receiveShadow = true; g.add(sand);
    for (let i = 0; i < 16; i++) { const a = i * PI / 8; g.add(at(box(0.35, 2.6, 0.35, '#7a4a26'), Math.sin(a) * 13.6, 1.3, 4 + Math.cos(a) * 13.6)); }
    const rope = new THREE.Mesh(new THREE.TorusGeometry(13.6, 0.1, 6, 64), mat('#e8d8b0')); rope.rotation.x = PI / 2; rope.position.set(0, 2.2, 4); g.add(rope);
    g.add(at(sign('GRAN BATALLA', 12, 2.2, { bg: '#b8323a', fg: '#fff3d6', border: '#f2c230' }), 0, 7.6, -24.6));
  } else { g.add(at(fountain(), 0, 0, 6), at(stall('#e84b6a', '#ff7a3a'), -18, 0, -6, 0.3), at(stall('#2f7de1', '#7fd04a'), 18, 0, -6, -0.3)); }
  for (const [x, z] of [[-24, 2], [24, 2], [-24, 24], [24, 24]]) g.add(at(lampPost(9), x, 0, z));
  if (night) for (const [x, z] of [[-24, 2], [24, 2]]) { const L = new THREE.PointLight('#ffd9a0', 200, 26, 2); L.position.set(x, 9.6, z); g.add(L); }
  return { group: g, light: night ? 'townNight' : o.storm ? 'storm' : 'outdoor', balcony: [0, 10.3, -22.8] };
}
// ───────── feast hall: stone walls, long table with food, fireplace, banners
export function hall() {
  const g = grp(), sM = stoneM('#bfb4a2', 6, 2); g.add(at(floor(50, 34, TEX.wood('#b07840'), 5), 0, 0, 8));
  g.add(at(box(50, 16, 1, sM), 0, 8, -9), at(box(1, 16, 34, sM), -20, 8, 8), at(box(1, 16, 34, sM), 20, 8, 8));
  g.add(at(box(36, 0.1, 6, '#b8323a'), 0, 0.06, 10));
  const fp = grp(at(box(8, 7, 2, stoneM('#8a8278', 2, 2)), 0, 3.5, 0), at(box(5, 4, 0.4, '#1a0e08'), 0, 2, 1.0), at(box(9, 0.6, 2.6, '#6a5a4a'), 0, 7.2, 0.2)); g.add(at(fp, 0, 0, -8.2));
  const fl = flames(g, 26, 9); const fL = new THREE.PointLight('#ff9040', 120, 30, 2); fL.position.set(0, 3, -5); g.add(fL);
  for (const x of [-13, -7, 7, 13]) { const b = grp(at(box(3, 7, 0.1, x < 0 ? '#3d6fe0' : '#b8323a'), 0, 0, 0)); const d = box(1.3, 1.3, 0.06, '#f2c230'); d.rotation.z = PI / 4; d.position.z = 0.06; b.add(d); g.add(at(b, x, 9, -8.4)); }
  // long table along x, at z 4
  const tb = grp(at(box(22, 0.5, 5, '#7a4a26'), 0, 2.9, 0), at(box(22.4, 0.06, 5.4, '#f4ecd8'), 0, 3.18, 0)); for (const x of [-10, 10]) for (const z of [-2, 2]) tb.add(at(box(0.6, 2.9, 0.6, '#5a3620'), x, 1.45, z));
  const r = rng(6), FOOD = ['#c8702a', '#e0a040', '#d23a2a', '#ffd23f', '#7fc04a', '#e8c888'];
  for (let i = 0; i < 16; i++) { const x = -9.5 + i * 1.27, z = (i % 2 ? 1 : -1) * 1.1; const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.1, 18), mat('#f2f2f2')); pl.position.set(x, 3.26, z); tb.add(pl);
    const f = new THREE.Mesh(i % 3 ? new THREE.SphereGeometry(0.45, 12, 9) : new THREE.BoxGeometry(0.9, 0.5, 0.6), mat(FOOD[Math.floor(r() * 6)])); f.position.set(x, 3.6, z); f.castShadow = true; tb.add(f); }
  const roast = new THREE.Mesh(new THREE.SphereGeometry(1.2, 18, 12), mat('#a8551e')); roast.scale.set(1.3, 0.8, 1); roast.position.set(0, 3.9, 0); tb.add(roast, at(new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 0.12, 24), mat('#d9b34a')), 0, 3.25, 0));
  g.add(at(tb, 0, 0, 4));
  const ch = (x, z, ry, big) => { const c = grp(at(box(2, 0.3, 2, big ? '#b8323a' : '#7a4a26'), 0, 1.6, 0), at(box(2, big ? 5 : 3, 0.3, big ? '#d9b34a' : '#7a4a26'), 0, big ? 4 : 3, -0.9)); for (const a of [-0.8, 0.8]) for (const b of [-0.8, 0.8]) c.add(at(box(0.25, 1.6, 0.25, '#5a3620'), a, 0.8, b)); g.add(at(c, x, 0, z, ry)); };
  ch(0, 0.2, 0, true);
  for (const x of [-7, -3.5, 3.5, 7]) ch(x, 0.6, 0, false);
  const chand = grp(at(new THREE.Mesh(new THREE.TorusGeometry(3, 0.15, 6, 32), mat('#3a2a1a')), 0, 0, 0)); chand.children[0].rotation.x = PI / 2; for (let i = 0; i < 8; i++) { const a = i * PI / 4; chand.add(at(box(0.25, 0.6, 0.25, '#fff4d8'), Math.sin(a) * 3, 0.4, Math.cos(a) * 3), at(box(0.15, 0.3, 0.15, glow('#ffc860', 2)), Math.sin(a) * 3, 0.85, Math.cos(a) * 3)); } g.add(at(chand, 0, 12.5, 4));
  return { group: g, light: 'warm', update: t => fl.at(t, [0, 0.6, -6.8], 0.9, 1, 3), seat: [0, 0.2] };
}
// ───────── stable: plank walls, straw floor, four horses in stalls facing +z, hay, lantern
export function stable() {
  const g = grp(), straw = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#c89a4a'; c.fillRect(0, 0, w, h); const r = rng(3); c.lineWidth = 2; for (let i = 0; i < 260; i++) { c.strokeStyle = ['#e8c070', '#a87a30', '#f2d890'][i % 3]; const x = r() * w, y = r() * h, a = r() * PI; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14); c.stroke(); } });
  g.add(at(floor(60, 40, straw, 4), 0, 0, 8)); const wd = tmat(rep(TEX.wood('#8a5a32'), 6, 2));
  g.add(at(box(60, 16, 1, wd), 0, 8, -10), at(box(1, 16, 40, wd), -24, 8, 8), at(box(1, 16, 40, wd), 24, 8, 8));
  for (let x = -21; x <= 21; x += 6) g.add(at(box(0.8, 16, 0.8, '#5a3620'), x, 8, -9.2)); g.add(at(box(60, 0.8, 0.8, '#5a3620'), 0, 13, -9.2));
  const horses = []; const HC = [['#7a4a2a', '#2a1a10'], ['#3a2a22', '#111'], ['#c89a5a', '#f4e8c8'], ['#f0ece4', '#c8c0b0']];
  for (let i = 0; i < 4; i++) { const x = -15 + i * 10; g.add(at(box(0.5, 4, 9, '#6a4024'), x - 5, 2, -4.5), at(box(9.6, 0.5, 0.5, '#6a4024'), x, 3.4, 0.2)); const h = horse(HC[i][0], HC[i][1], { blaze: i === 1 }); h.position.set(x, 0, -5); g.add(h); horses.push(h); }
  g.add(at(box(0.5, 4, 9, '#6a4024'), 25, 2, -4.5));
  for (const [x, z] of [[-20, 6], [-18, 9], [19, 8]]) g.add(at(box(3, 2, 2, '#e0b860', 0.1), x, 1, z));
  g.add(at(box(1.2, 1.2, 1.2, '#6a6e76', 0.1), 8, 0.6, 6));
  const lamp = grp(at(box(0.8, 1.2, 0.8, glow('#ffc860', 1.8)), 0, 0, 0), at(box(1, 0.2, 1, '#2a2420'), 0, 0.7, 0)); g.add(at(lamp, 0, 11, 0)); const L = new THREE.PointLight('#ffb060', 260, 40, 2); L.position.set(0, 10, 2); g.add(L);
  const dust = grp(); { const r = rng(4); for (let i = 0; i < 30; i++) { const s = addSprite('#ffe0a0'); s.material.opacity = 0.4; s.userData = [r() * 40 - 20, r() * 10 + 1, r() * 14 - 4, r() * 6]; dust.add(s); } } g.add(dust);
  return { group: g, light: 'stable', horses, update: t => { dust.children.forEach(s => { const [x, y, z, p] = s.userData; s.position.set(x + Math.sin(t * 0.3 + p), y + Math.sin(t * 0.4 + p) * 0.6, z); s.scale.setScalar(0.18); }); } };
}
// ───────── throne room
export function throne() {
  const g = grp(), sM = stoneM('#e4dccb', 6, 2); g.add(at(floor(50, 40, TEX.checker('#e8e0d0', '#b8a888'), 6), 0, 0, 8));
  g.add(at(box(50, 18, 1, sM), 0, 9, -10), at(box(1, 18, 40, sM), -18, 9, 8), at(box(1, 18, 40, sM), 18, 9, 8));
  g.add(at(box(6, 0.1, 30, '#b8323a'), 0, 0.06, 6), at(box(10, 1, 5, '#e8e0d0'), 0, 0.5, -7));
  const th = grp(at(box(3.4, 0.6, 3, '#b8323a'), 0, 2.6, 0), at(box(3.8, 7, 0.6, '#d9b34a'), 0, 4.6, -1.3), at(box(0.6, 2.4, 3, '#d9b34a'), -1.9, 2.4, 0), at(box(0.6, 2.4, 3, '#d9b34a'), 1.9, 2.4, 0), at(box(3, 5.4, 0.2, '#b8323a'), 0, 4.8, -0.95));
  const cr = crown('#f2c230', '#3d6fe0', 2.2); cr.position.set(0, 8.2, -1.3); th.add(cr); g.add(at(th, 0, 1, -7));
  for (const x of [-13, -7, 7, 13]) for (const z of [-2, 10]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.1, 18, 16), mat('#efe8da')); p.position.set(x, 9, z); p.castShadow = true; g.add(p); }
  for (const x of [-10, 10]) { const b = grp(at(box(3.4, 9, 0.1, '#b8323a'), 0, 0, 0)); const d = box(1.5, 1.5, 0.06, '#f2c230'); d.rotation.z = PI / 4; d.position.z = 0.06; b.add(d); g.add(at(b, x, 10, -9.4)); }
  for (const x of [-4.5, 4.5]) g.add(at(windowPane(2.6, 6, '#bfe6ff'), x, 11, -9.4));
  return { group: g, light: 'warm', seat: [0, -6.4, 3.6] };
}
// ───────── secret room: the prophecy carved in a stone wall, glowing gold. reveal(k) lights it up.
const PROPH_W = 1024, PROPH_H = 1024;
function prophecyTex(k) { return canvasTex(PROPH_W, PROPH_H, (g, w, h) => {
  g.fillStyle = '#2a2420'; g.fillRect(0, 0, w, h); const r = rng(5); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,240,220' : '0,0,0'},${r() * 0.06})`; g.fillRect(r() * w, r() * h, 6 + r() * 30, 4 + r() * 18); }
  g.strokeStyle = '#ffc23a'; g.shadowColor = '#ff9a10'; g.shadowBlur = 30; g.lineWidth = 16; g.lineCap = g.lineJoin = 'round';
  // dragon: long S body, head with horns and crown, wings, tail
  g.beginPath(); g.moveTo(820, 820); g.bezierCurveTo(980, 660, 640, 600, 560, 520); g.bezierCurveTo(470, 430, 640, 330, 560, 250); g.stroke();
  g.beginPath(); g.moveTo(560, 250); g.lineTo(470, 220); g.lineTo(420, 260); g.lineTo(470, 290); g.lineTo(560, 290); g.stroke();
  g.beginPath(); g.moveTo(520, 230); g.lineTo(540, 160); g.moveTo(560, 240); g.lineTo(610, 180); g.stroke();
  g.beginPath(); g.moveTo(490, 140); g.lineTo(510, 80); g.lineTo(545, 120); g.lineTo(580, 60); g.lineTo(610, 120); g.lineTo(650, 80); g.lineTo(660, 145); g.closePath(); g.stroke();
  g.beginPath(); g.moveTo(600, 430); g.bezierCurveTo(760, 300, 860, 330, 900, 250); g.lineTo(860, 400); g.lineTo(920, 380); g.lineTo(820, 480); g.lineTo(640, 470); g.stroke();
  g.beginPath(); g.moveTo(820, 820); g.bezierCurveTo(700, 920, 400, 880, 300, 820); g.lineTo(250, 860); g.moveTo(300, 820); g.lineTo(240, 790); g.stroke();
  g.shadowBlur = 12; g.lineWidth = 0; g.fillStyle = '#ffc23a'; g.font = '700 46px serif'; const RUNE = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ'; for (let l = 0; l < 6; l++) { let s = ''; for (let i = 0; i < 12; i++) s += RUNE[Math.floor(r() * RUNE.length)]; g.fillText(s, 60, 440 + l * 70); }
}); }
export function crypt() {
  const g = grp(), sM = stoneM('#6a625a', 4, 3); g.add(at(floor(40, 30, TEX.concrete('#4a443e'), 4), 0, 0, 6), at(box(40, 20, 1, sM), 0, 10, -8));
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshBasicMaterial({ map: prophecyTex(), toneMapped: false, color: new THREE.Color(0.25, 0.25, 0.25) })); wall.position.set(0, 8, -7.4); g.add(wall);
  const L = new THREE.PointLight('#ffb050', 120, 30, 2); L.position.set(0, 7, -3); g.add(L);
  const torch = grp(at(box(0.3, 1.4, 0.3, '#5a3620'), 0, 0, 0)); const tf = flames(g, 14, 2); g.add(at(torch, 9, 6, -7));
  return { group: g, light: 'crypt', reveal(k, t) { wall.material.color.setScalar(lerp(0.25, 1.6, clamp(k))); L.intensity = lerp(60, 260, clamp(k)); tf.at(t, [9, 6.8, -7], 0.4, 1, 2.5); } };
}
// ───────── river at night: grass bank, water, lit houses across, trees, moon, fireflies
export function riverNight() {
  const g = grp(skyDome('night'), hills('#1d3320', -150)); g.add(at(floor(240, 200, TEX.grass('#2f5a2a'), 6), 0, -0.04, -10));
  const wt = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#1c3a6a'; c.fillRect(0, 0, w, h); const r = rng(2); for (let i = 0; i < 80; i++) { c.fillStyle = `rgba(180,220,255,${0.15 + r() * 0.2})`; c.fillRect(r() * w, r() * h, 20 + r() * 40, 3); } }); wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(20, 2);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(240, 12), new THREE.MeshLambertMaterial({ map: wt, emissive: '#10285a', emissiveIntensity: 0.6 })); water.rotation.x = -PI / 2; water.position.set(0, 0.02, -8); g.add(water);
  for (let i = 0; i < 9; i++) { const s = box(1.4 + (i % 3) * 0.4, 0.8, 1.2, '#5a6068', 0.3); s.position.set(-30 + i * 7.5, 0.3, -1.6 + (i % 2) * 0.5); g.add(s); }
  let k = 0; for (const x of [-36, -22, -8, 8, 22, 36]) { g.add(at(halfTimber({ w: 10, wall: ['#f3e6c8', '#cfe0ea', '#f2c9c0'][k % 3], roof: ['#6b3a2a', '#4a4f5c'][k % 2], seed: k + 20, lit: 0.8 }), x, 0, -28)); k++; }
  for (const x of [-26, -14, 16, 28]) g.add(at(tree(10, '#2a5a2e'), x, 0, -18));
  const rock = grp(at(box(4, 1.6, 2.6, '#6a6e78', 0.5), 0, 0.8, 0)); g.add(at(rock, 2, 0, 1));
  const moon = new THREE.Mesh(new THREE.CircleGeometry(5, 32), glow('#fff4d0', 1.6)); moon.position.set(-30, 46, -120); g.add(moon);
  const ff = fireflies(g, 34, [[-22, 22], [1, 7], [-6, 10]]); const L = new THREE.PointLight('#bcd0ff', 80, 40, 2); L.position.set(0, 10, 8); g.add(L);
  return { group: g, light: 'townNight', rock: [2, 1.6, 1], update: t => { ff.at(t); wt.offset.x = t * 0.05; } };
}
// ───────── end card background: dark gradient
export function dark() { return { group: grp(), light: 'crypt' }; }
