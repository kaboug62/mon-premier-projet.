// llave.js: sets and props for "La llave oxidada" (16:9 long form).
// Village of 112 doors around a plaza with the clock tower, a well and a stage; Nico's home; the library and its old map;
// the hidden stair and the black door; the locksmith's workshop full of keys; the tower cell; the well shaft; the castle kitchen.
import * as THREE from 'three';
import { LIGHTS } from './core.js';
import { canvasTex, mat, tmat, glow, box, at, grp, sign, rng, shade, clamp, remap, lerp, E, PRE } from './util.js';
import { TEX, floor, bunting, lampPost, tree, bush, windowPane, sky, room, bookshelf, table, bed, rug, chair } from './sets.js';
import { skyDome, hills } from './town.js';
import { VTEX, halfTimber, townHall, stall } from './village.js';
import { castle, flames } from './dragon.js';

const PI = Math.PI;
const rep = (t, x, y) => { const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(x, y); c.needsUpdate = true; return c; };
Object.assign(LIGHTS, {
  townNight: { amb: 0.6, hemi: 0.5, sun: 0.95, dir: [-8, 14, 10], sunColor: '#c6d0f2', bg: '#1a2340', exposure: 1.08 },
  lamp: { amb: 0.55, hemi: 0.3, sun: 0.6, dir: [6, 14, 10], sunColor: '#ffc982', bg: '#1a120a', exposure: 1.05 },
  forge: { amb: 0.75, hemi: 0.45, sun: 1.0, dir: [6, 16, 12], sunColor: '#ffcf8a', bg: '#2a1a0c', exposure: 1.05 },
  cellar: { amb: 0.4, hemi: 0.25, sun: 0.5, dir: [2, 16, 6], sunColor: '#b8c4ff', bg: '#0c0c14', exposure: 1.0 },
  dark: { amb: 0.35, hemi: 0.2, sun: 0.7, dir: [4, 10, 12], sunColor: '#ffb060', bg: '#0a0604', exposure: 1.0 },
});
const STONE = (c = '#c9c2b4') => canvasTex(256, 256, (g, w, h) => { g.fillStyle = shade(c, -0.3); g.fillRect(0, 0, w, h); const r = rng(9);
  for (let j = 0; j < 8; j++) for (let i = -1; i < 5; i++) { g.fillStyle = shade(c, (r() - 0.5) * 0.16); g.fillRect(i * 64 + (j % 2) * 32 + 2, j * 32 + 2, 60, 28); } });
export const stoneM = (c, x = 3, y = 3) => tmat(rep(STONE(c), x, y));

// ───────── keys
const KEYC = { rust: ['#8a4a22', '#3a1a0a'], gold: ['#f2c230', '#5a3a00'], blue: ['#3d7fe0', '#0a1a4a'], silver: ['#d8dde6', '#333'], red: ['#d23a3a', '#3a0a0a'], green: ['#3fd06a', '#0a5a20'], black: ['#1a1a22', '#4a1aff'], wood: ['#a8743a', '#2a1a0a'] };
export function key(kind = 'rust', s = 1, o = {}) {
  const [c, e] = KEYC[kind] || [kind, '#000']; const m = mat(c, { emissive: e, emissiveIntensity: o.glow ? 1 : 0.25 }), g = grp();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.09, 8, 20), m); ring.position.y = 0.38; g.add(ring);
  g.add(at(box(0.12, 1.05, 0.1, m), 0, -0.25, 0), at(box(0.3, 0.12, 0.1, m), 0.13, -0.62, 0), at(box(0.22, 0.12, 0.1, m), 0.1, -0.42, 0));
  if (kind === 'rust') { const sp = mat('#5a2a10'); g.add(at(box(0.13, 0.2, 0.11, sp), 0, 0.02, 0), at(box(0.1, 0.12, 0.11, sp), 0.16, -0.62, 0)); g.rotation.z = 0.08; }
  g.scale.setScalar(s); g.mat = m; g.traverse(x => { if (x.isMesh) x.castShadow = true; }); return g;
}
// key hung from the neck on a cord, on the chest
export function neckKey(av, kind = 'rust', s = 0.7) { const k = key(kind, s); k.position.set(0, 1.25, 0.6); av.hip.add(k); const cm = mat('#3a2a1a');
  for (const sx of [-1, 1]) { const c = box(0.06, 0.9, 0.06, cm); c.position.set(sx * 0.32, 1.62, 0.56); c.rotation.z = sx * 0.55; av.hip.add(c); } av.key = k; return k; }

