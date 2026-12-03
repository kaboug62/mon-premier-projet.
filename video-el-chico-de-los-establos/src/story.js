// "El chico de los establos": En este pueblo, todos nacen con un poder.
import * as THREE from 'three';
import { shot, start, frame } from './core.js';
import { makeAvatar, FACES } from './avatar.js';
import { makeSparkles, makeEmote, makePuff } from './fx.js';
import { handheld, follow, drone, box, at, grp, mat, glow, clamp, remap, lerp, E } from './town.js';
import { hearts } from './mikel.js';
import { PRE } from './util.js';
import { plaza, hall, stable, throne, crypt, riverNight, dark, tag, horse, crown, beard, cape, sword, goldEyes, zoroGear, flames, bolts, swirl, rocks, impact } from './dragon.js';

const PI = Math.PI;
const TK = ["En", "este", "pueblo,", "todos", "nacen", "con", "un", "poder:", "fuego,", "tierra,", "viento,", "electricidad…", "Y", "cuanto", "más", "poderoso", "es", "tu", "don,", "más", "te", "quiere", "tu", "familia.", "Mi", "hermano", "Rowan", "nació", "con", "el", "poder", "del", "fuego.", "Mis", "padres", "le", "dieron", "la", "mejor", "habitación,", "la", "mejor", "comida", "y", "todo", "su", "amor.", "¿Y", "yo?", "Nadie", "había", "visto", "nunca", "cuál", "era", "mi", "poder,", "así", "que", "me", "enviaron", "a", "los", "establos.", "«¿Tú?", "No", "sirves", "para", "nada.", "¡Ve", "a", "limpiar", "los", "caballos!»", "Pero", "había", "algo", "que", "ellos", "no", "sabían.", "Cuando", "me", "enfadaba,", "mis", "ojos", "se", "volvían", "dorados", "y", "todos", "los", "caballos", "del", "establo", "se", "inclinaban", "ante", "mí.", "Entonces,", "un", "día,", "un", "monstruo", "llegó", "a", "nuestro", "pueblo.", "Se", "llamaba", "Zoro.", "Llevaba", "una", "máscara", "de", "calavera", "con", "cuernos,", "tenía", "la", "piel", "de", "color", "rojo", "oscuro,", "un", "collar", "hecho", "de", "huesos", "y", "jamás", "había", "perdido", "una", "pelea.", "«¡Entregadme", "a", "la", "princesa", "o", "reduciré", "este", "pueblo", "a", "cenizas!»", "Entonces,", "el", "rey", "hizo", "un", "trato:", "habría", "una", "batalla", "en", "la", "plaza", "del", "pueblo.", "Si", "alguien", "conseguía", "derrotar", "a", "Zoro,", "él", "se", "marcharía", "para", "siempre.", "Pero", "si", "nadie", "lo", "conseguía…", "«¡La", "princesa", "será", "mía!»", "La", "princesa", "gritó", "a", "su", "padre:", "«¡Jamás", "me", "casaré", "con", "un", "luchador,", "ni", "siquiera", "con", "el", "que", "consiga", "derrotar", "a", "Zoro!»", "«Lo", "siento,", "hija", "mía.", "Debo", "sacrificarte", "para", "salvar", "este", "pueblo.»", "Pero", "el", "rey", "guardaba", "un", "secreto:", "una", "antigua", "profecía.", "Solo", "un", "hombre", "con", "el", "poder", "del", "dragón", "supremo", "podía", "salvar", "el", "pueblo,", "y", "estaba", "escondido", "en", "algún", "lugar", "de", "allí.", "Aquella", "noche,", "me", "encontré", "con", "la", "princesa", "junto", "al", "río.", "«¡Vete!", "¡Odio", "a", "los", "luchadores!»", "«No", "soy", "un", "luchador,", "princesa.", "Solo", "soy", "el", "chico", "de", "los", "establos.»", "Su", "caballo", "se", "acercó", "a", "mí", "y", "apoyó", "su", "cabeza", "en", "mi", "mano.", "Y,", "por", "un", "segundo,", "ella", "estuvo", "a", "punto", "de", "sonreír.", "Entonces", "llegó", "el", "día", "de", "la", "batalla.", "Cinco", "luchadores:", "fuego,", "tierra,", "viento", "y", "electricidad.", "Zoro", "los", "derrotó", "a", "todos", "en", "cuestión", "de", "segundos.", "«¡Ahora", "mi", "hijo", "Rowan", "vencerá!»", "Rowan", "estalló", "en", "llamas.", "Pero", "Zoro", "atrapó", "su", "espada", "ardiente", "con", "la", "mano", "desnuda,", "la", "partió", "en", "dos", "y", "lo", "derribó", "de", "un", "solo", "puñetazo.", "«¡Nadie", "ha", "podido", "derrotarme!", "¡La", "princesa", "es", "mía!»", "Ella", "comenzó", "a", "llorar.", "Y", "fue", "entonces", "cuando", "me", "levanté.", "«¡Esperad!", "¡Yo", "lucharé!»", "Parte", "2", "próximamente…"];

const L = (a, b) => TK.slice(a, b + 1).join(' ');
Object.assign(FACES, { determined: ['dot', 'angry', 'line'], fury: ['dot', 'angry', 'frown'], almost: ['dot', 'soft', 'small'], joy: ['arc', 'none', 'laugh'], roar: ['blank', 'angry', 'scream'] });

