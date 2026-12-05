"""Original music + synthesized SFX, ducked under the narration. Writes public/balloons.wav."""
import json, wave, subprocess
import numpy as np
SR = 48000
w = json.load(open('src/balloons/words.json'))
P = [p['s'] for p in w['phrases']]
LEN = int((w['total'] + 4) * SR)
rng = np.random.default_rng(5)
music, sfx = np.zeros((LEN, 2)), np.zeros((LEN, 2))
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def put(bus, t, sig, vol, pan=0.0):
    a = int(t * SR); b = min(LEN, a + len(sig))
    if a < 0 or a >= LEN: return
    bus[a:b, 0] += sig[:b-a] * vol * (1 - max(0, pan)); bus[a:b, 1] += sig[:b-a] * vol * (1 + min(0, pan))
def tt(d): return np.arange(int(d * SR)) / SR
def piano(m, d=2.2):
    t = tt(d); f = hz(m)
    s = sum(a * np.sin(2*np.pi*f*k*t) * np.exp(-t*(1.6+k*1.3)) for k, a in ((1,1),(2,.42),(3,.2),(4,.09)))
    return s * np.minimum(1, t/0.006) * np.minimum(1, (d-t)/0.1)
def pad(m, d, att=1.2):
    t = tt(d); f = hz(m)
    s = sum(np.sin(2*np.pi*f*det*t + i) + .25*np.sin(4*np.pi*f*det*t) for i, det in enumerate((0.996, 1.0, 1.005)))
    return s/3 * np.minimum(1, t/att) * np.minimum(1, (d-t)/att)
def noise(d, smooth):
    x = rng.standard_normal(int(d*SR))
    k = max(1, int(smooth)); return np.convolve(x, np.ones(k)/k, 'same') * np.sqrt(k)
def sweep(f0, f1, d):
    t = tt(d); return np.sin(2*np.pi*np.cumsum(np.linspace(f0, f1, len(t)))/SR)

