// "La llave oxidada": long-form 16:9, four episodes. En este pueblo, todos nacen con una llave colgada del cuello.
import * as THREE from 'three';
import { shot, start, frame } from './core.js';
import { makeAvatar, FACES } from './avatar.js';
import { makeSparkles, makeEmote, makePuff } from './fx.js';
import { box, at, grp, mat, glow, sign, rng, clamp, remap, lerp, E } from './town.js';
import { PRE } from './util.js';
import { bookStack } from './sets.js';
import { topHat } from './village.js';
import { hearts } from './mikel.js';
import { impact } from './dragon.js';
import { village, towerBack, stairDoor, workshop, home, bedroom, library, towerCell, wellShaft, kitchen, intro, key, neckKey } from './llave.js';

const PI = Math.PI;
Object.assign(FACES, { determined: ['dot', 'angry', 'line'], almost: ['dot', 'soft', 'small'], joy: ['arc', 'none', 'laugh'], evil: ['half', 'angry', 'smirk'] });
const CAST = {
  NICO: { seed: 301, skin: 'tan', hair: 'messy', hairColor: '#5a3a1a', top: 'tee', topColor: '#5a8a6a', bottom: 'cargo', bottomColor: '#6a5a48', shoe: '#3a2a1a', sole: '#2a1a10', face: 'neutral', height: 0.9, key: 'rust' },
  LIA: { seed: 303, skin: 'light', hair: 'ponytail', hairColor: '#2a1a10', glasses: true, top: 'sweater', topColor: '#3d7fe0', bottom: 'skirt', bottomColor: '#2a3a6a', face: 'smile', height: 0.88, key: 'blue' },
  HUGO: { seed: 305, skin: 'fair', hair: 'swoop', hairColor: '#e8c060', top: 'vest', topColor: '#e8b830', bottom: 'slacks', bottomColor: '#3a2a1a', face: 'smug', height: 0.92, key: 'gold' },
  HDAD: { seed: 307, skin: 'fair', hair: 'short', hairColor: '#c8a040', top: 'suit', topColor: '#2a2a30', inner: '#f2c230', bottom: 'slacks', bottomColor: '#1a1a20', shoe: '#111', face: 'smug', height: 1.1, key: 'gold', hat: true },
  MAYOR: { seed: 309, skin: 'light', hair: 'short', hairColor: '#8a8a8a', top: 'suit', topColor: '#5a2a6a', inner: '#d8c070', bottom: 'slacks', bottomColor: '#2a1a30', shoe: '#111', face: 'smirk', height: 1.12, key: 'silver', beard: '#9a9a9a' },
  NDAD: { seed: 311, skin: 'tan', hair: 'short', hairColor: '#3a2a1a', top: 'shirt', topColor: '#8a6a4a', bottom: 'jeans', bottomColor: '#3a3a4a', face: 'neutral', height: 1.08, key: 'silver', beard: '#3a2a1a' },
  ANA: { seed: 313, skin: 'tan', hair: 'buns', hairColor: '#5a3a1a', top: 'dress', topColor: '#ff8fbd', bottom: 'skirt', bottomColor: '#ff8fbd', face: 'cute', height: 0.66, key: 'red' },
  ABUELA: { seed: 315, skin: 'light', hair: 'buns', hairColor: '#e0e0e0', top: 'cardigan', topColor: '#7a5a8a', inner: '#e8d8c8', bottom: 'skirt', bottomColor: '#5a4a6a', face: 'smile', height: 0.95, key: 'wood' },
  LMOM: { seed: 317, skin: 'light', hair: 'long', hairColor: '#2a1a10', top: 'dress', topColor: '#6a9ae8', bottom: 'skirt', bottomColor: '#6a9ae8', face: 'happy', height: 1.02, key: 'blue' },
  DIR: { seed: 319, skin: 'brown', hair: 'buzz', hairColor: '#111', top: 'suit', topColor: '#3a4a5a', inner: '#fff', bottom: 'slacks', bottomColor: '#20202a', face: 'neutral', height: 1.08, key: 'silver', glasses: true },
};
const KK = ['gold', 'silver', 'blue', 'red', 'green', 'wood'];
const KID = i => ({ seed: 400 + i, skin: ['light', 'tan', 'brown', 'fair', 'deep'][i % 5], hair: ['short', 'bob', 'curly', 'long', 'buzz', 'ponytail', 'spiky', 'buns'][i % 8], hairColor: ['#2b1b14', '#a0522d', '#1a120c', '#e8c060', '#5a3a1a'][i % 5], top: ['tee', 'hoodie', 'stripes', 'dress', 'sweater'][i % 5], topColor: ['#e94b5f', '#2f9e55', '#ff7a2f', '#8a4fd0', '#19a7a0', '#f2b01e'][i % 6], stripe: '#fff', bottom: ['jeans', 'shorts', 'skirt', 'joggers'][i % 4], bottomColor: ['#3a3a4a', '#2f3a5a', '#5a3a2a'][i % 3], face: ['grin', 'happy', 'smile'][i % 3], height: 0.78 + (i % 3) * 0.05, key: KK[i % 6] });
const ADULT = i => ({ seed: 500 + i, skin: ['light', 'tan', 'brown', 'fair', 'deep', 'light'][i % 6], hair: ['short', 'bob', 'curly', 'long', 'buzz', 'buns', 'messy'][i % 7], hairColor: ['#2b1b14', '#a0522d', '#1a120c', '#e8c060', '#5a3a1a', '#888'][i % 6], top: ['shirt', 'sweater', 'vest', 'dress', 'cardigan', 'tee'][i % 6], topColor: ['#2f9e55', '#e94b5f', '#3d6fe0', '#f2b01e', '#8a4fd0', '#19a7a0', '#c86a3a'][i % 7], bottom: ['jeans', 'slacks', 'skirt', 'cargo'][i % 4], bottomColor: ['#3a3a4a', '#5a3a2a', '#2f3a5a'][i % 3], face: ['smile', 'happy', 'neutral', 'grin'][i % 4], height: 1.0 + (i % 3) * 0.05, key: KK[(i + 2) % 6] });

// ───────── avatars are created on first use per set and reused; size/key/props reset every frame
const AV = {};
function A(set, who, i = 0) {
  const k = set.id + ':' + who + ':' + i; if (AV[k]) return AV[k];
  const o = who === 'KID' ? KID(i) : who === 'ADULT' ? ADULT(i) : CAST[who]; const av = makeAvatar(o); set.group.add(av.root);
  if (o.key) neckKey(av, o.key, 0.7); if (o.hat) { const h = topHat(); h.position.y = 1.1; av.head.add(h); av.hair.visible = false; }
  if (o.beard) { const b = box(1.0, 0.26, 0.2, o.beard, 0.08); b.position.set(0, 0.05, 0.56); av.head.add(b); }
  av.props = {}; PRE.push(() => { av.size(o.height || 1); if (av.key) av.key.visible = true; for (const p of Object.values(av.props)) p.visible = false; });
  return AV[k] = av;
}
const PROPS = {
  broom: () => grp(at(box(0.22, 5, 0.22, '#8a5a32'), 0, -1.6, 0), at(box(1.4, 0.9, 0.45, '#e0b860', 0.08), 0, -4.3, 0)),
  lantern: () => { const g = grp(at(box(0.7, 0.9, 0.7, glow('#ffc860', 2.2)), 0, -0.9, 0.2), at(box(0.9, 0.18, 0.9, '#2a2420'), 0, -0.35, 0.2)); const L = new THREE.PointLight('#ffc070', 35, 22, 2); L.position.set(0, -0.9, 0.6); g.add(L); return g; },
  rope: () => { const g = grp(); for (let i = 0; i < 4; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.7 - i * 0.04, 0.1, 6, 18), mat('#c8a870')); t.position.set(0, -0.6, 0.3 + i * 0.12); g.add(t); } return g; },
  map: () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2), new THREE.MeshLambertMaterial({ color: '#e8d4a0', side: THREE.DoubleSide, emissive: '#3a2a10' })); m.position.set(1.2, -0.4, 0.4); const g = grp(m); g.add(at(box(0.4, 0.06, 0.06, '#0a0806'), 1.3, -0.4, 0.42)); return g; },
  books: () => { const b = bookStack(4, 5); b.scale.setScalar(0.5); b.position.set(0, -0.6, 0.6); return grp(b); },
  basket: () => { const g = grp(at(box(1.4, 0.7, 0.9, '#a8743a', 0.1), 0, -0.6, 0.3)); for (let i = 0; i < 3; i++) g.add(at(box(0.5, 0.35, 0.3, '#e0a050', 0.12), -0.4 + i * 0.4, -0.15, 0.3)); return g; },
  file: () => grp(at(box(0.15, 1.4, 0.12, '#8a8e96'), 0, -0.8, 0.2)),
  hammer: () => grp(at(box(0.18, 1.4, 0.18, '#6a4024'), 0, -0.8, 0.2), at(box(0.8, 0.45, 0.45, '#5a5e66'), 0, -1.5, 0.2)),
  goldkey: () => { const k = key('gold', 0.8); k.position.set(0, -0.5, 0.35); return grp(k); },
  rustkey: () => { const k = key('rust', 0.8); k.position.set(0, -0.5, 0.35); return grp(k); },
  greenkey: () => { const k = key('green', 0.8, { glow: true }); k.position.set(0, -0.5, 0.35); const L = new THREE.PointLight('#5aff8a', 40, 8, 2); L.position.set(0, -0.5, 0.8); return grp(k, L); },
  coins: () => grp(...[0, 1, 2].map(i => at(new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.12, 14), mat('#f2c230', { emissive: '#5a3a00' })), 0, -0.6 + i * 0.13, 0.4))),
  bag: () => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.7, 14, 10), mat('#c9a46a')); b.scale.y = 1.1; b.position.set(0, -1, 0.3); return grp(b, at(box(0.4, 0.3, 0.4, '#a5844a'), 0, -0.2, 0.3)); },
  baby: () => { const g = grp(at(box(1.0, 1.4, 0.8, '#f2f2f2', 0.3), 0, -0.6, 0.6), at(box(0.7, 0.7, 0.7, '#f6cfa9', 0.25), 0, 0.3, 0.6)); const k = key('wood', 0.35); k.position.set(0, -0.6, 1.05); g.add(k); return g; },
  chefhat: () => grp(at(new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.5, 0.9, 18), mat('#ffffff')), 0, 1.6, 0), at(new THREE.Mesh(new THREE.SphereGeometry(0.7, 16, 10), mat('#ffffff')), 0, 2.1, 0)),
};
function hold(av, name, hand = 'R') { const id = name + hand; if (!av.props[id]) { const p = PROPS[name](); (name === 'chefhat' ? av.head : hand === 'R' ? av.handR : av.handL).add(p); if (name === 'chefhat') p.position.y = -0.4; av.props[id] = p; } av.props[id].visible = true; return av.props[id]; }
const crouch = (av, k = 1) => { av.hip.position.y = lerp(2, 1.0, k); av.legL.rotation.x = av.legR.rotation.x = -1.4 * k; av.hip.rotation.x = 0.25 * k; return av; };
const sitFloor = av => { av.pose('sit'); av.hip.position.y = 0.55; return av; };

