---
name: ast-roblox-shorts
description: ast-roblox-shorts by Grow With AST (Abhijeet Tomar), based on the open-source roblox-shorts kit (MIT, see LICENSE). Use when someone asks to make a Roblox short, a Roblox story video (family comedy like "My sister can UNDO anything", a town-rule "In this town" story, scary, school drama, or their own script), a blocky game-world story short for YouTube Shorts, TikTok or Reels, or says "make me a roblox story". Also use to set up, preview, fix or re-render one of these videos. The voice is always the person's own recorded voice-over of the script (no AI voice, no keys). Version 3.8.
---

# AST Roblox Shorts (by Grow With AST, based on roblox-shorts 3.8)

> Grow With AST edition. Made and maintained by Abhijeet Tomar for the Grow With AST channel. Built on the MIT-licensed roblox-shorts kit (copyright Mr omi, see `LICENSE`). Style rules measured from other channels are for structure only: never copy their jokes, lines or characters.

A vertical story short in a blocky game world: block avatars with pixel faces that lip-sync, a world that is different every time (suburb, meadow, town square, shop street, rooms, or a place built from a free 3D kit), people walking and cars driving, word captions, the person's own voice-over, music and sound effects. The voice is the person's own voice-over: after the script is approved they record it and give you the file. Everything else is drawn in code by the three.js engine in `template/`. The person needs no Roblox Studio, no Blender and no coding.

This skill is complete on its own: it sets up everything it needs, it times the person's own recording itself (`voice.mjs own`, word times from whisper.cpp on this computer) and it renders itself (`render.mjs`). **Never make a voice with AI** (no text-to-speech, no voice clones, no Fish Audio, no ElevenLabs, no computer read-aloud voices) and never ask for an API key. Never search a marketplace or install other skills for it.

The person only makes choices. You run every command and write every file. Explain in plain words, never show code unless asked. Never ask the person to paste a key into the chat.

## The flow

Do the steps in order. A step marked **STOP** ends your turn: show the thing, ask, and wait. If the person already gave a rule, a story or a script, skip to the step after it. If they say "just make it", pick your top idea and write the script, then stop at step 4 for their recording and at step 6.

| # | Step | The person gets | Stop? |
|---|---|---|---|
| 1 | Set up (first time only) | "Ready" | no |
| 2 | Story ideas | 10 ideas, your top 3 | **STOP: they pick one** |
| 3 | Script | the full script and its length | **STOP: they approve or edit** |
| 4 | Voice-over | a request to record the script | **STOP: they send their recording** |
| 5 | Plan | cast, places, moods in 5–8 lines | no |
| 6 | Build and check | a sheet of stills | **STOP: they approve the look** |
| 7 | Render | the video file | **STOP: what to change?** |

## Hard rules (read first)

- **Plan the shots before the scene** (step 5): every beat gets a `place` and `shots` in story.json. The video is refused without them.
- **Only this skill's `render.mjs` makes pictures and video.** Never use Blender, any other 3D program, image generators or your own drawing code instead, not even for a preview. If you can't get our render to work, stop and tell the person the exact error; a picture from another tool is never acceptable.
- **Keep the person posted, at least every 5 minutes.** While anything long runs (setup, the voice, stills, the video), never go quiet for more than 5 minutes: send one short line with the step you're on and what the last progress line says (`rendering 62% (18s of 30s, about 4 min left)`). When the video starts, tell them its `ESTIMATE:` line (it comes after the first 3 seconds are drawn, measured on this computer).
- **Few stills, small.** Check about 3 stills per line (the default `node render.mjs stills` does that), never one every half second: each still costs seconds, a minute on a slow PC. Stills are drawn at 540 (enough to judge a shot); `--full` only if the person wants a full-size picture.
- **One render at a time, ever.** Never start `render.mjs` (check, stills, video, preview) while another is running, not even in the background: two or three drawing browsers at once can freeze the person's computer. render.mjs itself waits for a running one (`WAIT:` line); wait for it, never kill it, never start a second.
- **A render that times out is not broken: run the same command again.** `render.mjs video` carries on from the last finished 10 seconds. Stills: ask for fewer at a time (`node render.mjs stills 1,4,8`).
- **Long commands and your time limit:** `node render.mjs video` (and `stills` for a long story) can take longer than one command is allowed to run. Start it in the background with its output in a log, `node render.mjs video > out/render.log 2>&1`, then read the end of `out/render.log` every 2 minutes until it shows `The video is here:` or `REFUSED`/`FAIL`, **and tell the person the `ESTIMATE:` line and the latest `rendering N%` each time you check.** Never start a second render while one is running. **Never end your turn while the render is running** ("I'll post it when it's done" does not work: you only act again when the person writes). Keep checking until it finishes. If your app forces your turn to end, say exactly: "It's still rendering (N%, about M min left). Type *check the render* and I'll look again."
- **A long story** (over 60 s or 20 lines) takes a long time on a normal PC: tell the person the `ESTIMATE:` line and offer `--res 720` or `--draft` before the full render.

