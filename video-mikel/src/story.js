// "Mikel": En este pueblo, cuantos más amigos tienes, más ligero te vuelves.
import * as THREE from 'three';
import { shot, start, frame } from './core.js';
import { makeAvatar, FACES } from './avatar.js';
import { makeSparkles, makeEmote, makePuff } from './fx.js';
import { handheld, follow, drone, box, at, grp, mat, glow, clamp, remap, lerp, E } from './town.js';
import { townDay, cafeteria, houseCut, tunnel, underCity, badge, hearts, phone, ringLight, managedCrack } from './mikel.js';

const PI = Math.PI;
const TK = ["En", "este", "pueblo,", "cuantos", "más", "amigos", "tienes,", "más", "ligero", "te", "vuelves.", "Los", "niños", "populares", "flotan", "por", "encima", "de", "los", "tejados.", "Los", "influencers", "viven", "entre", "las", "nubes,", "pero", "si", "nadie", "te", "quiere,", "te", "vuelves", "cada", "vez", "más", "pesado.", "Este", "es", "Mikel.", "Mikel", "no", "tiene", "ni", "un", "solo", "amigo.", "Es", "tan", "pesado", "que", "sus", "zapatos", "se", "hunden", "en", "la", "acera.", "Cada", "paso", "que", "da,", "deja", "un", "agujero", "en", "el", "suelo.", "En", "la", "escuela,", "los", "chicos", "populares", "comen", "en", "el", "techo.", "Mientras", "tanto,", "Mikel", "come", "completamente", "solo,", "debajo", "del", "suelo.", "Su", "vecina,", "Mia,", "tiene", "dos", "millones", "de", "seguidores.", "Lleva", "tres", "años", "sin", "tocar", "el", "suelo.", "Pero", "una", "mañana,", "Mikel", "se", "despierta", "y", "descubre", "que", "su", "cama", "ha", "desaparecido.", "Había", "caído", "a", "través", "de", "ella.", "Luego", "atravesó", "la", "cocina", "y", "después", "el", "sótano.", "Mikel", "sigue", "cayendo", "cada", "vez", "más", "profundo", "en", "la", "oscuridad,", "hasta", "que", "finalmente", "aterriza", "en", "una", "ciudad", "subterránea.", "Allí", "hay", "miles", "de", "niños.", "Todos", "son", "pesados.", "Todos", "están", "solos.", "Y", "todos", "están", "mirando", "hacia", "arriba,", "donde", "una", "enorme", "máquina", "bombea", "algo", "hacia", "el", "cielo.", "En", "la", "máquina", "hay", "una", "palabra", "escrita,", "«Amigos».", "Entonces,", "Mikel", "descubre", "la", "verdad.", "En", "este", "pueblo,", "la", "amistad", "no", "es", "gratis.", "La", "están", "bombeando", "desde", "abajo.", "Cada", "me", "gusta", "que", "recibe", "Mia,", "es", "robado", "de", "un", "niño", "como", "Mikel.", "Mikel", "se", "acerca", "lentamente", "a", "la", "máquina.", "Y", "entonces", "lo", "ve.", "Un", "enorme", "interruptor", "rojo.", "Si", "lo", "activa,", "todos", "los", "niños", "populares", "del", "pueblo", "caerán", "del", "cielo.", "Mikel", "pone", "la", "mano", "sobre", "el", "interruptor.", "¿Debería", "hacerlo?", "Dímelo", "en", "los", "comentarios."];
const L = (a, b) => TK.slice(a, b + 1).join(' ');
Object.assign(FACES, { joy: ['arc', 'none', 'laugh'], gasp: ['round', 'none', 'o'], calm: ['dot', 'none', 'smile'], determined: ['dot', 'angry', 'line'] });

