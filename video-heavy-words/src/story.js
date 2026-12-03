// "Las palabras pesadas": En este pueblo, cada palabra que dices cae al suelo como una piedra.
// Half-timbered village by day, the millionaire's mansion behind his mountain of word-stones, the workshop,
// a night door scene, then "UN MES DESPUÉS" with the whole village buried in feathers.
import * as THREE from 'three';
import { shot, start, frame } from './core.js';
import { makeAvatar, FACES } from './avatar.js';
import { makeSparkles, makeEmote } from './fx.js';
import { handheld, follow, drone, box, at, grp, mat, clamp, remap, lerp, E } from './town.js';
import { village, mansion, doorNight, bedroomDay, workshop, stone, featherPuff, miniMachine, topHat, moneyBag, wordStone } from './village.js';

const PI = Math.PI;
const TK = ["In", "this", "town,", "every", "word", "you", "say", "falls", "to", "the", "ground", "like", "a", "stone.", "Kind", "words", "are", "small", "and", "smooth,", "but", "screams", "and", "insults", "fall", "like", "bricks.", "That's", "why", "everyone", "here", "speaks", "very", "little.", "And", "every", "morning,", "the", "street", "sweeper", "collects", "the", "conversations", "from", "the", "night", "before.", "The", "one", "who", "talks", "the", "most", "is", "the", "old", "millionaire.", "He", "has", "spent", "forty", "years", "complaining", "from", "his", "balcony.", "And", "now", "he", "lives", "trapped", "behind", "a", "mountain", "of", "stones", "that", "he", "created", "with", "his", "own", "words.", "I", "talk", "too", "much", "too.", "Once,", "I", "told", "a", "joke", "so", "long", "that", "I", "couldn't", "leave", "my", "room", "for", "two", "days.", "So", "I", "built", "a", "machine,", "the", "whisper", "machine.", "You", "speak", "into", "the", "tube", "and", "your", "words", "come", "out", "as", "feathers.", "It", "worked.", "For", "the", "first", "time,", "people", "could", "shout", "at", "each", "other", "in", "the", "town", "square", "without", "hurting", "anyone.", "Everyone", "wanted", "one.", "But", "that", "night,", "the", "old", "millionaire", "knocked", "on", "my", "door", "with", "a", "stone", "that", "said,", "“Give", "it", "to", "me.”", "He", "offered", "me", "all", "his", "money", "for", "the", "machine.", "I", "said", "no.", "One", "month", "later,", "the", "entire", "town", "was", "covered", "in", "feathers.", "Nobody", "swept,", "nobody", "listened,", "and", "everyone", "talked", "at", "the", "same", "time.", "No", "one", "understood", "each", "other", "anymore.", "Then", "I", "saw", "the", "old", "millionaire", "come", "out", "of", "his", "mountain.", "He", "walked", "to", "the", "town", "square", "without", "the", "machine,", "opened", "his", "mouth,", "and", "said", "just", "one", "word.", "A", "tiny,", "shiny,", "perfect", "stone", "fell", "to", "the", "ground.", "It", "said,", "“Sorry.”", "And", "you,", "what", "word", "would", "weigh", "the", "most", "if", "you", "said", "it", "today?", "Write", "it", "in", "the", "comments", "and", "follow", "me", "for", "more", "stories."];
const L = (a, b) => TK.slice(a, b + 1).join(' ');

Object.assign(FACES, { joy: ['arc', 'none', 'laugh'], gasp: ['round', 'none', 'o'], calm: ['dot', 'none', 'smile'] });

