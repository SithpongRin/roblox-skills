---
name: roblox-3d-story
description: Make a ~2 minute vertical Roblox-style 3D story video (glossy blocky avatars, dense colourful sets, one-word captions, young English narrator, planted-clue story with a twist) with Three.js inside Remotion, including elbow-bending character acting, directed camera moves, depth of field, synthesized music and SFX. Proven on "The Balloons" (2026-12-05). Use when the user asks for a Roblox / Roblox-style / blox / obby-character 3D video, "another video like The Balloons", a trending Roblox story short, VDO style Roblox, or says "use the roblox skill". Not for the flat cartoon-card 3D style (cartoon-3d-short).
---

# Roblox-style 3D story video (Three.js + Remotion)

Proven example: **The Balloons**, 1080x1920, 30 fps, about 2:05.
`templates/` is a copy of that project's code. Start a new film by copying it to a new folder, then `npm install`.

The user writes in Khmer: talk to them in Khmer. Film language follows their reference videos (The Balloons: English).

## Read first
- `references/STORY_AND_LOOK.md`: story shape, voice, captions, look.
- `references/ANIMATION_AND_CAMERA.md`: how to make actions feel alive and how to shoot them. Read before animating any hand action.

## Rules
- Story, characters and narrator are always our own. Learn tone and structure from references; never copy their plot or clone their voice.
- Ask before sending any user file (reference audio, their music) to an outside service. Approval for one film does not carry to the next. Never print `GEMINI_API_KEY`.
- You cannot listen to audio. Say so; ask the user to check voice, music balance and sound sync.
- Music: the default is the synthesized score (ours). A user-supplied track is "copyright unverified": suggest uploading as Private and reading YouTube's Checks, which is no guarantee later.

## Pipeline
1. **Script** → use the `roblox-story-script` skill; it writes `script/<film>.md` in the format `voice/tts.py` parses (point `tts.py` at that file). Get the user's OK.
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
