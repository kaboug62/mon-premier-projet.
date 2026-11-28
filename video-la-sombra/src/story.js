// "La sombra": En esta ciudad, tu sombra sale a trabajar de noche en tu lugar.
// Day town = bright pastel with blue sky; night = streets, bakery, park and the bedroom.
import * as THREE from 'three';
import { shot, start, frame } from './core.js';
import { makeAvatar, FACES } from './avatar.js';
import { SETS, room, TEX, floor, counter, shelf, tree, bush, lampPost, windowPane, table, chair, rug } from './sets.js';
import { makePuff, makeEmote } from './fx.js';
import { TOWN, skyDome, hills, drone, handheld, follow, glow, box, at, grp, sign, mat, clamp, remap, lerp, E } from './town.js';

Object.assign(FACES, {
  shadow: ['round', 'none', 'grin'], shadowSay: ['round', 'none', 'open'], shadowTired: ['half', 'none', 'wavy'],
  shadowSmug: ['half', 'none', 'grin'], shadowWave: ['arc', 'none', 'grin'],
});
const PI = Math.PI;

// ───────── cast factories (one avatar per set, identical options)
const NARR = { seed: 11, skin: 'light', hair: 'messy', hairColor: '#4a2c17', top: 'hoodie', topColor: '#3b6fe0', sleeves: 'long', bottom: 'jeans', bottomColor: '#2f4f8a', shoe: '#f4f4f4', sole: '#d9d9d9', face: 'calm' };
const SHAD = { ...NARR, skin: '#15151b', hairColor: '#0d0d12', topColor: '#17171d', bottomColor: '#131318', shoe: '#17171d', sole: '#17171d', face: 'shadow' };
const noCast = av => { av.root.traverse(o => { if (o.isMesh) o.castShadow = false; }); return av; };
function narr(set, o = {}) { const av = makeAvatar({ ...NARR, ...(o.bag ? { backpack: '#f2b01e' } : {}) }); set.group.add(av.root); return o.noShadow ? noCast(av) : av; }
function shad(set, o = {}) { const av = makeAvatar({ ...SHAD, ...(o.bag ? { backpack: '#f2b01e' } : {}), seed: o.seed || 11, height: o.h || 1, hair: o.hair || SHAD.hair }); set.group.add(av.root); return noCast(av); }
const kid = (set, o) => { const av = makeAvatar(o); set.group.add(av.root); return av; };
const KIDS = [
  { seed: 3, skin: 'tan', hair: 'ponytail', hairColor: '#2b1b14', top: 'tee', topColor: '#ff6f91', bottom: 'skirt', bottomColor: '#7b3fc4', face: 'smile', height: 0.95 },
  { seed: 5, skin: 'brown', hair: 'curly', hairColor: '#1a120c', top: 'stripes', topColor: '#ffd23f', stripe: '#2f7de1', bottom: 'jeans', face: 'smile' },
  { seed: 7, skin: 'fair', hair: 'bob', hairColor: '#d9a441', top: 'sweater', topColor: '#2e9e59', bottom: 'joggers', bottomColor: '#3b3d44', glasses: true, face: 'smile', height: 0.95 },
];
const TEACH = { seed: 9, skin: 'fair', hair: 'buns', hairColor: '#7a4a2a', top: 'cardigan', topColor: '#e8734f', inner: '#fff3d6', bottom: 'skirt', bottomColor: '#3b3d44', glasses: '#7a2a2a', face: 'smile', height: 1.15 };
const ADULTS = [
  { seed: 21, skin: 'tan', hair: 'short', hairColor: '#2b1b14', top: 'shirt', topColor: '#bfe3ff', bottom: 'slacks', bottomColor: '#3b4a6b', face: 'happy', height: 1.2 },
  { seed: 23, skin: 'light', hair: 'long', hairColor: '#a0522d', top: 'dress', topColor: '#ffb3c7', bottom: 'skirt', bottomColor: '#ffb3c7', face: 'happy', height: 1.15 },
  { seed: 25, skin: 'deep', hair: 'buzz', hairColor: '#111', top: 'vest', topColor: '#f2b01e', bottom: 'jeans', face: 'laugh', height: 1.2 },
];

