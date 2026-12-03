// village.js: half-timbered European village (cobblestones, town hall with clock tower, fountain, bunting),
// the millionaire's mansion behind a mountain of word-stones, word-stones, feathers and the whisper machine.
import * as THREE from 'three';
import { canvasTex, mat, tmat, glow, box, at, grp, sign, rng, shade, clamp, remap, lerp, E, PRE } from './util.js';
import { TEX, floor, bunting, lampPost, tree, bush, windowPane, room, bed, rug, bookshelf, desk, sky } from './sets.js';
import { skyDome, hills } from './town.js';

const PI = Math.PI;
const rep = (t, x, y) => { const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(x, y); c.needsUpdate = true; return c; };

export const VTEX = {
  cobble: (c = '#b9b2a6') => canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = shade(c, -0.35); g.fillRect(0, 0, w, h); const r = rng(17);
    for (let j = 0; j < 8; j++) for (let i = -1; i < 9; i++) {
      const x = i * 32 + (j % 2) * 16 + 2, y = j * 32 + 2; g.fillStyle = shade(c, (r() - 0.5) * 0.28);
      g.beginPath(); g.roundRect(x + r() * 2, y + r() * 2, 27 + r() * 2, 27 + r() * 2, 9); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.12)'; g.beginPath(); g.roundRect(x + 4, y + 3, 16, 7, 4); g.fill();
    }
  }),
  plaster: (c) => canvasTex(128, 128, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); const r = rng(3); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${r() * 0.05})`; g.fillRect(r() * w, r() * h, 3 + r() * 6, 2 + r() * 3); } }),
  tiles: (c) => canvasTex(128, 128, (g, w, h) => { g.fillStyle = shade(c, -0.25); g.fillRect(0, 0, w, h); const r = rng(8); for (let j = 0; j < 8; j++) for (let i = 0; i < 9; i++) { g.fillStyle = shade(c, (r() - 0.5) * 0.18); g.beginPath(); g.roundRect(i * 16 - (j % 2) * 8, j * 16, 15, 14, 5); g.fill(); } }),
};

// ───────────── half-timbered house: stone/plaster ground floor, overhanging timbered upper floor, steep front gable
export function halfTimber(o = {}) {
  const { w = 11, d = 9, wall = '#f3e6c8', timber = '#5a3620', roof = '#b5532f', base = null, seed = 1, floors = 2, shutter = '#2f7d4a', lit = 0, door = '#7a3f22' } = o;
  const g = grp(), r = rng(seed), h1 = 5.2, h2 = 4.6, top = h1 + h2 * (floors - 1);
  const wallM = tmat(rep(VTEX.plaster(wall), 2, 2)), baseM = base ? tmat(rep(VTEX.plaster(base), 2, 2)) : wallM;
  g.add(at(box(w, h1, d, baseM), 0, h1 / 2, 0));
  for (let f = 1; f < floors; f++) g.add(at(box(w + 0.7, h2, d + 0.7, wallM), 0, h1 + h2 * (f - 0.5), 0));
  const T = (x, y, ww, hh, rz = 0, z = d / 2 + 0.4) => { const b = box(ww, hh, 0.22, timber); b.position.set(x, y, z); b.rotation.z = rz; g.add(b); };
  // timber frame on the upper floors
  for (let f = 1; f < floors; f++) {
    const y0 = h1 + h2 * (f - 1), n = Math.max(3, Math.round(w / 2.6));
    T(0, y0 + 0.15, w + 0.7, 0.35); T(0, y0 + h2 - 0.15, w + 0.7, 0.35);
    for (let i = 0; i <= n; i++) { const x = -w / 2 - 0.2 + i * (w + 0.4) / n; T(x, y0 + h2 / 2, 0.3, h2); }
    for (let i = 0; i < n; i++) { const x = -w / 2 - 0.2 + (i + 0.5) * (w + 0.4) / n, pw = (w + 0.4) / n; if (i % 2 === 0) { const a = Math.atan2(h2 - 0.4, pw), L = Math.hypot(pw, h2 - 0.4); T(x, y0 + h2 / 2, L, 0.26, (i / 2) % 2 ? a : -a); }
      else { g.add(at(windowPane(pw * 0.55, 2.2, lit && r() < lit ? '#ffd88a' : '#9fd8ff'), x, y0 + h2 / 2 + 0.2, d / 2 + 0.42)); g.add(at(box(pw * 0.7, 0.4, 0.6, '#8a5a34'), x, y0 + h2 / 2 - 1.15, d / 2 + 0.7)); for (let k = 0; k < 4; k++) { const fl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), mat(['#e84b6a', '#ff8fbd', '#ffd23f', '#e8463a'][(k + seed) % 4])); fl.position.set(x - pw * 0.25 + k * pw * 0.17, y0 + h2 / 2 - 0.85, d / 2 + 0.75); g.add(fl); } } }
  }
  // ground floor: door + two shuttered windows
  g.add(at(box(2.6, 4.2, 0.3, timber), -w * 0.22, 2.1, d / 2 + 0.05), at(box(2.1, 3.9, 0.2, door), -w * 0.22, 1.95, d / 2 + 0.16));
  g.add(at(box(0.25, 0.25, 0.2, '#d9b34a'), -w * 0.22 + 0.7, 2, d / 2 + 0.3));
  const wx = w * 0.22; g.add(at(windowPane(2.2, 2.2, lit && r() < lit ? '#ffd88a' : '#9fd8ff'), wx, 2.9, d / 2 + 0.1), at(box(0.9, 2.5, 0.15, shutter), wx - 1.65, 2.9, d / 2 + 0.12), at(box(0.9, 2.5, 0.15, shutter), wx + 1.65, 2.9, d / 2 + 0.12));
  // steep gable facing the street
  const hw = w / 2 + 0.6, pitch = 0.95, rise = hw * Math.tan(pitch);
  const tri = new THREE.Shape(); tri.moveTo(-w / 2 - 0.35, 0); tri.lineTo(w / 2 + 0.35, 0); tri.lineTo(0, rise - 0.5); tri.closePath();
  const gab = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: d + 0.7, bevelEnabled: false }), wallM); gab.position.set(0, top, -d / 2 - 0.35); gab.castShadow = gab.receiveShadow = true; g.add(gab);
  T(0, top + 0.2, w + 0.7, 0.3, 0, d / 2 + 0.4); T(0, top + (rise - 0.5) / 2, 0.3, rise - 0.6, 0, d / 2 + 0.4);
  if (w > 7) g.add(at(windowPane(1.4, 1.6, lit ? '#ffd88a' : '#9fd8ff'), 0, top + rise * 0.3, d / 2 + 0.42));
  const L = hw / Math.cos(pitch), roofM = tmat(rep(VTEX.tiles(roof), 3, 3));
  for (const s of [-1, 1]) { const sl = box(L + 0.4, 0.45, d + 1.8, roofM); sl.position.set(s * hw / 2, top + rise / 2, 0); sl.rotation.z = -s * pitch; g.add(sl); }
  g.add(at(box(1.3, 3.4, 1.3, '#9a5a3a'), w * 0.22, top + rise * 0.6, -1));
  return g;
}
export function townHall(o = {}) {
  const g = grp(), wallM = tmat(rep(VTEX.plaster('#f1d9a8'), 3, 3));
  g.add(at(box(20, 11, 10, wallM), 0, 5.5, 0), at(box(20.6, 0.6, 10.6, '#c98f52'), 0, 11.2, 0));
  const rf = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 7.4, 21, 4, 1), tmat(rep(VTEX.tiles('#4a4f5c'), 4, 2))); rf.rotation.z = PI / 2; rf.rotation.x = PI / 4; rf.scale.set(1, 1, 0.66); rf.position.set(0, 13.5, 0); g.add(rf);
  for (const x of [-7, -3.5, 3.5, 7]) g.add(at(windowPane(2, 3, '#9fd8ff'), x, 7.4, 5.05), at(windowPane(2, 2.4, '#9fd8ff'), x, 3, 5.05));
  g.add(at(box(4, 5.6, 0.3, '#6b3a20'), 0, 2.8, 5.05), at(sign('AYUNTAMIENTO', 10, 1.4, { bg: '#fff3d6', fg: '#7a3f22', border: '#7a3f22' }), 0, 9.4, 5.1));
  // clock tower
  g.add(at(box(6, 26, 6, wallM), 0, 13, -1), at(box(6.6, 0.6, 6.6, '#c98f52'), 0, 26.3, -1));
  const clk = canvasTex(256, 256, (c, w) => { c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(128, 128, 120, 0, 7); c.fill(); c.lineWidth = 12; c.strokeStyle = '#3a2a1a'; c.stroke(); for (let i = 0; i < 12; i++) { const a = i * PI / 6; c.fillStyle = '#3a2a1a'; c.fillRect(128 + Math.sin(a) * 96 - 5, 128 - Math.cos(a) * 96 - 5, 10, 10); } c.lineCap = 'round'; c.lineWidth = 12; c.beginPath(); c.moveTo(128, 128); c.lineTo(128, 50); c.stroke(); c.lineWidth = 9; c.beginPath(); c.moveTo(128, 128); c.lineTo(185, 150); c.stroke(); });
  const cf = new THREE.Mesh(new THREE.CircleGeometry(2.3, 40), new THREE.MeshLambertMaterial({ map: clk })); cf.position.set(0, 22, 2.04); g.add(cf);
  const spire = new THREE.Mesh(new THREE.ConeGeometry(4.8, 9, 4), tmat(rep(VTEX.tiles('#4a4f5c'), 3, 3))); spire.rotation.y = PI / 4; spire.position.set(0, 31, -1); spire.castShadow = true; g.add(spire, at(box(0.2, 2.4, 0.2, '#d9b34a'), 0, 36.6, -1));
  return g;
}
export function fountain() {
  const g = grp(), st = '#cfc6b6';
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.4, 1.4, 32), mat(st)); ring.position.y = 0.7; ring.castShadow = ring.receiveShadow = true;
  const water = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 3.8, 0.1, 32), new THREE.MeshLambertMaterial({ color: '#58b8ee', emissive: '#1d6fd0', emissiveIntensity: 0.25 })); water.position.y = 1.25;
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.8, 3.4, 16), mat(st)); col.position.y = 2.4; col.castShadow = true;
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 0.8, 0.7, 24), mat(st)); bowl.position.y = 4.2; bowl.castShadow = true;
  g.add(ring, water, col, bowl); return g;
}
export function stall(color = '#e84b6a', goods = '#ffb347') {
  const g = grp(at(box(5, 2.6, 2.4, '#b9783f'), 0, 1.3, 0));
  for (const x of [-2.3, 2.3]) g.add(at(box(0.25, 5.4, 0.25, '#8a5a34'), x, 2.7, -1.1), at(box(0.25, 5.4, 0.25, '#8a5a34'), x, 2.7, 1.1));
  for (let i = 0; i < 6; i++) { const s = box(5.6 / 6, 0.25, 3.4, i % 2 ? '#ffffff' : color); s.position.set(-2.8 + (i + 0.5) * 5.6 / 6, 5.6, 0.2); s.rotation.x = 0.22; g.add(s); }
  for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), mat(i % 2 ? goods : shade(goods, -0.15))); b.position.set(-1.9 + i * 0.63, 2.9, 0.3 + (i % 2) * 0.4); g.add(b); }
  return g;
}

// ───────────── word stones (the rule): rock or brick with the word written on it
const txtPlane = (text, w, h, o = {}) => {
  const t = canvasTex(Math.round(w * 160), Math.round(h * 160), (g, cw, ch) => { let s = ch * 0.62; g.font = `900 ${s}px Montserrat`; while (g.measureText(text).width > cw * 0.9 && s > 8) { s *= 0.92; g.font = `900 ${s}px Montserrat`; } g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (o.stroke) { g.strokeStyle = o.stroke; g.lineWidth = s * 0.16; g.strokeText(text, cw / 2, ch / 2 + s * 0.05); } g.fillStyle = o.fg || '#fff'; g.fillText(text, cw / 2, ch / 2 + s * 0.05); });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }));
};
const rockGeo = new THREE.DodecahedronGeometry(1, 0);
export function wordStone(text = '', o = {}) {
  const { size = 1, color = '#9a9aa2', kind = 'rock', fg = '#ffffff' } = o, g = grp(); let body;
  if (kind === 'brick') { body = box(2.4 * size, 1.1 * size, 1.2 * size, color, 0.08 * size); if (text) { const p = txtPlane(text, 2.2 * size, 0.9 * size, { fg: '#fff', stroke: '#5a1a10' }); p.position.z = 0.62 * size; g.add(p); } }
  else if (kind === 'gold') { body = new THREE.Mesh(new THREE.SphereGeometry(0.55 * size, 24, 16), new THREE.MeshLambertMaterial({ color: '#ffd84a', emissive: '#c99a10', emissiveIntensity: 0.55 })); body.scale.set(1.25, 0.8, 1); body.castShadow = true; if (text) { const p = txtPlane(text, 1.3 * size, 0.45 * size, { fg: '#7a4a00' }); p.position.z = 0.56 * size; g.add(p); } }
  else { body = new THREE.Mesh(rockGeo, mat(color, { flatShading: true })); body.scale.set(1.2 * size, 0.78 * size, 0.95 * size); body.castShadow = body.receiveShadow = true; if (text) { const p = txtPlane(text, 2 * size, 0.8 * size, { fg, stroke: '#2a2a30' }); p.position.z = 0.96 * size; g.add(p); } }
  g.add(body); g.userData.size = size; return g;
}
// managed stone: hidden every frame unless shown. drop(t, from, ground, vx, vz, spin)
export function stone(parent, text, o = {}) {
  const s = wordStone(text, o); s.visible = false; parent.add(s); PRE.push(() => { s.visible = false; });
  s.drop = (dt, from, gy = 0, v = [0, 0], spin = 0) => {
    if (dt < 0) return s; s.visible = true; const g = 34, h = from[1] - gy - 0.55 * s.userData.size, tf = Math.sqrt(2 * Math.max(h, 0.01) / g);
    let y, tt = Math.min(dt, tf); y = from[1] - 0.5 * g * tt * tt; let land = 0;
    if (dt > tf) { const vb = g * tf * 0.22, d2 = dt - tf, t2 = 2 * vb / g; y = from[1] - h + (d2 < t2 ? vb * d2 - 0.5 * g * d2 * d2 : 0); land = 1; }
    const tm = Math.min(dt, tf + 0.25); s.position.set(from[0] + v[0] * tm, y, from[2] + v[1] * tm); s.rotation.set(spin * Math.min(dt, tf) * 0.6, 0, spin * Math.min(dt, tf)); return s;
  };
  s.rest = (x, y, z, ry = 0, rz = 0) => { s.visible = true; s.position.set(x, y + 0.5 * s.userData.size, z); s.rotation.set(0, ry, rz); return s; };
  return s;
}
// pile of stones (static): mound shape, optional words
export function stonePile(o = {}) {
  const { R = 6, H = 4, n = 60, seed = 3, words = [], color = '#9a9aa2', core = true } = o, g = grp(), r = rng(seed);
  if (core) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12, 0, PI * 2, 0, PI / 2), mat(shade(color, -0.12), { flatShading: true })); m.scale.set(R * 0.92, H * 0.92, R * 0.92); m.receiveShadow = true; g.add(m); }
  for (let i = 0; i < n; i++) {
    const a = r() * PI * 2, k = Math.sqrt(r()), x = Math.cos(a) * R * k, z = Math.sin(a) * R * k, y = H * Math.sqrt(Math.max(0, 1 - k * k)), sz = 0.55 + r() * 0.6;
    const wd = i < words.length ? words[i] : '';
    const s = wordStone(wd, { size: sz, color: shade(color, (r() - 0.5) * 0.3) }); s.position.set(x, y + 0.1, z); s.rotation.set((r() - 0.5) * 0.6, wd ? 0 : r() * 6, (r() - 0.5) * 0.6); g.add(s);
  }
  return g;
}
// ───────────── feathers
const featherTex = canvasTex(64, 192, (g, w, h) => { g.fillStyle = 'rgba(0,0,0,0)'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(w / 2, h * 0.45, w * 0.42, h * 0.42, 0, 0, 7); g.fill(); g.strokeStyle = '#c9ccd6'; g.lineWidth = 4; g.beginPath(); g.moveTo(w / 2, h * 0.05); g.lineTo(w / 2, h * 0.98); g.stroke(); g.strokeStyle = 'rgba(180,185,200,0.6)'; g.lineWidth = 1.5; for (let y = 20; y < h * 0.85; y += 9) { g.beginPath(); g.moveTo(w / 2, y); g.lineTo(w * 0.15, y - 8); g.moveTo(w / 2, y); g.lineTo(w * 0.85, y - 8); g.stroke(); } });
const featherMat = new THREE.MeshLambertMaterial({ map: featherTex, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, emissive: '#ffffff', emissiveIntensity: 0.25 });
const featherGeo = new THREE.PlaneGeometry(0.45, 1.35);
export function feather(sc = 1) { const m = new THREE.Mesh(featherGeo, featherMat); m.scale.setScalar(sc); m.castShadow = false; return m; }
// snow-like field of drifting feathers in a box. at(t)
export function featherField(parent, o = {}) {
  const { n = 160, x = [-30, 30], y = [0, 18], z = [-12, 28], seed = 9, speed = 1 } = o, g = grp(), r = rng(seed), fs = [];
  for (let i = 0; i < n; i++) { const f = feather(0.8 + r() * 0.8); f.userData = { x: lerp(x[0], x[1], r()), z: lerp(z[0], z[1], r()), p: r(), v: (0.6 + r() * 0.8) * speed, a: r() * 6, w: 1 + r() * 2 }; g.add(f); fs.push(f); }
  parent.add(g); g.visible = false; PRE.push(() => { g.visible = false; });
  return { group: g, at(t) { g.visible = true; const H = y[1] - y[0]; for (const f of fs) { const u = f.userData, yy = y[1] - ((u.p * H + t * u.v) % H); f.position.set(u.x + Math.sin(t * u.w + u.a) * 0.9, yy, u.z + Math.cos(t * u.w * 0.7 + u.a) * 0.5); f.rotation.set(Math.sin(t * 2 + u.a) * 0.8, t * 0.6 + u.a, Math.sin(t * u.w + u.a) * 0.9); } } };
}
// burst of feathers from a point (the machine's horn / a mouth). at(dt, pos, dir[x,y,z])
export function featherPuff(parent, n = 22, seed = 4) {
  const g = grp(), r = rng(seed), fs = []; for (let i = 0; i < n; i++) { const f = feather(0.7 + r() * 0.6); f.userData = { d: [r() - 0.5, r() * 0.8, r() - 0.5], s: 3 + r() * 5, del: r() * 0.5, a: r() * 6 }; g.add(f); fs.push(f); }
  parent.add(g); g.visible = false; PRE.push(() => { g.visible = false; });
  return { group: g, at(dt, pos, dir = [1, 0.4, 0.3], loop = 0) { if (dt < 0) return; g.visible = true; g.position.set(pos[0], pos[1], pos[2]);
    for (const f of fs) { const u = f.userData; let tt = dt - u.del; if (loop) tt = ((tt % loop) + loop) % loop; f.visible = tt >= 0; if (!f.visible) continue; const k = 1 - Math.exp(-tt * 2.2), sp = u.s;
      f.position.set((dir[0] + u.d[0]) * sp * k * 0.8 + Math.sin(tt * 4 + u.a) * 0.3, (dir[1] + u.d[1]) * sp * k * 0.8 - tt * 0.6, (dir[2] + u.d[2]) * sp * k * 0.8); f.rotation.set(Math.sin(tt * 3 + u.a), tt * 1.5 + u.a, Math.sin(tt * 5 + u.a) * 0.8); f.scale.setScalar(Math.min(1, tt * 6) * (0.7 + (u.a % 0.6))); } } };
}
// ground carpet of fallen feathers (static)
export function featherCarpet(o = {}) {
  const { x = [-30, 30], z = [-12, 30], n = 700, seed = 5 } = o, g = grp(), r = rng(seed);
  const base = new THREE.Mesh(new THREE.PlaneGeometry(x[1] - x[0], z[1] - z[0]), mat('#f4f2ee')); base.rotation.x = -PI / 2; base.position.set((x[0] + x[1]) / 2, 0.04, (z[0] + z[1]) / 2); base.receiveShadow = true; g.add(base);
  for (let i = 0; i < n; i++) { const f = feather(0.8 + r() * 0.9); f.position.set(lerp(x[0], x[1], r()), 0.1 + r() * 0.25, lerp(z[0], z[1], r())); f.rotation.set(-PI / 2 + (r() - 0.5) * 0.9, 0, r() * 6); g.add(f); }
  for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8), mat('#fbfaf7')); m.scale.set(1.5 + r() * 2.5, 0.5 + r() * 0.9, 1.5 + r() * 2.5); m.position.set(lerp(x[0], x[1], r()), 0, lerp(z[0], z[1], r())); if (Math.abs(m.position.x) < 6 && m.position.z > -2) m.position.x += 12; m.receiveShadow = true; g.add(m); }
  return g;
}

// ───────────── the whisper machine
export function machine(o = {}) {
  const g = grp(), brass = '#d9a43a', body = o.color || '#3fb6e8';
  g.add(at(box(5.4, 4.2, 3.2, body, 0.35), 0, 2.6, 0), at(box(5.8, 0.4, 3.6, brass, 0.1), 0, 0.4, 0), at(box(5.8, 0.4, 3.6, brass, 0.1), 0, 4.8, 0));
  for (const x of [-1.6, 0, 1.6]) { const gz = canvasTex(128, 128, c => { c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(64, 64, 58, 0, 7); c.fill(); c.lineWidth = 10; c.strokeStyle = brass; c.stroke(); c.strokeStyle = '#d23a3a'; c.lineWidth = 7; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + 40 * Math.cos(-2.2 + x), 64 + 40 * Math.sin(-2.2 + x)); c.stroke(); }); const m = new THREE.Mesh(new THREE.CircleGeometry(0.62, 28), new THREE.MeshLambertMaterial({ map: gz })); m.position.set(x, 3.4, 1.62); g.add(m); }
  const lights = []; for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), glow(['#ff4a4a', '#ffd23f', '#4aff7a', '#4ad2ff'][i], 1.6)); l.position.set(-1.5 + i, 1.9, 1.65); g.add(l); lights.push(l); }
  g.add(at(sign('MÁQUINA DE SUSURROS', 5, 0.75, { bg: '#fff3d6', fg: '#7a3f22', border: brass }), 0, 1.15, 1.63));
  // speaking tube (left): pipe up to head height with a trumpet mouthpiece facing +z
  const pipeM = mat(brass); g.add(at(box(0.5, 2.0, 0.5, pipeM), -3.4, 3.8, 0), at(box(1.0, 0.5, 0.5, pipeM), -3.0, 3, 0));
  const mouth = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.28, 1.3, 20, 1, true), mat(brass, { side: THREE.DoubleSide })); mouth.rotation.x = PI / 2; mouth.position.set(-3.4, 4.7, 0.9); g.add(mouth, at(box(0.5, 0.5, 0.9, pipeM), -3.4, 4.7, 0.2));
  // output horn (right), pointing up/right
  const horn = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 0.4, 2.4, 24, 1, true), mat('#f2c25a', { side: THREE.DoubleSide })); horn.position.set(3.6, 5.6, 0); horn.rotation.z = -0.7; horn.castShadow = true; g.add(horn, at(box(1.2, 0.6, 0.6, pipeM), 2.9, 4.6, 0));
  g.mouthPos = [-3.4, 4.7, 1.5]; g.hornPos = [4.6, 6.6, 0]; g.lights = lights; return g;
}
// pocket version: a little brass trumpet with a box (what everybody wants)
export function miniMachine(color = '#3fb6e8') { const g = grp(at(box(0.9, 0.7, 0.7, color, 0.15), 0, 0, 0)); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.15, 0.9, 14, 1, true), mat('#f2c25a', { side: THREE.DoubleSide })); h.rotation.x = PI / 2; h.position.set(0, 0, 0.75); g.add(h); return g; }
export const topHat = () => grp(at(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.0, 24), mat('#1d1d24')), 0, 0.5, 0), at(new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.86, 0.08, 28), mat('#1d1d24')), 0, 0.02, 0), at(new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.2, 24), mat('#d9a43a')), 0, 0.15, 0));
export const moneyBag = () => { const g = grp(); const b = new THREE.Mesh(new THREE.SphereGeometry(0.9, 18, 14), mat('#c9a46a')); b.scale.y = 1.1; b.castShadow = true; g.add(b, at(box(0.5, 0.4, 0.5, '#a5844a'), 0, 1.0, 0)); const p = txtPlane('$', 1, 1, { fg: '#2e9e59', stroke: '#fff' }); p.position.z = 0.92; g.add(p); return g; };

// ───────────── sets
// village plaza. o.time: 'day' | 'night'; o.feathers: carpet + drifting feathers; o.stones: little word-stones scattered on cobbles
export function village(o = {}) {
  const night = o.time === 'night', g = grp(night ? skyDome('night') : sky('#3a9cf0', '#bfe6ff'), hills(night ? '#1d3320' : '#6fae52', -170));
  g.add(at(floor(240, 200, TEX.grass(night ? '#2b4a26' : '#6fbf52'), 6), 0, -0.04, -20), at(floor(64, 64, VTEX.cobble(night ? '#7c7a86' : '#c2b9a8'), 3.2), 0, 0, 8));
  const walls = ['#f3e6c8', '#f2c9c0', '#f6e0a0', '#cfe0ea', '#d6ead0', '#f3e6c8', '#efd1e6'], roofs = ['#b5532f', '#6b3a2a', '#4a4f5c', '#b5532f', '#a0452a'], sh = ['#2f7d4a', '#2f5fb0', '#b0402f', '#2f7d4a'];
  const lit = night ? 0.7 : 0; let k = 0; const H = (x, z, ry, w = 11) => { const s = halfTimber({ w, wall: walls[k % walls.length], roof: roofs[k % roofs.length], shutter: sh[k % sh.length], seed: k + 3, floors: 2 + (k % 3 === 1 ? 1 : 0), lit }); k++; g.add(at(s, x, 0, z, ry)); return s; };
  for (const x of [-38.5, -26.5, -14.5]) H(x, -18, 0); for (const x of [14.5, 26.5, 38.5]) H(x, -18, 0);
  g.add(at(townHall(), 0, 0, -19));
  for (const z of [-4, 8, 20, 32]) { H(-30, z, PI / 2, 11); H(30, z, -PI / 2, 11); }
  for (const x of [-18, -6, 6, 18]) H(x, 46, PI, 11);
  g.add(at(fountain(), 0, 0, 2));
  const BC = ['#e94b5f', '#f2b01e', '#3d6fe0', '#2f9e55', '#ffffff', '#8a4fd0']; g.add(at(bunting(26, BC), -14, 9.5, -10), at(bunting(26, BC), 14, 9.5, -10), at(bunting(50, BC), 0, 10.5, 16));
  g.add(at(stall('#e84b6a', '#ff7a3a'), -16, 0, -6, 0.3), at(stall('#2f7de1', '#7fd04a'), 16, 0, -6, -0.3));
  for (const [x, z] of [[-22, 4], [22, 4], [-22, 26], [22, 26]]) g.add(at(lampPost(9), x, 0, z));
  if (o.stones) { const r = rng(13), W = ['hola', 'sí', 'no', 'pan', 'ok', 'ay', 'bien']; for (let i = 0; i < 46; i++) { const s = wordStone(i % 3 === 0 ? W[i % W.length] : '', { size: 0.35 + r() * 0.35, color: shade('#9a9aa2', (r() - 0.5) * 0.3) }); s.position.set((r() - 0.5) * 44, 0.2, -6 + r() * 34); if (Math.hypot(s.position.x, s.position.z - 2) < 5) s.position.x += 9; s.rotation.y = (r() - 0.5) * 0.8; g.add(s); } }
  let ff = null; if (o.feathers) { g.add(featherCarpet({ x: [-26, 26], z: [-12, 40] })); ff = featherField(g, { n: 200, x: [-24, 24], z: [-10, 32], y: [0, 20] }); }
  if (night) for (const [x, z] of [[-22, 4], [22, 4], [-22, 26], [22, 26]]) { const L = new THREE.PointLight('#ffd9a0', 200, 26, 2); L.position.set(x, 9.6, z); g.add(L); }
  return { group: g, light: night ? 'townNight' : 'outdoor', update: ff ? (t) => ff.at(t) : null };
}
// the millionaire's mansion behind a mountain of his own word-stones
export function mansion(o = {}) {
  const night = o.time === 'night', g = grp(night ? skyDome('night') : sky('#3a9cf0', '#bfe6ff'), hills(night ? '#1d3320' : '#6fae52', -170));
  g.add(at(floor(240, 200, TEX.grass(night ? '#2b4a26' : '#6fbf52'), 6), 0, -0.04, -20), at(floor(60, 50, VTEX.cobble('#c2b9a8'), 3.2), 0, 0, 14));
  const wallM = tmat(rep(VTEX.plaster('#d9d2e6'), 3, 3)), body = grp(at(box(24, 18, 12, wallM), 0, 9, 0));
  for (const y of [6, 12]) for (const x of [-8, -4, 0, 4, 8]) body.add(at(windowPane(2.2, 3.2, '#9fd8ff'), x, y + 0.5, 6.05));
  body.add(at(box(25, 0.6, 13, '#d9a43a'), 0, 18.3, 0)); const rf = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 8.6, 25, 4, 1), tmat(rep(VTEX.tiles('#3d3f52'), 4, 2))); rf.rotation.z = PI / 2; rf.rotation.x = PI / 4; rf.scale.set(1, 1, 0.7); rf.position.set(0, 21.6, 0); body.add(rf);
  // balcony at the second floor, centre
  body.add(at(box(9, 0.5, 3.6, '#e9e2f2'), 0, 10.2, 7.6), at(box(9, 1.6, 0.25, '#d9a43a'), 0, 11.2, 9.3), at(box(0.25, 1.6, 3.6, '#d9a43a'), -4.4, 11.2, 7.6), at(box(0.25, 1.6, 3.6, '#d9a43a'), 4.4, 11.2, 7.6));
  body.add(at(box(3, 5, 0.3, '#6b3a20'), 0, 12.9, 6.1), at(sign('VILLA ORO', 6, 1.1, { bg: '#1d1d24', fg: '#ffd84a' }), -8, 3.2, 6.1));
  g.add(at(body, 0, 0, -10));
  const words = ['¡BAH!', '¡NO!', 'FEO', '¡FUERA!', 'MÍO', '¡CALLA!', 'ABURRIDO', '¡QUÉ ASCO!', 'MAL', '¡NO!', 'TONTOS', '¡BAH!'];
  const pile = stonePile({ R: 15, H: 9.5, n: 170, seed: 7, words, color: '#8f8f98' }); g.add(at(pile, 0, 0, 6));
  for (const x of [-34, 34]) g.add(at(halfTimber({ w: 11, wall: x < 0 ? '#f2c9c0' : '#f6e0a0', seed: x > 0 ? 4 : 6, lit: night ? 0.6 : 0 }), x, 0, -8));
  g.add(at(tree(11, night ? '#24452a' : '#3f9b3f'), -22, 0, -14), at(tree(10, night ? '#24452a' : '#3f9b3f'), 22, 0, -14));
  let ff = null; if (o.feathers) { g.add(featherCarpet({ x: [-30, 30], z: [8, 40], n: 400 })); ff = featherField(g, { n: 160, x: [-24, 24], z: [-4, 34], y: [0, 22] }); }
  return { group: g, light: night ? 'townNight' : 'outdoor', update: ff ? (t) => ff.at(t) : null, pileTop: [0, 9.5, 6] };
}
// night: the narrator's front door
export function doorNight() {
  const g = grp(skyDome('night'), at(floor(200, 160, TEX.grass('#2b4a26'), 6), 0, -0.04, -20), at(floor(80, 40, VTEX.cobble('#7c7a86'), 3.2), 0, 0, 10));
  const hse = halfTimber({ w: 14, d: 10, wall: '#cfe0ea', roof: '#6b3a2a', seed: 21, lit: 0.25, door: '#2f5fb0' }); g.add(at(hse, 0, 0, -5));
  for (const x of [-16, 16]) g.add(at(halfTimber({ w: 11, wall: x < 0 ? '#f2c9c0' : '#f6e0a0', seed: 30 + x, lit: 0.6 }), x, 0, -6));
  const lamp = new THREE.PointLight('#ffd9a0', 18, 12, 2); lamp.position.set(-1.5, 5.4, 2); g.add(lamp, at(lampPost(9), 9, 0, 4));
  const L = new THREE.PointLight('#ffd9a0', 200, 24, 2); L.position.set(9, 9.6, 4); g.add(L);
  return { group: g, light: 'townNight', doorX: -3.08, doorZ: 0.2 };
}
// narrator's bedroom (day), door on the right wall gets buried in stones
export function bedroomDay() {
  const g = room({ floorTex: TEX.wood('#d8a25c'), tile: 6, wallColor: '#ffe0b8', trim: '#ffffff', trimY: 0.6, w: 30, d: 22, lights: 1 });
  g.add(at(bed('#e8463a'), -9, 0, -1.2), at(rug(9, 6, '#7fd0ff'), 2, 0, 3), at(windowPane(5, 5), -1, 7.4, -5.85), at(bookshelf(4, 6), -13.5, 0, 6, PI / 2));
  g.add(at(sign('JA JA\nJA!', 3, 3.6, { bg: '#ffcf3f', fg: '#3a2a00' }), 5, 8.6, -5.85));
  g.add(at(box(4.3, 8.3, 0.3, '#f4efe6'), 11, 4.15, -5.9), at(box(3.7, 7.8, 0.2, '#b9783f'), 11, 3.9, -5.78));
  const pile = stonePile({ R: 7.5, H: 7.2, n: 110, seed: 12, words: ['JA', 'Y', 'ENTONCES', 'JA', 'Y', 'LUEGO', 'PERO', 'JA', 'Y', 'ESPERA', 'JA', 'Y'], color: '#a3a3ab' });
  pile.visible = false; g.add(at(pile, 9, 0, -2));
  return { group: g, light: 'warm', pile, reset() { pile.visible = false; } };
}
// workshop where the machine is built
export function workshop() {
  const g = room({ floorTex: TEX.wood('#b98a52'), tile: 6, wallColor: '#9fc7b8', trim: '#5a3620', trimY: 0.6, w: 34, d: 24, lights: 2 });
  const peg = sign('', 10, 5, { bg: '#d9b98a', border: '#8a5a34' }); g.add(at(peg, -9, 7, -5.85));
  for (let i = 0; i < 5; i++) g.add(at(box(0.3, 1.6 + (i % 2), 0.2, ['#d23a3a', '#3a3a44', '#2f7de1', '#d9a43a', '#2e9e59'][i]), -12.5 + i * 1.8, 7.2, -5.6));
  g.add(at(grp(at(box(8, 0.4, 3, '#8a5a34'), 0, 3, 0), at(box(0.4, 3, 0.4, '#5a3620'), -3.6, 1.5, -1.2), at(box(0.4, 3, 0.4, '#5a3620'), 3.6, 1.5, -1.2), at(box(0.4, 3, 0.4, '#5a3620'), -3.6, 1.5, 1.2), at(box(0.4, 3, 0.4, '#5a3620'), 3.6, 1.5, 1.2)), -9, 0, -3.6));
  g.add(at(windowPane(5, 4), 9, 7.4, -5.85), at(sign('TALLER', 4.4, 1.2, { bg: '#fff3d6', fg: '#7a3f22' }), 0, 10.6, -5.85));
  const m = machine(); g.add(at(m, 3, 0, -1.4));
  return { group: g, light: 'indoor', machine: m, mx: 3, mz: -1.4 };
}