// ───────── shop with a working door: pivoting panel + warm light behind it. door.open(k)
export function shop(name, o = {}) {
  const { w = 11, wall = '#f3e6c8', roof = '#b5532f', door = '#7a3f22', signBg = '#fff3d6', signFg = '#5a2a10', seed = 1, lit = 0 } = o;
  const g = grp(), h = halfTimber({ w, wall, roof, seed, door, lit, floors: o.floors || 2 }); g.add(h);
  const dx = -w * 0.22, dz = 9 / 2 + 0.2;
  const inside = box(2.1, 3.9, 0.1, glow('#ffd88a', 1.6)); inside.position.set(dx, 1.95, dz - 0.05); inside.visible = false; g.add(inside);
  const piv = grp(); piv.position.set(dx - 1.05, 0, dz + 0.02); const panel = box(2.1, 3.9, 0.22, door); panel.position.set(1.05, 1.95, 0); piv.add(panel, at(box(0.22, 0.22, 0.2, '#d9b34a'), 1.75, 2, 0.15)); g.add(piv);
  if (name) g.add(at(sign(name, 5.4, 1.2, { bg: signBg, fg: signFg, border: signFg }), dx + 1.6, 5.9, dz + 0.1));
  g.door = { pos: [dx, dz], open(k) { k = clamp(k); piv.rotation.y = -1.6 * k; inside.visible = k > 0.02; } };
  PRE.push(() => g.door.open(0)); return g;
}
// well in the plaza
export function well() { const g = grp(); const r = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.6, 2.4, 24, 1, true), stoneM('#b8b0a2', 4, 1)); r.material.side = THREE.DoubleSide; r.position.y = 1.2; r.castShadow = r.receiveShadow = true;
  const top = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.3, 8, 28), mat('#a8a092')); top.rotation.x = PI / 2; top.position.y = 2.45;
  const water = new THREE.Mesh(new THREE.CircleGeometry(2.3, 24), new THREE.MeshLambertMaterial({ color: '#0a1a2a' })); water.rotation.x = -PI / 2; water.position.y = 1.2;
  g.add(r, top, water); for (const s of [-1, 1]) g.add(at(box(0.4, 5.6, 0.4, '#6a4024'), s * 2.3, 2.8, 0)); g.add(at(box(5.4, 0.4, 0.5, '#6a4024'), 0, 5.6, 0));
  const roofM = mat('#8a3a2a'); for (const s of [-1, 1]) { const rf = box(3.4, 0.25, 3.2, roofM); rf.position.set(s * 1.4, 6.6, 0); rf.rotation.z = -s * 0.6; g.add(rf); }
  g.add(at(box(0.08, 2.2, 0.08, '#d8c8a0'), 0, 4.4, 0), at(box(0.8, 0.8, 0.8, '#8a5a32'), 0, 3.1, 0)); return g; }
// stage with steps and a banner
export function stage() { const g = grp(at(box(16, 2.2, 7, '#8a5a32', 0.05), 0, 1.1, 0), at(box(16.4, 0.25, 7.4, '#a8743a'), 0, 2.3, 0));
  for (let i = 0; i < 3; i++) g.add(at(box(4, 0.73 * (i + 1), 1.2, '#7a4a26'), 0, 0.36 * (i + 1), 4.1 + (2 - i) * 1.1));
  g.add(at(bunting(16, ['#e94b5f', '#f2b01e', '#3d6fe0', '#2f9e55']), 0, 7.5, -3.2)); for (const x of [-7.8, 7.8]) g.add(at(box(0.3, 6, 0.3, '#5a3620'), x, 4.4, -3.2));
  g.add(at(sign('DÍA DE LAS PUERTAS', 9, 1.4, { bg: '#b8323a', fg: '#fff3d6', border: '#f2c230' }), 0, 6.3, -3.1)); g.top = 2.42; return g; }

// ───────── the village
export const SHOPS = [['BANCO', { wall: '#f6e0a0', roof: '#6b3a2a', door: '#b8862a', signBg: '#2a2010', signFg: '#f2c230' }], ['BIBLIOTECA', { wall: '#cfe0ea', roof: '#4a4f5c', door: '#2f5fb0', signBg: '#1f3a6a', signFg: '#ffffff' }],
  ['PANADERÍA', { wall: '#f2c9c0', roof: '#b5532f', door: '#a0452a' }], ['HERRERÍA', { wall: '#d6d0c6', roof: '#3d3f52', door: '#3a3a44', signBg: '#2a2a30', signFg: '#ff9a3a' }],
  ['HOSPITAL', { wall: '#ffffff', roof: '#2f7de1', door: '#2f9e55', signBg: '#ffffff', signFg: '#d23a3a' }], ['ESCUELA', { wall: '#d6ead0', roof: '#a0452a', door: '#d9a43a', signBg: '#2f7d4a', signFg: '#ffffff' }]];