// ───────── props
const broom = () => grp(at(box(0.18, 6, 0.18, '#a0703a'), 0, 0, 0), at(box(1.6, 1.0, 0.4, '#e0b84a'), 0, -3.3, 0));
const hammer = () => grp(at(box(0.18, 2.2, 0.18, '#a0703a'), 0, -0.6, 0), at(box(1.0, 0.45, 0.45, '#8a8e96'), 0, -1.7, 0));
const loaf = (c = '#d08a3c') => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 1.1, 6, 12), mat(c)); m.rotation.z = PI / 2; m.castShadow = true; return grp(m); };
const mug = () => grp(at(box(0.5, 0.6, 0.5, '#ffffff', 0.08), 0, 0, 0), at(box(0.12, 0.35, 0.3, '#ffffff'), 0.32, 0, 0));
const apron = () => at(box(1.9, 1.7, 0.08, '#ffffff'), 0, -0.1, 0.56);
const held = (av, prop, hand = 'R', rx = 0, rz = 0) => { const h = hand === 'R' ? av.handR : av.handL; h.add(prop); prop.rotation.set(rx, 0, rz); return prop; };

// ───────── sets
function streetDay() {
  const s = SETS.street({ shops: [['PANADERÍA', '#f8c5c7', '#e84b6a'], ['JUGUETES', '#bfe3ff', '#2f7de1'], ['CAFÉ', '#fff0b8', '#e8632b'], ['LIBROS', '#d6f2c4', '#2e9e59'], ['FLORES', '#e4d0ff', '#7b3fc4']] });
  // café terrace in front of the CAFÉ (x 0): two tables with umbrellas
  s.group.children.filter(o => Math.abs(o.position.z - 7.6) < 0.01 || Math.abs(o.position.z - 8) < 0.01).forEach(o => s.group.remove(o));
  for (const x of [-6, 6]) { s.group.add(at(table(3.4, 3.4, '#ffffff', 2.6), x, 0, 3), at(chair('#e8632b', 1.4), x - 2.2, 0, 3, PI / 2), at(chair('#3fb6e8', 1.4), x + 2.2, 0, 3, -PI / 2)); const u = grp(at(box(0.18, 7, 0.18, '#ddd'), 0, 3.5, 0)); const top = new THREE.Mesh(new THREE.ConeGeometry(3.2, 1.1, 10), mat(x < 0 ? '#ff6f91' : '#3fb6e8')); top.position.y = 7.2; u.add(top); s.group.add(at(u, x, 0, 3)); }
  return s;
}
function bakery() {
  const g = room({ floorTex: TEX.checker('#fff6e8', '#e9b98a'), tile: 3, wallColor: '#e9b48a', trim: '#b9783f', w: 34, d: 24, lights: 0, ceiling: '#3a2a20' });
  g.add(at(counter(10, '#f4efe6', '#b9783f'), 0, 0, -0.5));
  for (let i = 0; i < 5; i++) g.add(at(loaf(), -3.6 + i * 1.8, 3.6, -0.5));
  const oven = grp(at(box(7, 7, 3, '#8a8e96', 0.2), 0, 3.5, 0), at(box(5, 2.6, 0.2, glow('#ff8a2a', 2.2)), 0, 3.4, 1.55), at(box(7.4, 0.5, 3.4, '#5c6068'), 0, 7.2, 0));
  g.add(at(oven, -10, 0, -4), at(shelf(8, '#b9783f', 4), 10, 0, -5), at(windowPane(5, 4, '#1a2340'), 3, 7.4, -5.85));
  g.add(at(sign('PANADERÍA', 9, 1.6, { bg: '#fff3d6', fg: '#b9442a', border: '#b9442a' }), 0, 10.4, -5.85));
  const L = new THREE.PointLight('#ffd2a0', 320, 36, 2); L.position.set(0, 11, 4); const L2 = new THREE.PointLight('#ff9a4a', 160, 18, 2); L2.position.set(-10, 4, -1);
  g.add(L, L2, at(new THREE.Mesh(new THREE.SphereGeometry(0.7, 16, 12), glow('#fff2d0', 2)), 0, 11.5, 4));
  return { group: g, light: 'roomNight' };
}
function parkNight() {
  const g = grp(skyDome('night'), hills('#1d3320', -120), at(floor(240, 160, TEX.grass('#2b4a26'), 6), 0, -0.02, -20));
  for (let i = 0; i < 8; i++) g.add(at(tree(9 + (i % 3) * 2, '#24452a'), (i - 3.5) * 13, 0, -16 - (i % 2) * 8));
  const frameA = x => grp(at(box(0.4, 9, 0.4, '#d9466a'), x, 4.3, -1.6, 0), at(box(0.4, 9, 0.4, '#d9466a'), x, 4.3, 1.6));
  const sw = grp(frameA(-6), frameA(6), at(box(12.6, 0.45, 0.45, '#d9466a'), 0, 8.8, 0));
  const seats = []; for (const x of [-2.6, 2.6]) { const s = grp(at(box(0.08, 5.6, 0.08, '#c9ccd2'), -0.9, -2.8, 0), at(box(0.08, 5.6, 0.08, '#c9ccd2'), 0.9, -2.8, 0), at(box(2.2, 0.25, 1.2, '#f2b01e'), 0, -5.6, 0)); s.position.set(x, 8.8, 0); sw.add(s); seats.push(s); }
  g.add(at(sw, 0, 0, -2), at(lampPost(10), 10, 0, 3), at(bush('#24452a'), -10, 0, 2));
  const L = new THREE.PointLight('#ffd9a0', 260, 30, 2); L.position.set(10, 10.2, 3); g.add(L);
  return { group: g, light: 'townNight', seats };
}

