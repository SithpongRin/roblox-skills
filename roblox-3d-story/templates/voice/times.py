"""Phrase start/end times of our own narration (Gemini), saved to voice/phrases.json."""
import json, re
from google import genai
from google.genai import types
text = open('voice/narration.txt', encoding='utf-8').read().replace('\n', ' ')
phrases = [p.strip() for p in re.findall(r'[^.,!?:]+[.,!?:]+["”]?', text) if p.strip()]
c = genai.Client()
f = c.files.upload(file='voice/voice_fast.wav')
prompt = ('The audio reads these numbered phrases in order. For EVERY phrase give the exact time in seconds (two decimals) when its first word starts and its last word ends. '
          'Return JSON: a list of {"i":number,"s":seconds,"e":seconds}, seconds as plain numbers from the start of the file.\n'
          + '\n'.join(f'{i}. {p}' for i, p in enumerate(phrases)))
import time
for attempt in range(8):
    try:
        r = c.models.generate_content(model='gemini-3.8-flash', contents=[f, prompt], config=types.GenerateContentConfig(response_mime_type='application/json', temperature=0))
        break
    except Exception as ex:
        print('retry', str(ex)[:90]); time.sleep(40)
t = json.loads(r.text)
json.dump(t, open('voice/phrases.json', 'w'))
c.files.delete(name=f.name)
print(len(phrases), len(t))
for p, x in zip(phrases, t): print(x['i'], x['s'], x['e'], p)
