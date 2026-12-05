"""Check a Roblox story script. Parses it exactly like voice/tts.py. Usage: python check_script.py script/name.md"""
import re, sys
sys.stdout.reconfigure(encoding='utf-8')
md = open(sys.argv[1], encoding='utf-8').read()
fails, warns = [], []
if '\n## Script' not in md or '\n## What we need' not in md:
    sys.exit('FAIL: needs a "## Script" heading and a "## What we need" heading after it')
body = md.split('## Script')[1].split('## What we need')[0]
sections = []
for block in re.split(r'\n\*\*\d\. ', md.split('## Script')[1].split('## What we need')[0])[1:]:
    lines = block.split('\n')
    story = [l.strip() for l in lines[1:] if l.strip() and not l.startswith('*')]
    khmer = any(re.search('[\u1780-\u17ff]', l) for l in lines[1:] if l.startswith('*'))
    sections.append((lines[0].split('**')[0].strip(), story, khmer))
if len(sections) != 6: warns.append(f'{len(sections)} sections (the beat sheet has 6)')
ranges = [(40, 60), (80, 100), (45, 65), (60, 75), (35, 50), (45, 60)]
total = 0
for n, (name, story, khmer) in enumerate(sections):
    text = ' '.join(story); words = len(text.split()); total += words
    note = ''
    if len(sections) == 6:
        lo, hi = ranges[n]
        if not lo <= words <= hi: note = f'  (guide {lo}-{hi})'
    print(f'{n+1}. {name:32} {words:4} words{note}')
    if not khmer: warns.append(f'section {n+1}: no Khmer translation line starting with "*("')
    if re.search('[\u1780-\u17ff]', text): fails.append(f'section {n+1}: Khmer text would be read aloud; start that line with "*("')
    if re.search(r'\d', text): fails.append(f'section {n+1}: digits; spell numbers out')
    for line in story:
        if not re.search(r'[.!?,:]["”]?$', line): fails.append(f'section {n+1}: no end punctuation: {line}')
    for s in re.findall(r'[^.!?]+[.!?]+["”]?', text):
        if len(s.split()) > 22: warns.append(f'section {n+1}: long sentence ({len(s.split())} words): {s.strip()}')
full = ' '.join(' '.join(s[1]) for s in sections)
phrases = [p for p in re.findall(r'[^.,!?:]+[.,!?:]+["”]?', full) if p.strip()]
sec = total / 2.55
if not 120 <= sec <= 160: warns.append(f'estimated length {sec:.0f} s is outside 120-160 s')
if sections and sections[0][1] and not sections[0][1][0].startswith('In this town'):
    warns.append('first line does not open with "In this town" (fine if intended)')
print(f'total {total} words, about {int(sec//60)}:{int(sec%60):02d} spoken, {len(phrases)} caption phrases')
for w in warns: print('WARN:', w)
for f in fails: print('FAIL:', f)
sys.exit(1 if fails else 0)
