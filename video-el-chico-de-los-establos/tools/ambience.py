# python3 tools/ambience.py  -> audio/music.wav
# Original cinematic underscore in the manner of the reference: a constant sub-bass drone, slow held pad chords that
# change with the mood of each scene, low taiko-like pulses in the battle, and deep impact booms on key cuts.
import json, wave
import numpy as np
SR = 48000
shots = json.load(open('shots.json')); D = shots[-1]['e'] + 0.5; N = int(D * SR); t = np.arange(N) / SR
rs = np.random.RandomState(3)
def smooth(x, n): return np.convolve(x, np.ones(n) / n, 'same')
def lp(x, a):  # one-pole low-pass, a = 0..1 (smaller = darker)
    y = np.empty_like(x); s = 0.0
    for i in range(len(x)): s += a * (x[i] - s); y[i] = s
    return y
# moods per shot index: (root Hz, chord intervals in semitones, brightness)
M = {'magic': (146.8, [0, 4, 7, 11], 0.10), 'warm': (130.8, [0, 4, 7, 14], 0.09), 'sad': (110.0, [0, 3, 7, 10], 0.06),
     'mystic': (123.5, [0, 3, 7, 14], 0.08), 'tense': (73.4, [0, 1, 7, 13], 0.05), 'dread': (69.3, [0, 3, 6, 12], 0.05),
     'night': (164.8, [0, 4, 9, 14], 0.07), 'battle': (73.4, [0, 3, 7, 12], 0.06), 'rise': (110.0, [0, 5, 7, 12], 0.09)}
plan = ['magic'] * 4 + ['warm'] * 4 + ['sad'] * 5 + ['mystic'] * 2 + ['tense'] * 7 + ['dread'] * 6 + ['sad'] * 3 + ['mystic'] * 6 + ['night'] * 6 + ['battle'] * 11 + ['rise'] * 2
plan += ['rise'] * (len(shots) - len(plan))
# 1) sub drone (always), follows the root of the mood, an octave down
root = np.zeros(N); bright = np.zeros(N); chord_at = []
for s, m in zip(shots, plan):
    a, b = int(s['s'] * SR), int(s['e'] * SR); root[a:b] = M[m][0]; bright[a:b] = M[m][2]
root[int(shots[-1]['e'] * SR):] = root[int(shots[-1]['e'] * SR) - 1]; root = smooth(root, int(0.4 * SR)); bright = smooth(bright, int(0.4 * SR))
ph = 2 * np.pi * np.cumsum(root / 2) / SR
drone = (np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.15 * np.sin(3 * ph)) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.13 * t))
drone += lp(rs.randn(N), 0.004) * 6  # rumble
# 2) pad: detuned saws per chord tone, crossfaded per mood block (blocks merge consecutive shots of the same mood)
blocks = []
for s, m in zip(shots, plan):
    if blocks and blocks[-1][2] == m: blocks[-1][1] = s['e']
    else: blocks.append([s['s'], s['e'], m])
pad = np.zeros(N)
saw = lambda f, tt: 2 * ((f * tt) % 1) - 1
for a, b, m in blocks:
    r0, iv, br = M[m]; i0 = max(0, int((a - 0.6) * SR)); i1 = min(N, int((b + 0.6) * SR)); tt = np.arange(i1 - i0) / SR
    x = np.zeros(i1 - i0)
    for k, s in enumerate(iv):
        f = r0 * 2 ** (s / 12) * (2 if k else 1)
        for d in (-0.12, 0.0, 0.13): x += saw(f * (1 + d / 100), tt + k * 0.37)
    x = lp(lp(x, br), br) * 0.5
    L = len(x); fade = np.minimum(1, np.minimum(tt / 0.6, (L / SR - tt) / 0.6)); x *= np.clip(fade, 0, 1) * (0.85 + 0.15 * np.sin(2 * np.pi * 0.2 * tt))
    pad[i0:i1] += x
# 3) battle pulse: low drum hits every beat at 100 bpm during the battle block, with a louder hit each bar
def hit(d=0.5, f0=95, f1=45, k=9): tt = np.arange(int(d * SR)) / SR; return np.sin(2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-tt * k)) / SR) * np.exp(-tt * 7) + lp(rs.randn(len(tt)), 0.05) * np.exp(-tt * 30) * 0.6
perc = np.zeros(N)
def put(x, at, g):
    i = int(at * SR)
    if 0 <= i < N: m = min(len(x), N - i); perc[i:i + m] += x[:m] * g
bt = [s for s, m in zip(shots, plan) if m == 'battle']; tb0, tb1 = bt[0]['s'], bt[-1]['e']; beat = 60 / 100; k = 0
while tb0 + k * beat < tb1: put(hit(), tb0 + k * beat, 1.0 if k % 4 == 0 else 0.55); k += 1
tn = [s for s, m in zip(shots, plan) if m in ('tense', 'dread')]; k = 0
while tn[0]['s'] + k * 1.2 < tn[-1]['e']: put(hit(0.9, 70, 38, 5), tn[0]['s'] + k * 1.2, 0.45); k += 1
# 4) impact booms + reverse swells on key cuts (shot indices)
def boom(): tt = np.arange(int(2.2 * SR)) / SR; return (np.sin(2 * np.pi * np.cumsum(28 + 70 * np.exp(-tt * 4)) / SR) * 1.6 + lp(rs.randn(len(tt)), 0.02) * 4) * np.exp(-tt * 2.2) * np.minimum(1, tt / 0.004)
def swell(d=1.0): tt = np.arange(int(d * SR)) / SR; return lp(rs.randn(len(tt)), 0.08) * (tt / d) ** 3 * 2.5
for i in [0, 4, 15, 16, 21, 32, 41, 42, 45, 49, 52, 53]:
    if i < len(shots): put(boom(), shots[i]['s'], 1.3); put(swell(), shots[i]['s'] - 1.0, 0.5)
mix = drone * 0.55 + pad * 0.5 + perc * 0.9
mix /= np.abs(mix).max() * 1.12
w = wave.open('audio/music.wav', 'w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes()); w.close()
print('ambience', round(D, 2), 's,', len(blocks), 'mood blocks')
