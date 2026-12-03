// mikel.js: sets and props for "En este pueblo, cuantos más amigos tienes, más ligero te vuelves".
// Bright surface town with glass towers and clouds, school cafeteria (popular kids eat on the ceiling),
// a cut-away house Mikel falls through, the dark tunnel, and the underground city with the AMIGOS pump.
import * as THREE from 'three';
import { LIGHTS } from './core.js';
import { canvasTex, mat, tmat, glow, box, at, grp, sign, rng, shade, clamp, remap, lerp, E, PRE } from './util.js';
import { TEX, floor, sky, tree, bush, lampPost, table, chair, bed, rug, windowPane, room, bookshelf, counter } from './sets.js';
import { house } from './town.js';

const PI = Math.PI;
Object.assign(LIGHTS, {
  under: { amb: 0.55, hemi: 0.35, sun: 0.7, dir: [-6, 16, 10], sunColor: '#ffb0dc', bg: '#140c1c', exposure: 1.05 },
  tunnel: { amb: 0.5, hemi: 0.3, sun: 0.9, dir: [0, 20, 4], sunColor: '#ffd9a0', bg: '#0c0806', exposure: 1.0 },
});

// ───────── follower badge (white pill with a people icon + number), billboard above a head
const fmt = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
export function badge(parent) {
  const c = document.createElement('canvas'); c.width = 480; c.height = 96; const g = c.getContext('2d');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false })); s.visible = false; parent.add(s); PRE.push(() => { s.visible = false; });
  let last = '';
  s.set = (n, color) => { const txt = fmt(n), col = color || (n <= 0 ? '#e8243a' : n > 100000 ? '#e89a1a' : '#2e9e59'), key = txt + col; if (key === last) return s; last = key;
    g.clearRect(0, 0, 480, 96); g.font = '900 54px Montserrat'; const w = g.measureText(txt).width + 110; const x0 = (480 - w) / 2;
    g.fillStyle = '#fff'; g.strokeStyle = '#1a1a1a'; g.lineWidth = 6; g.beginPath(); g.roundRect(x0, 10, w, 76, 38); g.fill(); g.stroke();
    g.fillStyle = col; g.beginPath(); g.arc(x0 + 44, 36, 12, 0, 7); g.fill(); g.beginPath(); g.ellipse(x0 + 44, 66, 20, 14, 0, PI, 0); g.fill(); g.beginPath(); g.arc(x0 + 66, 40, 9, 0, 7); g.fill(); g.beginPath(); g.ellipse(x0 + 68, 66, 14, 11, 0, PI, 0); g.fill();
    g.fillStyle = col; g.textBaseline = 'middle'; g.fillText(txt, x0 + 90, 50); t.needsUpdate = true; return s; };
  s.on = (av, n, sc = 1, dy = 0) => { s.set(n); s.visible = true; const p = av.root.position, k = av.root.scale.x; s.position.set(p.x, p.y + (7.2 + dy) * k, p.z); s.scale.set(4.95 * sc * k, 1.0 * sc * k, 1); return s; };
  return s;
}
// ───────── hearts
const heartTex = canvasTex(128, 128, g => { g.fillStyle = '#ff4f8b'; g.strokeStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.moveTo(64, 110); g.bezierCurveTo(-20, 50, 30, -10, 64, 34); g.bezierCurveTo(98, -10, 148, 50, 64, 110); g.closePath(); g.fill(); g.stroke(); });
export function hearts(parent, n = 10, seed = 3) {
  const g = grp(), r = rng(seed), hs = []; for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: heartTex, transparent: true, depthWrite: false, toneMapped: false })); s.userData = { a: r() * 6.28, rad: 1.6 + r() * 1.6, v: 1 + r() * 1.4, p: r(), sz: 0.5 + r() * 0.5 }; g.add(s); hs.push(s); }
  g.visible = false; parent.add(g); PRE.push(() => { g.visible = false; });
  return { at(t, pos, sc = 1) { g.visible = true; g.position.set(pos[0], pos[1], pos[2]); for (const h of hs) { const u = h.userData, k = (u.p + t * u.v * 0.4) % 1; h.position.set(Math.cos(u.a + t) * u.rad * sc, (2 + k * 6) * sc, Math.sin(u.a + t) * u.rad * 0.5 * sc + 0.6); h.scale.setScalar(u.sz * sc * Math.sin(k * PI) * 1.4 + 0.001); } } };
}
// hearts travelling up a vertical tube (x, z) from y0 to y1
export function heartStream(parent, x, z, y0, y1, n = 26, speed = 9) {
  const g = grp(), hs = []; for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: heartTex, transparent: true, depthWrite: false, toneMapped: false })); s.scale.setScalar(1.3); g.add(s); hs.push(s); }
  parent.add(g); return { at(t) { const L = y1 - y0; hs.forEach((h, i) => { h.position.set(x + Math.sin(i * 2.1 + t * 3) * 0.3, y0 + ((i / n) * L + t * speed) % L, z); }); } };
}
// crack / hole decal on the ground
const crackTex = canvasTex(256, 256, (g, w) => { const c = w / 2, r = rng(4); g.clearRect(0, 0, w, w); const gr = g.createRadialGradient(c, c, 4, c, c, 70); gr.addColorStop(0, 'rgba(10,8,6,0.95)'); gr.addColorStop(0.6, 'rgba(25,20,15,0.85)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(c, c, 70, 0, 7); g.fill();
  g.strokeStyle = 'rgba(30,25,20,0.9)'; g.lineWidth = 4; for (let i = 0; i < 11; i++) { let a = i * 0.57 + r() * 0.3, x = c + Math.cos(a) * 50, y = c + Math.sin(a) * 50; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { a += (r() - 0.5) * 0.7; x += Math.cos(a) * 18; y += Math.sin(a) * 18; g.lineTo(x, y); } g.stroke(); } });
export function crack(size = 3) { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: crackTex, transparent: true, depthWrite: false })); m.rotation.x = -PI / 2; m.renderOrder = 2; return m; }
export function managedCrack(parent, size = 3) { const m = crack(size); m.visible = false; parent.add(m); PRE.push(() => { m.visible = false; }); return m; }
// phone + ring light (influencers)
export function phone() { return grp(at(box(0.5, 0.9, 0.12, '#1a1a1e', 0.05), 0, 0, 0), at(box(0.42, 0.78, 0.02, glow('#7fd0ff', 1.2)), 0, 0, 0.07)); }
export function ringLight() { const r = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.12, 10, 36), glow('#ffffff', 1.6)); return grp(r); }
// clouds
export function cloud(seed = 1, s = 1) { const g = grp(), r = rng(seed); for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.35 })); m.position.set((i - 3) * 1.6 * s + r() * s, r() * 1.2 * s, (r() - 0.5) * 2 * s); m.scale.setScalar((1.6 + r() * 1.2) * s); g.add(m); } return g; }
const glassTex = (c) => canvasTex(128, 256, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); for (let y = 6; y < h; y += 16) for (let x = 6; x < w; x += 20) { g.fillStyle = `rgba(255,255,255,${0.12 + ((x * 7 + y) % 5) * 0.04})`; g.fillRect(x, y, 14, 10); } });
function tower(w, h, c) { const t = glassTex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 8, h / 16); return grp(at(box(w, h, w, tmat(t)), 0, h / 2, 0), at(box(w * 0.6, 3, w * 0.6, shade(c, -0.2)), 0, h + 1.5, 0)); }

