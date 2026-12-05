"""voice/phrases.json (phrase times) + pauses -> src/balloons/words.json (word-by-word captions)."""
import json, re, subprocess, wave
log = subprocess.run(['ffmpeg','-hide_banner','-i','voice/voice_fast.wav','-af','silencedetect=n=-40dB:d=0.12','-f','null','-'],capture_output=True,text=True,encoding='utf-8',errors='ignore').stderr
st = [float(x) for x in re.findall(r'silence_start: (-?[\d.]+)', log)]
en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
sil = list(zip(st, en))
with wave.open('voice/voice_fast.wav') as w: total = w.getnframes()/w.getframerate()
text = open('voice/narration.txt',encoding='utf-8').read().replace('\n',' ')
phr = [p.split() for p in re.findall(r'[^.,!?:]+[.,!?:]+["”]?', text) if p.split()]
times = json.load(open('voice/phrases.json'))
def snap(t, edges):
    near = [x for x in edges if abs(x-t) < 0.4]
    return min(near, key=lambda x: abs(x-t)) if near else t
def syl(w): return max(1, len(re.findall(r'[aeiouy]+', w.lower().rstrip('e.,!?"') or 'a'))) + 0.35
words, phrases, last = [], [], 0.0
for i,(p,t) in enumerate(zip(phr,times)):
    a = max(snap(t['s'], en), last); b = max(snap(t['e'], st), a+0.25)
    inner = [(x,y) for x,y in sil if x > a+0.05 and y < b-0.05]
    dur = b-a-sum(y-x for x,y in inner); ws=[syl(w) for w in p]; acc=0
    for w,v in zip(p,ws):
        u = a+acc
        for x,y in inner:
            if u >= x: u += y-x
        words.append({'w':w,'s':round(u,3),'p':i}); acc += dur*v/sum(ws)
    phrases.append({'s':round(a,3),'e':round(b,3),'text':' '.join(p)}); last=b
json.dump({'total':round(total,3),'words':words,'phrases':phrases}, open('src/balloons/words.json','w'))
print(len(words),'words', total,'s')