const S = {}; let TK = [];
const L = (a, b) => TK.slice(a, b + 1).join(' ');
async function build() {
  TK = await (await fetch('toks.json', { cache: 'no-store' })).json();
  S.I = intro(); S.V = village(); S.VN = village({ time: 'night', fence: true }); S.VS = village({ stage: true }); S.TB = towerBack(); S.SD = stairDoor(); S.W = workshop(); S.WF = workshop({ forge: 1 });
  S.H = home(); S.B = bedroom(); S.LB = library(); S.TC = towerCell(); S.WS = wellShaft(); S.K = kitchen();
  for (const k in S) S[k].id = k;
  const SPm = {}, SP = set => SPm[set.id] || (SPm[set.id] = makeSparkles(set.group, 5));
  const EM = {}, emote = (set, txt, col) => { const k = set.id + txt; return EM[k] || (EM[k] = makeEmote(set.group, txt, col)); };
  const HE = {}, heart = set => HE[set.id] || (HE[set.id] = hearts(set.group, 10, 4));
  const IMP = {}, imp = set => IMP[set.id] || (IMP[set.id] = impact(set.group));
  const V = S.V, VN = S.VN, VS = S.VS, W = S.W, WF = S.WF;
  // floating labels in the workshop
  const lab = (txt, x, y, z) => { const s = sign(txt, 6, 1.5, { bg: '#e8d8b0', fg: '#3a2410' }); s.position.set(x, y, z); s.visible = false; W.group.add(s); PRE.push(() => { s.visible = false; }); return s; };
  const labs = [lab('PANADERA', -12, 9, -11.3), lab('MÉDICO', -4, 11, -11.3), lab('CAPITÁN DE BARCO', 6, 9.5, -11.3)];
  // leaves for sweeping
  const leaves = grp(); { const r = rng(5); for (let i = 0; i < 40; i++) { const l = box(0.5, 0.05, 0.35, ['#e8862a', '#d8a030', '#c85a20'][i % 3]); l.userData.p = [r() * 14 - 7, r() * 8 - 4, r() * 6]; leaves.add(l); } } V.group.add(leaves); leaves.visible = false; PRE.push(() => { leaves.visible = false; });
  const leafAt = (t, cx, cz, fall) => { leaves.visible = true; leaves.children.forEach(l => { const [x, z, p] = l.userData.p; l.position.set(cx + x, fall ? Math.max(0.05, 8 - ((t * 1.2 + p) % 8)) : 0.05, cz + z); l.rotation.set(fall ? t * 2 + p : 0, p, 0); }); };
  // the black key, the key falling into the well, splash and chimney smoke
  const blackKey = key('black', 1.2, { glow: true }); blackKey.position.set(5.5, 4.4, -1); blackKey.rotation.z = PI / 2; WF.group.add(blackKey); const bkL = new THREE.PointLight('#8a4aff', 0, 14, 2); bkL.position.set(5.5, 5.5, 0); WF.group.add(bkL); PRE.push(() => { blackKey.visible = false; bkL.intensity = 0; });
  const splash = makePuff(VN.group, 9); const fallKey = key('rust', 0.8); VN.group.add(fallKey); PRE.push(() => { fallKey.visible = false; });
  const smoke = makePuff(VN.group, 3);
  const lockKey = grp(); { const k = key('rust', 0.6); k.rotation.x = PI / 2; lockKey.add(k); } lockKey.position.set(1.4, 2.95, -11.3); S.SD.group.add(lockKey); PRE.push(() => { lockKey.visible = false; lockKey.rotation.set(0, 0, 0); });
  const bigKey = key('rust', 1.6); bigKey.position.set(3, 4.4, -1.5); bigKey.rotation.z = PI / 2; S.B.group.add(bigKey); const bkM = new THREE.PointLight('#bcd0ff', 30, 8, 2); bkM.position.set(3, 6, 0.5); bigKey.add(bkM); PRE.push(() => { bigKey.visible = false; });
  PRE.push(() => { W.bags.visible = false; WF.bags.visible = false; });
  const sdBasket = PROPS.basket(); sdBasket.position.set(0.6, 0.9, -10.4); S.SD.group.add(sdBasket); PRE.push(() => { sdBasket.visible = false; });

  // positions in the village: door, standing spot in front of it, facing
  const DOOR = n => { const sh = V.shops[n], left = sh.position.x < 0, z = sh.position.z; return left ? { d: [-26.3, z + 2.42], p: [-23.4, z + 2.42], ry: -PI / 2 } : { d: [26.3, z - 2.42], p: [23.4, z - 2.42], ry: PI / 2 }; };
  const openDoor = (set, n, k) => set.shops[n].door.open(k);
  const doorCam = (n, side = 1, dist = 9, h = 4.4) => { const D = DOOR(n); const s = Math.sign(D.d[0]); return { pos: [D.p[0] - s * dist * 0.55, h, D.p[1] + side * dist * 0.85], look: [D.d[0] + s * 0.5, 3.6, D.d[1]], fov: 45, blur: 0.3, push: 0.05 }; };
  const kidsLine = (set, c, n = 10, x0 = -12, z = 12, face = null) => { for (let i = 0; i < n; i++) { const a = A(set, 'KID', i).reset().place(x0 + i * 2.8, z + (i % 2) * 0.6, -0.15).idle(c.t + i); if (face) a.setFace(face); } };
  const crowd = (set, c, n = 14, cx = 0, cz = 14, face = null, rad = 9) => { for (let i = 0; i < n; i++) { const ang = -1.25 + (i / (n - 1)) * 2.5, row = i % 2, x = cx + Math.sin(ang) * (rad + row * 3), z = cz + Math.cos(ang) * (rad * 0.4 + row * 3); const a = A(set, i % 3 ? 'ADULT' : 'KID', i).reset().place(x, z, Math.atan2(cx - x, (cz - 12) - z)).idle(c.t + i); if (face) a.setFace(face); } };
  const nico = set => A(set, 'NICO'), lia = set => A(set, 'LIA'), hugo = set => A(set, 'HUGO'), mayor = set => A(set, 'MAYOR'), hdad = set => A(set, 'HDAD'), ndad = set => A(set, 'NDAD'), ana = set => A(set, 'ANA');
  const sweep = (av, t) => { hold(av, 'broom'); av.pose({ aR: [40 + Math.sin(t * 5) * 20, -10], aL: [50 + Math.sin(t * 5) * 20, -20] }); av.hip.rotation.y = Math.sin(t * 5) * 0.15; return av; };
  const tryKey = (av, t, k) => { av.pose({ aR: [85, -8] }); av.armR.rotation.z += Math.sin(t * 14) * 0.08 * k; return av; };
  const kidsAt = (set, c, list, face) => list.forEach(([x, z, ry], i) => { const a = A(set, 'KID', i).reset().place(x, z, ry).idle(c.t + i); if (face) a.setFace(face); });

  // ═════════ COLD OPEN: logo ═════════
  shot({ line: '', set: S.I, logo: true, sfx: [['boom', 0.6, 1.0], ['magic', 0.1, 0.6]], cam: { pos: [0, 9, 20], look: [0, 9, 0], fov: 40, blur: 0, push: 0.1 } });

  if (new URLSearchParams(location.search).has('thumb')) {
    // four vertical thumbnail panels (rendered 16:9, subject centred, cropped to the middle quarter)
    shot({ line: '', set: S.B, lead: 3.2, cam: { pos: [3, 5.4, 5.5], look: [3, 5.4, -3], fov: 38, blur: 0.2, push: 0 },
      act: (lt, c) => { const a = nico(S.B).reset().place(3, -2.6, 0).size(0.95).setFace('wow'); a.head.rotation.x = -0.25; bigKey.visible = true; bigKey.rotation.set(0, 0.25, 0); bigKey.position.set(3, 6.4, -1.4); SP(S.B).at(0.45, [3, 4, -1.4], 0.7); } });
    shot({ line: '', set: S.SD, lead: 2.4, cam: { pos: [0.3, 6.6, 1.5], look: [0.3, 4.2, -12], fov: 50, blur: 0.1, push: 0 },
      act: () => { S.SD.open(1); [lia(S.SD), nico(S.SD)].forEach((a, i) => { a.reset().place(-0.7 + i * 2, -8.6, PI + (i ? 0.15 : -0.15)).size(0.95); }); nico(S.SD).key.visible = false; } });
    shot({ line: '', set: S.TB, lead: 1.6, cam: { pos: [0.9, 5.0, -0.6], look: [0.9, 6.3, 4.2], fov: 60, blur: 0, push: 0 },
      act: () => { const m = mayor(S.TB).reset().place(0, 4.2, PI).setFace('evil'); const k = hold(m, 'rustkey'); k.scale.setScalar(1.8); m.pose({ aR: [165, -28] }); } });
    shot({ line: '', set: WF, lead: 0.8, cam: { pos: [5.5, 5.8, 7.5], look: [5.5, 5.6, -1], fov: 46, blur: 0.15, push: 0 },
      act: () => { WF.setForge(0.3); blackKey.visible = true; blackKey.rotation.set(0, 0.3, 0); blackKey.scale.setScalar(1.9); blackKey.position.set(5.5, 7.4, -1.6); bkL.intensity = 140; bkL.position.set(5.5, 7, 1); const n = nico(WF).reset().place(5.5, 1.6, 0.5).size(0.95).setFace('wow'); n.head.rotation.x = -0.35; } });
  }
  // ═════════ EPISODIO 1 ═════════
  shot({ line: L(0, 7), set: V, ep: { n: 'EPISODIO 1', title: 'LA LLAVE QUE NO ABRÍA NADA' }, sfx: [['whoosh', 0, 0.6], ['boom', 0.4, 0.8]], cam: { pos: [-30, 40, 70], look: [0, 6, 0], fov: 48, blur: 0, push: 0.02, to: { pos: [20, 30, 60] }, ease: 'lin' },
    act: (lt, c) => { crowd(V, c, 12, 0, 10, null, 12); } });
  shot({ line: L(8, 18), set: V, sfx: [['sparkle', 'llave', 0.5]], cam: { pos: [-8, 6.5, 30], look: [0, 4.4, 12], fov: 44, blur: 0.25, push: 0, to: { pos: [8, 6.5, 30] }, ease: 'inOut' },
    act: (lt, c) => { for (let i = 0; i < 9; i++) { const a = A(V, i % 2 ? 'ADULT' : 'KID', i).reset().place(-14 + i * 3.6, 12 + (i % 3), 0.1 * (4 - i)).idle(c.t + i); if (i === 4) a.pose('wave'); } } });
  shot({ line: L(19, 26), set: V, sfx: [['tick', 'abre', 0.6], ['creak', 'puerta', 0.4]], cam: doorCam('PANADERÍA', 1, 10),
    act: (lt, c) => { const D = DOOR('PANADERÍA'), a = A(V, 'ADULT', 3).reset().place(D.p[0], D.p[1], D.ry).setFace('smile'); const k = remap(lt, c.w('abre'), c.w('abre') + 0.6); if (k <= 0) tryKey(a, c.t, 1); openDoor(V, 'PANADERÍA', k); } });
  shot({ line: L(27, 38), set: V, sfx: [['magic', 'detrás', 0.6]], flash: lt => Math.max(0, remap(lt, 1.6, 2.6) * 0.35), cam: { ...doorCam('PANADERÍA', 0.15, 4.5, 4), push: 0.18 },
    act: () => { openDoor(V, 'PANADERÍA', 1); } });
  shot({ line: L(39, 51), set: V, title: 'HUGO', sfx: [['sparkle', 'oro', 0.7], ['ding', 'banco', 0.5]], cam: { ...frame(-21, -5.6, { size: 'medium', facing: -PI / 2, side: -55, h: 0.92 }), push: 0.08 },
    act: (lt, c) => { const a = hugo(V).reset().place(-21, -5.6, -PI / 2 - 0.9).setFace('smug').idle(c.t); if (lt > c.w('oro')) { a.pose({ aR: [80, -10] }); hold(a, 'goldkey'); a.key.visible = false; SP(V).at((lt - c.w('oro')) % 1.05, [-21, 0, -5.6], 0.9); } openDoor(V, 'BANCO', remap(lt, c.w('banco') - 0.2, c.w('banco') + 0.5)); } });
  shot({ line: L(52, 63), set: V, sfx: [['tick', 'monedas', 0.6], ['tick', 'rápido', 0.6], ['pop', 'director', 0.6]], cam: { pos: [-15, 5.5, 4], look: [-21.5, 3.6, -2.6], fov: 42, blur: 0.4, push: 0.05 },
    act: (lt, c) => { const a = hugo(V).reset().place(-20, 0.4, PI - 0.2).setFace('grin'); hold(a, 'coins'); a.pose({ aR: [60 + Math.sin(c.t * 18) * 15, -10], aL: [60 + Math.cos(c.t * 18) * 15, -10] }); const d = A(V, 'DIR').reset().place(-24, -0.2, PI / 2 + 0.4).setFace(lt > c.w('director') ? 'shock' : 'neutral'); hold(d, 'coins'); d.pose({ aR: [60, 0] }); } });
  shot({ line: L(64, 76), set: V, title: 'LÍA', sfx: [['sparkle', 'azul', 0.6], ['creak', 'biblioteca', 0.4]], cam: { ...frame(-22.6, 6.4, { size: 'medium', facing: -PI / 2, side: -50, h: 0.88 }), push: 0.08 },
    act: (lt, c) => { lia(V).reset().place(-22.6, 6.4, -PI / 2 - 0.9).setFace('smile').idle(c.t); if (lt > c.w('azul')) SP(V).at((lt - c.w('azul')) % 1.05, [-22.6, 0, 6.4], 0.9); openDoor(V, 'BIBLIOTECA', remap(lt, c.w('biblioteca') - 0.2, c.w('biblioteca') + 0.5)); } });
  shot({ line: L(77, 86), set: S.LB, sfx: [['pop', 'libros', 0.5], ['ding', 'años', 0.4]], cam: { pos: [6, 6.5, 14], look: [0, 4, 2], fov: 45, blur: 0.4, push: 0.06 },
    act: (lt, c) => { const a = lia(S.LB).reset().place(0, 0.6, 0).setFace('happy').idle(c.t); hold(a, 'books'); a.pose({ aR: [70, -20], aL: [70, -20] }); } });
  shot({ line: L(87, 94), set: V, title: 'NICO', sfx: [['pop', 'nico', 0.5]], cam: { ...frame(4, 16, { size: 'close', h: 0.9, side: 10 }), push: 0.1 },
    act: (lt, c) => { nico(V).reset().place(4, 16, 0).setFace(lt > c.w('nico') ? 'smile' : 'neutral').idle(c.t); } });
  shot({ line: L(95, 101), set: V, sfx: [['creak', 'oxidada', 0.5]], cam: { pos: [4, 3.9, 18.6], look: [4, 3.0, 16.4], fov: 36, blur: 0.8, push: 0.12 },
    act: () => { const a = nico(V).reset().place(4, 16, 0).setFace('sad'); a.head.rotation.x = 0.3; } });
  shot({ line: L(102, 116), set: VS, sfx: [['crowd', 0.2, 0.5], ['horn', 'puertas', 0.5]], cam: { pos: [0, 28, 44], look: [0, 3, 6], fov: 46, blur: 0, push: 0.03, to: { pos: [6, 22, 40] }, ease: 'lin' },
    act: (lt, c) => { kidsLine(VS, c, 12, -15, 14); for (let i = 0; i < 10; i++) A(VS, 'ADULT', i).reset().place(-14 + i * 3.2, 24 + (i % 2) * 2, PI).setFace('happy').idle(c.t + i); } });
  shot({ line: L(117, 130), set: V, sfx: [['tick', 'prueban', 0.5], ['tick', 'puerta', 0.5], ['creak', 'abre', 0.4]], cam: doorCam('HERRERÍA', -1, 12, 5),
    act: (lt, c) => { const D = DOOR('HERRERÍA'); const a = A(V, 'KID', 2).reset().place(D.p[0], D.p[1], D.ry).setFace('worried'); const k = remap(lt, c.w('abre'), c.w('abre') + 0.6); tryKey(a, c.t, 1 - k); openDoor(V, 'HERRERÍA', k); if (k > 0.5) a.setFace('grin'); for (let i = 3; i < 7; i++) A(V, 'KID', i).reset().place(D.p[0] + 3 + (i - 3) * 2.6, D.p[1] - 2, -PI / 2 + 0.6).idle(c.t + i); } });
  shot({ line: L(131, 144), set: V, sfx: [['ding', 'abrió', 0.6], ['crowd', 'aplaudió', 0.7]], cam: { pos: [-12, 6, 6], look: [-24, 4, -5.6], fov: 48, blur: 0.25, push: 0.05 },
    act: (lt, c) => { const D = DOOR('BANCO'), a = hugo(V).reset().place(D.p[0], D.p[1], D.ry).setFace('grin'); const k = remap(lt, c.w('abrió') - 0.3, c.w('abrió') + 0.3); if (k < 1) tryKey(a, c.t, 0.3); else a.pose('cheer'); openDoor(V, 'BANCO', k);
      for (let i = 0; i < 6; i++) { const b = A(V, 'ADULT', i).reset().place(-18 + (i % 3) * 2.6, -9 + Math.floor(i / 3) * 3 + i * 0.4, -PI / 2 + 0.3).setFace('grin').idle(c.t); if (lt > c.w('aplaudió')) b.pose({ aL: [80, -25 + Math.sin(c.t * 16) * 15], aR: [80, -25 + Math.sin(c.t * 16) * 15] }); } } });
  shot({ line: L(145, 155), set: V, sfx: [['ding', 'abrió', 0.6], ['sparkle', 'alegría', 0.6]], cam: { pos: [-13, 6, 14], look: [-24, 4, 6.4], fov: 46, blur: 0.25, push: 0.05 },
    act: (lt, c) => { const D = DOOR('BIBLIOTECA'), a = lia(V).reset().place(D.p[0], D.p[1], D.ry).setFace('grin'); const k = remap(lt, c.w('abrió') - 0.3, c.w('abrió') + 0.3); if (k < 1) tryKey(a, c.t, 0.3); else a.pose('cheer'); openDoor(V, 'BIBLIOTECA', k);
      A(V, 'LMOM').reset().place(-21, 3.6, -PI / 2 + 0.8).setFace(lt > c.w('madre') ? 'cry' : 'happy').pose('hug'); if (lt > c.w('lloró')) heart(V).at(c.t, [-21, 2, 3.6], 0.9); } });
  shot({ line: L(156, 160), set: V, sfx: [['step', 'tocó', 0.5]], cam: { ...frame(0, 14, { size: 'full', h: 0.9, side: -12 }), push: 0.08 },
    act: (lt, c) => { const k = E.out(clamp(lt / 0.8)); const a = nico(V).reset().place(0, lerp(18, 14, k), 0).setFace('worried'); if (k < 1) a.walk(c.t); for (let i = 1; i < 8; i++) A(V, 'KID', i).reset().place(-11 + i * 2.8, 9 + (i % 2) * 0.6, -0.15).setFace('sus').idle(c.t + i); } });
  shot({ line: L(161, 164), set: V, sfx: [['tick', 'panadería', 0.6], ['boing', 'nada', 0.5]], cam: doorCam('PANADERÍA', 1, 8),
    act: (lt, c) => { const D = DOOR('PANADERÍA'), a = nico(V).reset().place(D.p[0], D.p[1], D.ry).setFace(lt > c.w('nada') ? 'sad' : 'worried'); tryKey(a, c.t, 1); hold(a, 'rustkey'); a.key.visible = false; if (lt > c.w('nada')) emote(V, '✕', '#d23a3a').at(lt - c.w('nada'), a); } });
  shot({ line: L(165, 167), set: V, sfx: [['tick', 'herrería', 0.6], ['boing', 'nada', 0.5]], cam: doorCam('HERRERÍA', 1, 8),
    act: (lt, c) => { const D = DOOR('HERRERÍA'), a = nico(V).reset().place(D.p[0], D.p[1], D.ry).setFace(lt > c.w('nada') ? 'sad' : 'worried'); tryKey(a, c.t, 1); hold(a, 'rustkey'); a.key.visible = false; if (lt > c.w('nada')) emote(V, '✕', '#d23a3a').at(lt - c.w('nada'), a); } });
  shot({ line: L(168, 174), set: V, sfx: [['tick', 'hospital', 0.5], ['tick', 'escuela', 0.5], ['tick', 'castillo', 0.5], ['sad', 'nada', 0.5]], cam: (lt, s) => { const k = clamp(lt / s.d); return { pos: [lerp(10, 14, k), 6, lerp(-14, 6, k)], look: [26, 3.6, lerp(-10.4, 1.6, k)], fov: 46, blur: 0.2, push: 0 }; },
    act: (lt, c) => { const H = DOOR('HOSPITAL'), Es = DOOR('ESCUELA'), k = remap(lt, c.w('escuela') - 0.4, c.w('escuela')); const a = nico(V).reset().place(lerp(H.p[0], Es.p[0], k), lerp(H.p[1], Es.p[1], k), H.ry).setFace(lt > c.w('nada') ? 'cry' : 'worried'); a.key.visible = false; hold(a, 'rustkey'); if (k > 0 && k < 1) { a.root.rotation.y = 0; a.run(c.t); } else tryKey(a, c.t, 1); } });
  shot({ line: L(175, 185), set: V, title: '0 / 112', sfx: [['sad', 'ninguna', 0.6]], cam: { pos: [0, 30, 40], look: [0, 2, 8], fov: 50, blur: 0, push: 0.03 },
    act: () => { const a = nico(V).reset().place(0, 8, 0); sitFloor(a).setFace('cry'); a.head.rotation.x = 0.3; } });
  shot({ line: L(186, 200), set: V, sfx: [['laugh', 'gritó', 0.7]], cam: { ...frame(-6, 10, { size: 'close', h: 0.92, side: 15, facing: 0.6 }), push: 0.1 },
    act: (lt, c) => { hugo(V).reset().place(-6, 10, 0.6).setFace(lt > c.w('igual') ? 'laugh' : 'smug').pose('point').talk(c.t, 1.4); } });
  shot({ line: L(201, 209), set: V, sfx: [['laugh', 'rió', 0.6], ['sad', 'cabeza', 0.5]], cam: { pos: [6, 6, 30], look: [0, 4.4, 12], fov: 45, blur: 0.2, push: 0.04 },
    act: (lt, c) => { crowd(V, c, 10, 0, 14, 'laugh', 8); const d = ndad(V).reset().place(6, 16, -0.5).setFace('sad'); if (lt > c.w('padre')) d.pose('slump', remap(lt, c.w('padre'), c.w('cabeza'))); } });
  shot({ line: L(210, 216), set: S.H, sfx: [['tick', 'noche', 0.2]], cam: { pos: [0, 7, 15], look: [0, 4, 1], fov: 45, blur: 0.25, push: 0.04 },
    act: () => { nico(S.H).reset().place(-2.6, -0.4, 0).sit(1.5).setFace('sad'); ana(S.H).reset().place(1.6, -0.4, 0).sit(1.2).setFace('sad'); const d = ndad(S.H).reset().place(5.6, 2, -PI / 2).sit(1.5).setFace('sad'); d.head.rotation.x = 0.35; } });
  shot({ line: L(217, 233), set: S.H, title: 'ANA', sfx: [['pop', 'postre', 0.5]], cam: { pos: [0, 5.2, 9], look: [0, 3.4, 0], fov: 40, blur: 0.4, push: 0.05 },
    act: (lt, c) => { nico(S.H).reset().place(-2.6, -0.4, 0.3).sit(1.5).setFace(lt > c.w('postre') ? 'almost' : 'sad'); const a = ana(S.H).reset().place(1.6, -0.4, -0.3).sit(1.2).setFace('cute'); const k = E.inOut(remap(lt, c.w('mitad'), c.w('mesa'))); a.pose({ aL: [lerp(10, 60, k), lerp(0, -40, k)] }); hold(a, 'basket', 'L').scale.setScalar(0.5); } });
  shot({ line: L(234, 243), set: S.H, sfx: [['sparkle', 'antes', 0.4]], cam: { pos: [-2, 5.2, 4], look: [-2.6, 4.4, -0.4], fov: 40, blur: 0.6, push: 0.06 },
    act: (lt, c) => { ana(S.H).reset().place(1.6, -0.4, -0.4).sit(1.2).setFace('happy').idle(c.t); nico(S.H).reset().place(-2.6, -0.4, 0.3).sit(1.5).setFace('almost'); } });
  shot({ line: L(244, 255), set: V, title: 'EL NIÑO SIN PUERTA', sfx: [['laugh', 'llamaban', 0.5]], cam: { pos: [0, 5, 26], look: [0, 3.6, 10], fov: 46, blur: 0.25, push: 0.05 },
    act: (lt, c) => { nico(V).reset().place(0, 10, 0).setFace('sad').pose('slump'); for (let i = 0; i < 6; i++) { const ang = -1 + i * 0.4, x = Math.sin(ang) * 7, z = 10 - Math.cos(ang) * 4; A(V, 'KID', i).reset().place(x, z, Math.atan2(-x, 10 - z)).pose('point').setFace(i % 2 ? 'laugh' : 'smug'); } } });
  shot({ line: L(256, 265), set: V, sfx: [['creak', 'entraban', 0.4], ['pop', 'puertas', 0.4]], cam: { pos: [6, 8, 18], look: [-26, 3, 6], fov: 52, blur: 0, push: 0.03 },
    act: (lt, c) => { ['BANCO', 'BIBLIOTECA', 'PANADERÍA', 'HERRERÍA'].forEach((n, i) => { const D = DOOR(n), k = clamp((lt - i * 0.3) / 2); openDoor(V, n, 1); const a = A(V, 'KID', i + 2).reset().place(lerp(D.p[0] + 3, D.d[0], k), D.p[1], -PI / 2).setFace('grin'); a.walk(c.t + i); if (k >= 1) a.root.visible = false; }); } });
  shot({ line: L(266, 273), set: V, sfx: [['sweep', 'barriendo', 0.5]], cam: { ...frame(2, 10, { size: 'full', h: 0.9, side: 25 }), push: 0.04 },
    act: (lt, c) => { sweep(nico(V).reset().place(2, 10, 0.3).setFace('sad'), c.t); } });
  shot({ line: L(274, 276), set: V, title: 'AÑOS DESPUÉS', sfx: [['whoosh', 0, 0.5]], cam: { pos: [0, 40, 70], look: [0, 4, 0], fov: 46, blur: 0, push: 0.02, to: { pos: [10, 34, 64] }, ease: 'lin' },
    act: (lt, c) => { leafAt(c.t, 0, 12, true); } });
  shot({ line: L(277, 287), set: V, sfx: [['ding', 'rico', 0.5]], cam: { ...frame(-14, 2, { size: 'medium', side: 18, h: 1.0 }), push: 0.06 },
    act: (lt, c) => { const a = hugo(V).reset().place(-14, 2, 0.2).size(1.0).setFace('smug').idle(c.t); hold(a, 'bag'); hold(a, 'bag', 'L'); a.pose({ aR: [20, 10], aL: [20, 10] }); } });
  shot({ line: L(288, 292), set: S.LB, sfx: [['sparkle', 'lista', 0.5]], cam: { ...frame(-8, 1, { size: 'medium', h: 0.95, side: -15 }), push: 0.06 },
    act: (lt, c) => { const a = lia(S.LB).reset().place(-8, 1, 0).size(0.95).setFace('smile').idle(c.t); hold(a, 'books'); a.pose({ aR: [70, -20] }); } });
  shot({ line: L(293, 306), set: V, sfx: [['sweep', 'barría', 0.5], ['whoosh', 'caían', 0.3]], cam: { pos: [-14, 4.5, 4], look: [-23, 2.6, -5], fov: 46, blur: 0.3, push: 0.04 },
    act: (lt, c) => { sweep(nico(V).reset().place(-20.5, -4, -0.9).size(0.95).setFace('sad'), c.t); leafAt(c.t, -20, -4, lt > c.w('caían')); } });
  shot({ line: L(307, 311), set: V, sfx: [['tick', 'llave', 0.5]], cam: { ...frame(2, 10, { size: 'close', h: 0.95, side: -10 }), push: 0.1 },
    act: () => { const a = nico(V).reset().place(2, 10, 0).size(0.95).setFace('determined'); a.key.visible = false; hold(a, 'rustkey'); a.pose({ aR: [70, -25] }); } });
  shot({ line: L(312, 321), set: S.B, sfx: [], cam: { pos: [-2, 5.4, 10], look: [3, 4.6, -4], fov: 45, blur: 0.3, push: 0.05 },
    act: () => { const a = nico(S.B).reset().place(3, -3.4, PI - 0.3).size(0.95).setFace('neutral'); a.key.visible = false; hold(a, 'rustkey'); a.pose({ aR: [110, -20] }); } });
  shot({ line: L(322, 331), set: S.B, sfx: [['magic', 'vi', 0.5]], cam: { ...frame(3, -3.4, { size: 'face', h: 0.95, facing: 0.1 }), push: 0.1 },
    act: (lt, c) => { const a = nico(S.B).reset().place(3, -3.4, 0.1).size(0.95).setFace(lt > c.w('vi') ? 'wow' : 'neutral'); a.key.visible = false; } });
  shot({ line: L(332, 343), set: S.B, sfx: [['sparkle', 'letras', 0.5]], cam: { pos: [3, 4.4, 2.6], look: [3, 4.4, -1.5], fov: 34, blur: 0.9, push: 0.08 },
    act: (lt, c) => { bigKey.visible = true; bigKey.rotation.y = Math.sin(c.t) * 0.15; const a = nico(S.B).reset().place(3, -3.4, 0).size(0.95).setFace('wow'); a.key.visible = false; hold(a, 'rustkey'); a.pose({ aR: [100, 25] }); SP(S.B).at((lt - c.w('letras')) % 1.05, [3, 2.6, -1.5], 0.5); } });
  shot({ line: L(344, 350), set: S.B, card: '«PARA LA PUERTA QUE {NADIE RECUERDA}»', sfx: [['magic', 0, 0.6]], cam: { pos: [3, 4.4, 2.6], look: [3, 4.4, -1.5], fov: 28, blur: 0.9, push: 0.1 },
    act: (lt, c) => { bigKey.visible = true; bigKey.rotation.y = Math.sin(c.t) * 0.15; const a = nico(S.B).reset().place(3, -3.4, 0).size(0.95).setFace('wow'); a.key.visible = false; hold(a, 'rustkey'); a.pose({ aR: [100, 25] }); } });
  shot({ line: L(351, 358), set: V, sfx: [['step', 'enseñé', 0.4]], cam: { pos: [-14, 5, 14], look: [-22, 3.8, 7], fov: 46, blur: 0.3, push: 0.05 },
    act: (lt, c) => { const a = nico(V).reset().place(-19, 8.6, -PI / 2 - 0.5).size(0.95).setFace('smile'); a.key.visible = false; hold(a, 'rustkey'); a.pose({ aR: [80, -10] }); lia(V).reset().place(-22, 7.4, PI / 2 - 0.6).size(0.95).setFace('wow').idle(c.t); } });
  shot({ line: L(359, 373), set: V, sfx: [['tick', 'mapa', 0.5]], cam: { ...frame(-22, 7.4, { size: 'close', h: 0.88, facing: PI / 2 - 0.6, side: 15 }), push: 0.08 },
    act: (lt, c) => { lia(V).reset().place(-22, 7.4, PI / 2 - 0.6).size(0.95).setFace(lt > c.w('biblioteca') ? 'smile' : 'neutral').pose(lt > c.w('mapa') ? 'point' : 'think').talk(c.t); } });
  shot({ line: L(374, 379), set: V, sfx: [], cam: { pos: [-20.5, 5, 14], look: [-20.5, 4, 8], fov: 42, blur: 0.4, push: 0.06 },
    act: (lt, c) => { nico(V).reset().place(-19, 8.6, -PI / 2 - 0.5).size(0.95).setFace('determined'); lia(V).reset().place(-22, 7.4, PI / 2 - 0.6).size(0.95).setFace('determined').talk(c.t); } });
  shot({ line: L(380, 386), set: VN, sfx: [['step', 'colamos', 0.4], ['creak', 'biblioteca', 0.4]], cam: { pos: [-14, 5, 16], look: [-24, 3.6, 7], fov: 46, blur: 0.25, push: 0.04 },
    act: (lt, c) => { const D = DOOR('BIBLIOTECA'), k = E.inOut(clamp(lt / (c.d * 0.9))); VN.shops.BIBLIOTECA.door.open(remap(lt, 0.2, 0.8)); [lia(VN), nico(VN)].forEach((a, i) => { a.reset().place(lerp(-19 + i * 1.6, D.d[0], k), D.d[1] + 1.2 - i * 2.2, -PI / 2).size(0.95).setFace('worried'); a.walk(c.t + i, 0.6); }); hold(lia(VN), 'lantern'); } });
  shot({ line: L(387, 402), set: S.LB, sfx: [['creak', 'crujía', 0.6]], cam: { pos: [0, 10.5, 12], look: [0, 3, 3.4], fov: 45, blur: 0.4, push: 0.06 },
    act: () => { lia(S.LB).reset().place(-2.4, 0.8, 0.4).size(0.95).setFace('wow').pose({ aR: [70, 0], aL: [70, 0] }); nico(S.LB).reset().place(2.4, 0.8, -0.4).size(0.95).setFace('wow').pose({ aR: [60, 0] }); } });
  shot({ line: L(403, 418), set: S.LB, title: '113', sfx: [['magic', 'trece', 0.7]], cam: { pos: [0, 9.5, 4.4], look: [0, 2.96, 4], fov: 46, blur: 0, push: 0.1 } });
  shot({ line: L(419, 427), set: S.LB, sfx: [['tick', 'reloj', 0.5]], cam: { pos: [0, 9, 5], look: [0, 2.96, 4.2], fov: 32, blur: 0, push: 0.1 } });
  shot({ line: L(428, 443), set: S.LB, sfx: [['sting', 'negra', 0.6], ['sting', 'alcalde', 0.7]], cam: { pos: [0.9, 8, 5.2], look: [0.6, 2.96, 4.35], fov: 26, blur: 0, push: 0.12 } });
  shot({ line: L(444, 450), set: S.LB, sfx: [['sad', 'borrar', 0.4]], cam: { pos: [0, 6.2, 11], look: [0, 4.6, 0.6], fov: 44, blur: 0.35, push: 0.06 },
    act: (lt, c) => { lia(S.LB).reset().place(-2.4, 0.8, 0.5).size(0.95).setFace('worried'); nico(S.LB).reset().place(2.4, 0.8, -0.5).size(0.95).setFace('worried').talk(c.t); } });

  // ═════════ EPISODIO 2 ═════════
  shot({ line: L(451, 457), set: VN, lead: 1.6, ep: { n: 'EPISODIO 2', title: 'LA PUERTA BAJO EL RELOJ' }, sfx: [['whoosh', 0, 0.6], ['boom', 0.5, 0.8]], cam: { pos: [30, 26, 50], look: [0, 14, -20], fov: 46, blur: 0, push: 0.02, to: { pos: [14, 22, 40] }, ease: 'lin' } });
  shot({ line: L(458, 465), set: VN, title: '40 AÑOS CERRADA', sfx: [['bell', 'reloj', 0.4]], cam: { pos: [3, 2.5, 4], look: [0, 22, -21], fov: 52, blur: 0, push: 0.04 } });
  shot({ line: L(466, 469), set: VN, sfx: [['tick', 'subía', 0.4], ['tick', 'bajaba', 0.4]], cam: { pos: [8, 5, 6], look: [0, 3, -10], fov: 46, blur: 0.2, push: 0.05 } });
  shot({ line: L(470, 478), set: V, title: 'EL ALCALDE', sfx: [['sting', 'alcalde', 0.5]], cam: { ...frame(2, -10, { size: 'medium', h: 1.12, side: -18, low: 0.25 }), push: 0.06 },
    act: (lt, c) => { mayor(V).reset().place(2, -10, 0.3).setFace('smirk').pose(lt > c.w('derrumbarse') - 0.4 ? 'shrug' : 'open').talk(c.t); for (let i = 0; i < 4; i++) A(V, 'ADULT', i).reset().place(-4 + i * 3.4, -2 + (i % 2), PI).idle(c.t); } });
  shot({ line: L(479, 486), set: VN, sfx: [['bell', 'medianoche', 0.5], ['whoosh', 'saltamos', 0.6]], cam: { pos: [9, 4, 2], look: [0, 3, -9.5], fov: 48, blur: 0.2, push: 0.03 },
    act: (lt, c) => { const t0 = c.w('saltamos'); [lia(VN), nico(VN)].forEach((a, i) => { const k = clamp((lt - t0 - i * 0.25) / 0.7); a.reset().place(-1 + i * 2.4, lerp(-6.5, -12.5, k), PI).size(0.95).setFace('determined'); a.jump(k, 3.2); if (k > 0 && k < 1) a.pose({ aL: [150, 30], aR: [150, 30], lL: 50, lR: -20 }); }); } });
  shot({ line: L(487, 501), set: S.TB, sfx: [['step', 'escalera', 0.5]], cam: { pos: [-8, 7, 14], look: [0, 1, -1], fov: 46, blur: 0.15, push: 0.04 },
    act: (lt, c) => { const k = E.inOut(clamp(lt / c.d)); [lia(S.TB), nico(S.TB)].forEach((a, i) => { a.reset().place(-1 + i * 1.8, lerp(7, 2.4, k), PI).size(0.95).setFace('worried'); a.walk(c.t + i, 0.6); }); hold(lia(S.TB), 'lantern'); } });
  shot({ line: L(502, 509), set: S.SD, sfx: [['step', 'escalera', 0.5]], cam: { pos: [2.6, 6, 6], look: [0, 3.4, -12], fov: 48, blur: 0.15, push: 0.05 },
    act: (lt, c) => { const k = E.out(clamp(lt / c.d)); [lia(S.SD), nico(S.SD)].forEach((a, i) => { a.reset().place(-1 + i * 2, lerp(2, -6, k), PI).size(0.95).setFace('worried'); a.walk(c.t + i, 0.5); }); hold(lia(S.SD), 'lantern'); S.SD.lantern.position.set(-1, 4, lerp(2, -6, k)); } });
  shot({ line: L(510, 516), set: S.SD, sfx: [['creak', 'negra', 0.4]], cam: { pos: [1.2, 4.2, -5], look: [0, 4, -12], fov: 46, blur: 0.2, push: 0.08 }, act: () => { S.SD.lantern.position.set(0, 4, -7); } });
  shot({ line: L(517, 530), set: S.SD, sfx: [['tick', 'cerradura', 0.5], ['magic', 'llave', 0.5]], cam: { pos: [3.6, 3.8, -8.6], look: [1.2, 2.9, -11.8], fov: 30, blur: 0.5, push: 0.08 },
    act: () => { S.SD.lantern.position.set(-1.5, 5.5, -7); const a = nico(S.SD).reset().place(3.4, -9.4, PI + 0.5).size(0.95).setFace('wow'); a.key.visible = false; hold(a, 'rustkey'); a.pose({ aR: [80, -20] }); } });
  shot({ line: L(531, 537), set: S.SD, sfx: [['tick', 'metí', 0.6]], cam: { pos: [5, 6, -4.5], look: [0.8, 3, -12], fov: 46, blur: 0.3, push: 0.06 },
    act: (lt, c) => { S.SD.lantern.position.set(-1.5, 5.5, -7); const a = nico(S.SD).reset().place(0, -10.3, PI).size(0.95).setFace('worried'); a.key.visible = false; tryKey(a, c.t * 2, 1); hold(a, 'rustkey'); const l = lia(S.SD).reset().place(-0.6, -8.6, PI + 0.3).size(0.95).setFace('worried'); hold(l, 'lantern'); } });
  shot({ line: L(538, 542), set: S.SD, sfx: [['creak', 'giró', 0.5], ['tick', 'clic', 1.2]], cam: { pos: [3.6, 3.8, -8.6], look: [1.2, 2.9, -11.8], fov: 30, blur: 0.6, push: 0.08 },
    act: (lt, c) => { S.SD.lantern.position.set(-1.5, 5.5, -7); lockKey.visible = true; lockKey.rotation.z = E.inOut(remap(lt, c.w('giró'), c.w('clic'))) * PI / 2; } });
  shot({ line: L(543, 554), set: S.SD, sfx: [['creak', 'abrió', 0.7], ['magic', 'luz', 0.9]], cam: { pos: [0.6, 5.6, -2], look: [0.4, 4.4, -12], fov: 46, blur: 0.2, push: 0.04 },
    act: (lt, c) => { const k = remap(lt, c.w('abrió') - 0.2, c.w('dorada')); S.SD.open(k); [lia(S.SD), nico(S.SD)].forEach((a, i) => { a.reset().place(-0.8 + i * 2.6, -8.4, PI + (i ? 0.2 : -0.2)).size(0.95).setFace(k > 0.6 ? 'wow' : 'worried'); }); nico(S.SD).key.visible = false; } });
  shot({ line: L(555, 559), set: W, title: 'EL TALLER', sfx: [['magic', 'taller', 0.8]], cam: { pos: [0, 12, 30], look: [0, 6, -4], fov: 52, blur: 0, push: 0.05 },
    act: () => { [lia(W), nico(W)].forEach((a, i) => a.reset().place(-1.4 + i * 2.8, 14, PI).size(0.95).setFace('wow')); } });
  shot({ line: L(560, 574), set: W, sfx: [['tick', 'herramientas', 0.4], ['sparkle', 'miles', 0.6]], cam: { pos: [-14, 6, 10], look: [12, 6, -10], fov: 50, blur: 0.1, push: 0, to: { pos: [8, 7, 10], look: [-14, 7, -11] }, ease: 'inOut' } });
  shot({ line: L(575, 590), set: W, sfx: [['sparkle', 'oro', 0.4], ['sparkle', 'rojas', 0.4]], cam: { pos: [-16, 9, -5], look: [-16, 9, -12], fov: 50, blur: 0.15, push: 0, to: { pos: [14, 9, -5], look: [14, 9, -12] }, ease: 'inOut' } });
  shot({ line: L(591, 603), set: W, sfx: [['pop', 'panadera', 0.6], ['pop', 'médico', 0.6], ['pop', 'capitán', 0.6]], cam: { pos: [-3, 9.6, -2], look: [-3, 9.8, -11.3], fov: 60, blur: 0.1, push: 0.04 },
    act: (lt, c) => { labs[0].visible = lt > c.w('panadera') - 0.05; labs[1].visible = lt > c.w('médico') - 0.05; labs[2].visible = lt > c.w('capitán') - 0.05; } });
  shot({ line: L(604, 617), set: W, sfx: [['step', 'busqué', 0.4], ['tick', 'vacío', 0.5]], cam: { pos: [10, 6.5, 6], look: [18, 5.5, -11], fov: 46, blur: 0.25, push: 0.03 },
    act: (lt, c) => { const k = E.inOut(clamp(lt / (c.d * 0.85))); const a = nico(W).reset().place(lerp(8, 17, k), lerp(0, -8.6, k), PI - 0.5 + k * 0.5).size(0.95).setFace('neutral'); if (k < 1) a.walk(c.t); else a.pose({ aR: [120, -10] }); } });
  shot({ line: L(618, 626), set: W, title: 'MI FECHA DE NACIMIENTO', sfx: [['sting', 'fecha', 0.5]], cam: { pos: [18.2, 5.6, -7.6], look: [18, 5.3, -11.4], fov: 38, blur: 0.4, push: 0.12 } });
  shot({ line: L(627, 637), set: W, sfx: [['tick', 'libro', 0.4]], cam: { pos: [-10, 7, 12], look: [-1, 3.4, -3], fov: 46, blur: 0.2, push: 0.04 },
    act: () => { lia(W).reset().place(-6.4, 2.4, PI * 0.75).size(0.95).setFace('wow'); nico(W).reset().place(-3, 4.2, PI).size(0.95).setFace('wow'); } });
  shot({ line: L(638, 647), set: W, sfx: [['magic', 'nacen', 0.5]], cam: { pos: [-2.2, 5.4, -2.6], look: [-4.5, 4.2, 2.5], fov: 46, blur: 0.4, push: 0.05 },
    act: (lt, c) => { lia(W).reset().place(-4.5, 2.5, PI).size(0.95).setFace('say').talk(c.t).pose({ aL: [60, 0], aR: [60, 0] }); } });
  shot({ line: L(648, 664), set: W, card: '«EL CERRAJERO NO ELIGE LA PUERTA. {SOLO LA ESCUCHA}»', sfx: [['sparkle', 'corazón', 0.5]], cam: { pos: [-4.5, 6.8, 2.4], look: [-4.5, 3.9, 0.5], fov: 40, blur: 0.2, push: 0.08 } });
  shot({ line: L(665, 674), set: W, sfx: [], cam: { ...frame(-1.8, 3.4, { size: 'close', h: 0.9, facing: PI * 0.8, side: 35 }), push: 0.08 },
    act: (lt, c) => { nico(W).reset().place(-1.8, 3.4, PI * 0.8).size(0.95).setFace('serious').talk(c.t); lia(W).reset().place(-4.5, 2.5, PI).size(0.95).setFace('neutral'); } });
  shot({ line: L(675, 696), set: W, card: '«EL ÚLTIMO CERRAJERO {HA MUERTO}»', sfx: [['sad', 'muerto', 0.5]], cam: { pos: [-4.5, 6.6, 2.2], look: [-4.5, 3.9, 0.5], fov: 40, blur: 0.2, push: 0.06 } });
  shot({ line: L(697, 717), set: W, card: '«LAS MEJORES LLAVES PARA QUIEN {PUEDA PAGARLAS}»', sfx: [['sting', 'mío', 0.6]], cam: { pos: [-4.5, 6.4, 1.9], look: [-4.5, 3.9, 0.5], fov: 36, blur: 0.2, push: 0.1 } });
  shot({ line: L(718, 727), set: W, sfx: [['sting', 'alcalde', 0.6]], cam: { pos: [-2.6, 5.4, -1.4], look: [-4.5, 4.4, 2.5], fov: 40, blur: 0.5, push: 0.08 },
    act: (lt, c) => { lia(W).reset().place(-4.5, 2.5, PI * 0.85).size(0.95).setFace('shock').talk(c.t); } });
  shot({ line: L(728, 740), set: W, sfx: [['step', 'pasos', 0.7], ['step', 'escalera', 0.7], ['whoosh', 'escondimos', 0.5]], cam: { pos: [6, 4, -14], look: [0, 2, -6], fov: 50, blur: 0.2, push: 0.03 },
    act: (lt, c) => { const k = remap(lt, c.w('escondimos') - 0.3, c.w('escondimos') + 0.4); [lia(W), nico(W)].forEach((a, i) => { a.reset().place(lerp(-4 + i * 3, -1.6 + i * 3.2, k), lerp(3, -10, k), PI * (1 - k)).size(0.95).setFace('worried'); if (k > 0 && k < 1) a.run(c.t); else if (k >= 1) crouch(a, 0.8); }); } });
  shot({ line: L(741, 757), set: W, sfx: [['step', 'entró', 0.6], ['step', 'hugo', 0.5]], cam: { pos: [0, 6.2, -14.5], look: [0, 3, 8], fov: 52, blur: 0.25, push: 0.02 },
    act: (lt, c) => { const k1 = E.out(clamp((lt - c.w('entró')) / 1.4)), k2 = E.out(clamp((lt - c.w('hugo')) / 1.4)); const m = mayor(W).reset().place(1, lerp(16, 7, k1), PI).setFace('smirk'); if (k1 < 1) m.walk(c.t); const d = hdad(W).reset().place(-2.4, lerp(17, 8.6, k2), PI).setFace('smug'); const h = hugo(W).reset().place(-5, lerp(17, 9.6, k2), PI).size(1.0).setFace('neutral'); if (k2 < 1) { d.walk(c.t); h.walk(c.t + 1); } [lia(W), nico(W)].forEach((a, i) => { a.reset().place(-1.6 + i * 3.2, -10, 0).size(0.95).setFace('worried'); crouch(a, 0.8); }); } });
  shot({ line: L(758, 769), set: W, sfx: [['thud', 'bolsa', 1.0], ['tick', 'mesa', 0.6]], cam: { pos: [8, 6, 8], look: [12, 3.6, -2], fov: 46, blur: 0.3, push: 0.05 },
    act: (lt, c) => { const k = remap(lt, c.w('dejó') - 0.3, c.w('bolsa')); const d = hdad(W).reset().place(12, 1.6, PI).setFace('smug').pose({ aR: [lerp(60, 40, k), 0] }); if (k < 1) hold(d, 'bag'); W.bags.visible = k >= 1; mayor(W).reset().place(15.6, 0.8, PI + 0.8).setFace('smirk'); hugo(W).reset().place(8, 6, PI - 0.4).size(1.0).setFace('neutral'); } });
  shot({ line: L(770, 789), set: W, sfx: [['sparkle', 'oro', 0.5]], cam: { pos: [8.5, 5.5, 6], look: [12, 4.5, 1.6], fov: 42, blur: 0.4, push: 0.06 },
    act: (lt, c) => { W.bags.visible = true; hdad(W).reset().place(12, 1.6, PI - 0.5).setFace('smug').pose('hips').talk(c.t); mayor(W).reset().place(15.6, 0.8, PI + 0.8).setFace('smirk'); } });
  shot({ line: L(790, 816), set: W, sfx: [['sweep', 'limarla', 0.5], ['sweep', 'cuidado', 0.5], ['ding', 'niño', 0.5]], cam: { pos: [9.5, 6, -6], look: [5.5, 3.6, 0.6], fov: 44, blur: 0.3, push: 0.05 },
    act: (lt, c) => { W.bags.visible = true; const m = mayor(W).reset().place(5.5, 1.4, PI).setFace('smirk'); hold(m, 'goldkey', 'L'); hold(m, 'file'); m.pose({ aL: [70, -10], aR: [70 + Math.sin(c.t * 10) * 15, -20] }); if (lt > c.w('limarla')) SP(W).at((lt - c.w('limarla')) % 1.05, [5.5, 2, 0], 0.4); hdad(W).reset().place(9, 2.4, PI - 0.6).setFace('smug'); } });
  shot({ line: L(817, 830), set: W, sfx: [['sting', 'entendí', 0.5]], cam: { ...frame(1.6, -10, { size: 'face', h: 0.95, y: -0.9, facing: 0.2 }), push: 0.08 },
    act: () => { crouch(nico(W).reset().place(1.6, -10, 0.2).size(0.95).setFace('shock'), 0.8); crouch(lia(W).reset().place(-1.6, -10, 0).size(0.95).setFace('worried'), 0.8); } });
  shot({ line: L(831, 847), set: W, sfx: [['tick', 'vendía', 0.6], ['tick', 'ricos', 0.5], ['sad', 'pobres', 0.5]], cam: { pos: [12, 6, 10], look: [12, 3.6, -1], fov: 46, blur: 0.25, push: 0.05 },
    act: () => { W.bags.visible = true; const m = mayor(W).reset().place(14, 0.8, PI + 0.3).setFace('laugh'); hold(m, 'coins'); m.pose({ aR: [70, -10] }); } });
  shot({ line: L(848, 867), set: W, sfx: [['magic', 'perdida', 0.6]], cam: { pos: [1.6, 3.4, -7.2], look: [1.6, 2.4, -10], fov: 40, blur: 0.6, push: 0.08 },
    act: (lt, c) => { const a = nico(W).reset().place(1.6, -10, 0).size(0.95).setFace('wow'); crouch(a, 0.8); a.key.visible = false; hold(a, 'rustkey'); a.pose({ aR: [70, -10] }); SP(W).at((lt % 1.05), [1.6, 0.3, -9.2], 0.4); } });
  shot({ line: L(868, 880), set: W, sfx: [['sting', 'cruzaron', 0.6]], cam: (lt, s) => lt < s.d * 0.5 ? { ...frame(-5, 9.6, { size: 'face', h: 0.92, facing: PI + 0.9 }), push: 0.1 } : { ...frame(1.6, -10, { size: 'face', h: 0.95, y: -0.9, facing: 0.3 }), push: 0.1 },
    act: (lt, c) => { hugo(W).reset().place(-5, 9.6, PI + 0.9).size(1.0).setFace(lt > c.w('segundo') ? 'shock' : 'neutral'); crouch(nico(W).reset().place(1.6, -10, 0.3).size(0.95).setFace('shock'), 0.8); } });

  // ═════════ EPISODIO 3 ═════════
  shot({ line: L(881, 886), set: VN, lead: 1.6, ep: { n: 'EPISODIO 3', title: 'EL NIÑO SIN PUERTA' }, sfx: [['whoosh', 0, 0.6], ['boom', 0.5, 0.8]], cam: { pos: [-40, 30, 30], look: [0, 6, 6], fov: 46, blur: 0, push: 0.02, to: { pos: [-30, 26, 44] }, ease: 'lin' } });
  shot({ line: L(887, 903), set: W, sfx: [['step', 'salió', 0.5]], cam: { pos: [0, 5, -6], look: [0, 4.4, 12], fov: 48, blur: 0.25, push: 0.02 },
    act: (lt, c) => { const k = clamp(lt / c.d); hdad(W).reset().place(-1, 8 + k * 8, 0).setFace('smug').walk(c.t); hugo(W).reset().place(1.6, 6.6 + k * 8, 0).size(1.0).setFace('sad').walk(c.t + 0.5); } });
  shot({ line: L(904, 916), set: V, sfx: [['sweep', 'barría', 0.5], ['step', 'acercó', 0.4]], cam: { pos: [-6, 6, 26], look: [1, 4, 10], fov: 46, blur: 0.2, push: 0.04 },
    act: (lt, c) => { sweep(nico(V).reset().place(2, 10, -0.2).size(0.95).setFace('sad'), c.t); const k = E.out(clamp((lt - c.w('acercó') + 0.6) / 1.4)); const h = hugo(V).reset().place(lerp(-8, -1.4, k), lerp(14, 10.4, k), PI / 2).size(1.0).setFace('neutral'); if (k < 1) h.walk(c.t); } });
  shot({ line: L(917, 932), set: V, sfx: [], cam: (lt, s) => lt < s.d * 0.62 ? { ...frame(-1.4, 10.4, { size: 'close', h: 0.95, facing: PI / 2, side: 30 }), push: 0.06 } : { ...frame(2, 10, { size: 'close', h: 0.9, facing: -PI / 2, side: -30 }), push: 0.06 },
    act: (lt, c) => { const sw = lt > c.w('qué'); hugo(V).reset().place(-1.4, 10.4, PI / 2).size(1.0).setFace('worried').talk(sw ? 0 : c.t); const n = nico(V).reset().place(2, 10, -PI / 2).size(0.95).setFace(sw ? 'sus' : 'shock').talk(sw ? c.t : 0); hold(n, 'broom'); n.pose({ aR: [40, -10] }); } });
  shot({ line: L(933, 944), set: V, sfx: [], cam: { ...frame(-1.4, 10.4, { size: 'close', h: 0.95, facing: PI / 2, side: 25 }), push: 0.08 },
    act: (lt, c) => { const a = hugo(V).reset().place(-1.4, 10.4, PI / 2).size(1.0).setFace('sad').talk(lt > c.w('porque') ? c.t : 0); a.key.visible = false; hold(a, 'goldkey'); a.pose({ aR: [70, -20] }); a.head.rotation.x = 0.25; } });
  shot({ line: L(945, 953), set: S.K, title: 'EL SUEÑO DE HUGO', sfx: [['sparkle', 'cocinero', 0.6]], cam: { pos: [-2, 6.5, 13], look: [-6, 4, -2], fov: 46, blur: 0.3, push: 0.05 },
    act: (lt, c) => { const a = hugo(S.K).reset().place(-6, -1, 0.3).size(1.0).setFace('joy').idle(c.t); hold(a, 'chefhat'); a.pose({ aR: [70 + Math.sin(c.t * 6) * 20, -20] }); } });
  shot({ line: L(954, 964), set: V, sfx: [['sad', 'preguntó', 0.5]], cam: { ...frame(-1.4, 10.4, { size: 'face', h: 0.95, facing: PI / 2, side: 15 }), push: 0.08 },
    act: (lt, c) => { hugo(V).reset().place(-1.4, 10.4, PI / 2).size(1.0).setFace(lt > c.w('nadie') ? 'cry' : 'sad').talk(c.t); } });
  shot({ line: L(965, 975), set: V, sfx: [], cam: { pos: [12, 16, 34], look: [0, 4, 10], fov: 44, blur: 0, push: 0.03 },
    act: () => { hugo(V).reset().place(-1.4, 10.4, PI / 2).size(1.0).setFace('sad').pose('slump'); hold(nico(V).reset().place(2, 10, -PI / 2).size(0.95).setFace('sad'), 'broom'); } });
  shot({ line: L(976, 983), set: S.SD, sfx: [['step', 'taller', 0.5], ['creak', 'solo', 0.4]], cam: { pos: [2.6, 6, 6], look: [0, 3.4, -12], fov: 48, blur: 0.15, push: 0.05 },
    act: (lt, c) => { const k = E.out(clamp(lt / c.d)); S.SD.open(remap(lt, c.d * 0.6, c.d)); const a = nico(S.SD).reset().place(0, lerp(2, -8, k), PI).size(0.95).setFace('determined'); a.walk(c.t, 0.6); hold(a, 'lantern'); S.SD.lantern.position.set(0, 4, lerp(2, -8, k)); } });
  shot({ line: L(984, 1001), set: WF, sfx: [['fire', 'encendí', 0.8], ['tick', 'libro', 0.4]], cam: { pos: [6, 6, 9], look: [0, 4, -4], fov: 46, blur: 0.25, push: 0.04 },
    act: (lt, c) => { WF.setForge(remap(lt, c.w('encendí') - 0.2, c.w('encendí') + 0.6)); const k = remap(lt, c.w('abrí') - 0.4, c.w('abrí') + 0.4); const a = nico(WF).reset().place(lerp(0, -4.5, k), lerp(-2.4, 2.4, k), PI).size(0.95).setFace(lt > c.w('aprender') - 0.3 ? 'determined' : 'neutral'); if (k > 0 && k < 1) a.walk(c.t); if (k <= 0) a.pose('reach'); else if (k >= 1) a.pose({ aL: [60, 0], aR: [60, 0] }); } });
  shot({ line: L(1002, 1015), set: WF, title: 'SEMANAS DESPUÉS', sfx: [['clang', 'practiqué', 0.5], ['clang', 'doblaban', 0.5], ['crack', 'rompían', 0.7]], cam: { pos: [9.5, 6, -6], look: [5.5, 3.6, 0.6], fov: 44, blur: 0.3, push: 0.05 },
    act: (lt, c) => { WF.setForge(1); const a = nico(WF).reset().place(5.5, 1.4, PI).size(0.95).setFace(lt > c.w('rompían') ? 'mad' : 'determined'); hold(a, 'hammer'); const ph = (c.t * 2.2) % 1; a.pose({ aR: [lerp(160, 60, E.in(ph)), -10] }); if (ph > 0.92) imp(WF).at((ph - 0.92) * 3, [5.5, 3.4, -0.6], 0.25); } });
  shot({ line: L(1016, 1028), set: WF, sfx: [['sting', 'quemé', 0.4], ['boing', 'dormí', 0.3]], cam: { pos: [-2, 6, 6], look: [-4.6, 3.6, 0], fov: 44, blur: 0.3, push: 0.04 },
    act: (lt, c) => { WF.setForge(0.6); const sleep = lt > c.w('dormí') - 0.2; const a = nico(WF).reset().place(-4.5, 2.6, PI).size(0.95).setFace(sleep ? 'sleepy' : 'scream'); if (!sleep) a.pose({ aR: [100 + Math.sin(c.t * 30) * 20, 30] }); else { a.pose({ aL: [100, 10], aR: [100, -10] }); a.hip.rotation.x = 0.6; a.head.rotation.x = 0.5; emote(WF, 'z', '#5a8aff').at((lt - c.w('dormí')) % 1.2, a); } } });
  shot({ line: L(1029, 1038), set: S.SD, sfx: [['step', 'traía', 0.4]], cam: { pos: [2.6, 6, 0], look: [0, 3.6, -12], fov: 46, blur: 0.15, push: 0.04 },
    act: (lt, c) => { S.SD.open(1); const k = E.out(clamp(lt / c.d)); const a = lia(S.SD).reset().place(-0.6, lerp(2, -8, k), PI).size(0.95).setFace('smile'); a.walk(c.t, 0.6); hold(a, 'books', 'L'); hold(a, 'lantern'); S.SD.lantern.position.set(0, 4, lerp(2, -8, k)); } });
  shot({ line: L(1039, 1063), set: S.SD, sfx: [['pop', 'cesta', 0.5], ['sparkle', 'perfecto', 0.4]], cam: { pos: [-2.4, 3, -5], look: [0.6, 1.2, -10.4], fov: 46, blur: 0.4, push: 0.04 },
    act: (lt, c) => { S.SD.open(1); S.SD.lantern.position.set(0, 4, -8); const tA = c.w('aparecía'), h = hugo(S.SD); if (lt < tA + 1.2) { const k = remap(lt, tA - 0.6, tA + 1.2); h.reset().place(0.6 + k * 1.5, lerp(-9.2, -3, k), lt < tA ? PI : 0).size(1.0).setFace('smile'); if (lt < tA) { hold(h, 'basket'); h.pose({ aR: [40, 0] }); } else h.walk(c.t); h.key.visible = true; }
      sdBasket.visible = lt > tA - 0.2; } });
  shot({ line: L(1064, 1083), set: WF, sfx: [['magic', 'brillar', 0.8], ['sparkle', 'pan', 0.5]], cam: { pos: [-3.6, 4.8, 7], look: [-5.4, 3.8, 3.2], fov: 40, blur: 0.6, push: 0.08 },
    act: (lt, c) => { WF.setForge(0.6); const a = nico(WF).reset().place(-4.5, 1.6, 0).size(0.95).setFace(lt > c.w('brillar') ? 'wow' : 'determined'); const g = hold(a, 'greenkey'); a.pose({ aR: [85, -25] }); g.children[1].intensity = lt > c.w('brillar') ? 40 : 0; if (lt > c.w('brillar')) SP(WF).at((lt - c.w('brillar')) % 1.05, [-4.2, 2.6, 3.2], 0.4); } });
  shot({ line: L(1084, 1093), set: WF, sfx: [['pop', 'bolsillo', 0.4]], cam: { ...frame(-4.5, 1.6, { size: 'close', h: 0.9 }), push: 0.08 },
    act: (lt, c) => { WF.setForge(0.6); const a = nico(WF).reset().place(-4.5, 1.6, 0).size(0.95).setFace(lt > c.w('sabía') ? 'smile' : 'neutral'); if (lt < c.w('bolsillo')) { hold(a, 'greenkey'); a.pose({ aR: [70, -20] }); } } });
  shot({ line: L(1094, 1110), set: VN, sfx: [['sting', 'tonto', 0.5], ['whoosh', 'humo', 0.4]], cam: { pos: [6, 5.4, 4], look: [0, 6, -12], fov: 48, blur: 0.15, push: 0.04 },
    act: (lt, c) => { const m = mayor(VN).reset().place(2, -6, PI + 0.3).setFace(lt > c.w('humo') ? 'sus' : 'smirk'); m.head.rotation.x = -0.3; smoke.at((c.t * 0.8) % 0.6, [0, 26, -21]); } });
  shot({ line: L(1111, 1126), set: S.TB, sfx: [['step', 'salí', 0.5], ['sting', 'esperando', 0.7]], cam: { pos: [-1, 1.5, -2.6], look: [0, 4.2, 4], fov: 52, blur: 0.15, push: 0.03 },
    act: (lt, c) => { const m = mayor(S.TB).reset().place(0, 4.2, PI).setFace('evil'); hold(m, 'lantern'); nico(S.TB).reset().place(0.4, 0.2, 0, -1.4).size(0.95).setFace(lt > c.w('esperando') ? 'shock' : 'neutral'); } });
  shot({ line: L(1127, 1148), set: S.TB, sfx: [['sting', 'olvidar', 0.5], ['magic', 'brillaron', 0.5]], cam: { ...frame(0, 4.2, { size: 'close', h: 1.12, facing: PI, low: 0.4 }), push: 0.06 },
    act: (lt, c) => { const m = mayor(S.TB).reset().place(0, 4.2, PI).setFace(lt > c.w('brillaron') ? 'evil' : 'smirk').talk(c.t); hold(m, 'lantern'); } });
  shot({ line: L(1149, 1163), set: S.TB, sfx: [['whoosh', 'arrancó', 0.8], ['sparkle', 'luna', 0.4]], cam: { pos: [6, 4, 0], look: [0, 6, 3], fov: 50, blur: 0.2, push: 0.04 },
    act: (lt, c) => { const t0 = c.w('arrancó'); const m = mayor(S.TB).reset().place(0, 4.2, PI).setFace('evil'); const n = nico(S.TB).reset().place(0.4, 1.6, 0, -0.8).size(0.95).setFace(lt > t0 ? 'shock' : 'worried'); if (lt > t0) { n.key.visible = false; hold(m, 'rustkey'); m.pose({ aR: [lerp(80, 170, remap(lt, t0, c.w('levantó'))), 10] }); } } });
  shot({ line: L(1164, 1183), set: S.TB, sfx: [['sting', 'ladrón', 0.6]], cam: { ...frame(0, 4.2, { size: 'face', h: 1.12, facing: PI, side: 10, low: 0.2 }), push: 0.08 },
    act: (lt, c) => { const m = mayor(S.TB).reset().place(0, 4.2, PI).setFace('evil').talk(c.t); hold(m, 'rustkey'); m.pose({ aR: [150, 10] }); } });
  shot({ line: L(1184, 1193), set: S.TC, sfx: [['thud', 'encerró', 1.0], ['tick', 'reloj', 0.5]], cam: { pos: [2, 6, 12], look: [6, 4, -6], fov: 48, blur: 0.25, push: 0.04 },
    act: (lt, c) => { const k = E.out(remap(lt, c.w('encerró') - 0.4, c.w('encerró') + 0.2)); const a = nico(S.TC).reset().place(lerp(8, 5, k), lerp(-5.6, -2, k), PI + 0.4).size(0.95).setFace('shock'); a.key.visible = false; if (k < 1) a.jump(k, 0.5); } });
  shot({ line: L(1194, 1207), set: VN, sfx: [['whoosh', 'tiraba', 0.5], ['pop', 'plop', 1.2]], cam: { pos: [-2, 24, -12], look: [11, 1, 16], fov: 42, blur: 0, push: 0.05 },
    act: (lt, c) => { const t0 = c.w('tiraba'), k = clamp((lt - t0) / Math.max(0.2, c.w('plop') - t0)); mayor(VN).reset().place(11, 12.6, 0).setFace('evil').pose(lt > t0 ? { aR: [130, 0] } : { aR: [60, 0] }); if (lt > t0 && k < 1) { fallKey.visible = true; fallKey.position.set(11, 7 + Math.sin(k * PI) * 4 - k * 5, lerp(13.6, 16, k)); fallKey.rotation.z = lt * 8; } if (lt > c.w('plop')) splash.at(lt - c.w('plop'), [11, 2, 16]); } });
  shot({ line: L(1208, 1219), set: VN, sfx: [['sad', 'mentira', 0.4]], cam: { pos: [-30, 30, 50], look: [0, 4, 0], fov: 46, blur: 0, push: 0.02, to: { pos: [-18, 26, 56] }, ease: 'lin' } });
  shot({ line: L(1220, 1243), set: S.TC, sfx: [['sad', 'razón', 0.5]], cam: { pos: [-2, 4, 9], look: [2, 2, -3], fov: 46, blur: 0.3, push: 0.04 },
    act: (lt, c) => { const a = nico(S.TC).reset().place(2, -3, 0.2).size(0.95).setFace(lt > c.w('servía') ? 'cry' : 'sad'); sitFloor(a); a.head.rotation.x = 0.35; a.key.visible = false; } });
  shot({ line: L(1244, 1249), set: S.TC, sfx: [], cam: { pos: [1.5, 4.6, 4], look: [-3, 6, -7.6], fov: 46, blur: 0.25, push: 0.05 },
    act: () => { const a = nico(S.TC).reset().place(-2.6, -5.4, PI).size(0.95).setFace('sad'); a.key.visible = false; a.head.rotation.x = -0.3; } });
  shot({ line: L(1250, 1256), set: S.H, sfx: [['sparkle', 'postre', 0.4]], cam: { pos: [0, 5.2, 9], look: [0, 3.4, 0], fov: 40, blur: 0.4, push: 0.05 },
    act: () => { nico(S.H).reset().place(-2.6, -0.4, 0.3).sit(1.5).setFace('almost'); const a = ana(S.H).reset().place(1.6, -0.4, -0.3).sit(1.2).setFace('cute'); a.pose({ aL: [60, -40] }); hold(a, 'basket', 'L').scale.setScalar(0.5); } });
  shot({ line: L(1257, 1263), set: S.H, sfx: [['sad', 'baja', 0.4]], cam: { ...frame(5.6, 2, { size: 'close', h: 1.08, facing: -PI / 2, y: -0.5, side: -20 }), push: 0.06 },
    act: () => { const d = ndad(S.H).reset().place(5.6, 2, -PI / 2).sit(1.5).setFace('sad'); d.head.rotation.x = 0.4; } });
  shot({ line: L(1264, 1276), set: VS, sfx: [['sad', 'suya', 0.4]], cam: { pos: [0, 5, 28], look: [0, 3.6, 14], fov: 46, blur: 0.25, push: 0.03, to: { pos: [4, 4.5, 24] }, ease: 'lin' },
    act: (lt, c) => { kidsLine(VS, c, 10, -13, 14, 'neutral'); } });
  shot({ line: L(1277, 1288), set: S.TC, sfx: [['creak', 'ruido', 0.5], ['tick', 'clic', 1.2]], cam: { pos: [-4, 5, 8], look: [8, 4, -7], fov: 46, blur: 0.25, push: 0.04 },
    act: (lt, c) => { const a = nico(S.TC).reset().place(2, -3, 0.9).size(0.95).setFace(lt > c.w('clic') ? 'shock' : 'sad'); sitFloor(a); a.key.visible = false; } });
  shot({ line: L(1289, 1298), set: S.TC, sfx: [['ding', 'hugo', 0.5], ['pop', 'cuerda', 0.4]], cam: { ...frame(8, -4.8, { size: 'medium', h: 0.95, facing: PI + 0.7, side: 10 }), push: 0.06 },
    act: (lt, c) => { const h = hugo(S.TC).reset().place(8, -4.8, PI + 0.7).size(1.0).setFace('smile'); h.key.visible = false; hold(h, 'goldkey'); h.pose({ aR: [70, -10] }); if (lt > c.w('cuerda') - 0.2) { hold(h, 'rope', 'L'); h.pose({ aL: [60, 10] }); } } });

  // ═════════ EPISODIO 4 ═════════
  shot({ line: L(1299, 1305), set: VS, lead: 1.6, ep: { n: 'EPISODIO 4', title: 'LA PUERTA NÚMERO 113' }, sfx: [['whoosh', 0, 0.6], ['boom', 0.5, 0.9]], cam: { pos: [40, 34, 40], look: [0, 4, 0], fov: 46, blur: 0, push: 0.02, to: { pos: [26, 28, 52] }, ease: 'lin' } });
  shot({ line: L(1306, 1310), set: S.TC, sfx: [], cam: { ...frame(5.6, -3.4, { size: 'close', h: 0.9, facing: 0.8 }), push: 0.06 },
    act: (lt, c) => { const a = nico(S.TC).reset().place(5.6, -3.4, 0.8).size(0.95).setFace('wow').talk(c.t); a.key.visible = false; hugo(S.TC).reset().place(8, -4.8, PI + 0.7).size(1.0).setFace('smile'); } });
  shot({ line: L(1311, 1332), set: S.TC, sfx: [['tick', 'copias', 0.4]], cam: { ...frame(8, -4.8, { size: 'close', h: 0.95, facing: -0.9, side: -10 }), push: 0.06 },
    act: (lt, c) => { const h = hugo(S.TC).reset().place(8, -4.8, -0.9).size(1.0).setFace('smug').talk(c.t); h.key.visible = false; hold(h, 'goldkey'); h.pose({ aR: [80, -10] }); } });
  shot({ line: L(1333, 1336), set: VN, sfx: [['whoosh', 'bajamos', 0.6]], cam: { pos: [16, 14, 6], look: [4.4, 8, -13.6], fov: 40, blur: 0.1, push: 0.03 },
    act: (lt, c) => { const k = clamp(lt / c.d); [hugo(VN), nico(VN)].forEach((a, i) => { const y = lerp(18 - i * 3, 4 - i * 2.5, k); a.reset().place(4.4, -13.6, PI, Math.max(0, y)).pose({ aL: [170, 5], aR: [160, 5], lL: 20, lR: -10 }).setFace('determined'); }); nico(VN).key.visible = false; } });
  shot({ line: L(1337, 1345), set: VN, sfx: [['tick', 'linterna', 0.4]], cam: { ...frame(8, 18, { size: 'medium', h: 0.9, facing: -0.9 }), push: 0.06 },
    act: (lt, c) => { const a = lia(VN).reset().place(8, 18, -0.9).size(0.95).setFace('worried').idle(c.t); hold(a, 'lantern'); a.pose({ aR: [70, -10] }); } });
  shot({ line: L(1346, 1359), set: VN, sfx: [['sting', 'mañana', 0.4]], cam: { pos: [4, 6, 26], look: [10, 3.6, 16], fov: 44, blur: 0.25, push: 0.04 },
    act: (lt, c) => { const a = lia(VN).reset().place(8, 18, 0.9).size(0.95).setFace('worried').talk(c.t); hold(a, 'lantern'); a.pose({ aR: [70, -10], aL: [60, 30] }); const n = nico(VN).reset().place(13.6, 19.8, -2).size(0.95).setFace('determined'); n.key.visible = false; hugo(VN).reset().place(14.6, 13.4, -1).size(1.0).setFace('neutral'); } });
  shot({ line: L(1360, 1370), set: VN, sfx: [['creak', 'cuerda', 0.4], ['whoosh', 'bajé', 0.5]], cam: { pos: [17, 8, 24], look: [11, 3, 16], fov: 46, blur: 0.2, push: 0.04 },
    act: (lt, c) => { const k = remap(lt, c.w('bajé') - 0.3, c.d); const n = nico(VN).reset().place(11, 16, 0, lerp(2.6, -6, k)).size(0.95).setFace('worried').pose({ aL: [170, 5], aR: [160, 5] }); n.key.visible = false; hugo(VN).reset().place(14.6, 15, -PI / 2).size(1.0).setFace('worried').pose({ aR: [80, -10], aL: [80, -10] }); const l = lia(VN).reset().place(7.4, 16.6, PI / 2).size(0.95).setFace('worried'); hold(l, 'lantern'); l.pose({ aR: [110, 0] }); } });
  shot({ line: L(1371, 1395), set: S.WS, sfx: [['sad', 'helada', 0.4], ['creak', 'crujía', 0.6], ['sting', 'pierna', 0.6]], cam: (lt) => ({ pos: [0.5, 2 + 0.2 * Math.sin(lt), 4.4], look: [0, 40, -0.6], fov: 60, blur: 0, push: 0 }),
    act: (lt, c) => { const n = nico(S.WS).reset().place(0, 0, 0, -2.2).size(0.95).setFace(lt > c.w('pierna') ? 'shock' : 'worried').pose({ aL: [170, 5], aR: [165, 5] }); n.key.visible = false; n.head.rotation.x = -0.6; S.WS.lantern.position.set(0, lerp(50, 54, clamp(lt / c.d)), 0); S.WS.lantern.intensity = lerp(200, 40, clamp(lt / c.d)); } });
  shot({ line: L(1396, 1411), set: S.WS, sfx: [['whoosh', 'mano', 0.4], ['whoosh', 'otra', 0.4]], cam: { pos: [3.2, 4.2, 3], look: [0, 1.6, 0], fov: 50, blur: 0.2, push: 0.04 },
    act: (lt, c) => { const ph = Math.sin(c.t * 3.5); const n = nico(S.WS).reset().place(0, 0, 0.6, -2.2 - Math.max(0, ph) * 1.2).size(0.95).setFace('sleepy').pose({ aR: [lerp(90, 20, Math.max(0, ph)), 10], aL: [170, 5] }); n.key.visible = false; } });
  shot({ line: L(1412, 1429), set: S.WS, sfx: [['tick', 'tocaron', 0.6], ['magic', 'mi', 1.0]], cam: { ...frame(0, 0, { size: 'close', h: 0.95, y: -2.2, side: 20 }), push: 0.08 },
    act: (lt, c) => { const got = lt > c.w('tocaron'); const n = nico(S.WS).reset().place(0, 0, 0, -2.2).size(0.95).setFace(got ? 'joy' : 'worried'); n.key.visible = false; if (got) { hold(n, 'rustkey'); n.pose({ aR: [lerp(30, 150, remap(lt, c.w('tocaron'), c.w('mi'))), 10], aL: [170, 5] }); SP(S.WS).at((lt - c.w('mi')) % 1.05, [0, -1, 0], 0.6); } else n.pose({ aR: [20, 10], aL: [170, 5] }); } });
  shot({ line: L(1430, 1445), set: VS, title: 'EL DÍA DE LAS PUERTAS', sfx: [['crowd', 'llena', 0.6]], cam: { pos: [-20, 16, 46], look: [0, 3, 2], fov: 46, blur: 0, push: 0.03, to: { pos: [-8, 12, 40] }, ease: 'lin' },
    act: (lt, c) => { crowd(VS, c, 14, 0, 16, 'happy', 12); for (let i = 0; i < 6; i++) A(VS, 'KID', 20 + i).reset().place(-8 + i * 3, 6, PI * 0.0).idle(c.t + i); } });
  shot({ line: L(1446, 1450), set: VS, sfx: [['step', 'subió', 0.6]], cam: { pos: [6, 4, 10], look: [0, 4.6, -5], fov: 46, blur: 0.25, push: 0.04 },
    act: (lt, c) => { const k = E.inOut(clamp(lt / c.d)); const m = mayor(VS).reset().place(lerp(-1.5, 0, k), lerp(2.2, -6, k), PI * (1 - k), lerp(0.8, 2.4, k)).setFace('smirk'); if (k < 1) m.walk(c.t); } });
  shot({ line: L(1451, 1471), set: VS, sfx: [['crowd', 'vecinos', 0.4], ['sting', 'ladrón', 0.8]], cam: { ...frame(0, -6, { size: 'medium', h: 1.12, y: 2.4, low: 0.5, side: 12 }), push: 0.06 },
    act: (lt, c) => { mayor(VS).reset().place(0, -6, 0, 2.4).setFace(lt > c.w('ladrón') ? 'evil' : 'smirk').talk(c.t).pose(lt > c.w('ladrón') ? 'point' : 'open'); } });
  shot({ line: L(1472, 1483), set: VS, sfx: [['whoosh', 'giraron', 0.5]], cam: { pos: [-6, 7, 8], look: [0, 3.5, 22], fov: 50, blur: 0.15, push: 0.03 },
    act: (lt, c) => { const k = E.inOut(remap(lt, c.w('giraron') - 0.3, c.w('giraron') + 0.5)); for (let i = 0; i < 10; i++) { const x = -12 + (i % 5) * 6 + (i > 4 ? 3 : 0), z = 14 + (i > 4 ? -3 : 0), a = A(VS, i % 3 ? 'ADULT' : 'KID', i).reset().place(x, z, 0).setFace('shock'); a.root.rotation.y = lerp(PI, Math.atan2(-x, 22 - z), k); } nico(VS).reset().place(0, 22, PI).size(0.95).setFace('determined'); ndad(VS).reset().place(5, 19, PI + 0.5 - k * 1.6).setFace(lt > c.w('padre') ? 'worried' : 'neutral'); } });
  shot({ line: L(1484, 1490), set: VS, sfx: [['magic', 'cabeza', 0.6]], cam: { ...frame(0, 22, { size: 'face', h: 0.95, facing: PI, low: 0.2 }), push: 0.1 },
    act: () => { nico(VS).reset().place(0, 22, PI).size(0.95).setFace('determined'); } });
  shot({ line: L(1491, 1512), set: VS, sfx: [['crowd', 'trece', 0.4]], cam: { pos: [-3, 5.2, 15], look: [0, 4.2, 22], fov: 46, blur: 0.3, push: 0.04 },
    act: (lt, c) => { nico(VS).reset().place(0, 22, PI).size(0.95).setFace('determined').talk(c.t).pose(lt > c.w('mapa') - 0.4 ? 'point' : 'open'); for (let i = 0; i < 8; i++) A(VS, 'ADULT', i).reset().place(-9 + (i % 4) * 6, 10 + Math.floor(i / 4) * 2, 0.4 * ((i % 4) - 1.5)).setFace('shock').idle(c.t + i); } });
  shot({ line: L(1513, 1522), set: VS, sfx: [['creak', 'mapa', 0.5], ['crowd', 'murmurar', 0.6]], cam: { ...frame(-4, 20, { size: 'medium', h: 0.9, facing: PI + 0.4, side: -10 }), push: 0.06 },
    act: (lt, c) => { const a = lia(VS).reset().place(-4, 20, PI + 0.4).size(0.95).setFace('determined'); hold(a, 'map'); a.pose({ aR: [lerp(40, 125, remap(lt, c.w('levantó') - 0.3, c.w('levantó') + 0.3)), 0] }); } });
  shot({ line: L(1523, 1526), set: VS, sfx: [['sting', 'mentiras', 1.0]], cam: { ...frame(0, -6, { size: 'close', h: 1.12, y: 2.4, low: 0.4, side: -8 }), push: 0.12 },
    act: (lt, c) => { mayor(VS).reset().place(0, -6, 0, 2.4).setFace('angry').pose({ aL: [20, 50], aR: [20, 50] }).talk(c.t, 2); } });
  shot({ line: L(1527, 1531), set: VS, sfx: [['step', 'subió', 0.5], ['crowd', 'escenario', 0.4]], cam: { pos: [-8, 5, 8], look: [-2, 4.4, -5], fov: 46, blur: 0.25, push: 0.04 },
    act: (lt, c) => { const k = E.inOut(clamp(lt / c.d)); const h = hugo(VS).reset().place(lerp(-1, -3.4, k), lerp(2.6, -5, k), PI * (1 - k), lerp(0.8, 2.4, k)).size(1.0).setFace('determined'); if (k < 1) h.walk(c.t); mayor(VS).reset().place(1.5, -6, -0.4, 2.4).setFace('shock'); } });
  shot({ line: L(1532, 1553), set: VS, sfx: [['sting', 'compraron', 0.6]], cam: (lt, s) => lt < s.d * 0.72 ? { ...frame(-3.4, -5, { size: 'close', h: 0.95, y: 2.4, low: 0.3 }), push: 0.06 } : { pos: [-2, 6.6, 12], look: [3, 4.6, 20], fov: 46, blur: 0.3, push: 0.05 },
    act: (lt, c) => { const h = hugo(VS).reset().place(-3.4, -5, 0, 2.4).size(1.0).setFace(lt > c.w('compraron') - 0.3 ? 'cry' : 'determined').talk(c.t); h.key.visible = false; if (lt > c.w('llave') - 0.2) { hold(h, 'goldkey'); h.pose({ aR: [100, -10] }); } else h.pose('open'); hdad(VS).reset().place(4, 19, PI + 0.2).setFace(lt > c.w('padre') ? 'shock' : 'smug'); } });
  shot({ line: L(1554, 1562), set: VS, sfx: [], cam: { pos: [0, 20, 44], look: [0, 3, 6], fov: 44, blur: 0, push: 0.02 },
    act: (lt, c) => { crowd(VS, c, 14, 0, 14, 'shock', 10); mayor(VS).reset().place(1.5, -6, 0, 2.4).setFace('shock'); hugo(VS).reset().place(-3.4, -5, 0, 2.4).size(1.0).setFace('sad'); nico(VS).reset().place(0, 22, PI).size(0.95).setFace('determined'); } });
  shot({ line: L(1563, 1575), set: S.TB, sfx: [['step', 'pueblo', 0.4], ['step', 'escalera', 0.5]], cam: { pos: [-12, 11, 18], look: [0, 1, 0], fov: 46, blur: 0.1, push: 0.03 },
    act: (lt, c) => { const k = clamp(lt / c.d); nico(S.TB).reset().place(0, lerp(4, -2, k), PI, -k * 2).size(0.95).setFace('determined').walk(c.t, 0.7); for (let i = 0; i < 7; i++) A(S.TB, 'ADULT', i).reset().place(-3 + (i % 3) * 3, 6.6 + Math.floor(i / 3) * 2.4 - k * 3, PI).walk(c.t + i, 0.6); } });
  shot({ line: L(1576, 1585), set: S.SD, sfx: [['tick', 'metí', 0.5], ['tick', 'clic', 1.2]], cam: { pos: [3.6, 3.8, -8.6], look: [1.2, 2.9, -11.8], fov: 30, blur: 0.6, push: 0.08 },
    act: (lt, c) => { S.SD.lantern.position.set(-1.5, 5.5, -7); lockKey.visible = true; lockKey.rotation.z = E.inOut(remap(lt, c.w('clic') - 0.5, c.w('clic'))) * PI / 2; } });
  shot({ line: L(1586, 1597), set: W, sfx: [['magic', 'luz', 0.9], ['crowd', 'verdad', 0.5]], flash: lt => Math.max(0, 0.5 - lt), cam: { pos: [0, 7, 20], look: [0, 6, -6], fov: 52, blur: 0, push: 0.04 },
    act: (lt, c) => { W.bags.visible = true; for (let i = 0; i < 10; i++) A(W, i % 3 ? 'ADULT' : 'KID', i).reset().place(-10 + i * 2.2, 10 + (i % 2) * 2, PI + (i - 4.5) * 0.06).setFace('shock').idle(c.t + i); nico(W).reset().place(0, 6, PI).size(0.95).setFace('determined'); } });
  shot({ line: L(1598, 1616), set: W, sfx: [['sparkle', 'llaves', 0.4], ['thud', 'bolsas', 0.5], ['tick', 'libro', 0.4]], cam: (lt, s) => { const k = clamp(lt / s.d); return k < 0.35 ? { pos: [-14, 9, -4], look: [-14, 9, -12], fov: 50, blur: 0.1, push: 0, to: { pos: [8, 9, -4], look: [8, 9, -12] }, t1: s.d * 0.35 } : k < 0.7 ? { pos: [10, 6, 6], look: [13, 4, -1.4], fov: 42, blur: 0.3, push: 0.06 } : { pos: [-4.5, 6.4, 2], look: [-4.5, 3.9, 0.5], fov: 40, blur: 0.2, push: 0.08 }; },
    act: () => { W.bags.visible = true; } });
  shot({ line: L(1617, 1637), set: S.SD, sfx: [['step', 'huir', 0.6], ['tick', 'giraba', 0.8]], cam: { pos: [4, 5, -4], look: [0, 3.6, -11], fov: 46, blur: 0.2, push: 0.04 },
    act: (lt, c) => { S.SD.lantern.position.set(0, 4, -7); tryKey(mayor(S.SD).reset().place(1, -9.6, PI).setFace(lt > c.w('giraba') ? 'scream' : 'worried'), c.t * 2, 1.5); } });
  shot({ line: L(1638, 1651), set: S.SD, sfx: [['creak', 'oxidado', 0.7], ['sting', 'quién', 0.5]], cam: { pos: [3.6, 3.8, -8.6], look: [1.2, 2.9, -11.8], fov: 30, blur: 0.5, push: 0.08 }, act: () => { S.SD.lantern.position.set(-1.5, 5.5, -7); } });
  shot({ line: L(1652, 1670), set: V, sfx: [['sad', 'perdió', 0.5], ['thud', 'ayuntamiento', 0.6]], cam: { pos: [6, 5, -4], look: [0, 4, -15], fov: 46, blur: 0.2, push: 0.04 },
    act: (lt, c) => { const m = mayor(V).reset().place(0, -13, PI).setFace('cry'); m.key.visible = false; tryKey(m, c.t * 2, 1.5); } });
  shot({ line: L(1671, 1694), set: VS, sfx: [['sparkle', 'abrazó', 0.6]], cam: { pos: [7, 5.5, 32], look: [0, 4, 23], fov: 44, blur: 0.3, push: 0.05 },
    act: (lt, c) => { const tH = c.w('abrazó'), k = E.out(remap(lt, 0, tH)); nico(VS).reset().place(0, 22, 0).size(0.95).setFace(lt > c.w('perdóname') ? 'happy' : 'wow').pose(lt > tH ? 'hug' : 'idle'); const d = ndad(VS).reset().place(lerp(6, 0, k), lerp(28, 24.4, k), PI).setFace(lt > c.w('perdóname') ? 'cry' : 'sad'); if (k < 1) d.walk(c.t); else d.pose('hug').talk(c.t, 0.5); if (lt > tH) heart(VS).at(c.t, [0, 3, 23], 0.9); } });
  shot({ line: L(1695, 1706), set: VS, sfx: [['sad', 'problema', 0.4]], cam: { pos: [3, 7, 9], look: [0, 4, 24], fov: 50, blur: 0.15, push: 0.03 },
    act: (lt, c) => { crowd(VS, c, 12, 0, 24, 'worried', 8); } });
  shot({ line: L(1707, 1722), set: VS, title: 'LA ANCIANA DEL PUEBLO', sfx: [['step', 'acercó', 0.4]], cam: { pos: [-1, 5, 31], look: [-0.8, 3.6, 22.6], fov: 46, blur: 0.25, push: 0.04 },
    act: (lt, c) => { const k = E.out(clamp(lt / (c.d * 0.7))); const o = A(VS, 'ABUELA').reset().place(lerp(-7, -2, k), lerp(26, 23.2, k), PI / 2 + 0.3).setFace('smile'); if (k < 1) o.walk(c.t, 0.5); else o.pose({ aR: [60, -20] }); const n = nico(VS).reset().place(0.6, 22, -PI / 2 + 0.2).size(0.95).setFace('neutral'); n.key.visible = false; hold(n, 'rustkey'); n.pose({ aR: [70, -10] }); } });
  shot({ line: L(1723, 1746), set: VS, card: '«TU PUERTA ERA {UN OFICIO}»', sfx: [['magic', 'oficio', 0.8]], cam: { ...frame(-2, 23.2, { size: 'close', h: 0.95, facing: PI / 2 + 0.3, side: 20 }), push: 0.05 },
    act: (lt, c) => { A(VS, 'ABUELA').reset().place(-2, 23.2, PI / 2 + 0.3).setFace('smile').talk(c.t); } });
  shot({ line: L(1747, 1755), set: WF, title: 'EL CERRAJERO DEL PUEBLO', sfx: [['clang', 'cerrajero', 0.7], ['sparkle', 'pueblo', 0.6]], cam: { pos: [9.5, 6, -6], look: [5.5, 3.8, 0.6], fov: 44, blur: 0.3, push: 0.04 },
    act: (lt, c) => { WF.setForge(1); const a = nico(WF).reset().place(5.5, 1.4, PI).size(0.95).setFace('happy'); hold(a, 'hammer'); const ph = (c.t * 2.2) % 1; a.pose({ aR: [lerp(160, 60, E.in(ph)), -10] }); if (ph > 0.92) imp(WF).at((ph - 0.92) * 3, [5.5, 3.4, -0.6], 0.25); } });
  shot({ line: L(1756, 1772), set: V, sfx: [['magic', 'verde', 0.6], ['sparkle', 'hugo', 0.6]], cam: { ...frame(0, 10, { size: 'medium', h: 0.95 }), push: 0.05 },
    act: (lt, c) => { const give = lt > c.w('di') - 0.2; const n = nico(V).reset().place(1.8, 10, -PI / 2).size(0.95).setFace('happy'); const h = hugo(V).reset().place(-1.8, 10, PI / 2).size(1.0).setFace(give ? 'wow' : 'neutral'); if (!give) { hold(n, 'greenkey'); n.pose({ aR: [70, -10] }); } else { hold(h, 'greenkey', 'L'); h.pose({ aL: [70, 10] }); n.pose({ aR: [50, -10] }); } } });
  shot({ line: L(1773, 1781), set: S.K, sfx: [['tick', 'probó', 0.5], ['tick', 'clic', 1.2]], cam: { pos: [6, 5.2, 4], look: [13.4, 4, -5.6], fov: 46, blur: 0.25, push: 0.05 },
    act: (lt, c) => { const h = hugo(S.K).reset().place(13, -3.2, PI).size(1.0).setFace(lt > c.w('clic') ? 'joy' : 'worried'); hold(h, 'greenkey'); tryKey(h, c.t, 1); if (lt > c.w('clic')) SP(S.K).at(lt - c.w('clic'), [13, 0, -3.6], 0.9); } });
  shot({ line: L(1782, 1790), set: S.K, sfx: [['sparkle', 'sonreído', 0.5]], cam: { ...frame(-6, -1, { size: 'close', h: 0.95, side: 15 }), push: 0.06 },
    act: (lt, c) => { const a = hugo(S.K).reset().place(-6, -1, 0.2).size(1.0).setFace('joy').idle(c.t); hold(a, 'chefhat'); a.pose({ aR: [70 + Math.sin(c.t * 6) * 20, -20] }); heart(S.K).at(c.t, [-6, 2, -1], 0.8); } });
  shot({ line: L(1791, 1809), set: WF, sfx: [['magic', 'corazón', 0.6]], cam: { pos: [-2, 6, 12], look: [3, 4, 0], fov: 46, blur: 0.25, push: 0.04 },
    act: (lt, c) => { WF.setForge(0.8); const n = nico(WF).reset().place(3.4, 0.6, -0.5).size(0.95).setFace('happy'); hold(n, 'greenkey'); n.pose({ aR: [80, -10] }); A(WF, 'KID', 6).reset().place(0.4, 2.6, PI * 0.7).setFace('wow'); heart(WF).at(c.t, [2, 2, 1.4], 0.7); } });
  shot({ line: L(1810, 1837), set: VS, sfx: [['pop', 'nació', 0.4], ['sparkle', 'madera', 0.5]], cam: { ...frame(2, 18, { size: 'medium', h: 1.1, side: -10 }), push: 0.05 },
    act: () => { const d = hdad(VS).reset().place(2, 18, 0).setFace('smile'); hold(d, 'baby'); d.pose({ aR: [70, -15], aL: [70, -15] }); } });
  shot({ line: L(1838, 1849), set: VS, sfx: [['crowd', 'aplaudió', 0.8]], cam: { pos: [-3, 7, 9], look: [1, 4, 22], fov: 52, blur: 0.15, push: 0.03 },
    act: (lt, c) => { crowd(VS, c, 12, 0, 24, 'grin', 8); for (let i = 0; i < 12; i++) A(VS, i % 3 ? 'ADULT' : 'KID', i).pose({ aL: [80, -25 + Math.sin(c.t * 16 + i) * 15], aR: [80, -25 + Math.sin(c.t * 16 + i) * 15] }); hdad(VS).reset().place(2, 16, PI).setFace('grin').pose({ aL: [80, -25 + Math.sin(c.t * 16) * 15], aR: [80, -25 + Math.sin(c.t * 16) * 15] }); } });
  shot({ line: L(1850, 1858), set: WF, sfx: [['sting', 'contado', 0.5]], cam: { pos: [9.5, 6, -6], look: [5.5, 4, 1], fov: 44, blur: 0.3, push: 0.04 },
    act: () => { WF.setForge(0.4); nico(WF).reset().place(5.5, 2, PI).size(0.95).setFace('neutral'); } });
  shot({ line: L(1859, 1878), set: WF, sfx: [['magic', 'brillar', 0.8], ['sting', 'negra', 0.8]], cam: { pos: [6.4, 5.4, 1.4], look: [5.5, 4.4, -1], fov: 38, blur: 0.5, push: 0.1 },
    act: (lt, c) => { WF.setForge(0.3); const k = remap(lt, c.w('brillar') - 0.3, c.w('brillar') + 0.4); blackKey.visible = true; bkL.intensity = 80 * k * (1 + 0.3 * Math.sin(c.t * 6)); blackKey.rotation.y = k * Math.sin(c.t * 2) * 0.3; } });
  shot({ line: L(1879, 1893), set: WF, card: '«PARA LA PUERTA DEL {OTRO LADO DEL RÍO}»', sfx: [['magic', 0, 0.6]], cam: { pos: [6, 5, 0.6], look: [5.5, 4.4, -1], fov: 34, blur: 0.5, push: 0.12 },
    act: (lt, c) => { WF.setForge(0.3); blackKey.visible = true; bkL.intensity = 80 * (1 + 0.3 * Math.sin(c.t * 6)); } });
  shot({ line: L(1894, 1905), set: WF, title: '¿QUÉ HAY DETRÁS DE ESA PUERTA?', sfx: [['boom', 'comentarios', 0.6]], cam: { pos: [5.5, 5.6, 9.5], look: [5.5, 4.2, 0], fov: 44, blur: 0.4, push: 0.05 },
    act: (lt, c) => { WF.setForge(0.3); blackKey.visible = true; bkL.intensity = 80 * (1 + 0.3 * Math.sin(c.t * 6)); nico(WF).reset().place(5.5, 3, 0).size(0.95).setFace('determined').talk(c.t); } });
}
start(build);