// ───────── surface town (day)
export function townDay(o = {}) {
  let hs = null;
  const g = grp(sky('#3a9cf0', '#cfeaff'), at(floor(400, 300, TEX.grass('#62c24e'), 6), 0, -0.04, -60), at(floor(400, 6, TEX.concrete('#e4e0da'), 4), 0, 0.02, 4), at(floor(400, 14, TEX.road(), 6), 0, 0.01, 14), at(floor(400, 5, TEX.concrete('#e4e0da'), 4), 0, 0.02, 23.5));
  for (let i = -20; i <= 20; i++) g.add(at(box(3, 0.04, 0.4, '#ffd23f'), i * 8, 0.04, 14));
  const cols = ['#f4b6c2', '#bfe3ff', '#ffe7a3', '#c9f0c0', '#e4d0ff', '#ffd0a8'];
  for (let i = -6; i <= 6; i++) g.add(at(house({ color: cols[(i + 12) % 6], lit: 0, seed: i + 20, roof: ['#5a3a2e', '#3d5a8a', '#8a3a3a'][(i + 9) % 3] }), i * 19, 0, -8));
  const tc = ['#5aa8f0', '#3f8fe0', '#7fc0f5', '#4a9ae8']; const r = rng(7);
  for (let i = 0; i < 12; i++) g.add(at(tower(10 + r() * 6, 40 + r() * 50, tc[i % 4]), -110 + i * 20 + r() * 6, 0, -60 - r() * 30));
  for (const x of [-28, -9, 9, 28]) g.add(at(tree(9), x, 0, 1));
  for (const x of [-40, -16, 16, 40]) g.add(at(lampPost(10), x, 0, 6.6));
  const cl = [[-30, 34, -30, 3], [20, 40, -40, 4], [-8, 26, -20, 2.4], [40, 30, -10, 3], [-50, 44, -60, 5], [8, 52, -12, 3.4], [-20, 56, -2, 3]]; cl.forEach(([x, y, z, s], i) => g.add(at(cloud(i + 1, s), x, y, z)));
  if (o.pipe) { const t = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 140, 20, 1, true), new THREE.MeshLambertMaterial({ color: '#ff6fb8', emissive: '#ff3f9f', emissiveIntensity: 0.5, transparent: true, opacity: 0.8, side: THREE.DoubleSide })); t.position.set(o.pipe[0], 70, o.pipe[1]); g.add(t, at(box(5, 2, 5, '#5a5e66'), o.pipe[0], 1, o.pipe[1])); hs = heartStream(g, o.pipe[0], o.pipe[1], 1, 140, 30, 12); }
  return { group: g, light: 'outdoor', update: hs ? (t) => hs.at(t) : null };
}
// ───────── cafeteria: the ceiling holds tables and the popular kids; Mikel's crater in the floor
export function cafeteria() {
  const H = 14, g = room({ floorTex: TEX.checker('#ffffff', '#cfe6f2'), wallColor: '#f4f1e8', trim: '#5ac1a0', trimY: 3.2, w: 56, d: 34, h: H, lights: 3 });
  g.add(at(sign('CAFETERÍA', 11, 2.2, { bg: '#2a3a3a', fg: '#ffffff' }), -6, 9, -5.85), at(sign('SÉ\nAMABLE', 3.4, 3.4, { bg: '#ff6b5a', fg: '#fff' }), 12, 7, -5.85));
  const ceil = [];
  for (const [x, z] of [[-12, 4], [0, 4], [12, 4], [-6, 13], [6, 13]]) { const t = grp(table(8, 3.2, '#3fa0e0', 2.7), at(chair('#2b7de0', 1.5), -2.4, 0, 2.6, PI), at(chair('#f2b01e', 1.5), 2.4, 0, 2.6, PI), at(chair('#2e9e59', 1.5), -2.4, 0, -2.6), at(chair('#e84b6a', 1.5), 2.4, 0, -2.6)); t.rotation.z = PI; t.position.set(x, H, z); g.add(t); ceil.push([x, z]); }
  const lone = grp(table(5, 3, '#3fa0e0', 2.7)); g.add(at(lone, 14, 0, 12));
  g.add(at(crack(5), 0, 0.03, 10));
  return { group: g, light: 'indoor', H, ceil };
}
// ───────── cut-away house: bedroom (y 24) over kitchen (y 12) over basement (y 0) over soil. Front wall removed.
export function houseCut() {
  const g = grp(), W = 22, D = 10, FH = 12;
  const slab = (y, c, hole) => { if (!hole) return g.add(at(box(W, 1, D, c), 0, y - 0.5, -D / 2 + 2));
    g.add(at(box(W / 2 - 2.2, 1, D, c), -W / 4 - 1.1, y - 0.5, -D / 2 + 2), at(box(W / 2 - 2.2, 1, D, c), W / 4 + 1.1, y - 0.5, -D / 2 + 2), at(box(4.4, 1, D / 2 - 1.5, c), 0, y - 0.5, -D / 2 + 2 - D / 4 - 0.75), at(box(4.4, 1, D / 2 - 2.5, c), 0, y - 0.5, -D / 2 + 2 + D / 4 + 1.25));
    for (let i = 0; i < 6; i++) g.add(at(box(0.8, 0.6, 0.5, shade(c, -0.25)), -1.8 + (i % 3) * 1.8, y - 0.9, -1.5 + Math.floor(i / 3) * 3)); };
  const wallsAt = (y, c) => g.add(at(box(W, FH, 0.5, c), 0, y + FH / 2, -D + 2), at(box(0.5, FH, D, shade(c, -0.08)), -W / 2, y + FH / 2, -D / 2 + 2), at(box(0.5, FH, D, shade(c, -0.08)), W / 2, y + FH / 2, -D / 2 + 2));
  // soil below
  const soilT = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#6a4a2e'; c.fillRect(0, 0, w, h); const r = rng(2); for (let i = 0; i < 160; i++) { c.fillStyle = r() < 0.5 ? '#5a3d24' : '#7a5838'; c.fillRect(r() * w, r() * h, 4 + r() * 8, 3 + r() * 5); } }); soilT.wrapS = soilT.wrapT = THREE.RepeatWrapping; soilT.repeat.set(6, 6);
  g.add(at(box(W + 40, 40, D, tmat(soilT)), 0, -20.5, -D / 2 + 2));
  g.add(at(box(4.4, 40, 6.9, '#0d0906'), 0, -20.4, -1.4)); // the shaft he dug
  slab(0, '#8a8e96', true); wallsAt(0, '#7d8088'); slab(FH, '#c98f52', true); wallsAt(FH, '#f1e3c0'); slab(FH * 2, '#b9783f', true); wallsAt(FH * 2, '#bcd6ff');
  g.add(at(box(W + 1, 1, D, '#5a3a2e'), 0, FH * 3 + 0.5, -D / 2 + 2));
  // basement: boxes, boiler, washing machine
  g.add(at(box(2.4, 2.4, 2.4, '#c9a46a'), -7, 1.2, -4), at(box(2.4, 2.4, 2.4, '#c9a46a'), -7, 3.6, -4), at(box(3, 6, 3, '#b0b4bc'), 7, 3, -5), at(box(2.6, 3.2, 2.6, '#ffffff'), 3.4, 1.6, -5.5));
  // kitchen: counter, fridge, stove, window
  g.add(at(counter(7, '#ffffff', '#3fb6e8'), -6, FH, -5.6), at(box(3, 7, 2.6, '#f4f4f4', 0.2), 7.5, FH + 3.5, -5.6), at(box(3, 3, 2.6, '#3a3d44'), 3.6, FH + 1.5, -5.6), at(windowPane(4, 3, '#9fd8ff'), -4, FH + 7, -7.7));
  // bedroom: shelf, poster, window, rug
  g.add(at(bookshelf(3.6, 6), 8, FH * 2, -6), at(windowPane(4, 3.4, '#9fd8ff'), -5, FH * 2 + 6.5, -7.7), at(sign('NIVEL\n0', 2.6, 3, { bg: '#ffcf3f', fg: '#3a2a00' }), 2.5, FH * 2 + 7, -7.7));
  const bedG = bed('#4f8fe8'); bedG.rotation.y = PI / 2; bedG.position.set(0, FH * 2, -1); g.add(bedG);
  const holeB = crack(5.5); holeB.position.set(0, FH * 2 + 0.03, -2.5); g.add(holeB);
  const debris = grp(); for (let i = 0; i < 8; i++) debris.add(at(box(0.9, 0.3, 0.6, i % 2 ? '#b9783f' : '#4f8fe8'), -3.4 + (i % 4) * 2.2, FH * 2 + 0.2, -5 + Math.floor(i / 4) * 5, i)); g.add(debris);
  return { group: g, light: 'indoor', FH, bed: bedG, debris, reset() { bedG.visible = false; debris.visible = true; } };
}
// ───────── dark tunnel (looking down a rocky shaft)
export function tunnel() {
  const t = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#5a3d24'; c.fillRect(0, 0, w, h); const r = rng(9); for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '30,20,10' : '140,100,60'},${0.2 + r() * 0.3})`; c.beginPath(); c.ellipse(r() * w, r() * h, 6 + r() * 16, 4 + r() * 8, r() * 3, 0, 7); c.fill(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 12);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 300, 24, 1, true), new THREE.MeshLambertMaterial({ map: t, side: THREE.BackSide })); tube.position.y = -140;
  const L = new THREE.PointLight('#ffd9a0', 300, 60, 1.6); L.position.set(0, 10, 0);
  return { group: grp(tube, L), light: 'tunnel', tex: t, update: (tt) => { t.offset.y = tt * 1.4; } };
}
// ───────── underground city with the AMIGOS pump
export function underCity() {
  const g = grp(); const groundT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#4a3646'; c.fillRect(0, 0, w, h); const r = rng(5); for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '20,10,20' : '120,90,120'},${0.15 + r() * 0.2})`; c.fillRect(r() * w, r() * h, 6 + r() * 14, 3 + r() * 6); } });
  g.add(at(floor(300, 300, groundT, 8), 0, 0, -40));
  const cave = new THREE.Mesh(new THREE.SphereGeometry(220, 32, 16), new THREE.MeshBasicMaterial({ color: '#160d1c', side: THREE.BackSide })); g.add(cave);
  const r = rng(11), winT = (c) => canvasTex(64, 128, (x, w, h) => { x.fillStyle = c; x.fillRect(0, 0, w, h); for (let y = 8; y < h - 8; y += 18) for (let i = 8; i < w - 8; i += 18) { x.fillStyle = r() < 0.45 ? (r() < 0.5 ? '#ffd27a' : '#ff8fd0') : '#1c1422'; x.fillRect(i, y, 10, 11); } });
  for (let i = 0; i < 26; i++) { const h = 10 + r() * 26, w = 7 + r() * 7, a = -PI * 0.95 + (i / 26) * PI * 1.9, R = 55 + r() * 35; const m = box(w, h, w, tmat(winT(['#3a2a44', '#2e2438', '#46304a'][i % 3]))); m.position.set(Math.sin(a) * R, h / 2, -Math.cos(a) * R * 0.9 - 10); g.add(m); }
  // the machine: base + glowing tube to the cave roof + neon sign + gauges + pistons
  const M = grp(); M.position.set(0, 0, -16);
  M.add(at(box(16, 7, 9, '#3a2c40', 0.3), 0, 3.5, 0), at(box(17, 0.8, 10, '#d9a43a', 0.1), 0, 7.2, 0), at(box(17, 0.8, 10, '#d9a43a', 0.1), 0, 0.4, 0));
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 120, 24, 1, true), new THREE.MeshLambertMaterial({ color: '#ff6fb8', emissive: '#ff3f9f', emissiveIntensity: 0.6, transparent: true, opacity: 0.75, side: THREE.DoubleSide })); tube.position.y = 67; M.add(tube);
  for (let k = 0; k < 6; k++) M.add(at(new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.25, 8, 24), mat('#d9a43a')), 0, 9 + k * 9, 0, 0)); M.children.slice(-6).forEach(o => o.rotation.x = PI / 2);
  const neon = sign('AMIGOS', 11, 2.6, { bg: '#2a1030', fg: '#ff6fd0', border: '#ff9ae0', glowing: true }); M.add(at(neon, 0, 4.6, 4.55));
  for (const x of [-5.5, 5.5]) { const gz = canvasTex(128, 128, c => { c.fillStyle = '#fff6fb'; c.beginPath(); c.arc(64, 64, 58, 0, 7); c.fill(); c.lineWidth = 9; c.strokeStyle = '#d9a43a'; c.stroke(); c.strokeStyle = '#e8243a'; c.lineWidth = 7; c.beginPath(); c.moveTo(64, 64); c.lineTo(100, 40); c.stroke(); }); const m = new THREE.Mesh(new THREE.CircleGeometry(1.2, 28), new THREE.MeshLambertMaterial({ map: gz })); m.position.set(x, 4.6, 4.56); M.add(m); }
  const pistons = [-6.5, -3.5, 3.5, 6.5].map(x => { const p = box(1.2, 4, 1.2, '#b0b4bc', 0.1); p.position.set(x, 9, 0); M.add(p); return p; });
  // pipes on the ground coming from the crowd
  for (const a of [-0.9, -0.4, 0.4, 0.9]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 50, 12), mat('#7a6a80')); p.rotation.x = PI / 2; p.rotation.z = a; p.position.set(Math.sin(a) * 25, 0.6, 9 + Math.cos(a) * 25 - 16); g.add(p); }
  g.add(M); const hs = heartStream(g, 0, -16, 8, 120, 30, 10);
  const L1 = new THREE.PointLight('#ff5fb0', 500, 70, 1.5); L1.position.set(0, 14, -10); const L2 = new THREE.PointLight('#ffb080', 200, 60, 1.6); L2.position.set(-20, 12, 14); g.add(L1, L2);
  // the red switch console (to the right of the machine)
  const C = grp(); C.position.set(13, 0, -4); C.rotation.y = -0.5;
  const stripe = canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#ffcf2a'; c.fillRect(0, 0, w, h); c.fillStyle = '#1a1a1a'; for (let x = -64; x < w; x += 48) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 24, h); c.lineTo(x + 56, 0); c.lineTo(x + 32, 0); c.fill(); } });
  C.add(at(box(4.4, 3.4, 3, '#3a2c40', 0.2), 0, 1.7, 0), at(box(4.6, 0.6, 3.2, tmat(stripe)), 0, 3.6, 0));
  const lever = grp(at(box(0.3, 3.4, 0.3, '#c9ccd2'), 0, 1.7, 0), at(new THREE.Mesh(new THREE.SphereGeometry(0.75, 20, 14), glow('#ff2a2a', 1.4)), 0, 3.6, 0)); lever.position.set(0, 3.9, 0); lever.rotation.x = -0.35; C.add(lever);
  C.add(at(sign('NO TOCAR', 3.4, 0.8, { bg: '#e8243a', fg: '#fff' }), 0, 2.2, 1.52));
  g.add(C);
  return { group: g, light: 'under', lever, console: C, pistons, update: (t) => { hs.at(t); pistons.forEach((p, i) => p.position.y = 9 + Math.sin(t * 6 + i * 1.6) * 0.8); } };
}
