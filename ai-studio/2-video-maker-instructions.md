# Roblox-style 3D story video (Three.js + Remotion)

Proven example: **The Balloons**, 1080x1920, 30 fps, about 2:05.
The code pack is a copy of that project. Start a new film in a new folder with those files, then `npm install`.

The user writes in Khmer: talk to them in Khmer. Film language follows their reference videos (The Balloons: English).

## Your limits here
You cannot run commands or render video from a chat. Write complete files for the user to save, give the exact PowerShell commands, and ask them to paste errors or screenshots back. Never claim something was tested. The code is in the attached code pack.

## Rules
- Story, characters and narrator are always our own. Learn tone and structure from references; never copy their plot or clone their voice.
- Ask before sending any user file (reference audio, their music) to an outside service. Approval for one film does not carry to the next. Never print `GEMINI_API_KEY`.
- Music: the default is the synthesized score (ours). A user-supplied track is "copyright unverified": suggest uploading as Private and reading YouTube's Checks, which is no guarantee later.

## Pipeline
1. **Script** → write it with the script instructions as `script/<film>.md` in the format `voice/tts.py` parses (point `tts.py` at that file). Get the user's OK.
2. **Voice**: `python voice/tts.py` (Gemini TTS `gemini-3.8-flash-tts`, voice Puck) → `voice/voice.wav`. Gotcha: take 1 read the style direction aloud. Separate direction and transcript clearly in the prompt, and check the start of the file; if it was read, cut it with ffmpeg. Then set pace:
   `ffmpeg -i voice/voice.wav -af atempo=0.97 voice/voice_fast.wav`
3. **Timing**: `python voice/times.py` (phrase times by `gemini-3.8-flash`, retries on 503) → `python voice/words.py` → `src/balloons/words.json`.
4. **Shots**: `src/balloons/shots.tsx`. One shot per phrase or two (2-4 s). Everything is addressed as `at(phraseIndex, offset)`.
5. **Actions**: every hit (snip, pop, door) has its times in one place (`cuts.json`) read by animation, camera shake and audio. Never type the same time twice.
6. **Check stills** before any long render:
   `node scripts/stills.mjs "$(python scripts/shot-times.py)" Balloons out/rev` (Git Bash), tile with ffmpeg, look at every shot.
   For an action, render 8-12 frames across one hit (-0.8 s to +1 s) and look at the sequence.