### 1. Set up (first time only)

The workspace is the folder `roblox-shorts` in the person's home folder (`~/roblox-shorts` on Mac, `%USERPROFILE%\roblox-shorts` on Windows). If it already has `node_modules` and `setup.mjs`, **compare its `VERSION` file with this skill's `template/VERSION`**. The same: skip to step 2. Missing or different (the person updated the skill): update the workspace first: copy every file from `template/` over the workspace, **replacing** what is there, except `story.json`, `.env`, `history.json` and the folders `scenes/`, `voice/`, `out/`, `stills/` and `models/` (those are the person's). Then run `node setup.mjs` (step 3) and continue. Say "Updated your workspace to the new version". Without this the old engine stays and none of the fixes apply.

1. **Node.js.** Run this skill's Node check, which installs Node.js for this user only when the computer has none (no admin needed):
   - Mac or Linux: `bash <this skill>/template/install/node.sh`
   - Windows: `powershell -NoProfile -ExecutionPolicy Bypass -File <this skill>\template\install\node.ps1`

   Its last line is `NODE=<path>`. Use that path as `node` (and the `npm` next to it) for every command in this skill. A line starting with `FAILED:` says what to tell the person.
2. Copy everything inside this skill's `template/` folder into the workspace. Never copy over a file that is already there (the person's `history.json` and finished videos stay).
3. In the workspace run `node setup.mjs`. It installs three.js, a browser for drawing the frames and ffmpeg (a few minutes and about 400 MB the first time), draws one test picture and prints `READY`. A line starting with `FAIL` says what to do. **Run it in the foreground and wait for it** (give the command a 20-minute limit); never start it in the background and tell the person you will notify them: you would never see it finish. Tell the person first: "Installing now. This takes 5 to 15 minutes depending on your internet." If nothing new is printed for 5 minutes, stop it and run `node setup.mjs` again: it is safe to repeat and carries on with what is already downloaded.
4. **Word timing.** Run `node voice.mjs check`. `READY` means whisper.cpp and a model are on this computer: the person's recording gets exact word times. If it says `missing`, the video still works (lines are cut at the breaths between them, word times estimated); tell the person once that installing whisper.cpp (`brew install whisper-cpp` plus a ggml model in `~/.whisper-models/`) makes the captions exact. No keys, no accounts.
5. Tell the person "Ready".

**One video at a time.** The video is built in the workspace itself (`story.json`, `voice/`, `scenes/<name>.js`, `stills/`, `out/`). Before starting a new story when the workspace already has one, move that video's `story.json`, `voice/`, `out/`, `stills/` and its scene file into `done/<its short name>/`, and put back the template's example `story.json`.

### 2. Story ideas (STOP)

**First ask which kind of story, unless they already said** (they named a kind, gave an idea or brought a script). Ask it in one message, as a numbered list they can answer with a number:

1. **Family comedy** (recommended: the most viral kind, "My sister can UNDO anything!")
2. **Town rule** ("In this town, every compliment makes you taller")
3. **Scary or mystery**
4. **School drama**
5. **Chant trend** ("My grandma won't stop hussing. Huss! Huss! Huss!": a move everyone does on the beat)
6. **My own idea or script**

Also ask the length in the same message (15, 30, 45 or 60 seconds; 45 is the default). **The look, in story.json `"look"`:** `"natural"` for town-rule, mystery, scary and school stories (the top "In this town" channels: photo sky and trees, soft real light, muted colour, one lowercase caption word low in the frame); leave it out for family comedy and chant (the bright game look). Every look keeps the same pacing. **Write their pick into story.json as `"kind"`:** `comedy` (1), `town` (2), `scary` (3), `school` (4), `chant` (5), `own` (6). The render's pace and places checks follow it. **Plan the places with the script:** the playbook moves around. A comedy or school story over 15 s needs at least 2 places (3 over 30 s), a chant story 3 (one per proof), a town story 2 different spots in town. Put each place far apart (rooms at `at: [300, 0, 0]`, `[400, 0, 0]`, … the town at 0) and cut on the change. Then: 1 → shape F in `script.md`. 2 → `town-story.md`. 3 and 4 → the matching shapes in `script.md`. 5 → shape G in `script.md` and "Chant sync" in `api.md`. 6 → their words, section 0 of `script.md`. The 10 ideas you show next are all of the kind they picked.