// ───────── cast
const NARR = { seed: 12, skin: 'light', hair: 'messy', hairColor: '#6b3a1e', top: 'stripes', topColor: '#e8463a', stripe: '#ffffff', bottom: 'shorts', bottomColor: '#3b5aa8', shoe: '#3a3a3a', sole: '#dddddd', face: 'smile', height: 0.92 };
const RICH = { seed: 40, skin: 'fair', hair: 'short', hairColor: '#e9e9ee', top: 'suit', topColor: '#2a2a35', sleeves: 'long', bottom: 'slacks', bottomColor: '#1f1f26', shoe: '#151515', sole: '#151515', face: 'mad', height: 1.2 };
const SWEEP = { seed: 44, skin: 'tan', hair: 'short', hairColor: '#2b1b14', top: 'vest', topColor: '#f28c28', bottom: 'joggers', bottomColor: '#2f4f8a', cap: '#2a5ab8', face: 'smile', height: 1.15 };
const FOLK = [
  { seed: 23, skin: 'light', hair: 'long', hairColor: '#a0522d', top: 'dress', topColor: '#ffb3c7', bottom: 'skirt', bottomColor: '#ffb3c7', face: 'happy', height: 1.15 },
  { seed: 46, skin: 'light', hair: 'buzz', hairColor: '#5a3a1a', top: 'shirt', topColor: '#7fb04a', bottom: 'slacks', bottomColor: '#4a3a2a', face: 'angry', height: 1.2 },
  { seed: 3, skin: 'tan', hair: 'ponytail', hairColor: '#2b1b14', top: 'tee', topColor: '#ff6f91', bottom: 'skirt', bottomColor: '#7b3fc4', face: 'smile', height: 0.9 },
  { seed: 25, skin: 'deep', hair: 'curly', hairColor: '#111', top: 'sweater', topColor: '#3fb6e8', bottom: 'jeans', face: 'happy', height: 1.15 },
  { seed: 29, skin: 'fair', hair: 'buns', hairColor: '#d9d9d9', top: 'cardigan', topColor: '#7b3fc4', inner: '#fff3d6', bottom: 'skirt', bottomColor: '#3b3d44', glasses: '#7a2a2a', face: 'smile', height: 1.05 },
  { seed: 31, skin: 'brown', hair: 'short', hairColor: '#1a120c', top: 'stripes', topColor: '#ffd23f', stripe: '#2f7de1', bottom: 'jeans', face: 'smile', height: 1.2 },
];
const add = (set, o) => { const av = makeAvatar(o); set.group.add(av.root); return av; };
function rich(set) { const av = add(set, RICH); const h = topHat(); h.position.y = 1.18; h.scale.setScalar(1.25); av.head.add(h); const m = box(0.78, 0.16, 0.12, '#ecebf0', 0.05); m.position.set(0, 0.5, 0.64); av.head.add(m); return av; }
function sweeper(set) { const av = add(set, SWEEP); const b = grp(at(box(0.18, 6, 0.18, '#a0703a'), 0, 0, 0), at(box(1.8, 1.0, 0.45, '#e0b84a'), 0, -3.2, 0)); av.handR.add(b); b.rotation.set(0.35, 0, 0); return av; }
const mouth = av => { const p = av.root.position, s = av.root.scale.x, r = av.root.rotation.y; return [p.x + Math.sin(r) * 0.85 * s, p.y + 4.4 * s, p.z + Math.cos(r) * 0.85 * s]; };
const flap = (av, t, a = 'say', b = 'neutral') => av.setFace(Math.sin(t * 15) > -0.2 ? a : b).talk(t);
const holdMini = av => { const m = miniMachine(['#3fb6e8', '#e84b6a', '#2e9e59', '#f2b01e'][av.o.seed % 4]); m.position.set(0, -0.2, 0.5); av.handR.add(m); return m; };
const cart = () => grp(at(box(3, 1.2, 2, '#2f7d4a', 0.1), 0, 1.6, 0), at(new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.3, 16), mat('#333')), 1.7, 0.6, 0, 0), at(box(2.2, 0.2, 0.2, '#8a5a34'), -2, 2, 0.7), at(box(2.2, 0.2, 0.2, '#8a5a34'), -2, 2, -0.7));