const HERO = { seed: 91, skin: 'tan', hair: 'messy', hairColor: '#1e140e', top: 'tee', topColor: '#8a5a32', bottom: 'cargo', bottomColor: '#6a5a48', shoe: '#3a2a1a', sole: '#2a1a10', face: 'sad' };
const ROWAN = { seed: 93, skin: 'light', hair: 'swoop', hairColor: '#6a3a1a', top: 'suit', topColor: '#c8282e', inner: '#f2c230', bottom: 'slacks', bottomColor: '#3a1a14', shoe: '#2a1a10', sole: '#1a100a', face: 'smug', height: 1.04 };
const DAD = { seed: 95, skin: 'light', hair: 'short', hairColor: '#4a2a14', top: 'suit', topColor: '#2f4f8a', inner: '#f2c230', bottom: 'slacks', bottomColor: '#20202a', shoe: '#2a1a10', face: 'serious', height: 1.08 };
const MOM = { seed: 97, skin: 'light', hair: 'buns', hairColor: '#6a3a1a', top: 'dress', topColor: '#8a4fd0', bottom: 'skirt', bottomColor: '#8a4fd0', face: 'happy' };
const KING = { seed: 99, skin: 'fair', hair: 'short', hairColor: '#e8e8e8', top: 'plain', topColor: '#b8323a', sleeveColor: '#b8323a', sleeves: 'long', bottom: 'plain', bottomColor: '#7a1e22', shoe: '#2a1a10', face: 'serious', height: 1.06 };
const PRIN = { seed: 101, skin: 'light', hair: 'long', hairColor: '#141014', top: 'dress', topColor: '#9fd2ee', sleeves: 'long', bottom: 'skirt', bottomColor: '#9fd2ee', face: 'mad', blush: true };
const ZORO = { seed: 103, skin: '#8a2420', hair: 'bald', top: 'plain', topColor: '#6a1418', sleeves: 'none', bottom: 'plain', bottomColor: '#3a1410', shoe: '#1a0e0a', sole: '#100806', face: 'blank', height: 1.45 };
const FIGHT = [
  { k: 'fire', o: { seed: 111, skin: 'brown', hair: 'spiky', hairColor: '#1a120c', top: 'tee', topColor: '#ff7a1a', bottom: 'cargo', bottomColor: '#3a2a1a', face: 'determined' } },
  { k: 'earth', o: { seed: 113, skin: 'tan', hair: 'buzz', hairColor: '#2a1a10', top: 'vest', topColor: '#8a6a3a', bottom: 'cargo', bottomColor: '#4a3a2a', face: 'determined', height: 1.1 } },
  { k: 'wind', o: { seed: 115, skin: 'fair', hair: 'ponytail', hairColor: '#e8c060', top: 'tee', topColor: '#3fc0c8', bottom: 'joggers', bottomColor: '#1f5a6a', face: 'determined' } },
  { k: 'bolt', o: { seed: 117, skin: 'light', hair: 'swoop', hairColor: '#f2d060', top: 'hoodie', topColor: '#2f5fd0', bottom: 'jeans', bottomColor: '#1a2a5a', face: 'determined' } },
  { k: 'bolt', o: { seed: 119, skin: 'deep', hair: 'afro', hairColor: '#111', top: 'stripes', topColor: '#ffd23f', stripe: '#2f5fd0', bottom: 'shorts', bottomColor: '#222', face: 'determined' } },
];
const VILL = i => ({ seed: 200 + i, skin: ['light', 'tan', 'brown', 'fair', 'deep', 'light'][i % 6], hair: ['short', 'bob', 'curly', 'long', 'buzz', 'ponytail', 'messy', 'buns'][i % 8], hairColor: ['#2b1b14', '#a0522d', '#1a120c', '#e8c060', '#5a3a1a'][i % 5], top: ['tee', 'sweater', 'shirt', 'dress', 'vest'][i % 5], topColor: ['#2f9e55', '#e94b5f', '#3d6fe0', '#f2b01e', '#8a4fd0', '#19a7a0', '#ff7a2f'][i % 7], bottom: ['jeans', 'slacks', 'skirt', 'cargo'][i % 4], bottomColor: ['#3a3a4a', '#5a3a2a', '#2f3a5a'][i % 3], face: ['smile', 'happy', 'neutral', 'grin'][i % 4] });
const add = (set, o) => { const av = makeAvatar(o); set.group.add(av.root); return av; };
const lie = (av, x, z, ry = 0) => { av.reset().place(x, z, ry, 0.55); av.root.rotation.x = -PI / 2; av.pose({ aL: [10, 40], aR: [10, 40] }); return av; };
const broom = () => grp(at(box(0.22, 5, 0.22, '#8a5a32'), 0, -1.6, 0), at(box(1.4, 0.9, 0.45, '#e0b860', 0.08), 0, -4.3, 0));

