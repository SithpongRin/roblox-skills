"""One Gemini TTS call for the whole script. Usage: python voice/tts.py"""
import re, wave
from google import genai
from google.genai import types

md = open('script/balloons.md', encoding='utf-8').read().split('## Script')[1].split('## What we need')[0]
sections = []
for block in re.split(r'\n\*\*\d\. ', md)[1:]:
    lines = [l.strip() for l in block.split('\n')[1:] if l.strip() and not l.startswith('*')]
    sections.append(' '.join(lines))
text = '\n\n'.join(sections)
open('voice/narration.txt', 'w', encoding='utf-8').write(text)

direction = (
    "Read as a youthful, emotive boy storyteller with a bright, light, slightly breathy voice and a General American accent. "
    "Begin curious and lively at a brisk natural pace. Build tension and speed up from 'Then one night'. "
    "After 'Balloons. Hundreds of them.' turn soft, hushed, vulnerable and bittersweet, with longer pauses. "
    "Take a clear beat before each reveal. Read only the story:\n\n"
)
client = genai.Client()
r = client.models.generate_content(
    model='gemini-3.8-flash-tts',
    contents=direction + text,
    config=types.GenerateContentConfig(
        temperature=0.6,
        response_modalities=['AUDIO'],
        speech_config=types.SpeechConfig(voice_config=types.VoiceConfig(
            prebuilt_voice_config=types.PrebuiltVoiceConfig(voice_name='Puck'))),
    ),
)
data = b''.join(p.inline_data.data for p in r.candidates[0].content.parts if p.inline_data)
with wave.open('voice/voice.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(data)
print('seconds', len(data) / 48000, 'words', len(text.split()))