const S = {};
async function build() {
  S.V = village({ stones: true }); S.VF = village({ feathers: true }); S.M = mansion(); S.MF = mansion({ feathers: true });
  S.DN = doorNight(); S.BR = bedroomDay(); S.WS = workshop();
  const C = {};
  C.vF = FOLK.map(o => add(S.V, o)); C.vN = add(S.V, NARR); C.vSw = sweeper(S.V); C.vN2 = add(S.V, NARR);
  const vCart = cart(); vCart.visible = false; S.V.group.add(vCart); S.V.reset = () => { vCart.visible = false; };
  C.fF = FOLK.map(o => add(S.VF, o)); C.fF2 = FOLK.slice(0, 4).map((o, i) => add(S.VF, { ...o, seed: o.seed + 50 })); [...C.fF, ...C.fF2].forEach(holdMini);
  C.fR = rich(S.VF); C.fN = add(S.VF, NARR); C.fSw = sweeper(S.VF);
  C.mR = rich(S.M); C.mfR = rich(S.MF);
  C.dR = rich(S.DN); C.dN = add(S.DN, NARR); const bagL = moneyBag(), bagR = moneyBag(); bagL.position.set(0, -0.6, 0.5); bagR.position.set(0, -0.6, 0.5); C.dRb = rich(S.DN); C.dRb.handL.add(bagL); C.dRb.handR.add(bagR); C.dNm = add(S.DN, NARR); holdMini(C.dNm);
  C.bN = add(S.BR, NARR); C.wN = add(S.WS, NARR); const hammer = grp(at(box(0.18, 2.2, 0.18, '#a0703a'), 0, -0.6, 0), at(box(1.0, 0.45, 0.45, '#8a8e96'), 0, -1.7, 0)); C.wNh = add(S.WS, NARR); C.wNh.handR.add(hammer);
  const crate = box(2.4, 0.7, 2.4, '#b9783f', 0.05); S.WS.group.add(at(crate, -0.4, 0.35, 1.7));
  C.vMiniA = holdMini(C.vF[1]); C.vMiniB = holdMini(C.vF[5]); C.vMiniN = holdMini(C.vN);
  const showMini = on => { C.vMiniA.visible = C.vMiniB.visible = C.vMiniN.visible = on; };

  // stones (managed: hidden unless dropped/rested in the current frame)
  const st = (set, w, o) => stone(set.group, w, o);
  const sp = (set, seed) => makeSparkles(set.group, seed);
  const s2 = [st(S.V, 'HELLO'), st(S.V, 'HOW ARE YOU?')];
  const s3 = [st(S.V, 'THANK YOU', { size: 0.6, color: '#d7dbe6' }), st(S.V, 'PRETTY', { size: 0.6, color: '#e6d7e0' }), st(S.V, 'LOVE YOU', { size: 0.6, color: '#d7e6dc' })]; const sp3 = sp(S.V, 3);
  const s4 = [st(S.V, 'SHUT UP!', { kind: 'brick', color: '#c2402e', size: 1.3 }), st(S.V, 'IDIOT!', { kind: 'brick', color: '#b5382a', size: 1.3 }), st(S.V, 'GO AWAY!', { kind: 'brick', color: '#c84a2e', size: 1.3 })];
  const s7 = ['GOOD', 'NIGHT', 'LOVE YOU', 'ZZZ', 'BYE', 'SEE YOU'].map(w => st(S.V, w, { size: 0.7 }));
  const s8 = ['BAH!', 'NOISE!', 'NO!'].map(w => st(S.M, w, { size: 0.9 }));
  const s9 = ['BAH!', 'NO!', 'UGLY', 'GO AWAY!', 'BAD', 'QUIET!', 'UGH!'].map(w => st(S.M, w, { size: 0.8 }));
  const s11 = st(S.M, 'BAH!', { size: 1.1 });
  const s12 = ['AND', 'THEN', 'BUT', 'AND', 'LATER', 'HEY', 'AND', 'ALSO', 'HA'].map(w => st(S.V, w, { size: 0.55 }));
  const s13 = ['HA', 'AND', 'THEN', 'HA', 'AND', 'LATER', 'HA', 'BUT', 'AND', 'HA', 'WAIT', 'HA'].map(w => st(S.BR, w, { size: 0.6 }));
  const s17 = st(S.WS, 'HELLO', { size: 0.45 });
  const s25 = st(S.DN, 'GIVE IT', { size: 1.3 }); const s25h = wordStone('GIVE IT', { size: 0.7 }); s25h.position.set(0, -0.5, 0.6); C.dR.handR.add(s25h);
  const s37 = st(S.VF, 'SORRY', { kind: 'gold', size: 1.0 }); const s38 = st(S.VF, 'SORRY', { kind: 'gold', size: 1.0 }); const sp37 = sp(S.VF, 7);
  const s39 = st(S.V, '?', { size: 0.6 }); const sp40 = sp(S.V, 9), sp19 = sp(S.WS, 5), sp15 = sp(S.WS, 2), sp16 = sp(S.WS, 4);
  const pf17 = featherPuff(S.WS.group, 26, 4), pf19 = featherPuff(S.WS.group, 30, 8), pf20a = featherPuff(S.V.group, 22, 3), pf20b = featherPuff(S.V.group, 22, 6), pf21 = featherPuff(S.V.group, 26, 11);
  const pfF = [0, 1, 2, 3, 4, 5, 6, 7].map(i => featherPuff(S.VF.group, 14, 20 + i));
  const q1 = makeEmote(S.VF.group, '?', '#2f7de1'), q2 = makeEmote(S.VF.group, '?', '#e8463a'), dots = makeEmote(S.BR.group, '...', '#3a3a44'), hrt = makeEmote(S.V.group, '♥', '#ff3b6b');
  const blink = c => S.WS.machine.lights.forEach((l, i) => l.visible = Math.sin(c.t * 8 + i * 1.6) > 0);

  // ═════════ SHOTS ═════════
  // 1 hook: the village from the air
  shot({ line: L(0, 2), set: S.V, sfx: [['whoosh', 0, 0.5]], cam: drone([0, 3, 4], { h: 30, back: 44, drift: [5, -3, -10] }),
    act: (lt, c) => { showMini(false); [0, 3, 4, 5].forEach((k, i) => C.vF[k].reset().place(-12 + i * 7 + lt * 1.5 * (i % 2 ? -1 : 1), 10 + (i % 2) * 6, i % 2 ? -PI / 2 : PI / 2).walk(c.t + i)); } });
  // 2 the rule: a word falls out of a mouth and hits the cobbles
  shot({ line: L(3, 13), set: S.V, sfx: [['thud', 'ground', 0.9], ['thud', 'stone', 0.9]], cam: frame(4, 10, { size: 'full', side: -18, h: 1.15, to: { look: [4.4, 2.2, 11] }, ease: 'inOut' }),
    act: (lt, c) => { showMini(false); const a = C.vF[0].reset().place(4, 10, -0.25).idle(c.t); lt < c.w('ground') + 0.3 ? flap(a, c.t, 'talk', 'happy') : a.setFace('happy'); C.vF[3].reset().place(-0.5, 9, 0.6).setFace('smile').idle(c.t);
      s2[0].drop(lt - (c.w('falls') - 0.42), mouth(a), 0, [0.25, 1.2], 0.3); s2[1].drop(lt - (c.w('stone') - 0.42), mouth(a), 0, [-0.5, 1.6], -0.4); } });
  // 3 kind words are small and smooth
  shot({ line: L(14, 19), set: S.V, sfx: [['pop', 'words', 0.6], ['pop', 'small', 0.6], ['sparkle', 'smooth', 0.7]], cam: frame(-3, 10, { size: 'medium', side: 24, h: 0.95 }),
    act: (lt, c) => { showMini(false); const g = C.vF[2].reset().place(-3, 10, 0.5).idle(c.t); lt < c.w('smooth') ? flap(g, c.t, 'talk', 'happy') : g.setFace('joy'); C.vF[4].reset().place(1.2, 9, -0.7).setFace('love').idle(c.t);
      ['bonitas', 'small', 'lisas'].forEach((w, i) => s3[i].drop(lt - (c.w(w) - 0.35), mouth(g), 0, [0.4 + i * 0.2, 1.1], 0.2)); sp3.at(lt - c.w('smooth'), [-2, 0, 11], 0.9); } });
  // 4 shouts and insults fall like bricks
  shot({ line: L(20, 26), set: S.V, sfx: [['thud', 'screams', 1.3], ['thud', 'insults', 1.3], ['thud', 'bricks', 1.5]], cam: handheld(frame(5, 9, { size: 'full', side: -8, low: 0.35 }), 1.6, 4),
    act: (lt, c) => { showMini(false); const m = C.vF[1].reset().place(5, 9, -0.35).pose('hips'); flap(m, c.t, 'angry', 'mad'); m.hip.rotation.x = 0.12; const v = C.vF[5].reset().place(0, 11, 0.9).pose('shrug').setFace('shock');
      v.hip.position.y += Math.max(0, Math.sin(remap(lt, c.w('insults'), c.w('insults') + 0.4) * PI)) * 0.8;
      ['gritos', 'insults', 'ladrillos'].forEach((w, i) => s4[i].drop(lt - (c.w(w) - 0.32), mouth(m), 0, [-0.8 - i * 0.3, 1.0 + i * 0.4], 0.15 * (i - 1))); } });
  // 5 so everybody speaks very little
  shot({ line: L(27, 33), set: S.V, cam: frame(0, 11, { size: 'wide', side: 8, dist: 0.9 }),
    act: (lt, c) => { showMini(false); [[-7, 9, 0.4], [-2.5, 12, 0.1], [2.5, 12, -0.1], [7, 9, -0.4]].forEach(([x, z, r], i) => { const a = C.vF[[0, 2, 3, 5][i]].reset().place(x, z, r).pose(i % 2 ? 'shy' : 'idle').setFace(['neutral', 'blank', 'neutral', 'blank'][i]).idle(c.t); if (i === 3) a.pose({ aR: [100, 0] }, 1); if (i === 0) a.pose({ aR: [150, -30] }, 1); }); } });
  // 6 each morning, the street sweeper
  shot({ line: L(34, 39), set: S.V, light: 'warm', cam: follow(lt => [-12 + lt * 3.4, 0, 12], [-2, 4, 13], { lookY: 3.6 }),
    act: (lt, c) => { showMini(false); C.vSw.reset().place(-12 + lt * 3.4, 12, PI / 2).walk(c.t).setFace('smile'); vCart.visible = true; vCart.position.set(-12 + lt * 3.4 + 3.4, 0, 12); vCart.rotation.y = PI; } });
  // 7 sweeps up last night's conversations
  shot({ line: L(40, 46), set: S.V, light: 'warm', sfx: [['tick', 'conversations', 0.6], ['tick', 'night', 0.6]], cam: { pos: [0.5, 7, 25], look: [0.8, 2.6, 11], fov: 50, blur: 0.25 },
    act: (lt, c) => { showMini(false); const sw = C.vSw.reset().place(3.6, 11, -PI / 2 + 0.3).setFace('happy').idle(c.t); sw.armR.rotation.x = -0.5 - Math.sin(c.t * 8) * 0.35; sw.hip.rotation.y = Math.sin(c.t * 8) * 0.25;
      vCart.visible = true; vCart.position.set(-1.8, 0, 10); vCart.rotation.y = 0.2;
      s7.forEach((s, i) => { const k = E.inOut(remap(lt, 0.2 + i * 0.32, 0.6 + i * 0.32)), x0 = 3.6 - (i % 3) * 1.3, z0 = 12.6 - Math.floor(i / 3) * 1.6; s.rest(lerp(x0, -0.4 - (i % 2) * 0.6, k), 0, lerp(z0, 10.8 - (i % 2) * 0.6, k), 0.2 * i, 0); s.scale.setScalar(1 - remap(lt, 0.6 + i * 0.32, 0.8 + i * 0.32) * 0.9); }); } });
  // 8 the one who talks the most: the old millionaire on his balcony
  shot({ line: L(47, 56), set: S.M, title: 'THE OLD MILLIONAIRE', sfx: [['whoosh', 0, 0.5], ['thud', 'old', 0.7]], cam: { pos: [7, 11.5, 30], look: [0, 12.5, -2], fov: 46, blur: 0.15, to: { pos: [4, 12.5, 22] }, ease: 'out' },
    act: (lt, c) => { const r = C.mR.reset().place(0, -2.2, 0, 10.45).pose('hips'); flap(r, c.t, 'angry', 'mad'); s8.forEach((s, i) => s.drop(lt - (0.25 + i * 0.7), mouth(r), 8.4, [(i - 1) * 0.8, 2.2], 0.3)); } });
  // 9 forty years complaining from his balcony
  shot({ line: L(57, 65), set: S.M, sfx: [['thud', 'years', 0.6], ['thud', 'from', 0.6]], cam: frame(0, -2.2, { size: 'close', y: 10.45, h: 1.2, side: 18, low: 0.05 }),
    act: (lt, c) => { const r = C.mR.reset().place(0, -2.2, 0.2, 10.45).pose({ aR: [70, 30], aL: [10, 10] }); r.armR.rotation.x += Math.sin(c.t * 9) * 0.2; flap(r, c.t, 'angry', 'mad'); s9.forEach((s, i) => s.drop(lt - (0.05 + i * 0.34), mouth(r), 8.2, [(i % 3 - 1) * 1.2, 2.4], 0.4 * (i % 2 ? 1 : -1))); } });
  // 10 now he lives shut in behind a mountain of stones
  shot({ line: L(66, 75), set: S.M, sfx: [['rise', 'mountain', 0.5]], cam: { pos: [0, 4, 44], look: [0, 7, 0], fov: 48, blur: 0, push: 0, to: { pos: [-6, 16, 36], look: [0, 9, 0] }, ease: 'inOut' },
    act: (lt, c) => { C.mR.reset().place(0, -2.2, 0, 10.45).pose('hips').setFace('mad').idle(c.t); } });
  // 11 that he made himself with his own words
  shot({ line: L(76, 82), set: S.M, sfx: [['thud', 'words', 0.8]], cam: { pos: [9, 14, 15], look: [0, 10.5, 0], fov: 50, blur: 0.3 },
    act: (lt, c) => { const r = C.mR.reset().place(0, -2.2, 0.4, 10.45).setFace('smug').idle(c.t); if (lt > c.w('created') - 0.2 && lt < c.w('words')) flap(r, c.t, 'angry', 'mad'); s11.drop(lt - (c.w('words') - 0.45), mouth(r), 8.3, [0.6, 2.5], 0.5); } });
  // 12 me too, I talk too much
  shot({ line: L(83, 87), set: S.V, sfx: [['pop', 'much', 0.5], ['pop', 'too', 0.5]], cam: frame(2, 10, { size: 'medium', h: 0.92, side: -10 }),
    act: (lt, c) => { showMini(false); const n = C.vN.reset().place(2, 10, 0).pose('open'); flap(n, c.t, 'talk', 'joy'); s12.forEach((s, i) => { if (i < 5) s.rest(2 + (i - 2) * 1.0, 0, 10.9 + (i % 2) * 0.7, i, 0); else s.drop(lt - (0.05 + (i - 5) * 0.3), mouth(n), 0, [(i % 2 ? 1 : -1) * 0.7, 1.3], 0.3); }); } });
  // 13 once I told a joke so long...
  shot({ line: L(88, 94), set: S.BR, sfx: [['tick', 'joke', 0.5], ['tick', 'long', 0.5]], cam: frame(2, 3, { size: 'full', h: 0.92, side: -12 }),
    act: (lt, c) => { const n = C.bN.reset().place(2, 3, -0.2).pose('open'); flap(n, c.t, 'joy', 'talk'); n.hip.rotation.z = Math.sin(c.t * 9) * 0.05;
      s13.forEach((s, i) => s.drop(lt - (0.05 + i * 0.16), mouth(n), 0, [((i * 37) % 7 - 3) * 0.6, 1.2 + (i % 3) * 0.5], 0.4)); } });
  // 14 ...that I couldn't leave my room for two days
  shot({ line: L(95, 103), set: S.BR, sfx: [['sad', 'leave', 0.6]], cam: { pos: [-2, 7, 17], look: [6, 3.6, -1], fov: 55, blur: 0.25 },
    act: (lt, c) => { S.BR.pile.visible = true; const n = C.bN.reset().place(1.5, 4, PI * 0.72).pose('reach').setFace('cry'); n.hip.rotation.x = 0.25; n.hip.position.z = Math.sin(c.t * 5) * 0.1; dots.at(lt - c.w('days'), n); } });
  // 15 so I built a machine
  shot({ line: L(104, 108), set: S.WS, sfx: [['tick', 'built', 0.8], ['tick', 'a', 0.8], ['ding', 'machine', 0.7]], cam: { pos: [0, 6, 18], look: [0.5, 3.8, -0.5], fov: 55, blur: 0.25 },
    act: (lt, c) => { const n = C.wNh.reset().place(-2.4, 2.6, PI / 2 - 0.25).setFace('serious'); n.armR.rotation.x = -1.6 - Math.abs(Math.sin(c.t * 8)) * 1.0; sp15.at(lt - c.w('machine'), [1.5, 0, 0], 1.2); blink(c); } });
  // 16 hero shot: THE WHISPER MACHINE
  shot({ line: L(109, 111), set: S.WS, title: 'THE WHISPER MACHINE', sfx: [['sparkle', 0.05, 0.8]], cam: { pos: [3, 4.6, 15], look: [3, 4, -1.4], fov: 52, blur: 0.2, to: { pos: [3, 4.8, 10.5] }, ease: 'out' },
    act: (lt, c) => { blink(c); sp16.at(lt - 0.05, [3, 0, 0], 1.3); } });
  // 17 you talk into the tube
  shot({ line: L(112, 116), set: S.WS, cam: { pos: [-8.5, 5.8, 8], look: [-0.6, 4.6, 0.4], fov: 50, blur: 0.4 },
    act: (lt, c) => { const n = C.wN.reset().place(-0.4, 1.7, PI, 0.7); flap(n, c.t, 'talk', 'smile'); const k = remap(lt, 0.25, c.d - 0.1); if (k > 0 && k < 1) { s17.rest(-0.4, lerp(3.6, 3.9, k), lerp(1.1, 0.2, k), 0, 0); s17.scale.setScalar(1 - k * 0.8); } blink(c); } });
  // 18 ...and your words come out as feathers
  shot({ line: L(117, 123), set: S.WS, sfx: [['pop', 'come', 0.6], ['pop', 'feathers', 0.6]], cam: { pos: [9, 7, 13], look: [7, 6.5, -1.4], fov: 52, blur: 0.3 },
    act: (lt, c) => { C.wN.reset().place(-0.4, 1.7, PI, 0.7).setFace('talk').talk(c.t); const h = S.WS.machine.hornPos; pf17.at(lt - c.w('come') + 0.15, [3 + h[0], h[1], -1.4 + h[2]], [1.2, 0.9, 0.5], 1.6); blink(c); } });
  // 19 it worked!
  shot({ line: L(124, 125), set: S.WS, sfx: [['sparkle', 0, 0.9]], cam: frame(-0.4, 4, { size: 'medium', h: 0.92, side: 10 }),
    act: (lt, c) => { const n = C.wN.reset().place(-0.4, 4, 0).pose('cheer').setFace('joy'); n.jump(remap(lt, 0, 0.45), 0.8); sp19.at(lt, [-0.4, 0, 4], 1); pf19.at(lt + 0.3, [-0.4, 9, 4.5], [0, -0.6, 0.2]); } });
  // 20 people could shout at each other in the square
  shot({ line: L(126, 139), set: S.V, sfx: [['pop', 'shout', 0.6], ['pop', 'square', 0.6]], cam: frame(0, 10, { size: 'full', side: 0, dist: 1.25, h: 1.15 }),
    act: (lt, c) => { showMini(false); C.vMiniA.visible = C.vMiniB.visible = true; const a = C.vF[1].reset().place(-3.6, 10, PI / 2 - 0.2).pose({ aR: [95, -15] }); flap(a, c.t, 'angry', 'mad'); const b = C.vF[5].reset().place(3.6, 10, -PI / 2 + 0.2).pose({ aR: [95, -15] }); flap(b, c.t + 0.3, 'angry', 'mad');
      pf20a.at(lt - c.w('shout') + 0.2, [-2.2, 4.6, 10.4], [1.4, 0.3, 0.2], 1.4); pf20b.at(lt - c.w('shout') + 0.5, [2.2, 4.6, 10.4], [-1.4, 0.3, 0.2], 1.4); } });
  // 21 without hurting anyone
  shot({ line: L(140, 142), set: S.V, sfx: [['boing', 'anyone', 0.4]], cam: frame(-1, 11, { size: 'close', h: 0.9, side: 12 }),
    act: (lt, c) => { showMini(false); C.vF[2].reset().place(-1, 11, 0.2).setFace(lt > c.w('hurting') ? 'joy' : 'happy').idle(c.t); pf21.at(lt + 0.6, [-1, 8.6, 11.3], [0, -0.7, 0.1]); } });
  // 22 everybody wanted one
  shot({ line: L(143, 145), set: S.V, sfx: [['whoosh', 0, 0.4]], cam: frame(0, 10, { size: 'wide', side: -6, dist: 0.85 }),
    act: (lt, c) => { showMini(false); C.vMiniN.visible = true; C.vN.reset().place(0, 8, 0).pose({ aR: [120, -10], aL: [40, 40] }).setFace('joy').idle(c.t);
      [[-4, 10.5], [-6.5, 9], [4, 10.5], [6.5, 9], [-9, 11], [9, 11]].forEach(([x, z], i) => { const a = C.vF[i].reset().place(x, z, x < 0 ? 1.1 : -1.1).pose(i % 2 ? 'cheer' : 'reach').setFace('joy'); a.jump((c.t * 1.8 + i * 0.3) % 1, 0.5); }); } });
  // 23 but that night, the old millionaire...
  shot({ line: L(146, 151), set: S.DN, sfx: [['whoosh', 0, 0.4]], cam: follow(lt => [11 - lt * 2.6, 0, 5], [5, 4.5, 12], { lookY: 4.6, fov: 52, blur: 0.2 }),
    act: (lt, c) => { C.dR.reset().place(11 - lt * 2.6, 5, -PI / 2).walk(c.t, 0.8).setFace('smug'); C.dR.armR.rotation.x = -0.3; } });
  // 24 knocked on my door with a stone that said...
  shot({ line: L(152, 160), set: S.DN, sfx: [['thud', 'knocked', 1.1], ['thud', 'door', 1.1], ['thud', 'stone', 1.0]], cam: { pos: [-11, 6, 14], look: [-1.2, 4.4, 1.2], fov: 52, blur: 0.3 },
    act: (lt, c) => { const r = C.dR.reset().place(0, 2.6, -2.25).setFace('mad'); const hit = t0 => Math.exp(-Math.pow((lt - t0) * 7, 2)); const k = Math.max(hit(c.w('knocked')), hit(c.w('door')), hit(c.w('stone'))); r.armR.rotation.x = -1.4 - k * 0.7; r.armR.rotation.z = -0.2; } });
  // 25 "DÁMELA"
  shot({ line: L(161, 164), set: S.DN, sfx: [['thud', 0.02, 1.0]], cam: { pos: [-1.2, 4.9, 10.4], look: [-1.2, 4.5, 3.6], fov: 50, focus: [-1.2, 4.5, 3.6], blur: 0.9, push: 0.12 },
    act: (lt, c) => { C.dR.reset().place(-1.2, 0.8, 0).pose('carry').setFace('angry'); s25h.visible = false; s25.rest(-1.2, 4.0, 3.6, 0, Math.sin(lt * 20) * 0.04 * (1 - remap(lt, 0, 0.3))); } });
  // 26 he offered me all his money for the machine
  shot({ line: L(165, 173), set: S.DN, sfx: [['ding', 'money', 0.6]], cam: { pos: [-0.8, 5.4, 15], look: [-0.8, 4, 1.8], fov: 52, blur: 0.3 },
    act: (lt, c) => { s25h.visible = true; C.dRb.reset().place(1.6, 3.0, -2.0).pose({ aL: [45, -6], aR: [45, -6] }); flap(C.dRb, c.t, 'smug', 'say'); C.dNm.reset().place(-3.08, 1.2, 1.1).setFace('worried').idle(c.t).pose({ aR: [60, -10] }, 1); } });
  // 27 I told him no
  shot({ line: L(174, 176), set: S.DN, sfx: [['boing', 'no', 0.35]], cam: { pos: [-2.4, 4.4, 6.2], look: [-3.0, 3.9, 1.0], fov: 55, blur: 0.8 },
    act: (lt, c) => { const n = C.dNm.reset().place(-3.08, 1.0, 0.15).setFace('serious').pose({ aR: [60, -10] }, 1); n.head.rotation.y = Math.sin(remap(lt, c.w('no') - 0.1, c.w('no') + 0.7) * PI * 3) * 0.35; } });
  // 28 ONE MONTH LATER: the village is buried in feathers
  shot({ line: L(177, 179), set: S.VF, title: 'ONE MONTH LATER', sfx: [['whoosh', 0, 0.6]], cam: drone([0, 3, 6], { h: 28, back: 40, drift: [-5, -2, -8] }),
    act: (lt, c) => { C.fF.forEach((a, i) => a.reset().place(-10 + i * 4, 8 + (i % 3) * 4, i % 2 ? 0.4 : -0.4).setFace('talk').talk(c.t + i)); } });
  // 29 the whole village was full of feathers
  shot({ line: L(180, 186), set: S.VF, cam: { pos: [-9, 2.5, 30], look: [0, 5, 6], fov: 55, blur: 0.15, push: 0, to: { pos: [-4, 4.5, 21] }, ease: 'inOut' },
    act: (lt, c) => { C.fF.forEach((a, i) => { a.reset().place(-9 + i * 3.6, 10 + (i % 2) * 3, (i % 2 ? 1 : -1) * 0.6).pose({ aR: [95, -15] }); flap(a, c.t + i * 0.37, 'say', 'neutral'); }); } });
  // 30 nobody swept
  shot({ line: L(187, 188), set: S.VF, sfx: [['sad', 0.1, 0.5]], cam: frame(0, 6.7, { size: 'full', h: 1.15, side: -20 }),
    act: (lt, c) => { const s = C.fSw.reset().place(0, 6.7, 0).sit(1.0).setFace('sleepy').idle(c.t); s.armR.rotation.x = -0.1; s.armR.rotation.z = -0.9; s.head.rotation.x = 0.25; } });
  // 31 nobody listened
  shot({ line: L(189, 190), set: S.VF, cam: frame(0, 10, { size: 'full', h: 1.15, side: 12, dist: 0.85 }),
    act: (lt, c) => { const a = C.fF[3].reset().place(-1.8, 10, -0.7).pose({ aR: [95, -15] }); flap(a, c.t, 'angry', 'say'); const b = C.fF[0].reset().place(1.8, 10, 0.7).pose({ aR: [95, -15] }); flap(b, c.t + 0.2, 'say', 'neutral');
      pfF[0].at(lt + 0.4, [-2.6, 4.6, 11.0], [-1, 0.3, 0.8], 1.2); pfF[1].at(lt + 0.9, [2.6, 4.6, 11.0], [1, 0.3, 0.8], 1.2); } });
  // 32 everybody talked at the same time
  shot({ line: L(191, 197), set: S.VF, cam: handheld(frame(0, 11, { size: 'wide', dist: 1.0, side: -5 }), 1.2, 7),
    act: (lt, c) => { const P = [[-7, 10], [-3.5, 13], [0, 9.5], [3.5, 13], [7, 10], [-5, 6.5], [5, 6.5], [0, 15], [-9, 14], [9, 14]]; [...C.fF, ...C.fF2].forEach((a, i) => { const [x, z] = P[i]; a.reset().place(x, z, ((i * 1.7) % 3 - 1) * 0.8).pose({ aR: [95, -15] }); flap(a, c.t + i * 0.23, i % 2 ? 'angry' : 'say', 'neutral'); if (i < 8) { const r = a.root.rotation.y; pfF[i].at(lt + i * 0.17, [x + Math.sin(r) * 1.2, 4.6, z + Math.cos(r) * 1.2], [Math.sin(r), 0.4, Math.cos(r)], 1.1); } }); } });
  // 33 nobody understood anyone any more
  shot({ line: L(198, 203), set: S.VF, sfx: [['boing', 'anymore', 0.4]], cam: frame(0, 10, { size: 'medium', h: 1.15, dist: 1.25 }),
    act: (lt, c) => { const a = C.fF[1].reset().place(-1.8, 10, 0.3).pose('shrug').setFace('worried').idle(c.t); const b = C.fF[4].reset().place(1.8, 10, -0.3).pose('shrug').setFace('worried').idle(c.t); q1.at(lt - 0.1, a); q2.at(lt - 0.35, b); } });
  // 34 then I saw the old millionaire come out of his mountain
  shot({ line: L(204, 214), set: S.MF, sfx: [['rise', 'come', 0.5]], cam: { pos: [9, 9, 33], look: [0, 9, 6], fov: 48, blur: 0.15, to: { pos: [6, 8, 28], look: [0, 7, 9] }, ease: 'inOut' },
    act: (lt, c) => { const k = remap(lt, 0.2, c.d), z = lerp(5, 14, k), r = Math.abs(z - 6), y = 9.5 * Math.sqrt(Math.max(0, 1 - (r / 15) ** 2)); const a = C.mfR.reset().place(0, z, 0, y - 0.1).walk(c.t, 0.6).setFace('sad'); a.hip.rotation.x = 0.15; } });
  // 35 he walked to the square without the machine
  shot({ line: L(215, 223), set: S.VF, cam: follow(lt => [-10 + lt * 3.2, 0, 13], [-4, 4.2, 12], { lookY: 4.2, fov: 55, blur: 0.2 }),
    act: (lt, c) => { C.fR.reset().place(-10 + lt * 3.2, 13, PI / 2 - 0.3).walk(c.t, 0.75).setFace('sad'); [[-6, 8], [-1, 7.5], [4, 8.5]].forEach(([x, z], i) => C.fF[i].reset().place(x, z, 0.4).setFace('gasp').lookAt(-10 + lt * 3.2, 13).idle(c.t)); } });
  // 36 he opened his mouth and said a single word
  shot({ line: L(224, 231), set: S.VF, cam: frame(2, 12, { size: 'close', h: 1.2, side: 8, push: 0.1 }),
    act: (lt, c) => { C.fR.reset().place(2, 12, 0).setFace(lt > c.w('opened') && lt < c.w('word') ? 'gasp' : lt >= c.w('word') ? 'say' : 'sad').idle(c.t, 0.4); } });
  // 37 down fell a tiny stone, shiny and perfect
  shot({ line: L(232, 240), set: S.VF, sfx: [['fall', 'fell', 0.5], ['tick', 'tiny', 0.8], ['sparkle', 'shiny', 0.9]], cam: { pos: [3.6, 6.5, 19], look: [2.4, 5, 12.5], fov: 50, blur: 0.4, to: { look: [2.4, 0.8, 13.4] }, t0: 0.15, t1: 1.3, ease: 'inOut' },
    act: (lt, c) => { const r = C.fR.reset().place(2, 12, 0).setFace('say').idle(c.t, 0.3); s37.drop(Math.max(0, lt - 0.05) * 0.55, mouth(r), 0.15, [0.1, 0.55], 0); sp37.at(lt - c.w('shiny'), [2.1, 0, 13.4], 0.6); } });
  // 38 it said: PERDÓN
  shot({ line: L(241, 243), set: S.VF, sfx: [['ding', 'sorry', 0.7]], cam: { pos: [2.1, 1.5, 17.6], look: [2.1, 0.6, 13.3], fov: 45, focus: [2.1, 0.6, 13.3], blur: 0.8, push: 0.1 },
    act: (lt, c) => { s38.rest(2.1, 0.15, 13.3, 0, 0); C.fN.reset().place(-1.5, 7, 0.3).setFace('joy').idle(c.t); C.fR.reset().place(2.6, 10.5, 0).setFace('smile').idle(c.t); } });
  // 39 and you, which word would weigh the most if you said it today?
  shot({ line: L(244, 256), set: S.V, sfx: [['pop', 'you', 0.6]], cam: frame(1, 12, { size: 'close', h: 0.92, side: -6, push: 0.09 }),
    act: (lt, c) => { showMini(false); const n = C.vN2.reset().place(1, 12, 0).pose('open'); flap(n, c.t, 'talk', 'smile'); } });
  // 40 CTA: write it in the comments and follow for more stories
  shot({ line: L(257, 267), set: S.V, sfx: [['sparkle', 'follow', 0.8]], cam: { ...frame(1, 12, { size: 'full', h: 0.92 }), push: -0.05 },
    act: (lt, c) => { showMini(false); const n = C.vN2.reset().place(1, 12, 0).pose('wave').setFace('joy'); n.armR.rotation.z = -0.5 - Math.sin(c.t * 10) * 0.3; flap(n, c.t, 'joy', 'smile'); sp40.at(lt - c.w('follow'), [1, 0, 12], 0.9);
      [[-4, 9], [5, 9]].forEach(([x, z], i) => C.vF[[2, 3][i]].reset().place(x, z, -x * 0.06).pose('wave').setFace('joy').idle(c.t)); } });
}
start(build);