const MIKEL = { seed: 61, skin: 'tan', hair: 'short', hairColor: '#3a2416', top: 'hoodie', topColor: '#b8323a', sleeves: 'long', bottom: 'jeans', bottomColor: '#2f3a5a', shoe: '#2a2a2a', sole: '#dddddd', face: 'sad', height: 0.95 };
const MIA = { seed: 63, skin: 'fair', hair: 'long', hairColor: '#f2d27a', top: 'sweater', topColor: '#ff5fa8', bottom: 'skirt', bottomColor: '#ffffff', face: 'happy', height: 1.0 };
const POP = [
  { seed: 71, skin: 'light', hair: 'swoop', hairColor: '#e8c060', top: 'hoodie', topColor: '#22b07a', bottom: 'jeans', bottomColor: '#2f3a5a', face: 'grin' },
  { seed: 73, skin: 'brown', hair: 'curly', hairColor: '#1a120c', top: 'tee', topColor: '#3d6fe0', bottom: 'shorts', bottomColor: '#ffd23f', face: 'joy' },
  { seed: 75, skin: 'fair', hair: 'ponytail', hairColor: '#a0522d', top: 'stripes', topColor: '#ff6f91', stripe: '#fff', bottom: 'skirt', bottomColor: '#7b3fc4', face: 'grin' },
  { seed: 77, skin: 'tan', hair: 'spiky', hairColor: '#2b1b14', top: 'jersey', topColor: '#e8463a', bottom: 'shorts', bottomColor: '#222', face: 'grin' },
  { seed: 79, skin: 'deep', hair: 'buns', hairColor: '#111', top: 'dress', topColor: '#ffd23f', bottom: 'skirt', bottomColor: '#ffd23f', face: 'joy' },
];
const GREY = i => ({ seed: 100 + i, skin: ['light', 'tan', 'brown', 'fair', 'deep'][i % 5], hair: ['short', 'messy', 'bob', 'buzz', 'curly', 'long'][i % 6], hairColor: ['#2b1b14', '#3a2416', '#1a120c', '#5a3a1a'][i % 4], top: ['hoodie', 'sweater', 'tee'][i % 3], topColor: ['#5a5e66', '#4a4650', '#3e4450', '#64606a'][i % 4], bottom: 'joggers', bottomColor: '#2e2e36', shoe: '#333', sole: '#555', face: 'sad', height: 0.9 + (i % 3) * 0.05 });
const add = (set, o) => { const av = makeAvatar(o); set.group.add(av.root); return av; };
const float = (av, t, k = 1) => { av.pose({ aL: [30, 40], aR: [30, 40], lL: 10, lR: -6 }); av.hip.position.y += Math.sin(t * 2 + av.o.seed) * 0.25 * k; av.root.rotation.z = Math.sin(t * 1.3 + av.o.seed) * 0.08; return av; };
const sink = (av, t) => { av.hip.rotation.x = 0.12; av.head.rotation.x = 0.25; return av; };

