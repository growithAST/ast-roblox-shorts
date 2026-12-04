# AST Roblox Shorts

Make a vertical **Roblox-style story Short** (YouTube Shorts / Reels / TikTok) just by chatting with an AI assistant on your own laptop.

- Blocky game-world characters with lip-sync, walking people, cars, word captions, music and sound effects
- **Your own voice-over**: you record the script, the AI never makes a voice
- Free and local: no API keys, no accounts, no paid credits
- Works on **Mac, Windows and Linux** with Claude, Antigravity or Gemini

By Grow With AST (Abhijeet Tomar). Built on the MIT-licensed roblox-shorts kit (see [LICENSE](LICENSE)).

---

## Quick start: copy and paste this prompt

Open **Claude (Code tab)**, **Antigravity** or **Gemini CLI** on your laptop, paste this whole prompt, and the assistant does the entire setup for you:

```text
Set up and run the "ast-roblox-shorts" skill from https://github.com/growithAST/ast-roblox-shorts on this computer. Do everything yourself and only ask me for choices.

1. Install the skill: clone the repo into the skills folder of the app you are running in, in a folder named ast-roblox-shorts (skip the clone and run `git pull` if it is already there):
   - Claude / Claude Code: ~/.claude/skills/ast-roblox-shorts
   - Antigravity: ~/.gemini/antigravity/skills/ast-roblox-shorts
   - Gemini CLI: ~/.gemini/skills/ast-roblox-shorts
   (On Windows use %USERPROFILE% instead of ~. If you are not sure which app you are, or that folder is not supported, clone it to ~/ast-roblox-shorts instead.)
2. Read SKILL.md in that folder completely and follow it exactly. It installs Node.js, three.js, the rendering browser and ffmpeg by itself (5 to 15 minutes the first time): run the setup in the foreground and keep me posted.
3. Then start the flow: ask me which kind of story and how long, show 10 story ideas, write the script, and ask me to record it in my own voice. Never use an AI voice and never ask me for an API key.
4. Run only one render at a time and keep telling me the progress.

Start now.
```

If the assistant says it cannot find the skill after this, tell it: `Open ~/ast-roblox-shorts/SKILL.md and follow it.` (use the folder it cloned into).

---

## How it works (the short version)

This repo is an **AI skill**: a folder with a `SKILL.md` file that tells your AI assistant how to run the whole workflow. You install the folder once, then talk to the assistant:

> make me a roblox story

It then walks you through 7 steps. You only make choices, it runs every command:

| # | Step | You |
|---|---|---|
| 1 | Set up (first time only, 5 to 15 min) | wait |
| 2 | Story ideas | pick one |
| 3 | Script | approve or edit |
| 4 | Voice-over | record the script on your phone and send the file |
| 5 | Plan the shots | nothing |
| 6 | Build and check | approve the look (a sheet of stills) |
| 7 | Render | get the MP4, say what to change |

## What you need

- A laptop (Mac, Windows or Linux), about **1 GB free disk** and internet for the first setup
- One of: **Claude Code / Claude desktop app (Code tab)**, **Google Antigravity**, or **Gemini CLI**
- A phone or any mic to record your voice
- Node.js 20+: you do not need to install it, the skill installs it for you if missing (no admin needed)
- Optional: [whisper.cpp](https://github.com/ggml-org/whisper.cpp) for exact word timing (Mac: `brew install whisper-cpp`). Without it the video still works, the captions are just estimated.

---

## Install

Pick your app. In every case you download this repo **into the app's skills folder**, and the folder name must be `ast-roblox-shorts`.

### Claude (Claude Code, or the Claude desktop app's Code tab)

Mac / Linux:

```bash
git clone https://github.com/growithAST/ast-roblox-shorts ~/.claude/skills/ast-roblox-shorts
```

Windows (PowerShell):

```powershell
git clone https://github.com/growithAST/ast-roblox-shorts "$env:USERPROFILE\.claude\skills\ast-roblox-shorts"
```

Start a new chat in the Code tab (or run `claude` in a terminal) and say:

```
make me a roblox story
```

Only for one project? Clone into `<your project>/.claude/skills/ast-roblox-shorts` instead.

> The normal claude.ai chat (browser) cannot run this skill: it needs to run commands on your laptop. Use Claude Code or the desktop app's Code tab.

### Google Antigravity

Mac / Linux:

```bash
git clone https://github.com/growithAST/ast-roblox-shorts ~/.gemini/antigravity/skills/ast-roblox-shorts
```

Windows (PowerShell):

```powershell
git clone https://github.com/growithAST/ast-roblox-shorts "$env:USERPROFILE\.gemini\antigravity\skills\ast-roblox-shorts"
```

Or, for one workspace only, clone into `<your workspace>/.agent/skills/ast-roblox-shorts`.

Restart Antigravity (or open a new agent chat) and say `make me a roblox story`. If it does not pick the skill up, say: `Use the ast-roblox-shorts skill. Read its SKILL.md first.`

### Gemini CLI

```bash
git clone https://github.com/growithAST/ast-roblox-shorts ~/.gemini/skills/ast-roblox-shorts
```

Then run `gemini` and say `make me a roblox story`. (`/skills list` shows whether it was found.)

### Any other AI coding agent (Codex, OpenCode, Cursor...)

Clone the repo anywhere, open that folder in the agent and say:

```
Read SKILL.md in this folder and follow it. Make me a roblox story.
```

### No git?

Click the green **Code** button on GitHub, **Download ZIP**, unzip it, rename the folder to `ast-roblox-shorts` and put it in the skills folder from above.

---

## Using it

1. Open a new chat and say what you want. Examples:
   - `make me a roblox story`
   - `make a 30 second family comedy roblox short`
   - `roblox story: "In this town, every compliment makes you taller"`
   - `here is my own script: ...` (it is voiced word for word)
2. The first time it sets up a workspace folder called `roblox-shorts` in your home folder (installs three.js, a rendering browser and ffmpeg, about 400 MB). Let it finish.
3. Pick a story kind and length when it asks (family comedy, town rule, scary, school drama, chant trend, or your own).
4. **Record the approved script in your own voice**, fast and full of energy, one take, a short breath between lines. Send the file (mp3, m4a, wav or even a phone video). Hinglish scripts written in Roman letters work.
5. Check the sheet of stills, say what to change, then it renders the video to the workspace's `out/` folder.
6. Updating later: `git pull` inside the skill folder. The next chat updates your workspace by itself.

If a render takes long, it keeps posting progress. If your app stops it, just type `check the render`.

## Good to know

- One render runs at a time. Do not start a second one, it can freeze the laptop.
- A 45 second Short takes roughly 5 to 20 minutes to render depending on the laptop. Ask for `--draft` for a quick low-quality preview.
- Never paste API keys into the chat: none are needed.
- Never use an AI or text-to-speech voice with this skill: your own recording is the whole point.

## Files in this repo

| File | What it is |
|---|---|
| `SKILL.md` | The instructions the AI follows |
| `script.md`, `town-story.md`, `engagement-loop.md`, `playbook.md` | Script and directing rules |
| `examples.md`, `town-story-examples.md` | Finished example scripts |
| `api.md`, `look.md` | Engine reference and look settings |
| `template/` | The video engine and workspace (three.js, rendering, lip-sync) |

## License

MIT. Original roblox-shorts kit (c) Mr omi; AST edition (c) Abhijeet Tomar, Grow With AST. See [LICENSE](LICENSE). Textures and sounds have their own licenses inside `template/`.