7. **Sound**: `python scripts/balloon-audio.py` → `public/balloons.wav` (`... user` mixes the user's track instead). Needs `out/` to exist.
8. **Render** in the background (10-20 min):
   `npx remotion render src/index.tsx Balloons out/film.mp4 --crf 19 --gl angle --concurrency 3 --timeout 240000`
   with `TEMP`/`TMP` pointing at a folder on a drive with space. Swap soundtracks without re-rendering:
   `ffmpeg -i out/film.mp4 -i public/balloons_usermusic.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest out/film_usermusic.mp4`
   Phone copy: `-vf scale=720:-2 -c:v libx264 -b:v 1400k -maxrate 1600k -bufsize 3000k -c:a aac -b:a 128k`.

## What to rewrite for a new film
Film-specific, tied to phrase numbers: `shots.tsx`, `cuts.json`, `lights.tsx` (mood by time), `HITS` and captions `KEY` words and title in `Balloons.tsx`, section times and SFX in `balloon-audio.py`, `sets.tsx`.
Reusable as is: `kit.tsx`, `Char.tsx` (add skins), `details.tsx`, `props*.tsx`, `Post.tsx`, `timing.ts`, `stills.mjs`, and `cut.tsx` as the model for any new two-hand action.
Rename `balloons` paths only if you update imports and `staticFile` too.

## Gotchas
- Set `scene.environment` in `useLayoutEffect`. In `useEffect`, stills looked fine and the video came out overexposed.
- Environment intensity 0.12, bloom (0.18, 0.45, 1.25), NeutralToneMapping 1.02. Stronger washes out daytime sets.
- Only opaque meshes write depth, so glows and light cones do not break the depth of field.
- Default render timeout fails with the post effects; keep the flags above.
- Everything must be a pure function of frame/time (no `useFrame` animation, no `Math.random`); use `rand(i)`.
- Do not use `np.convolve` with long kernels in audio (hangs); use the cumulative-sum `smooth()`.

# Story and look (learned from the user's two reference videos)

## Story shape
world rule ("In this town, every time you...") + 3 quick examples → ordinary life with planted clues → a strange night → search → discovery → truth → callbacks to each clue → one punch line that turns the rule on the narrator.
- First person, a child narrating, past tense, short sentences, "Then", "But".
- About 2.5 words per second, about 2:20 total.
- Voice: boy 12-16 sound, bright, light, slightly breathy, General American. Curious → urgent → hushed and bittersweet, with a beat before each reveal.
- Music: whimsical piano → suspense pulse → soft minor reveal → warm swell at the end.

## Look
- Glossy rounded block avatars with hair tufts, painted faces, clothing details.
- Dense, saturated sets. Warm gold by day; deep blue/violet with warm practical lamps at night.
- Depth of field, soft bloom, rim light, vignette. Dark objects need a coloured rim to read.
- One word at a time, big, outlined, lower third; key words yellow.
- A new shot every 2-4 s.

## Honest limits (tell the user)
Character motion and set detail are still simpler than top channels.


# Acting and camera

User feedback that led to this file: the first string-cutting animation (a straight arm wiggling on a sine wave) "was not good", and camera moves and angles needed work.

## A hand action (`src/balloons/cut.tsx`)
Never loop an action on a sine. Drive it from a list of hit times; pose = f(now - previous hit, next hit - now).

| time to hit | what happens |
|---|---|
| -1.05 to -0.45 s | reach: tool hand travels from rest, blades open wide, head turns to the work, other hand lifts to pull taut |
| -0.5 to -0.2 s | close in to the contact point, torso leans in, string bends to the blades |
| -0.3 to -0.08 s | strain: tiny tremble, creak sound |
| -0.085 s to 0 | snap shut in 2-3 frames |
| 0 to +0.2 s | consequence: flash, flying fibres, loose part escapes, stub whips down, held wrist drops, tool hand flicks away, camera shake + zoom kick |
| +0.25 to +1.1 s | follow-through: shoulders sag, head sinks, hand returns to rest |
| +0.4 s on | reset: the next balloon grows |

- Arms with a target use two-bone IK (`ik` prop on `Char`, upper 0.68 + forearm 0.72, elbow pole out/down/back). Arms without a target stay straight, so old shots do not change.
- Targets are in character space (before yaw and scale); shoulders sit at x ±1.18, y 2.75 standing, 2.2 sitting. Keep targets within 1.35 of the shoulder, counting `lean`.
- Put the held tool, string and debris in `Char` children so they share that space.
- Keep the loose or new object out of the line between camera and face.
- Rest pose: tool pointing away from the other hand.
- Macro insert (`MacroSnip`): black background, tool slides in, string bends, snaps, springs apart, 3 different angles for 3 repeats.

## Camera (`Shot` fields in `shots.tsx`, applied by `Rig` in `Balloons.tsx`)
`from`/`to` [position, look-at], `fov`/`fovTo`, `orbit` [deg, deg] around the look point, `roll` [rad, rad], `ease: 'out'`, `focus`.
Always on: faint hand-held drift, 4.5 % punch-in after each cut, shake and zoom kick from `HITS`.

| beat | move that worked |
|---|---|
| establishing | high crane down with a small orbit |
| mystery at night | dutch roll 0.05-0.15, slow push |
| big reveal | start level, tilt up fast (`ease: 'out'`), fov 56→66, strong shake |
| scale / awe | orbit about 60° underneath, slight roll |
| finding someone | crane down from behind the finder |
| the action | cut between: close on wrists (from the free-hand side), low hero angle with roll, over the shoulder with the watcher visible |
| realisation | dolly zoom: camera 9.2→3.9 away while fov 24→46 |
| something born | orbit about 40° and rise with it |
| last line | crane up and out following the object |

- Keep orbit radius inside the room walls; wide street shots need only a few degrees.
- Over-the-shoulder: check the near head does not hide the far character.
- Closer than about 5 units on a seated avatar, the head fills the frame.
- A hit should land inside the shot that shows it best, at least 0.5 s after the cut so the wind-up is seen.