night, reveal, truth, end = P[28], P[40], P[53], w['total'] + 4
# 1) curious: gentle arpeggios
chords = [(48,[60,64,67,72]), (45,[57,60,64,69]), (41,[57,60,65,69]), (43,[55,59,62,67])]
t, i, beat = 0.0, 0, 0.30
while t < night - 0.4:
    root, ch = chords[(i//8) % 4]
    put(music, t, piano(ch[[0,2,1,3,2,1,3,2][i%8]]+12, 1.4), 0.10, 0.35*np.sin(i))
    if i % 8 == 0:
        put(music, t, piano(root, 2.4), 0.16)
        for n in ch[:3]: put(music, t, pad(n, min(2.9, night-t), 0.7), 0.022)
    t += beat; i += 1
# 2) suspense: drone, ticking pulse, rising
for n, v in ((33,.12), (40,.06), (45,.035)): put(music, night, pad(n, reveal-night, 2.5), v)
t = night + 1; step = 0.62
while t < reveal - 0.5:
    k = (t-night)/(reveal-night)
    put(music, t, piano(45 + int(k*3), 0.35), 0.07 + 0.12*k)
    put(music, t+step/2, pad(76 + int(k*5), 0.22, 0.05), 0.012 + 0.03*k, 0.4)
    t += step; step = max(0.3, step*0.975)
put(music, reveal-3.2, pad(57, 3.2, 3.0) + sweep(110, 330, 3.2)*np.linspace(0,1,int(3.2*SR))**2*.5, 0.08)
# 3) reveal: deep swell, then sparse minor piano
put(sfx, reveal, sweep(95, 32, 2.5)*np.exp(-tt(2.5)*1.6), 0.55)
put(sfx, reveal, noise(1.6, 60)*np.exp(-tt(1.6)*2.6), 0.14)
for n in (45, 52, 57, 60): put(music, reveal, pad(n, truth-reveal, 2.0), 0.035)
for k, n in enumerate([69,72,76,71, 69,67,64,65, 69,72,77,76, 71,69,68,64]):
    s = reveal + 2.2 + k*1.5
    if s < truth-1: put(music, s, piano(n, 2.6), 0.10, 0.2*(-1)**k)
# 4) truth + ending: warm, slowly swelling
prog = [(41,[57,60,65]), (36,[55,60,64]), (43,[55,59,62]), (45,[57,60,64])]
t, i = truth, 0
while t < end - 1:
    root, ch = prog[i % 4]; g = 1 + 0.9*(t-truth)/(end-truth)
    put(music, t, piano(root, 3.2), 0.13*g)
    for n in ch: put(music, t, pad(n, min(3.5, end-t), 1.1), 0.03*g)
    for j, n in enumerate([ch[0]+12, ch[1]+12, ch[2]+12, ch[1]+24]): put(music, t+j*0.75, piano(n, 2.0), 0.075*g, 0.3*(-1)**j)
    t += 3.0; i += 1
# ---- sound effects ----
def bloop(t, v=0.17):
    put(sfx, t, sweep(260, 820, 0.16)*np.exp(-tt(.16)*14), v)
    put(sfx, t+0.07, piano(88, 0.9), v*0.35)
def snip(t, v=0.45):
    for d in (0, 0.085): put(sfx, t+d, np.diff(noise(0.06, 2), prepend=0)*np.exp(-tt(.06)*90) + np.sin(2*np.pi*4200*tt(.06))*np.exp(-tt(.06)*70)*.35, v)
def whoosh(t, v=0.12): put(sfx, t-0.22, noise(0.5, 30)*np.sin(np.pi*tt(.5)/.5)**3, v)
def step(t, v=0.18): put(sfx, t, noise(0.12, 90)*np.exp(-tt(.12)*38), v)
def creak(t, d=1.1, v=0.07):
    f = 190 + 60*np.sin(2*np.pi*1.7*tt(d)) + 25*noise(d, 2000)
    saw = (np.cumsum(f)/SR % 1) - .5
    put(sfx, t, saw*(0.5+0.5*np.sign(np.sin(2*np.pi*23*tt(d))))*np.sin(np.pi*tt(d)/d), v)
for s in (P[2]+.05, P[4]+.9, P[5]+.8, P[10]+.9, P[10]+1.12, P[10]+1.34): bloop(s)
for k in range(6): bloop(P[0]+0.3+k*0.07, 0.05)
CUTS = json.load(open('src/balloons/cuts.json'))
at = lambda i, o: P[i] + o
def strain(t, v):  # string creaking under the blades just before a snip
    d = 0.22; x = tt(d)
    put(sfx, t - d, np.sin(2*np.pi*np.cumsum(520 + 900*x/d + 60*np.sin(2*np.pi*38*x))/SR) * (x/d)**2, v)
def twang(t, v):  # the loose string springing apart
    put(sfx, t + .02, sweep(640, 240, 0.22)*np.exp(-tt(.22)*13)*(1 + .5*np.sin(2*np.pi*31*tt(.22))), v)
for i, o in CUTS['bed']: s = at(i, o); strain(s, .015); snip(s - .02, 0.22); twang(s, .05)
for i in (9, 18, 28, 40, 53, 54, 55, 56): whoosh(P[i])
for i in CUTS['macro']: s = P[i] + CUTS['macroDelay']; strain(s, .05); snip(s - .02, 0.75); twang(s, .13)
t = P[34]
while t < P[35]: put(sfx, t, np.sin(2*np.pi*2100*tt(.03))*np.exp(-tt(.03)*160), 0.22); t += 0.5
for k in range(6): step(P[35]+0.25+k*0.33)
creak(P[36]); creak(P[39]+.25, 1.3, 0.1)
for i, o in CUTS['garage']: s = at(i, o); strain(s, .022); snip(s - .02, 0.32); twang(s, .07); whoosh(s + .45, .05)
bloop(P[52]+.35, 0.12); put(sfx, P[52]+.35, sweep(220, 70, 1.2)*np.exp(-tt(1.2)*2.5), 0.2)
for k in range(4): step(P[63]+0.1+k*0.34, 0.13)
bloop(P[68]+.18, 0.2)
for k, n in enumerate((72, 76, 79, 84)): put(sfx, P[68]+.4+k*.12, piano(n, 3.0), 0.08)

# ---- voice + ducking ----
raw = subprocess.run(['ffmpeg','-loglevel','error','-i','voice/voice_fast.wav','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
v = np.frombuffer(raw, np.float32).astype(float)
voice = np.zeros(LEN); voice[:len(v)] = v[:LEN]
voice *= 0.13 / np.sqrt(np.mean(voice[np.abs(voice) > 0.01]**2))
def smooth(x, n):  # fast moving average
    c = np.cumsum(np.concatenate([np.zeros(n//2+1), x, np.zeros(n - n//2)]))
    return (c[n:n+len(x)] - c[:len(x)]) / n
env = np.sqrt(np.maximum(smooth(voice**2, 4800), 0))
duck = smooth(np.clip(env/0.05, 0, 1), 14400)
fade = np.clip((LEN/SR - np.arange(LEN)/SR)/2.0, 0, 1)
import sys
USER = 'user' in sys.argv
CUT = 76.8  # the TikTok end jingle starts after this
if USER:
    # the track the user added (a TikTok screen recording): cut its outro, loop with a 3 s crossfade
    r = subprocess.run(['ffmpeg','-loglevel','error','-i','../music_bacground.mp4','-vn','-ac','2','-ar',str(SR),'-t',str(CUT),'-f','f32le','-'],capture_output=True).stdout
    u = np.frombuffer(r, np.float32).astype(float).reshape(-1, 2)
    u = u * (0.055 / np.sqrt(np.mean(u**2)))
    X = 3 * SR; k = np.linspace(0, 1, X)[:, None]
    loop = u.copy()
    while len(loop) < LEN:
        loop = np.concatenate([loop[:-X], loop[-X:]*(1-k) + u[:X]*k, u[X:]])
    music = loop[:LEN] * np.minimum(1, np.arange(LEN)/SR/0.8)[:, None]
    sfx = sfx * 0.9
mix = voice[:, None] + music*((1 - 0.5*duck)*fade*0.8)[:, None] + sfx*(fade*0.75)[:, None]
mix = np.tanh(mix*1.05)
OUT = 'public/balloons_usermusic.wav' if USER else 'public/balloons.wav'
with wave.open('out/mix_raw.wav', 'wb') as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(mix, -1, 1)*32767).astype('<i2').tobytes())
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','out/mix_raw.wav','-af','loudnorm=I=-15:TP=-1.5:LRA=11','-ar',str(SR),OUT], check=True)
print(OUT, LEN/SR, 's')