For a town-rule story ("In this town…", shape A), follow `town-story.md` here for steps 2 and 3 (its finished scripts are in `town-story-examples.md`). For everything else (shape F, family comedy, is the default) read `script.md` here (section 0 decides whose story it is). **A script the person brought is voiced word for word**: only split it into lines, suggest at most 3 changes and make none without a yes. With nothing given, show 10 ideas as a table (the opening line, what you see, who it is about, the last line, which shape) across at least 3 of the seven shapes in `script.md` (lead with shape F, family comedy), mark your top 3 with one line each on why, and ask which one. Offer "or tell me your own story". `examples.md` has finished scripts; never reuse them.

### 3. Script (STOP)

Write it for the length they want (default 45 s; shape F: words = seconds × 5, other shapes × 4.3). For a short one (15–25 s) use the premise + two proofs + one encounter with a roast + the twist: 5–9 lines. Show plain lines with the title and the word count, and ask: "Change anything, or is it ready for you to record?"

### 4. Voice-over (STOP)

Write `story.json` in the workspace: copy the shape of the template's `story.json`, one beat per sentence or phrase, every beat `"style": "town"`, without the `"example"`, `"seconds"` and `"voice"` fields. Add `"lang"` if the script is not English (whisper.cpp language code, e.g. `"hi"`). A Hinglish script written in Roman letters takes `"lang": "hi"`: `voice.mjs` matches whisper's Devanagari to the Roman words by sound, and listens in ~12 s pieces so long Hindi takes are not cut short.

1. **Ask the person to record the approved script.** Show the script once more as numbered lines and say, in one message:
   - "Please record this script in your own voice and send me the file (drag it into the chat, or tell me where it is saved)."
   - Read it in one take, top to bottom, word for word as written: the captions follow these exact words.
   - Fast and full of energy (these shorts run at about 4–5 words a second), with a short breath between lines, no long gaps.
   - Any phone or mic is fine; any file works (mp3, m4a, wav, a phone video). A quiet room, phone 15–20 cm from the mouth.
   - A slip is fine: just say the line again; or tell me and I will mark which take to keep.

   **STOP and wait for the file.** Never make a voice yourself, never offer an AI voice.
2. When the file arrives: `node voice.mjs own "<path to the file>"` (add `--lang <code>` for a non-English script). It keeps the recording as it is (only the silence before the first word and after the last is trimmed), times every word against the script with whisper.cpp, and writes `voice/voice.mp3`, `voice/timing.json` and `voice/mouth.json` (lip-sync).
3. Read its last line: the words a minute and how the word times were found. The target is the story shape's pace in `script.md` (240–270 for the default shape). Too slow: either ask for a faster take, or run it again with `--speed 1.05` up to `1.25` (it speeds the recording up, pitch kept; say so to the person). If it says whisper heard under half the script's words, the recording does not match the script: tell the person which lines differ and ask for a new take, or change the script to their words with their yes.
4. Tell the person the length and pace in one line and go on to step 5 (no stop). After any new recording run `node voice.mjs own` again (it rewrites the lip-sync too).

### 5. Plan the shots (no stop)

**This step is what makes the video good. Do it on paper before any scene code.** Read `playbook.md` first (how the most-viewed shorts in this look are directed: what each kind of line gets as face, pose and framing; places; pace).