const S = {};
async function build() {
  S.P = plaza(); S.PS = plaza({ storm: true }); S.A = plaza({ arena: true }); S.H = hall(); S.St = stable(); S.T = throne(); S.C = crypt(); S.R = riverNight(); S.D = dark();
  const C = {}, F = {};
  // plaza (day): villagers + the four power kids + a family
  C.pV = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => add(S.P, VILL(i))); C.pKid = FIGHT.slice(0, 4).map(f => add(S.P, { ...f.o, face: 'grin' })); C.pMom = add(S.P, MOM); C.pDad = add(S.P, DAD); C.pHero = add(S.P, HERO);
  F.pTag = ['fire', 'earth', 'wind', 'bolt'].map(k => tag(S.P.group, k)); F.pVT = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => tag(S.P.group, ['fire', 'earth', 'wind', 'bolt'][i % 4])); F.pQ = tag(S.P.group, 'q');
  F.pFl = flames(S.P.group, 30, 4); F.pRk = rocks(S.P.group, 10, 3); F.pSw = swirl(S.P.group); F.pBo = bolts(S.P.group, 3); F.pBo2 = bolts(S.P.group, 4, '#fff6a0'); F.pHe = hearts(S.P.group, 14, 5); F.pSp = makeSparkles(S.P.group, 4);
  // hall
  C.hRowan = add(S.H, ROWAN); C.hDad = add(S.H, DAD); C.hMom = add(S.H, MOM); C.hHero = add(S.H, HERO); F.hTag = tag(S.H.group, 'fire'); F.hQ = tag(S.H.group, 'q'); F.hFl = flames(S.H.group, 30, 6); F.hHe = hearts(S.H.group, 12, 7);
  // stable
  C.sHero = add(S.St, HERO); C.sDad = add(S.St, DAD); F.sEyes = goldEyes(C.sHero); F.sBroom = broom(); S.St.group.add(F.sBroom); F.sHand = broom(); C.sHero.handR.add(F.sHand); F.sSp = makeSparkles(S.St.group, 6); F.sGl = flames(S.St.group, 24, 8);
  // storm plaza: Zoro arrives
  C.zZ = add(S.PS, ZORO); zoroGear(C.zZ); C.zV = [0, 1, 2, 3, 4, 5, 6].map(i => add(S.PS, VILL(i + 3))); C.zKing = add(S.PS, KING); C.zPrin = add(S.PS, PRIN);
  [C.zKing].forEach(k => { beard(k); cape(k); const cr = crown(); cr.position.y = 1.05; k.head.add(cr); k.hair.visible = true; }); { const cr = crown('#f2c230', '#3d6fe0', 0.6); cr.position.set(0, 1.12, 0); C.zPrin.head.add(cr); }
  F.zPuff = makePuff(S.PS.group, 5); F.zEm = makeEmote(S.PS.group, '!', '#ff3b30');
  // arena
  C.aZ = add(S.A, ZORO); zoroGear(C.aZ); C.aF = FIGHT.map(f => add(S.A, f.o)); F.aTag = FIGHT.map(f => tag(S.A.group, f.k)); C.aRowan = add(S.A, ROWAN); C.aDad = add(S.A, DAD); C.aHero = add(S.A, HERO); F.aEyes = goldEyes(C.aHero);
  C.aKing = add(S.A, KING); C.aPrin = add(S.A, PRIN); beard(C.aKing); cape(C.aKing); { const cr = crown(); cr.position.y = 1.05; C.aKing.head.add(cr); const c2 = crown('#f2c230', '#3d6fe0', 0.6); c2.position.y = 1.12; C.aPrin.head.add(c2); }
  C.aV = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map(i => add(S.A, VILL(i + 1)));
  F.aSword = sword(); C.aRowan.handR.add(F.aSword); F.aSword.rotation.x = PI; F.aSword.position.y = -0.1;
  F.aFl = flames(S.A.group, 40, 9); F.aSFl = flames(S.A.group, 20, 10); F.aRk = rocks(S.A.group, 10, 6); F.aSw = swirl(S.A.group); F.aBo = bolts(S.A.group, 3); F.aBo2 = bolts(S.A.group, 3, '#fff6a0');
  F.aImp = [0, 1, 2, 3, 4, 5].map(() => impact(S.A.group)); F.aPuff = [0, 1, 2, 3, 4, 5].map(i => makePuff(S.A.group, i + 2)); F.aRTag = tag(S.A.group, 'fire');
  // throne / crypt / river / end
  C.tKing = add(S.T, KING); C.tPrin = add(S.T, PRIN); beard(C.tKing); cape(C.tKing); { const cr = crown(); cr.position.y = 1.05; C.tKing.head.add(cr); const c2 = crown('#f2c230', '#3d6fe0', 0.6); c2.position.y = 1.12; C.tPrin.head.add(c2); }
  C.cKing = add(S.C, KING); beard(C.cKing); cape(C.cKing); { const cr = crown(); cr.position.y = 1.05; C.cKing.head.add(cr); } const candle = grp(at(box(0.35, 0.9, 0.35, '#fff4d8'), 0, 0, 0), at(box(0.18, 0.3, 0.18, glow('#ffc860', 2.5)), 0, 0.6, 0)); candle.rotation.x = PI; candle.position.y = -0.3; C.cKing.handR.add(candle);
  C.rHero = add(S.R, HERO); C.rPrin = add(S.R, PRIN); { const c2 = crown('#f2c230', '#3d6fe0', 0.6); c2.position.y = 1.12; C.rPrin.head.add(c2); } C.rHorse = horse('#f0ece4', '#d8d0c0', { saddle: '#b8323a' }); S.R.group.add(C.rHorse); F.rHe = hearts(S.R.group, 6, 3);
  C.dHero = add(S.D, HERO); F.dEyes = goldEyes(C.dHero);

  PRE.push(() => { F.sBroom.visible = false; F.sHand.visible = false; const b = F.aSword.blades[1]; b.visible = true; b.position.set(0, 3.3, 0); b.rotation.set(0, 0, 0); C.rHorse.reset(); C.rHorse.position.set(10, 0, -2); C.rHorse.rotation.y = -1.9; });
  const kidsRow = (lt, c, act) => { C.pKid.forEach((a, i) => { a.reset().place(-7.5 + i * 5, 16, (1.5 - i) * 0.12).idle(c.t + i); }); };
  const crowdP = (c, list, cx, cz, rad, n0 = 0, face = null) => list.forEach((a, i) => { const ang = -1.2 + (i / (list.length - 1)) * 2.4, x = cx + Math.sin(ang) * rad, z = cz - Math.cos(ang) * rad * 0.5; a.reset().place(x, z + 6, Math.atan2(cx - x, cz - z - 6) * 0.6).idle(c.t + i); if (face) a.setFace(face); });
  const balc = (k, p, c, kf = 'serious', pf = 'worried') => { k.reset().place(-1.6, -22.6, 0, 10.3).setFace(kf).idle(c.t); p.reset().place(1.8, -22.6, -0.1, 10.3).setFace(pf).idle(c.t + 1); };
  const ringCrowd = (c, face = 'shock', sit = false) => C.aV.forEach((a, i) => { const side = i % 2 ? 1 : -1, j = Math.floor(i / 2), x = side * (16 + (j % 2) * 3.4), z = -6 + j * 3.4; a.reset().place(x, z, -side * PI / 2 + (j - 3) * 0.08).setFace(face).idle(c.t + i); });

  // ═════════ SHOTS ═════════
  // 1 a town where everyone is born with a power
  shot({ line: L(0, 2), set: S.P, sfx: [['whoosh', 0, 0.5]], cam: { pos: [-4, 18, 40], look: [0, 8, 0], fov: 52, blur: 0, push: 0.04, to: { pos: [4, 14, 36] }, ease: 'lin' },
    act: (lt, c) => { C.pV.forEach((a, i) => { const x = -20 + (i % 5) * 10 + Math.sin(i) * 2, z = 8 + Math.floor(i / 5) * 9 + (i % 2) * 3, dir = i % 2 ? 1 : -1; a.reset().place(x + dir * lt * 1.4, z, dir * PI / 2).walk(c.t + i, 0.7); F.pVT[i].on(a, 1.1); }); } });
  // 2 fire, earth, wind, electricity
  shot({ line: L(3, 11), set: S.P, sfx: [['fire', 'fuego', 0.8], ['thud', 'tierra', 0.9], ['whoosh', 'viento', 0.8], ['zap', 'electricidad', 0.9]], cam: { pos: [-9, 6.2, 31], look: [-7, 4.6, 16], fov: 46, blur: 0.3, push: 0, to: { pos: [9, 6.2, 31], look: [7.5, 4.6, 16] }, t0: 0.6, ease: 'inOut' },
    act: (lt, c) => { kidsRow(lt, c); const W = ['fuego', 'tierra', 'viento', 'electricidad']; C.pKid.forEach((a, i) => { const dt = lt - c.w(W[i]); F.pTag[i].on(a, 1, remap(dt, 0, 0.25)); if (dt > 0) { a.pose(i === 3 ? 'cheer' : 'reach').setFace('grin'); } });
      const p = i => C.pKid[i].root.position; let d = lt - c.w('fuego'); if (d > 0) F.pFl.at(c.t, [p(0).x, 2.2, p(0).z + 1.6], 0.7, 1, 4);
      d = lt - c.w('tierra'); if (d > 0) F.pRk.at(d % 1.2, [p(1).x, 0, p(1).z + 1.5]);
      d = lt - c.w('viento'); if (d > 0) F.pSw.at(c.t, [p(2).x, 0, p(2).z], 1, 1.1);
      d = lt - c.w('electricidad'); if (d > 0) F.pBo.at(c.t, [p(3).x - 1.5, 5.9, p(3).z], [p(3).x + 1.5, 13, p(3).z - 2], 1); } });
  // 3 the stronger your gift...
  shot({ line: L(12, 18), set: S.P, sfx: [['zap', 'poderoso', 1.0], ['zap', 'don', 0.8]], flash: lt => Math.max(0, 0.4 - Math.abs(lt - 0.75) * 2), cam: { ...frame(0, 16, { size: 'full', low: 0.3, side: -12 }), push: 0.1 },
    act: (lt, c) => { const a = C.pKid[3].reset().place(0, 16, 0).pose('cheer').setFace('grin').idle(c.t); F.pTag[3].on(a, 1.2); F.pBo.at(c.t, [-1.6, 6, 16], [-5, 16, 12], 1); F.pBo2.at(c.t + 0.5, [1.6, 6, 16], [6, 16, 12], 1); F.pSp.at(lt % 1, [0, 0, 16]); } });
  // 4 ...the more your family loves you
  shot({ line: L(19, 23), set: S.P, sfx: [['sparkle', 'quiere', 0.7], ['pop', 'familia', 0.5]], cam: frame(0, 16, { size: 'full', side: 8, h: 1.02, dist: 0.95 }),
    act: (lt, c) => { const a = C.pKid[3].reset().place(0, 16, 0).pose('cheer').setFace('grin').idle(c.t); F.pTag[3].on(a, 1.1); C.pMom.reset().place(-3.4, 15.4, 0.6).pose('hug').setFace('love').idle(c.t); C.pDad.reset().place(3.6, 15.4, -0.6).pose('cheer').setFace('grin').jump(remap(lt % 0.8, 0, 0.8), 0.6); F.pHe.at(c.t, [0, 4, 16], 1.3); } });
  // 5 my brother Rowan, born with fire
  shot({ line: L(24, 32), set: S.H, title: 'ROWAN', sfx: [['fire', 'fuego', 1.0]], cam: { ...frame(0, 8, { size: 'medium', h: 1.04, low: 0.3 }), push: 0.1 },
    act: (lt, c) => { const d = lt - c.w('fuego') + 0.15, a = C.hRowan.reset().place(0, 8, 0).setFace(d > 0 ? 'smug' : 'grin').idle(c.t); if (d > 0) { a.pose({ aL: [80, 30], aR: [80, 30] }, clamp(d * 4)); F.hFl.at(c.t, [0, 3.2, 10], 0.9 * clamp(d * 3), 1, 4); } F.hTag.on(a, 1, d > 0 ? remap(d, 0, 0.25) : 0); } });
  // 6 my parents gave him the best room
  shot({ line: L(33, 39), set: S.H, sfx: [['pop', 'mejor', 0.5]], cam: { pos: [6, 7.5, 22], look: [0, 4.5, 2], fov: 50, blur: 0.2, push: 0.06 },
    act: (lt, c) => { C.hRowan.reset().place(0, 0.2, 0).sit(1.75).setFace('smug').idle(c.t); C.hDad.reset().place(-3.6, 1.2, 0.3).pose('open').setFace('grin').talk(c.t); C.hMom.reset().place(3.6, 1.2, -0.3).pose('open').setFace('happy').idle(c.t); } });
  // 7 the best food and all their love
  shot({ line: L(40, 46), set: S.H, sfx: [['pop', 'comida', 0.6], ['sparkle', 'amor', 0.7]], cam: { pos: [1.5, 10.5, 12], look: [0, 5.2, 0], fov: 48, blur: 0.5, push: 0.1 },
    act: (lt, c) => { C.hRowan.reset().place(0, 0.2, 0).sit(1.75).setFace(lt > c.w('amor') ? 'love' : 'joy').pose({ aR: [60, -10] }).idle(c.t); C.hMom.reset().place(2.2, 0.6, -0.5).pose('hug').setFace('love'); C.hDad.reset().place(-2.4, 0.6, 0.4).pose({ aR: [150, -10] }).setFace('grin'); if (lt > c.w('amor') - 0.2) F.hHe.at(c.t, [0, 4, 1], 1.2); } });
  // 8 and me?
  shot({ line: L(47, 48), set: S.H, sfx: [['sad', 0.1, 0.5]], cam: { ...frame(14, 12, { size: 'close', side: -20 }), push: 0.12 },
    act: (lt, c) => { const a = C.hHero.reset().place(14, 12, -0.5).setFace('sad').idle(c.t); F.hQ.on(a, 1, remap(lt, 0.1, 0.3)); } });
  // 9 nobody had ever seen my power
  shot({ line: L(49, 56), set: S.P, sfx: [['boing', 'poder', 0.5]], cam: { ...frame(0, 18, { size: 'full', side: 6 }), push: 0.05 },
    act: (lt, c) => { const a = C.pHero.reset().place(0, 18, 0).setFace('sad').idle(c.t); F.pQ.on(a, 1.1); [[-5, 15, 0.6], [5, 15, -0.6], [-8, 12, 0.5], [8, 12, -0.5]].forEach(([x, z, r], i) => C.pV[i].reset().place(x, z, r).pose('shrug').setFace(i % 2 ? 'sus' : 'smirk').idle(c.t + i)); } });
  // 10 so they sent me to the stables
  shot({ line: L(57, 63), set: S.St, sfx: [['step', 'enviaron', 0.6], ['neigh', 'establos', 0.6]], cam: handheld(follow(lt => [lerp(-4, 0, E.out(clamp(lt / 1.4))), 0, lerp(14, 6, E.out(clamp(lt / 1.4)))], [3, 6.5, 13], { lookY: 4.4, fov: 52 }), 0.6, 3),
    act: (lt, c) => { const k = E.out(clamp(lt / 1.4)); const a = C.sHero.reset().place(lerp(-4, 0, k), lerp(14, 6, k), PI - 0.3 + k * 0.3).setFace('sad'); if (k < 0.98) a.walk(c.t, 0.8); else a.pose('slump'); S.St.horses.forEach((h, i) => h.reset().idle(c.t + i)); } });
  // 11 you? you're good for nothing
  shot({ line: L(64, 68), set: S.St, sfx: [['sting', 'nada', 0.6]], cam: { ...frame(5, 10, { size: 'close', h: 1.08, side: 20, facing: -0.7 }), push: 0.12 },
    act: (lt, c) => { C.sDad.reset().place(5, 10, -0.7).pose('point').setFace(lt > c.w('no') ? 'angry' : 'mad').talk(c.t); C.sHero.reset().place(0, 6, 0.9).setFace('sad'); S.St.horses.forEach((h, i) => h.reset().idle(c.t + i)); } });
  // 12 go clean the horses!
  shot({ line: L(69, 73), set: S.St, sfx: [['whoosh', 'limpiar', 0.7], ['thud', 'caballos', 0.7]], cam: { pos: [-3, 6.5, 19], look: [2, 3.8, 6], fov: 50, blur: 0.2, push: 0.05 },
    act: (lt, c) => { const t0 = c.w('limpiar'), k = remap(lt, t0, t0 + 0.6); C.sDad.reset().place(5, 10, -0.7).pose(k > 0 ? { aR: [lerp(160, 60, k), 10] } : 'point').setFace('angry').talk(c.t); const h = C.sHero.reset().place(0, 6, 0.9).setFace(k >= 1 ? 'sad' : 'worried');
      F.sHand.visible = k >= 1; F.sBroom.visible = k > 0 && k < 1; F.sBroom.position.set(lerp(4.6, 0.6, k), 6 + Math.sin(k * PI) * 2.5, lerp(10, 7, k)); F.sBroom.rotation.set(0, 0, k * 4); if (k >= 1) h.pose({ aR: [40, -10] }); S.St.horses.forEach((hh, i) => hh.reset().idle(c.t + i)); } });
  // 13 but there was something they didn't know
  shot({ line: L(74, 80), set: S.St, sfx: [['sweep', 0.4, 0.4], ['sweep', 1.2, 0.4]], cam: { pos: [12, 4.5, 18], look: [0, 4, 4], fov: 46, blur: 0.4, push: 0.05, to: { pos: [8, 5.5, 15] }, ease: 'lin' },
    act: (lt, c) => { const a = C.sHero.reset().place(Math.sin(lt * 0.8) * 1.2, 5, -0.3).setFace('sad'); F.sHand.visible = true; a.pose({ aR: [40 + Math.sin(c.t * 5) * 20, -10], aL: [50 + Math.sin(c.t * 5) * 20, -20] }); a.hip.rotation.y = Math.sin(c.t * 5) * 0.15; S.St.horses.forEach((h, i) => h.reset().idle(c.t + i)); } });
  // 14 when I got angry my eyes turned gold
  shot({ line: L(81, 88), set: S.St, sfx: [['rumble', 'enfadaba', 0.6], ['magic', 'dorados', 1.0]], flash: lt => 0, cam: { ...frame(0, 5, { size: 'face', side: 0, low: 0.05 }), push: 0.12 },
    act: (lt, c) => { const a = C.sHero.reset().place(0, 5, 0).setFace(lt > c.w('enfadaba') ? 'fury' : 'sad').idle(c.t, 0.4); F.sHand.visible = false; const k = remap(lt, c.w('dorados') - 0.3, c.w('dorados') + 0.2); F.sEyes.on(k); if (k > 0) { F.sGl.at(c.t, [0, 0, 5], 0.8, k * 0.6, 7); a.hip.position.y += Math.sin(c.t * 40) * 0.02 * k; } } });
  // 15 and every horse in the stable bowed before me
  shot({ line: L(89, 98), set: S.St, sfx: [['neigh', 'caballos', 0.7], ['whoosh', 'inclinaban', 0.6], ['magic', 'mí', 0.6]], cam: { pos: [0, 15, 26], look: [0, 4, -1], fov: 52, blur: 0.1, push: 0.06 },
    act: (lt, c) => { const a = C.sHero.reset().place(0, 5, PI).setFace('fury'); F.sHand.visible = false; F.sEyes.on(1); F.sGl.at(c.t, [0, 0, 5], 0.8, 0.5, 7); S.St.horses.forEach((h, i) => { h.reset(); const k = E.inOut(remap(lt, c.w('inclinaban') + i * 0.12 - 0.2, c.w('inclinaban') + i * 0.12 + 0.6)); h.bow(k); if (k < 0.01) h.idle(c.t + i); }); } });
  // 16 one day a monster came to our town
  shot({ line: L(99, 107), set: S.PS, sfx: [['boom', 'monstruo', 1.0], ['boom', 'llegó', 0.9], ['scream', 'pueblo', 0.5]], cam: handheld({ pos: [0, 3.6, 11.5], look: [0, 7, 34], fov: 55, blur: 0.15, push: 0.03 }, 1.2, 7),
    act: (lt, c) => { const zt = lt - c.w('monstruo'); const z = C.zZ.reset().place(0, 36 - Math.max(0, zt) * 2.2, PI).setFace('blank'); if (zt > 0) z.walk(c.t, 0.55, 30); z.hip.position.y += 0; if (zt > 0) F.zPuff.at((zt % 0.9), [0, 0, z.root.position.z]);
      C.zV.forEach((a, i) => { const x = [-12, -8, -4.6, 4.6, 8, 12, -15.5][i], run = lt > c.w('llegó'); a.reset().place(x + (run ? Math.sign(x + 0.1) * (lt - c.w('llegó')) * 4 : 0), 17 + (i % 3) * 2, run ? Math.sign(x + 0.1) * PI / 2 : PI).setFace(run ? 'scream' : 'shock'); if (run) a.run(c.t + i); else a.idle(c.t); }); } });
  // 17 his name was Zoro
  shot({ line: L(108, 110), set: S.PS, title: 'ZORO', sfx: [['boom', 'zoro', 1.0]], cam: { ...frame(0, 16, { size: 'medium', h: 1.45, low: 0.55, side: 10 }), push: 0.08 },
    act: (lt, c) => { C.zZ.reset().place(0, 16, 0).pose('hips').idle(c.t, 0.5); } });
  // 18 a skull mask with horns
  shot({ line: L(111, 117), set: S.PS, sfx: [['sting', 'calavera', 0.7]], cam: { ...frame(0, 16, { size: 'face', h: 1.45, side: -14, low: 0.1 }), push: 0.1, to: { pos: [2, 7.4, 20.4] }, ease: 'inOut' },
    act: (lt, c) => { C.zZ.reset().place(0, 16, 0).idle(c.t, 0.5); C.zZ.head.rotation.x = -0.05; } });
  // 19 dark red skin
  shot({ line: L(118, 124), set: S.PS, cam: { ...frame(0, 16, { size: 'full', h: 1.45, side: 35, low: 0.2 }), push: 0.05, to: { pos: [-6, 6, 30] }, ease: 'inOut' },
    act: (lt, c) => { C.zZ.reset().place(0, 16, 0).pose('flex').idle(c.t, 0.5); } });
  // 20 a necklace made of bones
  shot({ line: L(125, 129), set: S.PS, sfx: [['rattle', 'huesos', 0.6]], cam: { pos: [1, 5.4, 22.5], look: [0, 4.9, 16.5], fov: 42, blur: 0.6, push: 0.1 },
    act: (lt, c) => { C.zZ.reset().place(0, 16, 0).idle(c.t, 0.4); } });
  // 21 and he had never lost a fight
  shot({ line: L(130, 135), set: S.PS, sfx: [['thud', 'perdido', 0.8]], cam: { pos: [8, 3, 34], look: [0, 6, 16], fov: 50, blur: 0.15, push: 0.05 },
    act: (lt, c) => { C.zZ.reset().place(0, 16, 0.2).pose({ aL: [80, -60], aR: [80, -60] }).idle(c.t, 0.4); lie(C.zV[0], -4, 22, 0.4).setFace('blank'); lie(C.zV[1], 4.5, 21, -0.5).setFace('blank'); lie(C.zV[2], 1.5, 25, 0.1).setFace('blank'); } });
  // 22 give me the princess or I'll burn this town to ashes!
  shot({ line: L(136, 145), set: S.PS, sfx: [['roar', 'entregadme', 1.0], ['boom', 'cenizas', 0.9]], cam: handheld({ pos: [9, 6, 27], look: [0, 10, -20], fov: 55, blur: 0.15, push: 0.04 }, 1.4, 9),
    act: (lt, c) => { const z = C.zZ.reset().place(0, 16, PI).pose({ aR: [130, 10], aL: [30, 40] }).talk(c.t, 2); balc(C.zKing, C.zPrin, c, 'shock', 'scream'); } });
  // 23 then the king made a deal
  shot({ line: L(146, 151), set: S.PS, sfx: [['bell', 'trato', 0.6]], cam: { ...frame(-1.6, -22.6, { size: 'close', h: 1.06, y: 10.3, low: 0.35, side: -10 }), push: 0.1 },
    act: (lt, c) => { balc(C.zKing, C.zPrin, c, 'serious'); C.zKing.pose(lt > c.w('trato') ? 'point' : 'open').talk(c.t); } });
  // 24 a battle in the town square
  shot({ line: L(152, 159), set: S.A, sfx: [['horn', 'batalla', 0.8], ['crowd', 'plaza', 0.5]], cam: drone([0, 2, 4], { h: 34, back: 46, drift: [-6, -4, -6], fov: 55 }),
    act: (lt, c) => { ringCrowd(c, 'grin'); C.aZ.reset().place(0, -2, 0).pose('hips').idle(c.t); balc(C.aKing, C.aPrin, c); } });
  // 25 if anyone beat Zoro he'd leave forever
  shot({ line: L(160, 170), set: S.A, sfx: [['step', 'marcharía', 0.6]], cam: { ...frame(0, -2, { size: 'full', h: 1.45, side: -15, low: 0.3 }), push: 0.04 },
    act: (lt, c) => { const k = E.inOut(remap(lt, c.w('marcharía'), c.w('siempre') + 0.4)); const z = C.aZ.reset().place(0, -2, k * PI).pose({ aL: [80, -60], aR: [80, -60] }); z.head.rotation.x = Math.sin(c.t * 3) * 0.08 * (1 - k); } });
  // 26 but if nobody could...
  shot({ line: L(171, 175), set: S.A, sfx: [['sad', 'nadie', 0.4]], cam: { ...frame(1.8, -22.6, { size: 'close', y: 10.3, side: 12, low: 0.3 }), push: 0.12 },
    act: (lt, c) => { balc(C.aKing, C.aPrin, c, 'worried', 'worried'); } });
  // 27 the princess will be mine!
  shot({ line: L(176, 179), set: S.A, sfx: [['laugh', 'princesa', 0.8]], cam: { ...frame(0, -2, { size: 'medium', h: 1.45, low: 0.6, side: 20 }), push: 0.12 },
    act: (lt, c) => { C.aZ.reset().place(0, -2, 0).pose({ aR: [150, -5], aL: [30, 40] }).talk(c.t, 2.5); C.aZ.hip.rotation.x = -0.15; } });
  // 28 the princess shouted at her father
  shot({ line: L(180, 185), set: S.T, sfx: [['stomp', 'gritó', 0.6]], cam: { pos: [4, 6.2, 14], look: [0.5, 4.4, -2.5], fov: 50, blur: 0.25, push: 0.05 },
    act: (lt, c) => { C.tKing.reset().place(-2, -4, 0.5).setFace('worried').idle(c.t); C.tPrin.reset().place(2.6, -1.8, -1.9).pose(lt > c.w('gritó') ? { aL: [20, 50], aR: [20, 50] } : 'idle').setFace('angry').talk(c.t, 1.5); } });
  // 29 I'll never marry a fighter, not even the one who beats Zoro!
  shot({ line: L(186, 200), set: S.T, sfx: [['stomp', 'jamás', 0.6], ['stomp', 'zoro', 0.6]], cam: { ...frame(2.6, -1.8, { size: 'close', facing: -1.9, side: 10 }), push: 0.08 },
    act: (lt, c) => { C.tKing.reset().place(-2, -4, 0.5).setFace('worried'); const p = C.tPrin.reset().place(2.6, -1.8, -1.9).setFace(lt > c.w('siquiera') ? 'angry' : 'mad').talk(c.t, 1.6); p.pose(lt > c.w('luchador') ? { aL: [-10, 30], aR: [-10, 30] } : { aR: [90, -5] }); if (lt > c.w('zoro') - 0.1) p.jump(remap(lt, c.w('zoro') - 0.1, c.w('zoro') + 0.3), 0.6); } });
  // 30 I'm sorry, my daughter. I must sacrifice you to save the town
  shot({ line: L(201, 210), set: S.T, sfx: [['sad', 'siento', 0.6]], cam: { ...frame(-2, -4, { size: 'close', h: 1.06, facing: 0.5, side: -15 }), push: 0.1 },
    act: (lt, c) => { C.tKing.reset().place(-2, -4, 0.5).setFace(lt > c.w('sacrificarte') ? 'cry' : 'sad').pose('slump', 0.6).talk(c.t, 0.6); C.tPrin.reset().place(2.6, -1.8, -1.9).setFace('shock'); } });
  // 31 but the king had a secret: an ancient prophecy
  shot({ line: L(211, 219), set: S.C, sfx: [['creak', 'secreto', 0.6], ['magic', 'profecía', 0.8]], cam: { pos: [6, 6.4, 12], look: [-1, 6.5, -6], fov: 52, blur: 0.2, push: 0.05 },
    act: (lt, c) => { const k = E.out(clamp(lt / 1.4)); const a = C.cKing.reset().place(lerp(4, 0.5, k), lerp(4, -3, k), PI + 0.2).pose({ aR: [70, -10] }).setFace('serious'); if (k < 0.98) a.walk(c.t, 0.6); S.C.reveal(remap(lt, c.w('profecía') - 0.2, c.w('profecía') + 0.5), c.t); } });
  // 32 only a man with the power of the supreme dragon
  shot({ line: L(220, 224), set: S.C, sfx: [['magic', 'poder', 0.9]], cam: { pos: [0, 8, 6], look: [0, 8, -7.4], fov: 64, blur: 0, push: 0.12 },
    act: (lt, c) => { C.cKing.reset().place(-3, -2, PI); S.C.reveal(1 + Math.sin(c.t * 4) * 0.1, c.t); } });
  shot({ line: L(225, 228), set: S.C, title: 'DRAGÓN SUPREMO', sfx: [['boom', 'dragón', 0.8]], flash: lt => Math.max(0, 0.5 - lt * 2), cam: { pos: [1.4, 10.6, 0.2], look: [1.4, 10, -7.4], fov: 55, blur: 0, push: 0.18 },
    act: (lt, c) => { S.C.reveal(1.3 + Math.sin(c.t * 5) * 0.15, c.t); } });
  // 33 could save the town, and he was hidden somewhere here
  shot({ line: L(229, 232), set: S.P, sfx: [['whoosh', 0, 0.5]], cam: { pos: [14, 26, 36], look: [0, 4, 6], fov: 52, blur: 0, push: 0.03, to: { pos: [4, 22, 38] }, ease: 'lin' },
    act: (lt, c) => { C.pV.forEach((a, i) => { a.reset().place(-20 + (i % 5) * 10, 10 + Math.floor(i / 5) * 12, i).idle(c.t + i); }); } });
  shot({ line: L(233, 240), set: S.St, sfx: [['sparkle', 'escondido', 0.6]], cam: { pos: [-6, 9, 24], look: [0, 4, 4], fov: 46, blur: 0.2, push: 0.06, to: { pos: [-2, 6.5, 13] }, ease: 'inOut' },
    act: (lt, c) => { const a = C.sHero.reset().place(0, 5, 0.3).setFace('sad'); F.sHand.visible = true; a.pose({ aR: [40 + Math.sin(c.t * 5) * 20, -10], aL: [50 + Math.sin(c.t * 5) * 20, -20] }); S.St.horses.forEach((h, i) => h.reset().idle(c.t + i)); if (lt > c.w('escondido')) F.sSp.at((lt - c.w('escondido')) % 1.05, [0, 0, 5]); } });
  // 34 that night I met the princess by the river
  shot({ line: L(241, 250), set: S.R, sfx: [['step', 'encontré', 0.4]], cam: { pos: [-4, 6, 22], look: [0, 3.6, 1], fov: 50, blur: 0.2, push: 0.04 },
    act: (lt, c) => { const k = E.out(clamp(lt / 2.2)); const h = C.rHero.reset().place(lerp(-12, -3.4, k), 3, PI / 2 * (1 - k) + k * 0.6).setFace('neutral'); if (k < 0.98) h.walk(c.t, 0.8); C.rPrin.reset().place(2, 1.4, -0.3).sit(1.6).setFace('sad').idle(c.t); C.rHorse.reset().idle(c.t); C.rHorse.position.set(10, 0, -2); C.rHorse.rotation.y = -1.9; } });
  // 35 go away! I hate fighters!
  shot({ line: L(251, 255), set: S.R, sfx: [['stomp', 'vete', 0.6]], cam: { ...frame(2, 1.4, { size: 'close', side: -20, low: 0.1 }), push: 0.1 },
    act: (lt, c) => { const p = C.rPrin.reset().place(2, 1.4, -0.4).setFace('angry').talk(c.t, 1.5); p.pose({ aR: [80, -40] }); C.rHero.reset().place(-3.4, 3, 0.6).setFace('shock'); C.rHorse.reset().idle(c.t); C.rHorse.position.set(10, 0, -2); C.rHorse.rotation.y = -1.9; } });
  // 36 I'm not a fighter, princess
  shot({ line: L(256, 260), set: S.R, sfx: [], cam: { ...frame(-3.4, 3, { size: 'close', facing: 0.6, side: 15 }), push: 0.08 },
    act: (lt, c) => { C.rHero.reset().place(-3.4, 3, 0.6).pose({ aL: [60, 30], aR: [60, 30] }).setFace('worried').talk(c.t); C.rPrin.reset().place(2, 1.4, -0.4).sit(1.6).setFace('sus'); } });
  // 37 just the stable boy
  shot({ line: L(261, 267), set: S.R, sfx: [['boing', 'establos', 0.3]], cam: { pos: [-6, 5.2, 13], look: [-1, 4.3, 1], fov: 48, blur: 0.3, push: 0.06 },
    act: (lt, c) => { C.rHero.reset().place(-3.4, 3, 0.6).pose('shrug').setFace('smile').talk(c.t); C.rPrin.reset().place(2, 1.4, -0.4).sit(1.6).setFace('sus').idle(c.t); C.rHorse.reset().idle(c.t); C.rHorse.position.set(10, 0, -2); C.rHorse.rotation.y = -1.9; } });
  // 38 her horse came up and rested its head in my hand
  shot({ line: L(268, 280), set: S.R, sfx: [['neigh', 'caballo', 0.6], ['sparkle', 'mano', 0.6]], cam: { pos: [2, 6, 17], look: [-1, 4.6, 2.5], fov: 50, blur: 0.25, push: 0.05 },
    act: (lt, c) => { const k = E.inOut(remap(lt, 0, c.w('apoyó'))); const hx = lerp(10, 2.2, k), hz = lerp(-2, 3.2, k); C.rHorse.reset(); C.rHorse.position.set(hx, 0, hz); C.rHorse.rotation.y = lerp(-1.9, -1.45, k); if (k < 0.98) C.rHorse.walk(c.t); C.rHorse.nuzzle(remap(lt, c.w('apoyó'), c.w('mano'))); C.rHorse.idle(c.t);
      const n = remap(lt, c.w('apoyó') - 0.3, c.w('apoyó')); C.rHero.reset().place(-3.4, 3, 0.9).pose({ aR: [lerp(0, 70, n), 10] }).setFace(n > 0.5 ? 'happy' : 'neutral'); C.rPrin.reset().place(2, 1.4, -0.4).sit(1.6).setFace('wow'); if (lt > c.w('mano')) F.rHe.at(c.t, [-1.5, 4.5, 3.5], 0.8); } });
  // 39 for a second she almost smiled
  shot({ line: L(281, 290), set: S.R, sfx: [['sparkle', 'sonreír', 0.5]], cam: { ...frame(2, 1.4, { size: 'face', y: 0.5, side: -15 }), push: 0.1 },
    act: (lt, c) => { C.rPrin.reset().place(2, 1.4, -0.4).sit(1.6).setFace(lt > c.w('sonreír') - 0.1 ? 'happy' : lt > c.w('segundo') ? 'almost' : 'sus', { blush: true }).idle(c.t, 0.5); } });
  // 40 then came the day of the battle
  shot({ line: L(291, 297), set: S.A, title: 'DÍA DE LA BATALLA', sfx: [['horn', 'día', 0.8], ['crowd', 'batalla', 0.6]], cam: { pos: [0, 18, 40], look: [0, 5, 0], fov: 55, blur: 0, push: 0.04 },
    act: (lt, c) => { ringCrowd(c, 'grin'); C.aZ.reset().place(0, -2, 0).pose('hips').idle(c.t); balc(C.aKing, C.aPrin, c); } });
  // 41 five fighters: fire, earth, wind and electricity
  shot({ line: L(298, 304), set: S.A, sfx: [['fire', 'fuego', 0.8], ['thud', 'tierra', 0.8], ['whoosh', 'viento', 0.7], ['zap', 'electricidad', 0.9]], cam: { pos: [-5, 6, 31], look: [0, 4.8, 10], fov: 56, blur: 0.25, push: 0, to: { pos: [5, 6, 31] }, ease: 'inOut' },
    act: (lt, c) => { const W = ['fuego', 'tierra', 'viento', 'electricidad', 'electricidad']; C.aF.forEach((a, i) => { const x = -8 + i * 4, dt = lt - c.w(W[i]) - (i === 4 ? 0.2 : 0); a.reset().place(x, 10, PI).setFace('determined').idle(c.t + i); a.root.rotation.y = PI; a.place(x, 10, PI * 0 + 0); F.aTag[i].on(a, 0.9, remap(dt + 0.6, 0, 0.25)); if (dt > 0) a.pose(i > 2 ? 'cheer' : 'reach'); });
      const p = i => C.aF[i].root.position; let d = lt - c.w('fuego'); if (d > 0) F.aFl.at(c.t, [p(0).x, 2.2, p(0).z + 1.6], 0.6, 1, 4); d = lt - c.w('tierra'); if (d > 0) F.aRk.at(d % 1.2, [p(1).x, 0, p(1).z + 1.5]); d = lt - c.w('viento'); if (d > 0) F.aSw.at(c.t, [p(2).x, 0, p(2).z], 1, 1);
      d = lt - c.w('electricidad'); if (d > 0) { F.aBo.at(c.t, [p(3).x - 1.5, 6, p(3).z], [p(3).x, 13, p(3).z - 2], 1); F.aBo2.at(c.t + 0.3, [p(4).x + 1.5, 6, p(4).z], [p(4).x, 13, p(4).z - 2], 1); } } });
  // 42 Zoro beat them all in seconds
  shot({ line: L(305, 313), set: S.A, sfx: [['punch', 'derrotó', 1.0], ['punch', 'todos', 1.0], ['punch', 'cuestión', 1.0], ['punch', 'segundos', 1.0]], cam: handheld({ pos: [0, 9, 30], look: [0, 4, 2], fov: 58, blur: 0.1, push: 0.03 }, 1.5, 11),
    act: (lt, c) => { const t0 = c.w('derrotó'); const z = C.aZ.reset().place(0, 2, 0).setFace('blank'); const ph = Math.floor((lt - t0) * 4); z.pose(lt > t0 ? (ph % 2 ? { aR: [100, 20] } : { aL: [100, 20] }) : 'hips'); z.root.rotation.y = lt > t0 ? Math.sin(ph * 1.7) * 0.8 : 0;
      C.aF.forEach((a, i) => { const ti = t0 + i * 0.32, d = lt - ti, ang = -0.9 + i * 0.45, x0 = Math.sin(ang) * 5, z0 = 2 + Math.cos(ang) * 5; if (d < 0) { a.reset().place(x0, z0, ang + PI).pose('reach').setFace('determined').run(c.t, 0.5); return; }
        const k = clamp(d / 0.6), x = x0 + Math.sin(ang) * 8 * k, zz = z0 + Math.cos(ang) * 8 * k, y = Math.sin(k * PI) * 4; if (k < 1) { a.reset().place(x, zz, ang + PI, y).setFace('scream').pose({ aL: [160, 50], aR: [160, 50] }); a.root.rotation.x = -k * PI / 2; } else lie(a, x, zz, ang).setFace('blank');
        F.aImp[i % 6].at(d, [x0 * 0.6, 4, z0 * 0.6 + 0.5], 1); if (k >= 1) F.aPuff[i % 6].at(d - 0.6, [x, 0, zz]); }); } });
  // 43 now my son Rowan will win!
  shot({ line: L(314, 318), set: S.A, sfx: [['crowd', 'rowan', 0.5]], cam: { ...frame(18, 12, { size: 'close', h: 1.08, facing: -1.2, side: 10 }), push: 0.1 },
    act: (lt, c) => { C.aDad.reset().place(18, 12, -1.2).pose('cheer').setFace('grin').talk(c.t, 2); C.aRowan.reset().place(21, 9.5, -1.4).setFace('smug'); } });
  // 44 Rowan burst into flames
  shot({ line: L(319, 322), set: S.A, sfx: [['fire', 'estalló', 1.2]], flash: lt => Math.max(0, 0.35 - Math.abs(lt - 0.5) * 1.5), cam: { ...frame(0, 8, { size: 'full', h: 1.04, low: 0.12, side: -10 }), push: 0.1 },
    act: (lt, c) => { const k = remap(lt, c.w('estalló') - 0.1, c.w('llamas')); const a = C.aRowan.reset().place(0, 8, PI).setFace('determined').pose({ aR: [170, 10], aL: [20, 30] }); a.root.rotation.y = PI * 0.85; F.aFl.at(c.t, [0, 0, 8], 1.6, k, 7); F.aRTag.on(a, 1, k); a.root.updateMatrixWorld(true); const v = new THREE.Vector3(); F.aSword.blades[1].getWorldPosition(v); F.aSFl.at(c.t, [v.x, v.y - 1.5, v.z], 0.7, k, 3); } });
  // 45 but Zoro caught his flaming sword with his bare hand
  shot({ line: L(323, 332), set: S.A, sfx: [['whoosh', 'atrapó', 0.8], ['clang', 'mano', 1.0]], cam: { pos: [15, 8, 3.5], look: [0, 6.5, 3.5], fov: 55, blur: 0.3, push: 0.06 },
    act: (lt, c) => { const t0 = c.w('atrapó'), k = E.in(remap(lt, t0 - 0.3, t0 + 0.05)); const r = C.aRowan.reset().place(0, 7, PI).setFace(lt > t0 ? 'shock' : 'determined').pose({ aR: [lerp(170, 95, k), 0], aL: [20, 30] }); F.aFl.at(c.t, [0, 0, 9], 1.3, 0.7, 6);
      const z = C.aZ.reset().place(0, 0, 0).setFace('blank').pose({ aL: [lerp(30, 115, remap(lt, t0 - 0.4, t0)), 5] }); r.root.updateMatrixWorld(true); const v = new THREE.Vector3(); F.aSword.blades[1].getWorldPosition(v); F.aSFl.at(c.t, [v.x, v.y - 1.2, v.z], 0.6, 1, 3); if (lt > t0) F.aImp[0].at(lt - t0, [v.x, v.y, v.z], 0.7); } });
  // 46 snapped it in two
  shot({ line: L(333, 336), set: S.A, sfx: [['crack', 'partió', 1.2]], cam: { pos: [-13, 9, 4], look: [0, 7.5, 3.5], fov: 52, blur: 0.3, push: 0.08 },
    act: (lt, c) => { const t0 = c.w('partió'), k = remap(lt, t0, t0 + 0.8); C.aRowan.reset().place(0, 7, PI).setFace('scream').pose({ aR: [95, 0], aL: [20, 30] }); C.aZ.reset().place(0, 0, 0).setFace('blank').pose({ aL: [115, 5] });
      const b = F.aSword.blades[1]; b.position.set(k * 1.5, 3.3 - k * 4 - k * k * 6, k * 2); b.rotation.z = k * 6; if (lt > t0) F.aImp[1].at(lt - t0, [0.8, 8.7, 4.6], 0.7); } });
  // 47 and knocked him down with a single punch
  shot({ line: L(337, 343), set: S.A, sfx: [['punch', 'derribó', 1.3], ['thud', 'puñetazo', 1.0]], flash: lt => 0, cam: handheld({ pos: [5, 10, 36], look: [0, 4, 9], fov: 55, blur: 0.15, push: 0.04 }, 1.6, 13),
    act: (lt, c) => { const t0 = c.w('derribó'), k = clamp((lt - t0) / 0.7); C.aZ.reset().place(0, 0, 0).setFace('blank').pose(lt > t0 - 0.15 ? { aR: [95, 0] } : { aR: [30, 40] }); F.aSword.blades[1].position.set(0, 3.3, 0); F.aSword.blades[1].visible = false; F.aSword.blades[1].rotation.z = 0;
      if (k <= 0) C.aRowan.reset().place(0, 7, PI).setFace('shock').pose({ aL: [60, 30], aR: [60, 30] }); else if (k < 1) { const a = C.aRowan.reset().place(0, 7 + k * 12, PI, Math.sin(k * PI) * 4).setFace('scream').pose({ aL: [160, 50], aR: [160, 50] }); a.root.rotation.x = k * 1.4; } else lie(C.aRowan, 0, 19.5, PI).setFace('blank');
      if (lt > t0) F.aImp[2].at(lt - t0, [0, 6, 8], 1.4); if (k >= 1) F.aPuff[0].at(lt - t0 - 0.7, [0, 0, 19.5]); } });
  // 48 nobody has ever beaten me! the princess is mine!
  shot({ line: L(344, 351), set: S.A, sfx: [['roar', 'nadie', 1.0], ['crowd', 'mía', 0.4]], cam: handheld({ ...frame(0, 0, { size: 'medium', h: 1.45, low: 0.4, side: 8 }), push: 0.08 }, 0.8, 15),
    act: (lt, c) => { F.aSword.blades[1].visible = true; const z = C.aZ.reset().place(0, 0, 0).setFace('blank').pose('flex').talk(c.t, 2.5); z.hip.rotation.x = -0.12; } });
  // 49 she began to cry
  shot({ line: L(352, 355), set: S.A, sfx: [['sad', 'llorar', 0.6]], cam: { ...frame(1.8, -22.6, { size: 'face', y: 10.3, side: 10 }), push: 0.1 },
    act: (lt, c) => { balc(C.aKing, C.aPrin, c, 'sad', 'cry'); } });
  // 50 and that's when I stood up
  shot({ line: L(356, 361), set: S.A, sfx: [['step', 'levanté', 0.8]], cam: { pos: [-11, 4.5, 26], look: [-14, 4.8, 15], fov: 50, blur: 0.35, push: 0.06 },
    act: (lt, c) => { ringCrowd(c, 'cry'); const k = E.out(remap(lt, c.w('levanté') - 0.4, c.w('levanté') + 0.3)); const h = C.aHero.reset().place(-14, 15, 2.6).setFace('determined'); h.sit(lerp(0.4, 2, k) - 0.0); if (k >= 1) h.reset().place(-14, 15, 2.6).setFace('determined'); F.aEyes.on(k * 0.8); lie(C.aRowan, 0, 19.5, PI).setFace('blank'); } });
  // 51 wait! I'll fight!
  shot({ line: L(362, 364), set: S.A, sfx: [['magic', 'esperad', 0.9], ['boom', 'lucharé', 0.8]], cam: { ...frame(-14, 15, { size: 'face', facing: 2.6, side: 0, low: 0.2 }), push: 0.14 },
    act: (lt, c) => { const h = C.aHero.reset().place(-14, 15, 2.6).setFace('fury').pose({ aR: [100, -10] }).talk(c.t, 1.5); F.aEyes.on(1); F.aFl.at(c.t, [-14, 0, 15], 0.9, 0.5, 7); } });
  // 52 part 2 coming soon
  shot({ line: L(365, 367), set: S.D, title: 'PARTE 2 PRÓXIMAMENTE', sfx: [['boom', 0, 0.6]], cam: { ...frame(0, 0, { size: 'face', low: 0.1 }), push: 0.05 },
    act: (lt, c) => { C.dHero.reset().place(0, 0, 0).setFace('determined').idle(c.t, 0.3); F.dEyes.on(1); } });
}
start(build);