const S = {};
async function build() {
  S.T = townDay(); S.TP = townDay({ pipe: [-4, 0] }); S.C = cafeteria(); S.H = houseCut(); S.TU = tunnel(); S.U = underCity();
  const C = {};
  C.tPop = POP.map(o => add(S.T, o)); C.tMik = add(S.T, MIKEL); C.tMia = add(S.T, MIA); C.tGrey = add(S.T, GREY(3));
  const miaGear = av => { const p = phone(); p.position.set(0, -0.3, 0.4); p.rotation.x = -0.4; av.handR.add(p); const r = ringLight(); r.position.set(0, -0.3, 1.2); av.handL.add(r); };
  miaGear(C.tMia); C.tpMia = add(S.TP, MIA); miaGear(C.tpMia); C.tpPop = POP.slice(0, 4).map(o => add(S.TP, o));
  C.cPop = []; S.C.ceil.forEach(([x, z], k) => [[-2.4, 2.6, PI], [2.4, 2.6, PI], [-2.4, -2.6, 0], [2.4, -2.6, 0]].forEach(([dx, dz, ry], j) => { if ((k + j) % 4 === 3) return; C.cPop.push({ av: add(S.C, { ...POP[(k + j) % 5], seed: 200 + k * 4 + j }), x: x - dx, z: z + dz, ry }); }));
  C.cMik = add(S.C, MIKEL); const tray = grp(at(box(2.4, 0.1, 1.6, '#ff9f2e', 0.04), 0, 0.05, 0), at(box(0.8, 0.2, 0.6, '#ffd23f'), 0.4, 0.15, 0)); tray.visible = false; S.C.group.add(at(tray, 0, 0.1, 11.6)); S.C.reset = () => { tray.visible = true; };
  C.hMik = add(S.H, MIKEL); C.tuMik = add(S.TU, MIKEL);
  C.uMik = add(S.U, MIKEL); C.uKids = []; { const r = (() => { let s = 5; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(); for (let i = 0; i < 34; i++) { let x, z; do { x = (r() - 0.5) * 60; z = -4 + r() * 40; } while (Math.abs(x) < 10 && z < 4 || (x > 8 && x < 18 && z < 4)); C.uKids.push({ av: add(S.U, GREY(i)), x, z, ry: Math.atan2(-x, -16 - z) * 0.6 + (r() - 0.5) * 0.6 }); } }
  const rocks = grp(); for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.9 + (i % 3) * 0.3, 10, 8), mat(['#6a5a70', '#5a4a60', '#7a6a80'][i % 3])); m.scale.y = 0.6; m.position.set(Math.cos(i * 1.7) * (1 + (i % 4)), 0.3, 8 + Math.sin(i * 1.7) * (1 + (i % 4)) * 0.7); rocks.add(m); } rocks.position.x = -4; S.U.group.add(rocks);
  // fx
  const bd = set => badge(set.group), B = { t: [0, 1, 2, 3, 4, 5, 6].map(() => bd(S.T)), tp: [0, 1, 2, 3, 4].map(() => bd(S.TP)), u: [0, 1, 2, 3, 4, 5, 6, 7].map(() => bd(S.U)), c: bd(S.C) };
  const hT = hearts(S.T.group, 12, 3), hT2 = hearts(S.T.group, 12, 5), hTP = hearts(S.TP.group, 10, 7);
  const puff = makePuff(S.T.group, 4), puffU = makePuff(S.U.group, 6), puffH = makePuff(S.H.group, 8), spU = makeSparkles(S.U.group, 3);
  const cr = [0, 1, 2, 3, 4, 5].map(() => managedCrack(S.T.group, 2.6));
  const qH = makeEmote(S.H.group, '?', '#2f7de1'), exU = makeEmote(S.U.group, '!', '#ff3b30'), tearU = makeEmote(S.U.group, '...', '#7a8aa0');
  const lever = S.U.lever, ball = lever.children[1];
  const stealH = hearts(S.U.group, 1, 9);

  const kidsFloat = (set, list, c, base = 20, spread = 1) => list.forEach((a, i) => { a.reset().place((i - (list.length - 1) / 2) * 7 * spread, -4 + (i % 2) * 6, (i % 2 ? -0.3 : 0.3), base + (i * 37 % 5) * 2.4); float(a, c.t); });
  const lyingInBed = (av, y) => { av.reset().place(0, -2.5, PI, y); av.root.rotation.x = -PI / 2; };

  // ═════════ SHOTS ═════════
  // 1 hook: bright town, kids floating over the roofs
  shot({ line: L(0, 2), set: S.T, sfx: [['whoosh', 0, 0.5]], cam: drone([0, 16, -4], { h: 36, back: 62, drift: [6, 4, -8] }),
    act: (lt, c) => { kidsFloat(S.T, C.tPop, c, 18); } });
  // 2 the more friends, the lighter: a boy's counter jumps and he lifts off
  shot({ line: L(3, 10), set: S.T, sfx: [['pop', 'amigos', 0.6], ['sparkle', 'ligero', 0.7], ['rise', 'vuelves', 0.6]], cam: { ...frame(0, 3, { size: 'full', side: -10 }), to: { look: [0, 8, 3] }, t0: 1.2, ease: 'inOut' },
    act: (lt, c) => { const k = remap(lt, c.w('ligero') - 0.2, c.d), a = C.tPop[0].reset().place(0, 3, 0, E.inOut(k) * 5).setFace(lt > c.w('ligero') ? 'joy' : 'wow'); if (k > 0) float(a, c.t, k); else a.idle(c.t);
      B.t[0].on(a, lt < c.w('amigos') ? 19 : Math.round(lerp(19, 124, remap(lt, c.w('amigos'), c.w('ligero'))))); hT.at(c.t, a.root.position.toArray()); } });
  // 3 popular kids float above the roofs
  shot({ line: L(11, 19), set: S.T, sfx: [['whoosh', 0.1, 0.4]], cam: { pos: [6, 14, 34], look: [0, 18, 0], fov: 55, blur: 0, to: { pos: [-4, 16, 30] }, ease: 'lin' },
    act: (lt, c) => { const N = [5802, 3550, 942, 1210, 2600]; C.tPop.forEach((a, i) => { a.reset().place(-12 + i * 6, -2 + (i % 2) * 4, (i - 2) * 0.2, 14 + (i % 3) * 3 + Math.sin(c.t + i) * 0.4); float(a, c.t); B.t[i].on(a, N[i] + Math.floor(lt * 7 * (i + 1))); }); } });
  // 4 influencers live among the clouds
  shot({ line: L(20, 25), set: S.T, cam: { pos: [-2, 40, 22], look: [2, 34, -14], fov: 55, blur: 0.15, to: { pos: [2, 42, 16] }, ease: 'lin' },
    act: (lt, c) => { const m = C.tMia.reset().place(2, -10, 0.2, 31); float(m, c.t); m.pose({ aR: [100, -10], aL: [60, 20] }, 1); B.t[5].on(m, 1250000 + Math.floor(lt * 900)); hT2.at(c.t, m.root.position.toArray()); const a = C.tPop[3].reset().place(-8, -18, 0.4, 36); float(a, c.t); B.t[3].on(a, 860000); } });
  // 5 nobody loves you: you get heavier
  shot({ line: L(26, 36), set: S.T, sfx: [['sad', 'nadie', 0.5], ['thud', 'pesado', 1.0]], cam: frame(-4, 4, { size: 'full', side: 12, h: 0.95, to: { look: [-4, 1.8, 4] }, t0: 1.4, ease: 'inOut' }),
    act: (lt, c) => { const a = C.tGrey.reset().place(-4, 4, 0, -E.in(remap(lt, c.w('cada'), c.d)) * 1.2).setFace(lt > c.w('quiere') ? 'cry' : 'worried').idle(c.t); sink(a); B.t[6].on(a, lt < c.w('nadie') ? 3 : 0);
      if (lt > c.w('pesado') - 0.1) { cr[0].visible = true; cr[0].position.set(-4, 0.05, 4); puff.at(lt - c.w('pesado'), [-4, 0, 4]); } } });
  // 6 this is Mikel
  shot({ line: L(37, 39), set: S.T, title: 'MIKEL', sfx: [['pop', 'mikel', 0.6]], cam: frame(2, 5, { size: 'close', h: 0.95, side: -8 }),
    act: (lt, c) => { C.tMik.reset().place(2, 5, -0.1).setFace('sad').idle(c.t); } });
  // 7 not a single friend
  shot({ line: L(40, 46), set: S.T, sfx: [['sad', 'amigo', 0.6]], cam: frame(2, 5, { size: 'face', h: 0.95, side: 14, push: 0.1 }),
    act: (lt, c) => { const m = C.tMik.reset().place(2, 5, 0.2).setFace(lt > c.w('solo') ? 'cry' : 'sad').idle(c.t, 0.5); } });
  // 8 so heavy his shoes sink into the sidewalk
  shot({ line: L(47, 57), set: S.T, sfx: [['thud', 'hunden', 1.2], ['thud', 'acera', 1.0]], cam: handheld({ pos: [4.5, 2.8, 11.5], look: [2, 0.8, 4], fov: 50, blur: 0.4, push: 0.05 }, 1.2, 3),
    act: (lt, c) => { const k = E.out(remap(lt, c.w('hunden') - 0.1, c.w('acera') + 0.3)); C.tMik.reset().place(2, 4, 0, -k * 1.1).setFace('sad'); cr[1].visible = k > 0; cr[1].position.set(2, 0.05, 4); cr[1].scale.setScalar(0.5 + k); puff.at(lt - c.w('hunden'), [2, 0, 4.4]); } });
  // 9 every step leaves a hole in the ground
  shot({ line: L(58, 67), set: S.T, sfx: [['thud', 'paso', 1.0], ['thud', 'deja', 1.0], ['thud', 'agujero', 1.0], ['thud', 'suelo', 1.0]], cam: handheld(follow(lt => [-10 + lt * 2.6, 0, 4], [7, 5, 10], { lookY: 2.6, fov: 55 }), 0.8, 5),
    act: (lt, c) => { const x = -10 + lt * 2.6; C.tMik.reset().place(x, 4, PI / 2, -0.35).walk(c.t, 0.55, 30).setFace('sad'); for (let i = 0; i < 6; i++) { const cx = -10 + i * 1.9; cr[i].visible = cx < x - 0.4; cr[i].position.set(cx, 0.05, 4 + (i % 2 ? 0.5 : -0.5)); cr[i].scale.setScalar(0.7); } } });
  // 10 at school the popular kids eat on the ceiling
  shot({ line: L(68, 77), set: S.C, sfx: [['whoosh', 'techo', 0.5]], cam: { pos: [4, 5, 30], look: [0, 6, 6], fov: 58, blur: 0.1, to: { look: [0, 13.5, 6], pos: [3, 3, 27] }, t0: 0.6, ease: 'inOut' },
    act: (lt, c) => { C.cPop.forEach(({ av, x, z, ry }, i) => { av.reset().place(x, z, ry, S.C.H); av.root.rotation.z = PI; av.sit(1.5).setFace(i % 2 ? 'joy' : 'grin').talk(c.t + i); }); C.cMik.reset().place(0, 10, 0, -2.4).setFace('sad'); } });
  // 11 meanwhile Mikel eats all alone, under the floor
  shot({ line: L(78, 86), set: S.C, sfx: [['sad', 'solo', 0.5]], cam: { pos: [1.5, 2.6, 17], look: [0, 0.9, 10], fov: 50, blur: 0.5, push: 0.06 },
    act: (lt, c) => { const m = C.cMik.reset().place(0, 10, 0, -2.4).setFace('sad').pose({ aR: [60, -10], aL: [40, -10] }); m.armR.rotation.x += Math.sin(c.t * 4) * 0.2; m.head.rotation.x = 0.2; C.cPop.slice(0, 6).forEach(({ av, x, z, ry }, i) => { av.reset().place(x, z, ry, S.C.H); av.root.rotation.z = PI; av.sit(1.5).setFace('grin').talk(c.t + i); }); } });
  // 12 his neighbour Mia: two million followers
  shot({ line: L(87, 94), set: S.T, title: 'MIA', sfx: [['ding', 'seguidores', 0.6]], cam: { pos: [3, 27, 12], look: [1, 27, 0], fov: 52, blur: 0.3, push: 0.05 },
    act: (lt, c) => { const m = C.tMia.reset().place(1, 0, -0.15, 22); float(m, c.t, 0.6); m.pose({ aR: [100, -10], aL: [60, 20] }, 1); m.setFace(lt > c.w('seguidores') ? 'joy' : 'happy'); B.t[5].on(m, lt < c.w('millones') ? 1999333 : Math.round(lerp(1999333, 2000000, remap(lt, c.w('millones'), c.w('seguidores') + 0.2)))); hT2.at(c.t, m.root.position.toArray()); } });
  // 13 three years without touching the ground
  shot({ line: L(95, 101), set: S.T, card: 'DÍA {1.095} EN EL AIRE', cam: { pos: [0, 30, 26], look: [0, 30, -10], fov: 50, blur: 0 },
    act: (lt, c) => { const m = C.tMia.reset().place(-6 + lt * 3, -10, 0.6, 30 + Math.sin(c.t) * 0.6); m.pose({ aR: [100, -10], aL: [150, 40], lL: 40, lR: -20 }); m.root.rotation.z = -0.3 + Math.sin(c.t * 2) * 0.1; m.setFace('joy'); } });
  // 14 but one morning Mikel wakes up...
  shot({ line: L(102, 107), set: S.H, sfx: [['tick', 'despierta', 0.6]], cam: { pos: [2, 33, 5], look: [0, 23.5, -2.5], fov: 50, blur: 0.4 },
    act: (lt, c) => { lyingInBed(C.hMik, 23.6); C.hMik.setFace(lt > c.w('despierta') ? 'gasp' : 'sleepy'); } });
  // 15 ...and his bed is gone
  shot({ line: L(108, 114), set: S.H, sfx: [['boing', 'desaparecido', 0.4]], cam: { pos: [-6, 30, 14], look: [0, 25, -3], fov: 55, blur: 0.3 },
    act: (lt, c) => { const m = C.hMik.reset().place(0, -2.5, 0.4, 23.2).sit(0.2).setFace('shock').lookAt(-5, -5); qH.at(lt - c.w('cama'), m); } });
  // 16 he had fallen through it
  shot({ line: L(115, 120), set: S.H, sfx: [['fall', 0.05, 0.7], ['thud', 'ella', 1.1]], cam: (lt, s) => { const y = lerp(24, 13.5, E.in(remap(lt, 0.1, s.d))); return { pos: [0, y + 4, 27], look: [0, y + 0.5, -2.5], fov: 50, blur: 0, push: 0 }; },
    act: (lt, c) => { const y = lerp(23.4, 12.2, E.in(remap(lt, 0.1, c.d))); const m = C.hMik.reset().place(0, -2.5, 0, y).pose('cheer').setFace('scream'); m.root.rotation.z = Math.sin(lt * 5) * 0.3; puffH.at(lt - 0.1, [0, 23.5, -2.5]); } });
  // 17 then through the kitchen, then the basement
  shot({ line: L(121, 128), set: S.H, sfx: [['thud', 'cocina', 1.1], ['thud', 'sótano', 1.1]], cam: (lt, s) => { const y = lerp(13, -6, remap(lt, 0, s.d)); return { pos: [0, y + 4, 28], look: [0, y + 0.5, -2.5], fov: 52, blur: 0, push: 0 }; },
    act: (lt, c) => { const y = lerp(12.2, -7, remap(lt, 0, c.d)); const m = C.hMik.reset().place(0, -2.5, 0, y).pose('cheer').setFace('scream'); m.root.rotation.z = lt * 2.5; puffH.at(lt - c.w('sótano'), [0, 0, -2.5]); } });
  // 18 falling deeper into the dark
  shot({ line: L(129, 138), set: S.TU, sfx: [['fall', 0.1, 0.6]], cam: { pos: [0.3, 14, 0.3], look: [0, -40, 0], fov: 70, blur: 0, push: 0, roll: 0, to: { roll: 40 }, ease: 'lin' },
    act: (lt, c) => { const m = C.tuMik.reset().place(0, 0, lt * 1.2, -2 - lt * 1.5).pose({ aL: [160, 40], aR: [160, 40], lL: 30, lR: -30 }).setFace('scream'); m.root.rotation.x = -PI / 2 + 0.4; } });
  // 19 until he lands in an underground city
  shot({ line: L(139, 146), set: S.U, sfx: [['thud', 'aterriza', 1.4], ['whoosh', 'ciudad', 0.5]], cam: (lt, s) => { const k = E.inOut(remap(lt, 0.9, s.d)); return { pos: [lerp(-2, 6, k), lerp(6, 14, k), lerp(18, 34, k)], look: [-4, lerp(2.4, 8, k), lerp(8, -4, k)], fov: 55, blur: 0.15, push: 0 }; },
    act: (lt, c) => { const ta = c.w('aterriza'), y = lt < ta ? lerp(24, 0.6, E.in(remap(lt, 0, ta))) : 0.6; C.uMik.reset().place(-4, 8, 0.3, y).pose(lt < ta ? 'cheer' : 'idle').setFace(lt < ta ? 'scream' : 'gasp'); puffU.at(lt - ta, [-4, 0, 8]); kidsU(c, 0); } });
  // 20 thousands of kids
  shot({ line: L(147, 151), set: S.U, cam: drone([0, 2, 10], { h: 24, back: 30, drift: [-6, 2, -6] }),
    act: (lt, c) => { kidsU(c, 8); } });
  // 21 all heavy, all alone
  shot({ line: L(152, 157), set: S.U, sfx: [['sad', 'solos', 0.5]], cam: { ...frame(C.uKids[0].x, C.uKids[0].z, { size: 'close', h: 0.9, side: 10, facing: C.uKids[0].ry }), push: 0.08 },
    act: (lt, c) => { kidsU(c, 3); const k = C.uKids[0].av; k.setFace('cry'); } });
  // 22 and all of them are looking up
  shot({ line: L(158, 163), set: S.U, cam: { pos: [6, 3, 40], look: [0, 6, 0], fov: 55, blur: 0.15, to: { look: [0, 14, -10] }, ease: 'inOut' },
    act: (lt, c) => { kidsU(c, 0, remap(lt, 0, 0.8)); } });
  // 23 where a huge machine pumps something up to the sky
  shot({ line: L(164, 172), set: S.U, sfx: [['rise', 'bombea', 0.6]], cam: { pos: [3, 6, 20], look: [0, 8, -16], fov: 58, blur: 0, push: 0, to: { look: [0, 50, -16], pos: [2, 4, 14] }, t0: 0.6, ease: 'inOut' },
    act: (lt, c) => { kidsU(c, 0, 1); } });
  // 24 a word written on the machine: AMIGOS
  shot({ line: L(173, 180), set: S.U, sfx: [['ding', 'amigos', 0.8]], cam: { pos: [0, 5, 2], look: [0, 4.6, -11.4], fov: 50, blur: 0.2, push: 0.12 },
    act: (lt, c) => { } });
  // 25 then Mikel discovers the truth
  shot({ line: L(181, 185), set: S.U, sfx: [['boing', 'verdad', 0.4]], cam: frame(2, 4, { size: 'face', h: 0.95, side: -12 }),
    act: (lt, c) => { const m = C.uMik.reset().place(2, 4, 0.1).setFace(lt > c.w('verdad') - 0.2 ? 'shock' : 'gasp'); exU.at(lt - c.w('verdad'), m); } });
  // 26 friendship isn't free: the pipe from below feeds the town
  shot({ line: L(186, 193), set: S.TP, cam: { pos: [3, 2, 24], look: [-4, 5, 0], fov: 58, blur: 0, push: 0, to: { look: [-4, 40, 0] }, t0: 0.4, ease: 'inOut' },
    act: (lt, c) => { } });
  // 27 they're pumping it up from below
  shot({ line: L(194, 198), set: S.U, sfx: [['thud', 'bombeando', 0.5], ['thud', 'abajo', 0.5]], cam: handheld({ pos: [-9, 9, 2], look: [-4, 8, -16], fov: 50, blur: 0.2 }, 0.6, 9),
    act: (lt, c) => { } });
  // 28 every like Mia gets...
  shot({ line: L(199, 204), set: S.TP, sfx: [['pop', 'recibe', 0.7]], cam: { pos: [2, 24, 12], look: [0, 23, 0], fov: 52, blur: 0.3 },
    act: (lt, c) => { const m = C.tpMia.reset().place(0, 0, -0.1, 19); float(m, c.t, 0.6); m.pose({ aR: [100, -10], aL: [60, 20] }, 1); m.setFace('joy'); B.tp[0].on(m, lt < c.w('recibe') ? 2000000 : 2000001); hTP.at(c.t, m.root.position.toArray(), 1); } });
  // 29 ...is stolen from a kid like Mikel
  shot({ line: L(205, 211), set: S.U, sfx: [['fall', 'robado', 0.6]], cam: frame(C.uKids[1].x, C.uKids[1].z, { size: 'medium', h: 0.95, facing: C.uKids[1].ry, side: 8 }),
    act: (lt, c) => { kidsU(c, 0); const k = C.uKids[1]; k.av.setFace(lt > c.w('robado') ? 'cry' : 'sad'); B.u[0].on(k.av, lt < c.w('robado') + 0.4 ? 1 : 0); const dt = lt - c.w('robado') + 0.2; if (dt > 0) { const p = k.av.root.position; stealH.at(dt * 1.5, [p.x + Math.sin(k.ry) * 0.6, p.y + 1 + dt * 5, p.z + Math.cos(k.ry) * 0.6], 1.3); } } });
  // 30 Mikel slowly walks to the machine
  shot({ line: L(212, 218), set: S.U, cam: follow(lt => [lerp(-2, 9, remap(lt, 0, 2)), 0, lerp(8, 0, remap(lt, 0, 2))], [-3, 5, 11], { lookY: 4, fov: 55, blur: 0.2 }),
    act: (lt, c) => { const k = remap(lt, 0, 2); C.uMik.reset().place(lerp(-2, 9, k), lerp(8, 0, k), 2.2).walk(c.t, 0.5).setFace('determined'); kidsU(c, 0); } });
  // 31 and then he sees it
  shot({ line: L(219, 222), set: S.U, sfx: [['tick', 've', 0.8]], cam: frame(10.5, 0.4, { size: 'face', h: 0.95, facing: PI - 0.5, side: 0 }),
    act: (lt, c) => { C.uMik.reset().place(10.5, 0.4, PI - 0.5).setFace(lt > c.w('ve') ? 'wow' : 'gasp'); } });
  // 32 a huge red switch
  shot({ line: L(223, 226), set: S.U, sfx: [['ding', 'rojo', 0.6]], cam: { pos: [10, 6.5, 2.5], look: [13, 6, -4], fov: 50, blur: 0.4, push: 0.12 },
    act: (lt, c) => { ball.material.color.setScalar(1).multiply(new THREE.Color('#ff2a2a')).multiplyScalar(1.2 + Math.sin(c.t * 8) * 0.4); } });
  // 33 if he flips it...
  shot({ line: L(227, 229), set: S.U, cam: { pos: [9, 4.5, 4], look: [13, 5.5, -4], fov: 46, blur: 0.5, push: 0.15 },
    act: (lt, c) => { ball.material.color.set('#ff2a2a').multiplyScalar(1.2 + Math.sin(c.t * 10) * 0.5); C.uMik.reset().place(11.2, -1.0, PI - 0.5).pose('reach').setFace('determined'); } });
  // 34 every popular kid in town would fall from the sky
  shot({ line: L(230, 238), set: S.TP, sfx: [['fall', 'caerán', 0.8], ['whoosh', 'cielo', 0.6]], cam: { pos: [0, 4, 30], look: [0, 22, 0], fov: 60, blur: 0, push: 0 },
    act: (lt, c) => { const tf = c.w('caerán'); [C.tpMia, ...C.tpPop].forEach((a, i) => { const dt = Math.max(0, lt - tf - i * 0.08); const y = 26 + (i % 3) * 4 - dt * dt * 14; a.reset().place((i - 2) * 6, -2 - (i % 2) * 4, (i - 2) * 0.3, y); if (dt > 0) { a.pose({ aL: [170, 40], aR: [170, 40], lL: 30, lR: -30 }).setFace('scream'); a.root.rotation.z = dt * (i % 2 ? 3 : -3); } else float(a, c.t); B.tp[i].on(a, dt > 0 ? 0 : [2000001, 5802, 3550, 942, 1210][i]); }); } });
  // 35 Mikel puts his hand on the switch
  shot({ line: L(239, 245), set: S.U, sfx: [['tick', 'mano', 0.8]], cam: { pos: [8.6, 6.8, 2.4], look: [12.6, 6.2, -3.4], fov: 46, blur: 0.5, push: 0.08 },
    act: (lt, c) => { ball.material.color.set('#ff2a2a').multiplyScalar(1.2 + Math.sin(c.t * 10) * 0.5); const m = C.uMik.reset().place(11.6, -1.4, PI - 0.5).setFace('determined'); const k = E.inOut(remap(lt, 0.2, c.w('mano') + 0.3)); m.pose({ aR: [lerp(20, 128, k), -12] }, 1); } });
  // 36 should he do it?
  shot({ line: L(246, 247), set: S.U, sfx: [['boing', 'hacerlo', 0.3]], light: 'under', cam: { ...frame(11.6, -1.4, { size: 'close', h: 0.95, facing: PI - 0.5, side: 25 }), push: 0.1 },
    act: (lt, c) => { const m = C.uMik.reset().place(11.6, -1.4, PI - 0.5).setFace('determined').pose({ aR: [128, -12] }); } });
  // 37 tell me in the comments
  shot({ line: L(248, 251), set: S.U, cam: { pos: [0, 8, 26], look: [8, 5, -4], fov: 55, blur: 0.1, push: -0.05 },
    act: (lt, c) => { ball.material.color.set('#ff2a2a').multiplyScalar(1.2 + Math.sin(c.t * 10) * 0.5); C.uMik.reset().place(11.6, -1.4, PI - 0.5).setFace('determined').pose({ aR: [128, -12] }); kidsU(c, 0, 0.5); } });

  function kidsU(c, nb = 0, up = 0) { C.uKids.forEach(({ av, x, z, ry }, i) => { av.reset().place(x, z, ry, -0.25).setFace(i % 4 ? 'sad' : 'cry').idle(c.t + i, 0.6); av.head.rotation.x = -0.7 * up; av.hip.rotation.x = 0.1; if (i < nb && i < B.u.length) B.u[i].on(av, 0, 0.8); }); }
}
start(build);