**The shot plan goes into story.json, on every beat:** a `"place"` (one of the `"places"` names) and `"shots"`: one shot per clause, about one a second, each with the spoken word it starts on, a framing, and what visibly happens:
```json
{ "line": "Grandma hit mute. Dad kept yelling.", "scene": "grandma", "place": "the garden",
  "shots": [ { "on": 0,         "frame": "medium", "who": ["grandma", "dad"], "face": { "grandma": "determined", "dad": "shout" }, "does": "Grandma aims the remote at Dad and presses it hard" },
             { "on": "yelling", "frame": "low",    "who": ["dad"], "face": "mad", "does": "Dad stomps at the camera, arms waving, mouth open, no sound" },
             { "on": "yelling", "frame": "insert", "who": "thing", "text": "MUTE", "does": "the red MUTE light blinking on the remote" } ] }
```
`frame` is `medium` (the default), `face` (close-up: only for shock, fear, defeat), `low` (anger, power, cool), `wide` (arriving somewhere, a crowd), `top` or `insert` (the thing alone: give it `"thing": "gold star"` and `"owner": "dad"`, a real prop from api.md "Things, not words"; `"text"` only for a sign or note the story says someone holds up), `ots` (over the listener's shoulder at the speaker, `who: [speaker, listener]`: the OG channel uses it in every conversation) or `two` (both side by side). `who` names the characters in the shot exactly as you name them in `Classic({ name })` (`"thing"` for an insert): the render checks they are really on screen, and refuses the video if a planned person never appears. `does` names an action you can see; "stands and talks" is never a shot. `face` is the expression (one for everyone named, or one per person): pick it from the line like playbook.md section 3, and change it from shot to shot as the feeling changes. The face pack has 49: neutral smile smirk frown sad angry determined oh talk scream shout scared freezing cry happy sleep grin cute wink love cool worried teeth dizzy epic laugh squint bored tongue stare star spiral fang shy xd shock sweat tear shine mad blank. Never the same smile on everyone. Plan a new place every 2–4 lines, places that look different, the first shot in each place wide, the punchline's longest hold with its proof.

A complete worked example: `template/scenes/example-comedy.plan.json` (every line of the baby-sister story planned). Run `node render.mjs check`: it prints a `PLAN:` line for everything the plan gets wrong (too few shots, idle shots, one place, all close-ups, no wide...). Fix the plan until there are none; the video is refused while any remain. Then tell the person the plan in 5–8 lines and build without waiting:
- **The cast:** each character's look in a few words (skin, top, trousers, hair, size). Every character gets one strong colour. Never the example's kids or outfits.
- **The places:** run `node render.mjs history` to see recent videos. Give every line a place the story asks for. Build each one, in this order:
  0. **A room of a real building** (`building:<type>:<room>`, the first choice for anything indoors): types house,
     apartment, school, high school, university, cinema, office, tower, hospital, police station, fire station, town hall, church, mall, store,
     cafe, diner, gym, museum, club, party hall, library, gallery. Rooms by name (living room, kitchen, hall, bedroom, kids
     room, bathroom, classroom, cafeteria, ward, operating room, waiting room, cell, nave, shop, food court...). Every room is
     furnished procedurally; consecutive lines in rooms of the same building make the person walk in through the door; a
     shot whose `does` says sleeps / eats / showers / on the toilet / cooks / plays games / watches TV / works at the desk /
     brushes teeth / at the fridge uses the real furniture for it.
     Outside those buildings: `city:street` (the street) or `city:<building type>` (outside its front door, e.g. `city:house`,
     `city:hospital`). They are all on one street with traffic and people; going from a room to its own front door (or back)
     is a real walk through the door.
  **Pick the outside from the story, never by habit.** The street (`city:...`) is for a story that happens on a town street
  among shops and the story's buildings. Anything else gets the place it is about: a home neighbourhood → `world:suburb`; a park,
  a square → `world:plaza`; a market street → `world:market`; downtown, offices, big city → `world:downtown`; an old town → `world:oldtown`;
  fields, a farm → `world:meadow` or the farm kit; the countryside, a hike, a view → `world:hills`; the woods, a cabin, a campfire → `world:forest`;
  the beach, the sea, a pier → `world:beach` (or the coast kit); a match, a race, PE, a game → `world:sports`; a park, a playground, a picnic → `world:park`; college, university → `world:campus`; space, the moon, astronauts → `world:space`; camping, a lake → the campground kit; a skatepark, a stadium, an airport, Christmas, the Wild West,
  Tokyo, New York... → that kit. Two stories in a row never get the same kind of outside. Be inventive: the place is half the
  joke (a rule that only works at the beach, a chase through a market).
  1. **A kit** (`kit:<kit-id>`): `node pf.mjs kits <words>` lists Polyfork's ~55 free themed kits (hospital, cafe, school, farm, campground, coast, airport, stadium, pirate cove, medieval village, little tokyo, new york city...). `node pf.mjs place <kit-id>` fetches it; `kitPlace({ kit, mode: 'room' | 'yard', seed })` builds it (api.md, "Places from kits").
  2. **A world** (`world:<kind>`): `suburb`, `meadow`, `plaza`, `city`, `downtown`, `oldtown`, `market`, `forest`, `hills`, `beach`, `sports`, `park`, `campus` or `space`, with the story's own houses and cars.
  3. **A single room** (`room:<kind>`): `living`, `bedroom`, `kitchen`, `classroom`, `hallway`, `cafeteria`, `bathroom`, `office`, `diner`, `library`.
  4. **By hand** (`hand`, with a `why`): only for what nothing else has.
  Write the plan into `story.json` `"places"` (api.md, "The place plan"). Pick a theme (`sunny`, `pastel`, `autumn`, `snow`, `night`) and a seed the history doesn't show.
- **What happens, line by line:** write each shot's `does` with the words the engine acts out (step 6): who moves where, what they use, what they do, how they feel. Something appearing or vanishing: `appears`, `vanishes`, `poofs`. A note, a sign, a clock, a phone the story mentions: an `insert` shot with its `thing`. Every line should have something happening; never add an event the story doesn't have.
- **Moods:** which shots go `night`, `danger`, `memory`, `warm` or `cold`.
- **The models:** every thing a line names (a sheep, a bus, a locker) is a real free model: from the place's kit, or `node pf.mjs search <words>` then `node pf.mjs get <id>...` (api.md, "Real models"). List them in the place's `"models"`.

**Your own look** (optional): `"look"` in story.json tunes the engine's light, shading and colour; 1 is the engine's own taste and every knob has a safe range (plan-scene refuses outside it):
```json
"look": { "time": "golden", "saturation": 1.2, "contrast": 1.05, "warmth": 0.5, "brightness": 1.0, "bloom": 1.4, "ambient": 1.0, "bounce": 1.2, "sun": 1.1, "blur": 1.0 }
```
`time` morning | noon | golden (the sun's angle and colour outdoors); `saturation` 0.6-1.5; `contrast` 0.85-1.35; `warmth` -1 (cool) to 1 (warm); `brightness` 0.8-1.2; `bloom` 0-2.5 (glow on lights and whites); `ambient` 0-2 (soft shadow in creases and under feet); `bounce` 0-2 (bounced light inside rooms); `sun` 0.5-1.6 (sun strength); `blur` 0-2.5 (background blur on close shots). Leave it out for the default look. The camera's framing, angles and speed are not knobs: they stay the engine's.

**For a series people comment on, write it as the engagement loop: read `engagement-loop.md`** (premise in 2 seconds, claim then proof every second, a rival and the rule of three, the deadpan line, the family gag, a comment call that feeds the next part, the game overlays that ship in `custom/`).

**Every shot is one visible action from its line.** The most-viewed shorts never show someone standing and talking: about every second there is a cut, and the new shot shows the line's own verb (she knocks, he holds up a sign, dad lifts the house, the husband peeks out the window) while the other person reacts. Write each `does` with the verb the engine acts out: walks to / runs to / storms off / leaves, knocks, yells, argues, carries, holds up, lifts, peeks / looks out, jumps, recoils / steps back, points, laughs, cries, cheers, shrugs, facepalms, stomps, claps, waves, dances, faints, trips, hides, sits / eats / cooks / sleeps / works (with the room's furniture). Never "stands", "talks", "nods at the camera". A gesture the engine lacks: add it in `"moves"` (Extras).

**Sound and lip-sync are automatic.** The narrator's mouth follows the voice whenever they are on screen (the cast member named `me`, or set `"narrator": "<name>"` in story.json); a quoted line moves the quoted person's mouth. Every story moment gets its sound from the shot's `does` (boom/crash/slam/falls/faints → a hit, appears/vanishes → a pop, a shocked close-up → an accent). To ask for a sound yourself, put `"sfx": "hit"` on a shot (whoosh, whoosh2, swoosh, click, tick, pop, ting, camera, snap, break, hit, drop).

### Extras: when the engine doesn't have it

The engine's rules decide everything (where people stand, the camera, timing, light). When a story needs something the engine doesn't have yet, **add it yourself; never drop it from the story and never edit lib/**:

- **A gesture** (tap the mouth, knock, salute with two fingers, bark): define it in story.json `"moves"` as keyframes. A shot's `does` that says its name or one of its `words` plays it.
  ```json
  "moves": { "tap mouth": { "words": ["taps", "tapping"], "repeat": 2,
    "keys": [ { "t": 0.25, "armR": [138, -24], "head": [4, 0, 0] }, { "t": 0.4, "armR": [126, -24] } ] } }
  ```
  Degrees per channel: `armL`/`armR`/`legL`/`legR` = [forward, out] (forward 150 = arm up at the face, 90 = straight ahead; out negative = across the body), `head`/`torso` = [down or lean, turn, tilt], `lift` = studs off the ground. `t` in seconds (0-8). Rest keys at the start and end are added; `repeat` plays the keys again (taps, knocks); `loop: true` keeps it going. Built in already: wave point cheer laugh dance dance2 shrug facepalm clap nod no think cry stomp flex bow scratch salute jacks look.
- **A thing** (a balloon, a duck, a trophy): a free model (`node sk.mjs search <words>`), or parts in `"make"`.
  **Every thing a line names must be on screen** (the shovel she digs with, the hole, the chest, what is inside it): list it in the shot's `"has"`.
  The first thing listed goes into the hands when the shot's `does` says they carry it, lift it, hold it up, dig / sweep with it
  (one thing in the hands at a time; `"hold": false` keeps it on the ground). `{ "thing": "sand hole", "at": "front", "hold": false }`
  puts a thing on the ground right in front of its person (several stand side by side). Digging throws up sand by itself.
- **Anything else**: a speech bubble, a phone chat, a TV screen, ducks raining, a glowing portal. Write one file `custom/<name>.js` in the project; any shot lists it in `"has"` by name (spaces = dashes). Two kinds:
  ```js
  // custom/raining-ducks.js: a 3D thing, placed and lit by the engine like any thing; it animates itself
  export default { kind: 'thing',
    build({ T }) { const g = new T.Group(); /* three.js meshes */ return g },
    update(g, { te }) { /* te = seconds since the shot showed it */ } }
  // custom/speech-bubble.js: drawn over the picture, next to the shot's first person (at = their head on screen, null off screen)
  export default { kind: 'screen', draw(ctx, { W, H, te, at, text }) { /* 2D canvas */ } }
  ```
  Timing: `te` = seconds since the thing first appeared, `shotTe` = seconds into the current shot. A thing stays once it has
  appeared; list it again on a later shot with new fields (`{ "thing": "fridge box rocket", "launch": true }`) and the component
  gets them from that shot on: trigger an event that way (on the shot of the word), never with fixed seconds. Any frame can be
  drawn alone (stills): draw something visible at `te = 0`, no fade-in from nothing.
  Moves: a move returns to rest after its last key (+0.3 s). To hold a pose, give `"dur"` longer than the last key; `"loop": true` repeats it.
  A third kind builds a whole outdoor place the engine doesn't have (Mars, under the sea, a candy land): `custom/mars.js` with
  `export default { kind: 'place', sky: ['#c8693a', '#f2b48a'], sun: ['#ffd9b0', 1.6], people: 0, build({ T, seed, rng, theme, box, mat }) { /* ground + scenery */ return group } }`,
  used as `"build": "world:mars"`. Keep the middle (about 25 studs round the origin) flat and clear: the actors stand there; put
  scenery around it. Mark the ground mesh `userData.terrain = true`. The engine adds the sky, sun, fog, colour moods and surface textures, and films it by its rules.
  Extra fields of a `"has"` entry go to the component: `"has": [{ "thing": "speech bubble", "text": "I'm on fire today!" }]`. A `screen` shows only in the shot that lists it; a `thing` stays at its place once it has appeared, like props. Keep the game look (bold outlines, solid colours, Lilita One for text). Two examples ship in `custom/` (speech-bubble, raining-ducks): copy one to start.

- **Your own main character** (a mascot, a brand): look at the person's reference pictures, write the look, save it once:
  `node character.mjs save <name> look.json [logo.png]`, then in story.json `{ "name": "max", "character": "<name>", "why": "..." }`.
  look.json fields (all optional, the rest comes from the preset): `preset`, `skin`, `body`, `scale`, `hair {style, color}`, `face`,
  `top {kind, color, text, ink}`, `pants {kind, color}`, `wear` (e.g. `["cap", ["shades", "#2f9df0"]]`), `logo {size, y}`.
  `node character.mjs save` lists the valid values when one is wrong. The saved look is the same in every video.

### 6. Build and check (STOP)

**You write only `story.json`. The engine makes the video.** Never write or edit code in `scenes/`: `node plan-scene.mjs <name>` turns the story into a plan the engine plays (`scenes/<name>.js` is one line; anything added there is lost and breaks the look). The engine decides the places (built fresh and different for every video), where everyone stands, the camera for every shot (the playbook's framing and movement), the light, the acting and the reactions.

In `story.json`:
- `"cast"`: `[{ "name": "rosa", "preset": "lunch lady", "why": "the lunch lady who secretly runs the school" }, ...]`. Every person needs a `why` (who they are in the story). Pick presets that belong at the story's places: `node -e "import('./lib/blocky/roles.js').then(m => console.log(m.belongsAt('hospital')))"`.
- `"places"`: every place a `build`: `world:suburb|meadow|plaza|city|downtown|oldtown|market|forest|hills|beach|sports|park|campus|space`, `city:street` or `city:<building>` (outside it on the town street), `world:park:<kind>` for one kind of park (`playground`, `plaza` with a fountain, `pond` with ducks and a footbridge, `garden` with koi and a red bridge, `sports` with a skate park, `fair` with market tents; plain `world:park` picks one by the story's seed, so parks differ between videos), `building:<type>:<room>` (inside, e.g. `building:high school:cafeteria`, `building:diner:kitchen`), `room:living|classroom|diner|library|bedroom`. Add `"time": "night"` for a place at night. Several worlds in one story are fine.
- every line: its `place` and its `shots` (`on` = the spoken word it cuts on, `frame` = wide|medium|face|low|top|ots|two|insert, `who`, `does`).

**Write `does` in plain words the engine acts out** (the main person first, then `while` for what the others do):
- moving: `walks up to <name>`, `runs over to <name>`, `walks in`, `storms off`, `walks away`, `leaves`. Arriving in a new room of the same building walks them in through the door by itself.
- using things: `cooks at the stove`, `eats`, `sits`, `sleeps`, `plays games`, `watches TV`, `works at the desk`, `brushes teeth`, `showers`.
- gestures: `waves`, `points at <name>`, `cheers`, `laughs`, `claps`, `dances`, `shrugs`, `facepalms`, `nods`, `shakes his head`, `thinks`, `cries`, `stomps`, `flexes`, `bows`, `salutes`, `looks around`.
- to someone else (name them, put both in `who`): `pushes <name>`, `hits <name> with the <thing>` (also slaps, smacks, whacks), `gives <name> the <thing>`, `hugs <name>`, `high-fives <name>`. They step up to arm's length; the other one reacts by themselves: pushed or hit, they recoil and slide back (a hit makes its sound); given a thing, they take it and it is theirs from the next shot; hugged or high-fived, they do it back. The thing goes in the working hand, the one the camera sees.
- feelings set the face and the reactions: `shocked`, `scared`, `angry`, `furious`, `sad`, `smirks`, `proud`, `bored`, `sly`, `nervous`.
- magic: `appears`, `vanishes`, `poofs`, `turns into`. A thing: `"frame": "insert", "thing": "<prop>"`.

Everyone else in a shot reacts by themselves (a beat after the cut), people dealing with each other face each other, and a reaction shot gets whoever caused it in the picture. You don't write any of that.

Then `node plan-scene.mjs <name>`: it fits the cuts to the voice (about one a second) and lists anything it can't do (a room a building doesn't have, a name not in the cast). Fix those in `story.json` and run it again.

1. `node render.mjs check` lists the lines and their timing.
2. `node render.mjs stills <t1,t2,...>` with 3 times per line (near the start, middle and end, in seconds of the whole video). Read `stills/sheet.jpg` yourself and fix what's wrong before showing it:
   - every face readable, nothing cut off, nobody hidden behind a prop or a caption (the bottom third is for captions)
   - the thing each line talks about is in the picture, and every action it names is visible
   - a `CLIP` line means something passes through something: change the pose or move people at least 4.4 studs apart
   - nobody walks backward or on the spot, nobody stands inside a hedge, fence, wall or prop, no car touches a car or a person, nothing stands between the camera and the subject
   - **nobody is stuck:** compare stills a second apart; a falling, flying or walking character must be somewhere else in each one (look.md, "Falls, jumps, flights"). Sample 3–4 stills inside every action, not only one per line.
3. **The taste review:** look at the sheet against the plan and `playbook.md` section 9. For every shot ask: is the planned action visible, is it the planned framing, does the place read, would it be funny with the sound off? Redo every shot that fails before showing anything.
4. Show the person the sheet and ask what to change. Change only what they name, then make stills for those lines again.

### 7. Render (STOP)

`node render.mjs video`. It first checks every frame without drawing (seconds), refuses while any frame has a `CLIP` problem and prints `CLIP at <time> (beat N): …`: fix those and run it again. Then it prints `ESTIMATE: about N minutes from now to finish this video on this computer` and draws, printing the time left. **Tell the person that estimate before you wait.** Over 15 minutes, offer the choice in one message: 1. full quality (1080, as estimated); 2. **faster: `--res 720`** (the whole video at 720×1280, about a third faster, looks almost the same on a phone); 3. a quick look first with `--draft` (half the frames). `--res 540` is the fastest and visibly softer. Stop the running render, then run again with their choice. **If the render is stopped for any reason** (your command timed out, the session restarted, the computer slept), run the same command again: it carries on from the last finished 10 seconds, it never starts over. Never tell the person a render was lost. It ends with `The video is here: <full path>`: give the person that exact path and ask what to change. For a quick look first, `node render.mjs video --draft` draws half the frames. To change one part, edit only that line's block and render again. You can't see motion or hear sound: tell them to watch and listen once.

Optional live view: `node render.mjs preview` (start it in the background); the person opens the printed address and clicks to play with sound.

## Rules that don't bend

- **Stop at every STOP.** No build time on a story the person hasn't approved, and nothing is voiced until the person sends their own recording.
- **Only the person's own voice.** Never text-to-speech, a voice clone, a voice service or a key.
- **The person's own script is never rewritten** without their yes.
- **Every video is new:** new rule, new names, new cast, new places, a new theme or seed. The place plan and `history.json` enforce it; never work round a refusal by renaming a place or faking `"repeat"`.
- **Never turn off the frame check** or edit engine or scene code to get a render through. Change the story: a different place, a different `does`, people apart.
- **Nothing passes through anything.** Parked cars stay in the parking lanes (x 5.3 and 15.7, away from z 0); driven cars use the middle lanes (one lane at x 10.5 with Polyfork cars; otherwise x 9 and 12.2). Two people side by side stand 4.4 studs apart or more. People stand on open ground; someone meant to lean on or sit in something sets `c.touching = true` for that frame.
- **Extras and traffic come from `life()`** (NPCs walk clear lanes, cars drive spaced in one lane). Never hand-place extras on lawns or by hedges.
- **Things move like things:** a door swings on its hinge, a car drives or brakes to a stop, nothing appears out of nowhere inside a shot.
- **Sound effects** follow look.md (Sound): one sound per thing that appears, a whoosh only on a change of place, never louder than the voice. Read `out/sfx-plan.json` after every render.
- **Safe for kids:** no one is hurt on screen, no swearing, no real brands or real people on signs or in captions.
- **Say what you checked.** You see stills, not motion or sound.

## Settings in story.json

`"captions": false` (the scene draws the captions in this look), `"keys": [...]` (coloured key words: the rule's thing, names, counted numbers), `"caption"` for another caption style (api.md). Music: `"music": "audio/bg.mp3"`, `"musicVolume": 0.12`, `"sound": { "bed": "none", "music": -14 }`; no music: `"music": null` and `"sound": { "bed": "none", "music": false }`. Sound effects are automatic; `"sfx": false` turns them off. Voice: always the person's recording (`node voice.mjs own <file>`); `"lang"` sets its language for whisper.cpp (default `en`).

## Files

- `playbook.md`: how the most-viewed shorts are directed (faces, poses, framing per kind of line, places, pace). Read it before planning shots.
- `script.md`: how to write the story (seven shapes; F, family comedy, is the default; G is the chant trend). `examples.md`: finished scripts.
- `town-story.md`, `town-story-examples.md`: the town-rule story method ("In this town…"), built in: no second skill to install.
- `look.md`: pacing, shots, acting, captions and sound, measured from viral shorts.
- `api.md`: characters, faces, lip-sync, worlds, kits, models, light, camera, captions, the frame check.
- `template/`: the workspace: `setup.mjs`, `voice.mjs` (times the person's own recording), `mouth.mjs`, `render.mjs`, `pf.mjs`, the engine, `lib/blocky/`, music and sound effects, textures, fonts, the example `scenes/balloons.js` + `story.json`, `install/node.sh|ps1`.

## When something fails

- `Missing packages` or a module not found: run `node setup.mjs` again in the workspace.
- `voice/timing.json has N lines but story.json has M beats`: the lines changed after the recording was timed; if the person's recording already says the new lines, run `node voice.mjs own <file>` again, otherwise ask for a new take.
- `Failed to fetch dynamically imported module`: a beat names a scene file that doesn't exist.
- **Slow render:** every command prints `drawing with: …`. A graphics card's name there means it is in use (a 30 s video takes minutes). `drawing with: software` means no usable graphics card was found: the render then draws the 3D picture at 60 % size with lighter shadows by itself (about 3-4 times faster than full size, nearly the same look, captions stay sharp), and still takes much longer than with a card. Read the `ESTIMATE:` line to the person, offer `--draft` and a shorter video, and suggest updating the graphics driver. `--full` forces full size (several times slower). `FK_GL=d3d11` (Windows), `FK_GL=gl` or `FK_GL=vulkan` before the command tries one backend first; `FK_GL=software` forces the slow safe one if frames come out black or wrong.
- **`npm install did not finish` / `ENOTFOUND` / `ECONNRESET`:** a dropped connection. `setup.mjs` already retries 3 times; if it still fails, check the internet and run `node setup.mjs` again.
- **The rendering browser times out while starting** (no `drawing with:` line, or `did not answer`): you are probably running inside a sandbox (Codex's default in the ChatGPT app, or a workspace-write mode). The render needs full access to start its browser. Tell the person exactly: "Switch me to Full access (the permission menu under the message box), then say *try the render again*." If it still hangs with full access, run it with `FK_GL=software` (Windows PowerShell: `$env:FK_GL='software'; node render.mjs video`), which skips the graphics card.
- **`FAIL: the rendering browser could not start`:** run `node setup.mjs` (it installs the browser), then the same command again.
- **`net::ERR_ABORTED` or `FAIL: the renderer could not open its local page`** (Windows): a firewall or antivirus is blocking Node.js from talking to this computer. The render already retries 3 times. Tell the person: allow Node.js through Windows Firewall / their antivirus (it only talks to 127.0.0.1), then run the same command again.
- **`REFUSED: slower or flatter than the playbook`** with `PACE:` or `PLACES:` lines: do what each line says (more `d.cut` shots in the named lines, or voice it again with the `--speed` it gives), then render again. Only when the person asked for a slow, calm video: add `"pace": "<their reason>"` to story.json.
- **Stills work but the video doesn't:** read the `CLIP`, `FRAME`, `BIG` and `ISSUE` lines it prints, fix those shots, make stills of them again, then the video.
- **`NO_FILE`:** the recording's path is wrong or missing: ask the person where it is saved (or to drag it into the chat), then run `node voice.mjs own "<path>"` again.
- **`whisper heard only N%`:** the recording is not the approved script, or `--lang` is wrong. Find the lines that differ, then ask for a new take or (with their yes) change the script to what they said.
- **`PLACES: ... same as` / `REFUSED: fix the place plan`:** this video repeats a recent one. Pick another world kind, theme, seed or kit (never rename to dodge it).
- **The agent tool says "Our servers are experiencing high traffic" (Antigravity):** that is the tool's server, not this skill. Wait a minute and say "continue"; nothing is lost.
