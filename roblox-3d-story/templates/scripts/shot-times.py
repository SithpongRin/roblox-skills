# mid-point (60 %) of every shot, for review stills
import re, json
w = json.load(open('src/balloons/words.json'))['phrases']
src = open('src/balloons/shots.tsx', encoding='utf-8').read().split('export const SHOTS')[1]
s = []
for m in re.finditer(r'start: (0|at\((\d+)\))|\.\.\.\[30, 31, 32\]', src):
    if m.group(0).startswith('...'): s += [w[i]['s'] for i in (30, 31, 32)]
    elif m.group(1) == '0': s.append(0)
    else: s.append(w[int(m.group(2))]['s'])
s = sorted(set(s)) + [json.load(open('src/balloons/words.json'))['total']]
print(','.join(f'{a + (b - a) * 0.7:.2f}' for a, b in zip(s, s[1:])))
