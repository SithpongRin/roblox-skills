---
name: roblox-story-script
description: Write an original English narration script for a ~2-2.5 minute vertical Roblox-style 3D story video - a "In this town..." world rule, a child first-person narrator, planted clues, a night discovery, a twist, callbacks and a punch last line - with Khmer translation under each section, a clue ledger, a shot idea per beat, and the exact file format the voice pipeline reads. Use when the user asks for a script, story idea, premise or រឿង/ស្គ្រីប for a Roblox video, "another story like The Balloons", "សរសេរ script Roblox", or says "use the roblox script skill", even if no video is being made yet. For making the video itself use roblox-3d-story. Not for Khmer science/history shorts (script-generator).
---

# Roblox story script

Talk to the user in Khmer. The film script is English (unless they ask otherwise), with a Khmer translation under each section so they can judge it.
Worked example in the target shape: `references/EXAMPLE_the_balloons.md`.

## Rules
- The story is ours. Reference videos teach tone and structure only: never reuse their premise, characters, twist or sentences.
- A child narrates, and many viewers are young: no gore, self-harm methods, abuse shown in detail, or real people and brands. Heavy feelings (grief, money worry, loneliness) are handled gently and end with someone not alone.
- Everything must be drawable with blocky avatars in a few rooms (see Limits).

## Steps
1. **Premises.** Offer 3, one line each in Khmer plus the English world rule, and recommend one. Skip if the user already gave the idea.
2. **Ledger first, prose second.** Fill the ledger below and fix any hole before writing sentences.
3. **Draft** into `script/<name>.md` using `templates/script.md`.
4. **Check:** `python "<this skill>/scripts/check_script.py" script/<name>.md` and fix every FAIL.
5. **Read-through tests** (below), then show the user the script and ask for OK. Nothing is voiced before the OK.

## Premise recipe
An invisible human thing becomes a visible, countable object, governed by a strict rule.
`In this town, every time you <human act>, <object> <visibly happens>.`
Good premise: shows in one image; has two or three grades (colour, size, count); has a cost or a trick for hiding it; leaves one open question ("nobody has ever seen what happens when...").
Seeds to vary (do not reuse a finished film's): sleep, apologies, worries, forgotten names, promises, jealousy, saved time, kindness.

## Ledger
| item | question |
|---|---|
| rule | one sentence; 2-3 grades |
| open question | planted in the hook, answered by the discovery |
| anomaly | who does the rule seem not to touch? |
| narrator's belief | the proud or innocent wrong conclusion |
| clues (3) | ordinary details with an innocent reading AND a true reading |
| disturbance | a sound or sight at a specific odd hour |
| image | the one picture people will remember |
| truth | one line; explains the anomaly and all 3 clues |
| choice | what the narrator does about it |
| last line | turns the world rule on the narrator, 8-14 words |

## Beats (about 2:20, about 310-340 words at 2.5 words/s)
| # | beat | time | words | job |
|---|---|---|---|---|
| 1 | Hook | 0:00-0:18 | 40-60 | rule, 2-3 fast examples, open question. First sentence under 22 words |
| 2 | Normal life | 0:18-0:55 | 80-100 | age; others have the object; the anomaly; the 3 clues, mixed with harmless detail |
| 3 | Disturbance | 0:55-1:20 | 45-65 | "Then one night"; repeated sound; clock; search; stop at a barrier |
| 4 | Discovery | 1:20-1:48 | 60-75 | open the barrier; one-word reveal; describe the image; overhear one rehearsed line |
| 5 | Truth | 1:48-2:05 | 35-50 | "Then I understood." Replay each clue as a fragment; correct the narrator's belief |
| 6 | Ending | 2:05-2:20 | 45-60 | short dialogue, the choice, a small brave lie or act, the last line |

## Voice
- First person, past tense (the hook and "I'm ten" may be present).
- Short sentences, mostly under 14 words. Everyday words a ten-year-old uses.
- Chain with "But", "And", "Then". One idea per sentence.
- Show, do not explain: never name the lesson or the feeling the viewer should have.
- Dialogue: at most 5 short lines, each tagged ("he asked").
- Repeated sounds as separate sentences ("Snip. Snip. Snip.") give the animator hits.
- Spell numbers out; no "3:00", abbreviations or emoji (they break phrase timing).
- Every sentence ends with punctuation.

## Writing for the picture
A new shot comes every 2-4 s, so each sentence needs something to look at. In the notes list, per beat: set, who, the action, and one camera idea.
Limits: blocky avatars with simple arms and painted faces; 6-8 sets at most (street, school, kitchen, bedroom, stairs, one special room...); few characters; no crowds acting individually, water, or fine finger work. The special image should be one object repeated many times.

## Read-through tests (answer each honestly; rewrite on a "no")
1. Would a stranger understand the rule after two sentences?
2. Is each clue forgettable the first time and obvious the second?
3. Can the twist not be guessed from the hook alone?
4. Does the truth explain all three clues with no new rule invented late?
5. Does the last line work with only the rule in mind, and could it end the video with no explanation after?
6. Is there anything borrowed from a reference or an earlier film of ours?

## Delivery
Show in chat: title, the one-line premise in Khmer, word count and estimated length from the checker, the file link. Add a title, a one-line hook caption and a few hashtags only if asked.
Then hand over to `roblox-3d-story` when the user approves.