export function village(o = {}) {
  const night = o.time === 'night', g = grp(night ? skyDome('night') : sky('#3a9cf0', '#bfe6ff'), hills(night ? '#1d3320' : '#6fae52', -170));
  g.add(at(floor(260, 220, TEX.grass(night ? '#2b4a26' : '#6fbf52'), 6), 0, -0.04, -20), at(floor(70, 66, VTEX.cobble(night ? '#7c7a86' : '#c8bfae'), 3.2), 0, 0, 6));
  const th = townHall(); g.add(at(th, 0, 0, -20));
  g.add(at(castle(), 0, 0, -95)); const shops = {};
  // left side: BANCO, BIBLIOTECA, PANADERÍA, HERRERÍA facing +x; right side: HOSPITAL, ESCUELA + two houses facing -x
  SHOPS.forEach(([n, so], i) => { const left = i < 4, z = left ? -8 + i * 12 : -8 + (i - 4) * 12; const s = shop(n, { ...so, seed: i + 3, lit: night ? 0.6 : 0 }); g.add(at(s, left ? -31 : 31, 0, z, left ? PI / 2 : -PI / 2)); shops[n] = s; s.side = left ? -1 : 1; s.z = z; });
  for (const z of [16, 28]) g.add(at(shop('', { wall: z > 20 ? '#efd1e6' : '#f2c9c0', seed: z, lit: night ? 0.6 : 0 }), 31, 0, z, -PI / 2));
  for (const x of [-38, -26, 26, 38]) g.add(at(shop('', { wall: ['#f3e6c8', '#cfe0ea', '#f6e0a0', '#d6ead0'][(x + 38) / 12 % 4 | 0], seed: x + 50, lit: night ? 0.6 : 0 }), x, 0, -22));
  for (const x of [-18, -6, 6, 18]) g.add(at(shop('', { seed: x + 80, lit: night ? 0.6 : 0, wall: '#f3e6c8' }), x, 0, 44, PI));
  const wl = well(); g.add(at(wl, 11, 0, 16));
  const BC = ['#e94b5f', '#f2b01e', '#3d6fe0', '#2f9e55', '#ffffff', '#8a4fd0']; g.add(at(bunting(28, BC), -15, 10, -6), at(bunting(28, BC), 15, 10, -6));
  for (const [x, z] of [[-24, 4], [24, 4], [-24, 30], [24, 30]]) g.add(at(lampPost(9), x, 0, z));
  if (night) for (const [x, z] of [[-24, 4], [24, 4], [-24, 30]]) { const L = new THREE.PointLight('#ffd9a0', 220, 28, 2); L.position.set(x, 9.6, z); g.add(L); }
  let st = null; if (o.stage) { st = stage(); g.add(at(st, 0, 0, -6)); }
  if (o.fence) { // fence + brambles around the tower base (night), stair hole behind it
    for (let i = 0; i < 14; i++) g.add(at(box(0.25, 3.2, 0.25, '#5a4030'), -7 + i * 1.08, 1.6, -9.5)); g.add(at(box(15, 0.25, 0.2, '#5a4030'), 0, 2.6, -9.5), at(box(15, 0.25, 0.2, '#5a4030'), 0, 1.2, -9.5));
    g.add(at(sign('PELIGRO', 3.2, 1, { bg: '#d23a3a', fg: '#fff' }), 2, 2.3, -9.3)); }
  return { group: g, light: night ? 'townNight' : 'outdoor', shops, well: [11, 16], stage: st, tower: [0, -21] };
}
// back of the clock tower at night: brambles, stones and the stair going under the ground
export function towerBack() {
  const g = grp(skyDome('night'), hills('#1d3320', -150)); g.add(at(floor(200, 200, TEX.grass('#2b4a26'), 6), 0, -0.04, -20));
  const sM = stoneM('#a8a092', 3, 6); g.add(at(box(10, 40, 10, sM), 0, 20, -14));
  const clk = new THREE.Mesh(new THREE.CircleGeometry(2.6, 32), mat('#fffaf0', { emissive: '#3a3020' })); clk.position.set(0, 32, -8.95); g.add(clk);
  const r = rng(4); for (let i = 0; i < 26; i++) { const b = bush(r() < 0.5 ? '#1f3a20' : '#2a4a24'); b.scale.setScalar(0.8 + r() * 0.8); b.position.set((r() - 0.5) * 26, 0, -6 + r() * 10); if (Math.abs(b.position.x) < 3.4 && b.position.z > -4) b.position.x += 7 * Math.sign(b.position.x || 1); g.add(b); }
  for (let i = 0; i < 12; i++) { const s = new THREE.Mesh(new THREE.DodecahedronGeometry(0.5 + r() * 0.6, 0), mat('#6a6e78')); s.position.set((r() - 0.5) * 18, 0.3, -2 + r() * 8); g.add(s); }
  // stair opening
  g.add(at(box(4.6, 0.6, 7, '#1a1612'), 0, 0.02, 0)); for (let i = 0; i < 6; i++) g.add(at(box(4, 0.4, 1.1, '#5a5650'), 0, -0.2 - i * 0.6, -2.6 + i * 1.0));
  for (const s of [-1, 1]) g.add(at(box(0.5, 1, 7.4, sM), s * 2.5, 0.3, 0));
  for (let i = 0; i < 16; i++) g.add(at(box(0.25, 3.2, 0.25, '#5a4030'), -14 + i * 1.9, 1.6, 9)); g.add(at(box(30, 0.25, 0.2, '#5a4030'), 0, 2.6, 9));
  const L = new THREE.PointLight('#bcd0ff', 90, 40, 2); L.position.set(4, 10, 10); g.add(L);
  return { group: g, light: 'townNight' };
}
// the stair corridor going down to the small black door
export function stairDoor() {
  const g = grp(), sM = stoneM('#6a645a', 3, 3); g.add(at(floor(10, 40, TEX.concrete('#4a443e'), 3), 0, 0, 0));
  for (const s of [-1, 1]) g.add(at(box(1, 12, 40, sM), s * 4.5, 6, 0)); g.add(at(box(10, 1, 40, sM), 0, 10, 0), at(box(10, 12, 1, sM), 0, 6, -12.5));
  for (let i = 0; i < 8; i++) g.add(at(box(8, 0.5 + i * 0.5, 1.4, '#5a5650'), 0, (0.5 + i * 0.5) / 2, 4 + i * 1.4));
  const fr = grp(at(box(4.4, 6.4, 0.4, '#2a2420'), 0, 3.2, 0)); const piv = grp(); piv.position.set(-1.8, 0, 0.25); const panel = box(3.6, 6, 0.3, '#16120e'); panel.position.set(1.8, 3, 0); piv.add(panel);
  const lock = grp(at(box(0.7, 0.9, 0.2, '#7a3a18'), 0, 0, 0), at(box(0.18, 0.35, 0.1, '#111'), 0, -0.05, 0.12)); lock.position.set(3.2, 3, 0.2); piv.add(lock); fr.add(piv);
  const light = box(3.6, 6, 0.1, glow('#ffc860', 2.2)); light.position.set(0, 3, 0.1); light.visible = false; fr.add(light);
  const web = canvasTex(256, 256, (c, w) => { c.clearRect(0, 0, w, w); c.strokeStyle = 'rgba(230,230,240,0.55)'; c.lineWidth = 2; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(i * 0.19) * 256, Math.sin(i * 0.19) * 256); c.stroke(); } for (let r = 30; r < 256; r += 34) { c.beginPath(); c.arc(0, 0, r, 0, PI / 2); c.stroke(); } });
  const wm = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshBasicMaterial({ map: web, transparent: true })); wm.position.set(-1.0, 5, 0.5); fr.add(wm);
  g.add(at(fr, 0, 0, -12));
  const L = new THREE.PointLight('#ffc860', 0, 30, 2); L.position.set(0, 4, -9); g.add(L); const lan = new THREE.PointLight('#ffe0a0', 60, 18, 2); g.add(lan);
  PRE.push(() => { piv.rotation.y = 0; light.visible = false; L.intensity = 0; web.visible = true; });
  return { group: g, light: 'cellar', door: [0, -12], open(k) { k = clamp(k); piv.rotation.y = -1.5 * k; light.visible = k > 0.02; L.intensity = 260 * k; }, lantern: lan };
}
// ───────── the locksmith's workshop: walls covered with keys, forge, book on a lectern, empty hook
const keyWallTex = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#4a3020'; g.fillRect(0, 0, w, h); const r = rng(8), C = ['#f2c230', '#d8dde6', '#3d7fe0', '#d23a3a', '#2f9e55', '#a8743a', '#8a4fd0', '#ff9a3a'];
  g.strokeStyle = 'rgba(0,0,0,0.25)'; for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  for (let j = 0; j < 9; j++) for (let i = 0; i < 26; i++) { const x = 20 + i * 39 + (j % 2) * 18, y = 30 + j * 54, c = C[Math.floor(r() * C.length)]; g.fillStyle = '#2a1a10'; g.fillRect(x - 2, y - 14, 4, 6); g.strokeStyle = c; g.fillStyle = c; g.lineWidth = 4; g.beginPath(); g.arc(x, y, 7, 0, 7); g.stroke(); g.fillRect(x - 2, y + 6, 4, 22); g.fillRect(x, y + 22, 8, 4); g.fillRect(x, y + 15, 6, 3); } });