let S = {};
async function build() {
  S.day = streetDay(); S.night = TOWN.street({ time: 'night', lit: 0.25 }); S.sunrise = TOWN.street({ time: 'sunset', lit: 0.1, lamps: false });
  S.room = TOWN.roomNight({ bed: '#4f8fe8', shelf: true, wall: '#3e4f8f', rug: '#d9b33a' });
  S.morning = SETS.bedroom({ wall: '#cfe0ff', bed: '#4f8fe8', poster: 'SUEÑA\nGRANDE' });
  S.bakery = bakery(); S.park = parkNight();
  S.school = SETS.schoolFront({ name: 'ESCUELA LA LUNA' });
  S.hall = SETS.hallway({ door: 'SALÓN 4', banner: '¡HOLA!', bannerBg: '#ffcf3f', poster: 'LEER ES\nGENIAL', locker: '#3fb6e8' });
  S.class = SETS.classroom({ board: ['', ''] });
  const bA = sign(['7 × 8 = ?'], 13, 5, { bg: '#fbfbf8', fg: '#2d5fd0', weight: 800 }), bB = sign(['7 × 8 = 56'], 13, 5, { bg: '#fbfbf8', fg: '#2e9e59', weight: 800 });
  S.class.group.add(at(bA, 0, 6.6, -5.8), at(bB, 0, 6.6, -5.79)); S.class.boardA = bA; S.class.boardB = bB;

  // cast
  const C = {};
  C.dN = narr(S.day); C.dS = shad(S.day); C.dA = ADULTS.map(o => kid(S.day, o)); C.dNbag = narr(S.day, { bag: true, noShadow: true });
  C.nS = [shad(S.night, { seed: 31 }), shad(S.night, { seed: 33, h: 1.2, hair: 'short' }), shad(S.night, { seed: 35, h: 0.9, hair: 'ponytail' })]; held(C.nS[0], broom(), 'R', 0.35, 0);
  C.nN = narr(S.night); C.nSh = shad(S.night);
  C.sS = [shad(S.sunrise, { seed: 41, h: 1.2, hair: 'short' }), shad(S.sunrise, { seed: 43 }), shad(S.sunrise, { seed: 45, h: 0.9, hair: 'ponytail' })];
  C.rN = narr(S.room); C.rS = shad(S.room);
  C.mN = narr(S.morning, { noShadow: true }); C.mS = shad(S.morning); C.mN2 = narr(S.morning);
  C.bS = [shad(S.bakery, { seed: 51, h: 1.2, hair: 'short' }), shad(S.bakery, { seed: 53, hair: 'long' })]; C.bN = narr(S.bakery); C.bN.torso.add(apron());
  held(C.bS[0], loaf('#b8742c'), 'R', PI / 2, 0);
  C.pS = shad(S.park, { seed: 61, h: 1.15, hair: 'short' }); held(C.pS, hammer(), 'R', 0.2, 0);
  C.sN = narr(S.school, { bag: true, noShadow: true }); C.sSh = shad(S.school, { bag: true }); C.sK = KIDS.map(o => kid(S.school, { ...o, backpack: ['#e84b6a', '#2e9e59', '#7b3fc4'][o.seed % 3] }));
  C.hN = narr(S.hall, { bag: true, noShadow: true });
  C.cS = shad(S.class, { bag: true }); C.cK = KIDS.map(o => kid(S.class, o)); C.cT = kid(S.class, TEACH);
  const puffS = makePuff(S.day.group, 5), qN = makeEmote(S.morning.group, '?', '#2f7de1'), exN = makeEmote(S.hall.group, '!', '#ff3b30'), hearts = makeEmote(S.night.group, '♥', '#ff3b6b');

  // helpers
  const sleepInBed = (av, x = -9, z = -0.4, y = 2.75) => { av.reset().place(x, z, 0, y); av.root.rotation.x = -PI / 2; av.setFace('sleepy'); };
  const classSeat = i => S.class.seats[i];
  const kidsSeated = (c, faces = ['smile', 'smile', 'smile'], pose = null) => { [0, 2, 3].forEach((si, k) => { const [x, z] = classSeat(si); const a = C.cK[k].reset().place(x, z, PI).sit(1.5).setFace(faces[k]).idle(c.t); if (pose) a.pose(pose, 1); }); const [sx, sz] = classSeat(1); return C.cS.reset().place(sx, sz, PI).sit(1.5).idle(c.t); };

  // ═════════ SHOTS ═════════
  // 1 hook: bright pastel town from the air
  shot({ line: 'En esta ciudad,', set: S.day, cam: drone([0, 2, 0], { h: 34, back: 48, drift: [5, -2, -6] }),
    act: (lt, c) => { C.dA.forEach((a, i) => a.reset().place(-14 + i * 12 + lt * 1.4, 4 + (i % 2) * 2, PI / 2).walk(c.t + i)); } });
  // 2 a shadow going to work at night, carrying a broom
  shot({ line: 'tu sombra sale a trabajar de noche en tu lugar.', set: S.night, sfx: [['whoosh', 0, 0.6]],
    cam: follow(lt => [0 + lt * 3.2, 0, 4.4], [3, 3.2, 10], { lookY: 3.4 }),
    act: (lt, c) => { C.nS[0].reset().place(0 + lt * 3.2, 4.4, PI / 2).walk(c.t, 0.9).setFace('shadow'); C.nS[0].armR.rotation.x = -0.6; } });
  // 3 everyone sleeps
  shot({ line: 'Cuando todos se duermen,', set: S.room, cam: { pos: [-5.5, 7.5, 3.5], look: [-9, 2.6, -2.4], fov: 55, blur: 0.5 },
    act: (lt, c) => { sleepInBed(C.rN); } });
  // 4 the shadow peels off and rises out of the floor
  shot({ line: 'las sombras se despegan de sus dueños,', set: S.room, sfx: [['rise', 'despegan', 0.7]], cam: frame(-5, 2, { size: 'full', side: 22 }),
    act: (lt, c) => { sleepInBed(C.rN); const k = E.out(remap(lt, c.w('despegan'), c.w('despegan') + 0.9)); C.rS.reset().place(-5, 2, -0.4, lerp(-5.4, 0, k)).setFace('shadow').idle(c.t); } });
  // 5 out of the window
  shot({ line: 'salen por la ventana', set: S.room, cam: { pos: [2, 5.5, 9], look: [6, 6, -5], fov: 55, blur: 0.3 },
    act: (lt, c) => { const k = remap(lt, 0.15, c.d); C.rS.reset().place(6, lerp(-3, -6.2, k), PI, lerp(0, 4.6, E.out(k))).pose('reach').setFace('shadow'); } });
  // 6 bake bread
  shot({ line: 'y van a hornear pan,', set: S.bakery, cam: { pos: [-3, 9, 9], look: [-1.5, 4.2, -3.4], fov: 55, blur: 0.3 },
    act: (lt, c) => { C.bS[1].reset().place(0, -3.4, 0).pose('carry').setFace('shadow').talk(c.t, 0.5); C.bS[0].reset().place(-6.5, -2, 0.5).walk(c.t, 0.4).setFace('shadowWave'); } });
  // 7 sweep the streets
  shot({ line: 'a barrer las calles', set: S.night, cam: frame(6, 4.4, { size: 'full', side: -20 }),
    act: (lt, c) => { C.nS[0].reset().place(6, 4.4, 0.5).setFace('shadow').idle(c.t); C.nS[0].armR.rotation.x = -0.5 - Math.sin(c.t * 9) * 0.35; C.nS[0].hip.rotation.y = Math.sin(c.t * 9) * 0.25; } });
  // 8 fix the park swings
  shot({ line: 'y a arreglar los columpios del parque.', set: S.park, cam: { pos: [7, 6, 14], look: [0, 5, -2], fov: 55, blur: 0.15 },
    act: (lt, c) => { S.park.seats.forEach((s, i) => s.rotation.x = Math.sin(c.t * 2 + i) * 0.25); C.pS.reset().place(-1.4, 0, 0.4).setFace('shadow'); C.pS.armR.rotation.x = -2.4 + Math.abs(Math.sin(c.t * 8)) * 1.1; } });
  // 9 sunrise
  shot({ line: 'Antes de que salga el sol,', set: S.sunrise, cam: drone([0, 3, 2], { h: 30, back: 44, drift: [-6, 2, -4] }),
    act: (lt, c) => { C.sS.forEach((a, i) => a.reset().place(8 - i * 5 - lt * 3, 4.2 + i * 0.6, -PI / 2).run(c.t + i)); } });
  // 10 each shadow walks home
  shot({ line: 'cada sombra vuelve a casa', set: S.sunrise, cam: follow(lt => [4 - lt * 3.4, 0, 4.4], [-4, 3, 11], { lookY: 3.6 }),
    act: (lt, c) => { C.sS.forEach((a, i) => a.reset().place(4 - lt * 3.4 + i * 3.2, 4.4 - i * 1.4, -PI / 2).walk(c.t + i).setFace(i ? 'shadow' : 'shadowTired')); } });
  // 11 and sticks back onto its owner's feet
  shot({ line: 'y se pega otra vez a los pies de su dueño.', set: S.morning, sfx: [['pop', 'pies', 0.7]], cam: frame(2, 3, { size: 'full', side: 16 }),
    act: (lt, c) => { C.mN2.reset().place(2, 3, 0).setFace('sleepy').idle(c.t); const k = E.in(remap(lt, c.w('pies') - 0.3, c.w('pies') + 0.15)); C.mS.reset().place(2, lerp(1.2, 3, k), 0, -k * 5.3).setFace('shadowWave'); } });
  // 12 nobody ever works
  shot({ line: 'Por eso aquí nadie trabaja nunca.', set: S.day, cam: frame(-6, 3, { size: 'wide', side: 4 }),
    act: (lt, c) => { [0, 1].forEach(i => C.dA[i].reset().place(-6 + (i ? 2.2 : -2.2), 3 + (i ? 0 : 0.6), i ? -0.5 : 0.5).sit(1.4).setFace('happy').idle(c.t)); C.dA[2].reset().place(4, 3, 0).pose('shrug').setFace('laugh').idle(c.t); } });
  // 13 adults drink coffee all day
  shot({ line: 'Los adultos pasan el día tomando café,', set: S.day, cam: { pos: [-6, 7, 17], look: [-6, 4.6, 3], fov: 50, blur: 0.3 },
    act: (lt, c) => { const m = C.dA.map(() => 0); C.dA[0].reset().place(-8.2, 3.6, 0.5).sit(1.4).setFace('happy').idle(c.t); C.dA[0].armR.rotation.x = -1.2 - Math.max(0, Math.sin(c.t * 2)) * 0.6; C.dA[1].reset().place(-3.8, 3.6, -0.5).sit(1.4).setFace(lt > c.d / 2 ? 'laugh' : 'happy').talk(c.t); } });
  // 14 kids just go to school
  shot({ line: 'y los niños solo vamos a la escuela.', set: S.school, cam: frame(0, 4, { size: 'wide', side: -8 }),
    act: (lt, c) => { C.sK.forEach((a, i) => a.reset().place(-10 + i * 4 + lt * 2, 3 + i, PI * 0.9).walk(c.t + i)); C.sN.reset().place(3 + lt * 1.5, 5, PI * 0.85).walk(c.t).setFace('calm'); C.sSh.root.visible = false; } });
  // 15 narrator close (home base)
  shot({ line: 'Pero mi sombra', set: S.day, cam: frame(-14, 3.2, { size: 'close', side: 14 }),
    act: (lt, c) => { C.dN.reset().place(-14, 3.2, 0.2).setFace('uneasy').idle(c.t); } });
  // 16 the shadow standing behind him, head tilted
  shot({ line: 'siempre fue un poco rara.', set: S.day, cam: frame(-14, 3.2, { size: 'full', side: 18 }),
    act: (lt, c) => { C.dN.reset().place(-14, 3.2, 0).setFace('calm').idle(c.t); C.dS.reset().place(-15.2, 1.4, 0.15).pose({ head: [0, 0, 18] }).setFace('shadowSmug').idle(c.t); } });
  // 17 came home late (running in daylight)
  shot({ line: 'Volvía tarde,', set: S.day, cam: handheld(follow(lt => [-14 + lt * 9, 0, 4], [2, 3, 11], { lookY: 3.4 }), 1.2),
    act: (lt, c) => { C.dS.reset().place(-14 + lt * 9, 4, PI / 2).run(c.t).setFace('shadowSay'); C.dA[2].reset().place(-6, 1.2, 0.3).setFace('shock'); } });
  // 18 smelled of burnt bread (smoke puffs)
  shot({ line: 'olía a pan quemado', set: S.day, sfx: [['pop', 'quemado', 0.5]], cam: frame(-14, 3.2, { size: 'close', side: -10 }),
    act: (lt, c) => { C.dS.reset().place(-14, 3.2, 0).setFace('shadowWave').idle(c.t); C.dS.root.position.y = 0; puffS.at(((lt - 0.1) % 0.6), [-13.3, 5.6, 3.6]); } });
  // 19 and sometimes waved first
  shot({ line: 'y a veces saludaba', set: S.day, cam: frame(-14.6, 3.2, { size: 'full', side: 6 }),
    act: (lt, c) => { C.dN.reset().place(-13.2, 3.2, 0).setFace('calm').idle(c.t); C.dS.reset().place(-16, 3.2, 0).pose(lt > c.w('saludaba') ? 'wave' : 'idle').setFace('shadowWave').idle(c.t); if (lt > c.w('saludaba')) C.dS.armR.rotation.z += Math.sin(c.t * 12) * 0.3; } });
  // 20 before I raised my hand
  shot({ line: 'antes de que yo levantara la mano.', set: S.day, cam: frame(-13.2, 3.2, { size: 'close', side: 18 }),
    act: (lt, c) => { const up = lt > c.w('levantara'); C.dN.reset().place(-13.2, 3.2, 0).pose(up ? 'wave' : 'idle').setFace(up ? 'gasp' : 'calm').idle(c.t); } });
  // 21 one Monday I woke up
  shot({ line: 'Un lunes me desperté', set: S.morning, cam: { pos: [-2, 8, 8], look: [-8, 2.6, -1.6], fov: 55, blur: 0.4 },
    act: (lt, c) => { const k = E.out(remap(lt, c.w('desperté'), c.w('desperté') + 0.5)); C.mN.reset().place(-8, 0.4, 0, 2.75); C.mN.root.rotation.x = -PI / 2 * (1 - k); C.mN.setFace(k > 0.3 ? 'calm' : 'sleepy'); } });
  // 22 and looked at the floor (sunlight, bed casts a shadow, he does not)
  shot({ line: 'y miré al suelo.', set: S.morning, cam: { pos: [2.5, 3.2, 9], look: [-1.5, 1, 3], fov: 50, blur: 0.2, push: 0.05 },
    act: (lt, c) => { C.mN.reset().place(-1.5, 3, 0.5).pose({ head: [28, 0, 0] }).setFace('calm').idle(c.t, 0.4); } });
  // 23 nothing. (hold)
  shot({ line: 'No había nada. //', set: S.morning, sfx: [['thud', 'nada', 0.8]], cam: frame(-1.5, 3, { size: 'face', side: -8, push: 0.1 }),
    act: (lt, c) => { C.mN.reset().place(-1.5, 3, 0.1).setFace(lt > c.w('nada') ? 'gasp' : 'uneasy'); qN.at(lt - c.w('nada') - 0.2, C.mN, 2); } });
  // 24 my shadow had not come back
  shot({ line: 'Mi sombra no había vuelto.', set: S.morning, cam: frame(-1.5, 3, { size: 'wide', side: 16 }),
    act: (lt, c) => { C.mN.reset().place(-1.5, 3, 0).pose('slump').setFace('sad').idle(c.t); } });
  // 25 ran to school without breakfast
  shot({ line: 'Corrí a la escuela sin desayunar,', set: S.day, sfx: [['whoosh', 0, 0.7]], cam: handheld(follow(lt => [-14 + lt * 10, 0, 5], [-3, 3.2, 11], { lookY: 3.6 }), 1),
    act: (lt, c) => { C.dNbag.reset().place(-14 + lt * 10, 5, PI / 2).run(c.t, 1.1).setFace('worried'); } });
  // 26 opened the classroom door (from behind him)
  shot({ line: 'y cuando abrí la puerta del salón,', set: S.hall, cam: frame(2.7, -2.8, { size: 'full', side: 8, dist: 0.9 }),
    act: (lt, c) => { C.hN.reset().place(2.7, -2.8, PI).pose(lt > c.w('abrí') ? 'reach' : 'idle').idle(c.t); } });
  // 27 I froze
  shot({ line: 'me quedé congelado.', set: S.hall, sfx: [['pop', 'congelado', 0.7]], cam: frame(2.7, -1.5, { size: 'face', side: 10, push: 0.12 }),
    act: (lt, c) => { C.hN.reset().place(2.7, -1.5, 0).setFace('gasp'); exN.at(lt - c.w('congelado'), C.hN, 1.4); } });
  // 28 someone was sitting in my chair
  shot({ line: 'Alguien estaba sentado en mi silla.', set: S.class, cam: { pos: [-3, 6.6, 2], look: [-3, 3.4, 10.6], fov: 55, blur: 0.35 },
    act: (lt, c) => { kidsSeated(c).setFace('shadow'); } });
  // 29 my backpack
  shot({ line: 'Tenía mi mochila,', set: S.class, cam: { pos: [-5.6, 4.2, 13.4], look: [-3, 3.6, 10.2], fov: 50, blur: 0.6 },
    act: (lt, c) => { kidsSeated(c).setFace('shadow'); } });
  // 30 my hair
  shot({ line: 'mi peinado', set: S.class, cam: { pos: [-1.2, 5.6, 6.2], look: [-3, 5.4, 9.9], fov: 45, blur: 0.8 },
    act: (lt, c) => { kidsSeated(c).setFace('shadowSmug'); } });
  // 31 and my face
  shot({ line: 'y mi cara,', set: S.class, cam: { pos: [-3, 5.2, 6.4], look: [-3, 4.9, 9.9], fov: 50, blur: 0.9, push: 0.1 },
    act: (lt, c) => { kidsSeated(c).setFace('shadow'); } });
  // 32 but it was completely black (hold)
  shot({ line: 'pero era completamente negro. //', set: S.class, sfx: [['thud', 'negro', 0.8]], cam: { pos: [-3, 5, 4.2], look: [-3, 3.8, 10], fov: 55, blur: 0.5, push: 0.06 },
    act: (lt, c) => { kidsSeated(c, ['shock', 'smile', 'shock']).setFace(lt > c.w('negro') ? 'shadowSmug' : 'shadow'); } });
  // 33 the teacher asked
  shot({ line: 'La maestra le preguntó', set: S.class, cam: frame(-6, -2.4, { size: 'medium', h: 1.15, side: 18 }),
    act: (lt, c) => { S.class.boardB.visible = false; C.cT.reset().place(-6, -2.4, 0.3).pose('point').setFace('say').talk(c.t); } });
  // 34 insert: 7 x 8
  shot({ line: 'cuánto es siete por ocho,', set: S.class, cam: { pos: [0, 6.6, 21], look: [0, 6.6, -5.8], fov: 46, blur: 0, push: 0.12 },
    act: (lt, c) => { S.class.boardB.visible = false; } });
  // 35 it answered without thinking
  shot({ line: 'y contestó sin pensar.', set: S.class, sfx: [['ding', 'pensar', 0.6]], cam: { pos: [-1.5, 5.6, 5.8], look: [-3, 4.6, 9.9], fov: 52, blur: 0.6 },
    act: (lt, c) => { S.class.boardB.visible = lt > c.w('pensar'); kidsSeated(c).setFace('shadowSay').talk(c.t); } });
  // 36 everybody clapped
  shot({ line: 'Todos aplaudieron.', set: S.class, cam: { pos: [15, 9, 4], look: [0, 4, 11], fov: 55, blur: 0.15 },
    act: (lt, c) => { kidsSeated(c, ['joy', 'laugh', 'joy'], 'cheer').setFace('shadowWave').pose('cheer'); C.cT.reset().place(6, -2, -0.4).pose('cheer').setFace('happy'); } });
  // 37 nobody looked at me
  shot({ line: 'A mí nadie me miró.', set: S.hall, sfx: [['sad', 'miró', 0.7]], cam: frame(2.7, -2, { size: 'wide', side: -6, blur: 0 }),
    act: (lt, c) => { C.hN.reset().place(2.7, -2, 0).pose('slump').setFace('sad').idle(c.t); } });
  // 38 that night I did not sleep
  shot({ line: 'Esa noche no dormí.', set: S.room, cam: frame(-7, 2, { size: 'medium', side: -18, y: -1 }),
    act: (lt, c) => { C.rN.reset().place(-7, 2.2, 0.4).sit(1.6).setFace('uneasy').idle(c.t); } });
  // 39 waited by the window
  shot({ line: 'Esperé junto a la ventana,', set: S.room, cam: frame(4, -3, { size: 'full', side: 28 }),
    act: (lt, c) => { C.rN.reset().place(4, -3.4, -0.5).setFace('uneasy').idle(c.t).lookAt(6, -6); } });
  // 40 when my shadow finally came back
  shot({ line: 'y cuando mi sombra por fin volvió,', set: S.room, sfx: [['whoosh', 'volvió', 0.6]], cam: { pos: [1, 5.5, 9], look: [5.5, 5, -5], fov: 55, blur: 0.3 },
    act: (lt, c) => { const k = E.out(remap(lt, c.w('volvió') - 0.4, c.w('volvió') + 0.3)); C.rS.reset().place(6.5, lerp(-6.2, -2.6, k), 0, lerp(4.6, 0, k)).setFace('shadowTired').pose(k < 1 ? 'reach' : 'idle'); C.rN.reset().place(1.8, -2.4, 0.9).setFace(k > 0.5 ? 'gasp' : 'uneasy'); } });
  // 41 I asked why it had done it
  shot({ line: 'le pregunté por qué lo había hecho.', set: S.room, cam: frame(1.8, -2.4, { size: 'close', side: -16 }),
    act: (lt, c) => { C.rN.reset().place(1.8, -2.4, 0.5).pose('open').setFace('say').talk(c.t); } });
  // 42 it said
  shot({ line: 'Me dijo:', set: S.room, cam: frame(6.5, -2.6, { size: 'close', side: 18 }),
    act: (lt, c) => { C.rS.reset().place(6.5, -2.6, -0.4).setFace('shadowSay').talk(c.t); } });
  // 43 you never want to go to school
  shot({ line: '«Tú nunca quieres ir a la escuela,', set: S.room, cam: frame(6.5, -2.6, { size: 'medium', side: -12 }),
    act: (lt, c) => { C.rS.reset().place(6.5, -2.6, -0.5).pose('point').setFace('shadowSay').talk(c.t); } });
  // 44 and I am tired of working
  shot({ line: 'y yo ya estoy cansada de trabajar.»', set: S.room, cam: frame(6.5, -2.6, { size: 'close', side: 8, push: 0.09 }),
    act: (lt, c) => { C.rS.reset().place(6.5, -2.6, -0.2).pose('slump').setFace(lt > c.w('cansada') ? 'shadowTired' : 'shadowSay').talk(c.t, 0.6); } });
  // 45 so we made a deal (handshake)
  shot({ line: 'Así que hicimos un trato.', set: S.room, sfx: [['pop', 'trato', 0.6]], cam: frame(4.2, -2.4, { size: 'full', side: 4 }),
    act: (lt, c) => { const sh = lt > c.w('trato'); C.rN.reset().place(2.4, -2.4, PI / 2 - 0.4).pose({ aR: [sh ? 70 : 20, -8] }).setFace(sh ? 'joy' : 'calm').idle(c.t); C.rS.reset().place(6, -2.4, -PI / 2 + 0.4).pose({ aR: [sh ? 70 : 20, -8] }).setFace(sh ? 'shadowWave' : 'shadow').idle(c.t); } });
  // 46 now she goes to school by day
  shot({ line: 'Ahora ella va a la escuela de día,', set: S.school, cam: frame(2, 4, { size: 'full', side: -14 }),
    act: (lt, c) => { C.sN.root.visible = false; C.sSh.reset().place(2 - lt * 1.5, 4, -0.5).walk(c.t).setFace('shadowWave'); C.sK.forEach((a, i) => a.reset().place(-6 + i * 3.5, 2 + i * 0.5, PI).walk(c.t + i, 0.8)); } });
  // 47 and I go out to bake bread at night (callback)
  shot({ line: 'y yo salgo a hornear pan de noche.', set: S.bakery, sfx: [['ding', 'pan', 0.5]], cam: { pos: [2.5, 8, 6.5], look: [0, 5, -3.2], fov: 50, blur: 0.5 },
    act: (lt, c) => { C.bN.reset().place(0, -3.2, 0).pose('carry').setFace(lt > c.w('pan') ? 'winkjoy' : 'joy').talk(c.t, 0.6); C.bN.armL.rotation.x += Math.sin(c.t * 10) * 0.2; C.bN.armR.rotation.x -= Math.sin(c.t * 10) * 0.2; } });
  // 48 CTA: would you swap places with your shadow?
  shot({ line: 'Y tú, ¿cambiarías tu lugar con tu sombra?', set: S.night, cam: frame(-1, 4.4, { size: 'medium', side: 10 }),
    act: (lt, c) => { C.nN.reset().place(-2.2, 4.4, 0.15).pose('open').setFace('say').talk(c.t); C.nSh.reset().place(0.6, 3.8, -0.2).setFace('shadowSmug').idle(c.t); } });
  // 49 write it in the comments
  shot({ line: 'Escríbelo en los comentarios', set: S.night, cam: frame(-2.2, 4.4, { size: 'close', side: -12 }),
    act: (lt, c) => { C.nN.reset().place(-2.2, 4.4, 0).pose('point').setFace('joy').talk(c.t); } });
  // 50 and follow me for more stories (both wave, final hold)
  shot({ line: 'y sígueme para más historias.', set: S.night, sfx: [['pop', 'historias', 0.6]], cam: frame(-0.8, 4.4, { size: 'full', side: 0, low: 0.3 }),
    act: (lt, c) => { const w = Math.sin(c.t * 12) * 0.3; C.nN.reset().place(-2.4, 4.4, 0.15).pose('wave').setFace('winkjoy').idle(c.t); C.nN.armR.rotation.z += w; C.nSh.reset().place(0.8, 4.4, -0.15).pose('wave').setFace('shadowWave').idle(c.t); C.nSh.armR.rotation.z -= w; hearts.at(lt - c.w('historias'), C.nN, 2); } });
}
start(build);
