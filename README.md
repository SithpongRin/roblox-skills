# Roblox-style 3D story skills

Two skills for making vertical Roblox-style 3D story videos with Three.js + Remotion.

| skill | what it does |
|---|---|
| [roblox-story-script](roblox-story-script/SKILL.md) | writes the English story script (with Khmer translation) |
| [roblox-3d-story](roblox-3d-story/SKILL.md) | makes the video: acting, camera, sound, render |

## Claude Code
Copy the two skill folders into `~/.claude/skills/`.

## Google AI Studio or any other assistant
Single files, no install:
- Script writing: https://raw.githubusercontent.com/SithpongRin/roblox-skills/main/ai-studio/1-script-writer-instructions.md
- Video making: https://raw.githubusercontent.com/SithpongRin/roblox-skills/main/ai-studio/2-video-maker-instructions.md
- Code pack: https://raw.githubusercontent.com/SithpongRin/roblox-skills/main/ai-studio/3-video-code-pack.txt

Prompt to paste (turn on URL context):

```
Read https://raw.githubusercontent.com/SithpongRin/roblox-skills/main/ai-studio/1-script-writer-instructions.md and follow it as your instructions. Reply in Khmer. Propose 3 premises for a new Roblox story.
```

## Requirements for rendering
Node.js, Python (numpy, google-genai), ffmpeg, and your own `GEMINI_API_KEY`.