const bookTex = canvasTex(512, 320, (g, w, h) => { g.fillStyle = '#f2e4c0'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8b48a'; g.fillRect(w / 2 - 3, 0, 6, h); g.fillStyle = '#3a2410'; const r = rng(3);
  for (const x0 of [24, w / 2 + 24]) for (let l = 0; l < 13; l++) { let x = x0; while (x < x0 + w / 2 - 60) { const ww = 14 + r() * 40; g.fillRect(x, 26 + l * 22, ww, 4); x += ww + 8; } } g.fillStyle = '#8a1a1a'; g.font = '700 22px serif'; g.fillText('El cerrajero', 30, 18); });
export function workshop(o = {}) {
  const g = grp(), sM = stoneM('#7a6a5a', 6, 2); g.add(at(floor(60, 44, TEX.wood('#7a5a3a'), 5), 0, 0, 8));
  const kw = (w, h) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: rep(keyWallTex, w / 24, h / 12), emissive: '#3a2410', emissiveIntensity: 0.4 }));
  const back = kw(56, 16); back.position.set(0, 8, -12); g.add(back); const l = kw(44, 16); l.rotation.y = PI / 2; l.position.set(-26, 8, 8); const r = kw(44, 16); r.rotation.y = -PI / 2; r.position.set(26, 8, 8); g.add(l, r);
  g.add(at(box(60, 1, 44, sM), 0, 16.5, 8)); for (let x = -24; x <= 24; x += 8) g.add(at(box(0.8, 16, 0.8, '#3a2414'), x, 8, -11.6));
  // a few 3D keys hanging near the camera side for depth
  const KC = ['gold', 'silver', 'blue', 'red', 'gold', 'wood', 'silver', 'gold']; for (let i = 0; i < 18; i++) { const k = key(KC[i % 8], 0.9); k.position.set(-21 + (i % 9) * 0.9 + (i > 8 ? 33 : 0), 9.5 - (i % 2) * 1.6, -11.4); g.add(k); }
  // empty rusty hook with the birth-date tag
  g.add(at(box(0.18, 0.7, 0.18, '#5a2a10'), 18, 6, -11.5), at(sign('12 · 04', 1.4, 0.6, { bg: '#e8d8b0', fg: '#3a2410' }), 18, 5.1, -11.45));
  // tables with tools
  const tbl = (x, z) => { const t = grp(at(box(8, 0.4, 3.4, '#6a4024'), 0, 3, 0)); for (const a of [-3.6, 3.6]) for (const b of [-1.4, 1.4]) t.add(at(box(0.4, 3, 0.4, '#4a2a14'), a, 1.5, b)); const rr = rng(x + 9); for (let i = 0; i < 6; i++) t.add(at(box(0.3 + rr() * 1.2, 0.2, 0.3, ['#8a8e96', '#5a5e66', '#a8743a'][i % 3]), -3 + i * 1.2, 3.3, (rr() - 0.5) * 2)); g.add(at(t, x, 0, z)); };
  tbl(-14, -2); tbl(14, -2);
  for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.ConeGeometry(1.4, 1.6, 6), mat(['#8a8e96', '#a8743a', '#6a6e76', '#c8a040'][i])); p.position.set(-20 + i * 1.6, 0.8, 4 + (i % 2)); g.add(p); }
  // forge (centre back) + anvil + lectern with book
  const forge = grp(at(box(6, 4, 4, stoneM('#5a4a40', 2, 1)), 0, 2, 0), at(box(4.4, 1.6, 3, '#140a06'), 0, 3.4, 0.6), at(new THREE.Mesh(new THREE.CylinderGeometry(1.2, 2.4, 8, 4), mat('#3a2a20')), 0, 8, -0.6)); g.add(at(forge, 0, 0, -6));
  const coal = box(4, 0.4, 2.6, mat('#2a1a10', { emissive: '#ff5a10', emissiveIntensity: 0 })); coal.position.set(0, 4.3, -5.4); g.add(coal);
  const fl = flames(g, 26, 5); const fL = new THREE.PointLight('#ff8a30', 0, 30, 2); fL.position.set(0, 6, -3); g.add(fL);
  g.add(at(grp(at(box(1.4, 2, 1.4, '#3a3a40'), 0, 1, 0), at(box(3, 0.9, 1.3, '#4a4a52', 0.1), 0, 2.4, 0)), 5.5, 0, -1));
  const lect = grp(at(box(0.6, 3.6, 0.6, '#5a3620'), 0, 1.8, 0), at(box(2.4, 0.2, 1.8, '#6a4024'), 0, 3.7, 0)); lect.children[1].rotation.x = -0.35;
  const bk = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.6), new THREE.MeshLambertMaterial({ map: bookTex, emissive: '#6a5030', emissiveIntensity: 0.3 })); bk.rotation.x = -PI / 2 + 0.35; bk.position.set(0, 3.95, 0.05); lect.add(bk); g.add(at(lect, -4.5, 0, 0.5));
  const gold = new THREE.PointLight('#ffc860', 260, 50, 2); gold.position.set(0, 12, 4); g.add(gold);
  // money bags (shown for the reveal)
  const bags = grp(); for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.7, 14, 10), mat('#c9a46a')); b.scale.y = 1.1; b.position.set(12 + (i % 3) * 1.3, 3.9 + Math.floor(i / 3) * 1.0, -1.6 + (i % 2) * 0.6); bags.add(b); } g.add(bags);
  const state = { forge: o.forge || 0 };
  return { group: g, light: 'forge', bags, lectern: [-4.5, 0.5], forgePos: [0, -6], anvil: [5.5, -1],
    setForge(k) { state.forge = k; }, update(t) { const k = state.forge; coal.material.emissiveIntensity = 1.6 * k; fL.intensity = 220 * k; fl.at(t, [0, 4.4, -5.4], 0.8, k, 3); }, reset() { state.forge = o.forge || 0; } };
}
// ───────── interiors
export function home() {
  const g = room({ floorTex: TEX.wood('#a8743a'), tile: 6, wallColor: '#e8d8b8', trim: '#6a4024', trimY: 3, w: 40, d: 26, h: 13, lights: 0 });
  g.add(at(windowPane(5, 4.6, '#1a2650'), -9, 7.4, -5.85)); const moon = new THREE.Mesh(new THREE.CircleGeometry(0.9, 24), glow('#fff4d0', 1.8)); moon.position.set(-8, 8.6, -5.7); g.add(moon);
  const tb = table(9, 4.2, '#8a5a32', 2.7); g.add(at(tb, 0, 0, 2)); for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.1, 16), mat('#f2f2f2')); p.position.set(-3 + i * 2, 2.9, 2 + (i % 2 ? 1 : -1) * 0.9); g.add(p); }
  const soup = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.8, 0.8, 16), mat('#8a5a3a')); soup.position.set(0, 3.2, 2); g.add(soup);
  const candle = grp(at(box(0.3, 0.8, 0.3, '#fff4d8'), 0, 3.25, 0), at(box(0.15, 0.25, 0.15, glow('#ffc860', 2.4)), 0, 3.8, 0)); g.add(at(candle, 2.2, 0, 2.2));
  const L = new THREE.PointLight('#ffb060', 160, 26, 2); L.position.set(2, 6, 3); g.add(L); g.add(at(bookshelf(4, 6), 13, 0, -5.4), at(sign('', 3, 2.4, { bg: '#c8a070', border: '#6a4024' }), 6, 7.5, -5.85));
  return { group: g, light: 'lamp', seats: [[-3, 0], [3, 0], [0, 5.2]] };
}
export function bedroom() {
  const g = room({ floorTex: TEX.wood('#9a6a3a'), tile: 6, wallColor: '#c8b898', trim: '#5a3620', trimY: 3, w: 30, d: 22, h: 12, lights: 0 });
  g.add(at(bed('#5a7ab8'), -8, 0, -1.4)); const win = windowPane(4.4, 5, '#1a2650'); g.add(at(win, 3, 6.8, -5.85)); const moon = new THREE.Mesh(new THREE.CircleGeometry(1.0, 24), glow('#fff4d0', 2)); moon.position.set(4, 8, -5.7); g.add(moon);
  const beam = new THREE.SpotLight('#cfe0ff', 500, 30, 0.45, 0.6, 1.5); beam.position.set(3, 8, -5); beam.target.position.set(3, 0, 4); g.add(beam, beam.target);
  return { group: g, light: 'cellar', window: [3, -5.85] };
}
// library at night: shelves, reading table with the old map, lantern
function mapTex() { return canvasTex(1024, 640, (g, w, h) => {
  g.fillStyle = '#e8d4a0'; g.fillRect(0, 0, w, h); const r = rng(12); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(120,80,30,${r() * 0.08})`; g.beginPath(); g.arc(r() * w, r() * h, 4 + r() * 30, 0, 7); g.fill(); }
  g.strokeStyle = '#6a4020'; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28); g.lineWidth = 3;
  g.strokeStyle = '#7a5030'; g.beginPath(); g.arc(w / 2, h / 2, 150, 0, 7); g.stroke(); // plaza
  g.fillStyle = '#5a3a1a'; for (let i = 0; i < 112; i++) { const a = i / 112 * PI * 2, rr = 200 + (i % 3) * 36; g.fillRect(w / 2 + Math.cos(a) * rr * 1.5 - 5, h / 2 + Math.sin(a) * rr * 0.95 - 7, 10, 14); }
  g.fillStyle = '#4a2a10'; g.fillRect(w / 2 - 18, h / 2 - 60, 36, 70); g.font = '700 22px serif'; g.textAlign = 'center'; g.fillText('TORRE DEL RELOJ', w / 2, h / 2 + 40);
  g.fillStyle = '#5a3a1a'; g.fillRect(w / 2 - 6, h / 2 + 52, 12, 18); g.font = '700 18px serif'; g.fillText('113', w / 2, h / 2 + 92);
  g.strokeStyle = '#0a0806'; g.lineWidth = 9; g.beginPath(); g.moveTo(w / 2 - 26, h / 2 + 44); g.lineTo(w / 2 + 26, h / 2 + 100); g.moveTo(w / 2 + 26, h / 2 + 44); g.lineTo(w / 2 - 26, h / 2 + 100); g.stroke();
  g.fillStyle = '#0a0806'; g.font = 'italic 700 30px serif'; g.fillText('El alcalde', w / 2 + 120, h / 2 + 110); g.font = '700 34px serif'; g.fillText('ANTIGUO MAPA DEL PUEBLO', w / 2, 60); }); }
export function library() {
  const g = room({ floorTex: TEX.wood('#7a5032'), tile: 6, wallColor: '#3a2a38', trim: '#5a3620', trimY: 3, w: 44, d: 28, h: 14, lights: 0 });
  for (let i = 0; i < 7; i++) g.add(at(bookshelf(5.4, 11), -16 + i * 5.6, 0, -5.4)); for (let i = 0; i < 3; i++) g.add(at(bookshelf(5.4, 11), -21.2, 0, 1 + i * 5.6, PI / 2));
  const tb = table(9, 5.4, '#6a4024', 2.8); g.add(at(tb, 0, 0, 4)); const mp = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 4.5), new THREE.MeshLambertMaterial({ map: mapTex(), emissive: '#5a4020', emissiveIntensity: 0.12 })); mp.rotation.x = -PI / 2; mp.position.set(0, 2.96, 4); g.add(mp);
  const lan = grp(at(box(0.8, 1, 0.8, glow('#ffc860', 2)), 0, 3.4, 0), at(box(1, 0.2, 1, '#2a2420'), 0, 4, 0)); g.add(at(lan, 3.6, 0, 2.4)); const L = new THREE.PointLight('#ffb060', 70, 30, 2); L.position.set(3.6, 5.5, 3); g.add(L);
  const moonL = new THREE.PointLight('#8aa0ff', 60, 40, 2); moonL.position.set(-10, 10, 10); g.add(moonL);
  return { group: g, light: 'lamp', map: mp, mapAt: [0, 2.96, 4] };
}
// tower cell at the top: stone, a window with the moon and the plaza lights far below, the door
export function towerCell() {
  const g = grp(), sM = stoneM('#7a746a', 4, 2); g.add(at(floor(24, 20, TEX.concrete('#5a5650'), 4), 0, 0, 2)); g.add(at(box(24, 14, 1, sM), 0, 7, -8), at(box(1, 14, 20, sM), -12, 7, 2), at(box(1, 14, 20, sM), 12, 7, 2));
  const hole = box(4, 5, 1.2, new THREE.MeshBasicMaterial({ color: '#16204a' })); hole.position.set(-3, 6.6, -7.6); g.add(hole); const moon = new THREE.Mesh(new THREE.CircleGeometry(0.8, 24), glow('#fff4d0', 2.2)); moon.position.set(-2.2, 7.8, -6.95); g.add(moon);
  for (let i = 0; i < 3; i++) g.add(at(box(0.25, 5, 0.3, '#2a2a30'), -4.2 + i * 1.2, 6.6, -7));
  const d = grp(at(box(4, 7.4, 0.4, '#3a2414'), 0, 3.7, 0), at(box(0.4, 0.4, 0.3, '#d9b34a'), 1.4, 3.6, 0.25)); g.add(at(d, 8, 0, -7.6));
  const beam = new THREE.SpotLight('#cfe0ff', 600, 30, 0.4, 0.6, 1.5); beam.position.set(-3, 9, -7); beam.target.position.set(-1, 0, 2); g.add(beam, beam.target);
  const L = new THREE.PointLight('#8a9aff', 40, 30, 2); L.position.set(0, 8, 6); g.add(L);
  return { group: g, light: 'cellar', door: [8, -7.6] };
}
// inside the well: stone shaft, light far above, dark water
export function wellShaft() {
  const g = grp(); const c = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 60, 28, 1, true), stoneM('#5a5a62', 6, 10)); c.material.side = THREE.BackSide; c.position.y = 26; g.add(c);
  const water = new THREE.Mesh(new THREE.CircleGeometry(5, 28), new THREE.MeshLambertMaterial({ color: '#0a2a3a', emissive: '#06202a' })); water.rotation.x = -PI / 2; water.position.y = 0; g.add(water);
  const sky = new THREE.Mesh(new THREE.CircleGeometry(5, 28), glow('#c8d8ff', 1.6)); sky.rotation.x = PI / 2; sky.position.y = 55.5; g.add(sky);
  const rope = box(0.12, 60, 0.12, '#c8b890'); rope.position.set(0, 30, 0); g.add(rope); g.rope = rope;
  const lan = new THREE.PointLight('#ffd890', 120, 40, 2); g.add(lan); const top = new THREE.PointLight('#bcd0ff', 200, 80, 1.5); top.position.y = 50; g.add(top);
  return { group: g, light: 'cellar', lantern: lan };
}
// castle kitchen
export function kitchen() {
  const g = room({ floorTex: TEX.checker('#e8e0d0', '#b8a888'), tile: 4, wallColor: '#f0e6d2', trim: '#8a5a32', trimY: 3, w: 40, d: 26, h: 13, lights: 2 });
  const stove = grp(at(box(8, 4, 3, '#3a3a40'), 0, 2, 0), at(box(7, 0.3, 2.6, '#1a1a1e'), 0, 4.15, 0)); g.add(at(stove, -8, 0, -4)); const fire = flames(g, 16, 7);
  for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.8, 1.2, 16), mat(['#c8c8d0', '#d87a3a', '#a8a8b0'][i])); p.position.set(-10.5 + i * 2.6, 4.9, -4); g.add(p); }
  for (let i = 0; i < 5; i++) { const pan = grp(at(new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.12, 16), mat('#3a3a40')), 0, 0, 0), at(box(0.15, 1.6, 0.1, '#3a3a40'), 0, 0.9, 0)); pan.children[0].rotation.x = PI / 2; g.add(at(pan, 4 + i * 1.8, 9, -5.6)); }
  g.add(at(table(8, 3.4, '#b07840', 2.8), 8, 0, 2)); for (let i = 0; i < 5; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 9), mat(['#ffd23f', '#e8463a', '#7fc04a', '#e0a040', '#f2f2f2'][i])); f.position.set(5.5 + i * 1.3, 3.3, 2); g.add(f); }
  const door = grp(at(box(4.4, 8, 0.3, '#8a5a32'), 0, 4, 0), at(sign('COCINA', 3.6, 1, { bg: '#2f7d4a', fg: '#fff' }), 0, 9, 0.2)); g.add(at(door, 14, 0, -5.8));
  return { group: g, light: 'warm', update: t => fire.at(t, [-8, 4.3, -4], 0.5, 1, 2), door: [14, -5.8] };
}
// cold-open backdrop: dark, light rays, dust
export function intro() { const g = grp(); const rays = []; for (let i = 0; i < 7; i++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb060').multiplyScalar(0.5), transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); r.position.set(-12 + i * 4, 14, -8); r.rotation.z = 0.35; g.add(r); rays.push(r); }
  const big = key('rust', 6); big.position.set(0, 9, 0); g.add(big); const L = new THREE.PointLight('#ffb060', 400, 60, 1.5); L.position.set(6, 14, 14); g.add(L);
  return { group: g, light: 'dark', key: big, update: t => { big.rotation.y = t * 0.9; big.position.y = 9 + Math.sin(t * 1.5) * 0.3; rays.forEach((r, i) => { r.material.opacity = 0.12 + 0.08 * Math.sin(t * 1.3 + i); }); } }; }
