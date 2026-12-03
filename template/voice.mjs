// The voice: the person's OWN voice-over recording (AST edition: no AI voice, no keys, no accounts).
// Run it from the workspace, where story.json is:
//   node voice.mjs check                                     is whisper.cpp ready for exact word times?
//   node voice.mjs own <file> [--lang en] [--speed 1.0]      the person's recording -> the voice
//
// The person reads the approved script aloud (one take, any phone or mic, any format: mp3, m4a, wav, mp4, mov...).
// `own` writes voice/voice.mp3 (the recording, dead air trimmed off both ends only; nothing inside is cut),
// voice/timing.json (the start and end of every line and word; the engine syncs the shots and captions to it)
// and voice/mouth.json (lip-sync: how open the mouth is on every frame).
//
// Word times come from whisper.cpp on this computer (free, offline): `whisper-cli` on the PATH (or WHISPER_CLI=...)
// and a ggml model (WHISPER_MODEL=..., else the first ggml-*.bin in ~/.whisper-models or ~/whisper.cpp/models).
// The transcript is matched word by word to the script, so small slips are fine. Without whisper.cpp the lines are
// cut at the pauses between them (leave a short breath between lines) and word times are estimated.

import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { ffmpeg, ffmpegPath } from './lib/ffmpeg.mjs'

const PROJECT = process.cwd()
function die(msg) { console.error(msg); process.exit(1) }
const args = process.argv.slice(3)
const opt = (name, dflt) => { const i = args.indexOf(name); return i >= 0 && args[i + 1] !== undefined ? args[i + 1] : dflt }
const clean = (t) => t.replace(/\[[^\]]*\]/g, ' ').replace(/\s+/g, ' ').trim()
const bare = (s) => s.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]/gu, '')

// Hinglish: whisper writes Hindi in Devanagari while the script is in Roman letters. Compare both as a consonant skeleton.
const DEV = { 'क':'k','ख':'k','ग':'g','घ':'g','ङ':'n','च':'c','छ':'c','ज':'j','झ':'j','ञ':'n','ट':'t','ठ':'t','ड':'d','ढ':'d','ण':'n','त':'t','थ':'t','द':'d','ध':'d','न':'n','प':'p','फ':'f','ब':'b','भ':'b','म':'m','य':'','र':'r','ल':'l','व':'v','श':'s','ष':'s','स':'s','ह':'h','अ':'a','आ':'a','इ':'a','ई':'a','उ':'a','ऊ':'a','ए':'a','ऐ':'a','ओ':'a','औ':'a','ऑ':'a','ऋ':'r' }
const skel = (w) => {
  if (/[ऀ-ॿ]/.test(w)) return [...w].map((c) => DEV[c] ?? '').join('').replace(/(.)\1+/g, '$1').replace(/(?!^)a/g, '')
  let r = w.toLowerCase().replace(/ph/g, 'f').replace(/[kgcjtdb]h/g, (m) => m[0]).replace(/sh/g, 's').replace(/ch/g, 'c').replace(/c(?!$)/g, 'k').replace(/c$/, 'c').replace(/q/g, 'k').replace(/x/g, 'ks').replace(/z/g, 'j').replace(/w/g, 'v').replace(/y/g, '')
  const first = /^[aeiou]/.test(r) ? 'a' : ''
  r = r.replace(/[aeiou]/g, '').replace(/(?!^)h/g, '')
  return (first + r).replace(/(.)\1+/g, '$1')
}
const lev1 = (a, b) => { if (Math.abs(a.length - b.length) > 1) return false; let i = 0, j = 0, d = 0; while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue } if (++d > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++ } } return d + (a.length - i) + (b.length - j) <= 1 }
const r3 = (v) => Math.round(v * 1000) / 1000

function readStory() {
  const f = path.join(PROJECT, 'story.json')
  if (!fs.existsSync(f)) die('NO_STORY: there is no story.json in this folder. Run this from the workspace (~/roblox-shorts).')
  return JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, ''))
}
function spreadWords(text, dur) { // word times estimated from word length (only when whisper.cpp is missing)
  const toks = text.split(/\s+/).filter(Boolean)
  if (!toks.length) return []
  const usable = Math.max(0.1, dur - 0.1), w = toks.map((t) => t.length + 2), total = w.reduce((a, b) => a + b, 0)
  let t = 0.05
  return toks.map((tok, i) => { const d = (usable * w[i]) / total, r = [tok, t, t + d]; t += d; return r })
}

// ---------- whisper.cpp ----------
function which(cmd) { const r = spawnSync(process.platform === 'win32' ? 'where' : 'which', [cmd], { encoding: 'utf8' }); return r.status === 0 ? r.stdout.split(/\r?\n/)[0].trim() : null }
function whisperCli() {
  if (process.env.WHISPER_CLI && fs.existsSync(process.env.WHISPER_CLI)) return process.env.WHISPER_CLI
  for (const c of ['whisper-cli', 'whisper-cpp', 'main']) { const p = c === 'main' ? null : which(c); if (p) return p }
  for (const p of ['/opt/homebrew/bin/whisper-cli', '/usr/local/bin/whisper-cli', path.join(os.homedir(), 'whisper.cpp', 'build', 'bin', 'whisper-cli')]) if (fs.existsSync(p)) return p
  return null
}
function whisperModel() {
  if (process.env.WHISPER_MODEL && fs.existsSync(process.env.WHISPER_MODEL)) return process.env.WHISPER_MODEL
  for (const d of [path.join(os.homedir(), '.whisper-models'), path.join(os.homedir(), 'whisper.cpp', 'models'), path.join(PROJECT, 'models', 'whisper')]) {
    if (!fs.existsSync(d)) continue
    const bins = fs.readdirSync(d).filter((f) => /^ggml-.*\.bin$/.test(f) && !/silero|vad/i.test(f))
    // prefer the bigger, more accurate models
    const rank = (f) => ['large', 'turbo', 'medium', 'small', 'base', 'tiny'].findIndex((k) => f.includes(k))
    bins.sort((a, b) => (rank(a) < 0 ? 9 : rank(a)) - (rank(b) < 0 ? 9 : rank(b)))
    if (bins.length) return path.join(d, bins[0])
  }
  return null
}
/** [[word, start, end], ...] for the whole 16 kHz wav, or null. */
function transcribe(wav, lang) {
  const cli = whisperCli(), model = whisperModel()
  if (!cli || !model) return null
  // Listen in pieces of about 12 s cut at pauses: Devanagari Hindi fills whisper's 30 s window and it drops the rest.
  const x = readMono(wav), total = x.length / 16000, runs = silentRuns(x, 16000, 0.12), cuts = [0]
  while (total - cuts[cuts.length - 1] > 16) {
    const want = cuts[cuts.length - 1] + 12; let best = null, sc = 1e9
    for (const [a, b] of runs) { const c = (a + b) / 2; if (c <= cuts[cuts.length - 1] + 5) continue; const d = Math.abs(c - want) - Math.min(0.6, b - a) * 3; if (d < sc) { sc = d; best = c } }
    cuts.push(best && best < total - 2 ? best : want)
  }
  cuts.push(total)
  const ws = []
  for (let q = 0; q < cuts.length - 1; q++) {
    const piece = wav.replace(/\.wav$/, `_p${q}.wav`), base = piece.replace(/\.wav$/, '')
    spawnSync(ffmpegPathSync, ['-v', 'error', '-y', '-i', wav, '-ss', cuts[q].toFixed(3), '-to', cuts[q + 1].toFixed(3), '-c:a', 'pcm_s16le', piece])
    const r = spawnSync(cli, ['-m', model, '-f', piece, '-l', lang, '-ml', '1', '-sow', '-mc', '0', '-oj', '-of', base], { encoding: 'utf8', maxBuffer: 1 << 28 })
    if (r.status !== 0 || !fs.existsSync(base + '.json')) { console.log(`(whisper.cpp did not finish: ${(r.stderr || '').trim().split('\n').pop()}; cutting at the pauses instead)`); return null }
    const d = JSON.parse(fs.readFileSync(base + '.json', 'utf8'))
    for (const x2 of d.transcription || []) ws.push([String(x2.text || '').trim(), cuts[q] + x2.offsets.from / 1000, cuts[q] + x2.offsets.to / 1000])
  }
  for (let i = ws.length - 1; i >= 0; i--) if (!bare(ws[i][0])) ws.splice(i, 1)
  // whisper sometimes squeezes a few words into almost no time: spread such a run over the time up to the next word's end
  for (let i = 0; i < ws.length; i++) {
    if (ws[i][2] - ws[i][1] >= 0.04) continue
    let e = i; while (e < ws.length && ws[e][2] - ws[e][1] < 0.04) e++
    const a = ws[i][1], b = e < ws.length ? ws[e][2] : a + 0.25 * (e - i), run = ws.slice(i, e < ws.length ? e + 1 : e)
    const wt = run.map(([w]) => bare(w).length + 2), sum = wt.reduce((p, q) => p + q, 0); let t = a
    run.forEach((r, q) => { r[1] = t; t += ((b - a) * wt[q]) / sum; r[2] = t })
    i = e
  }
  return ws
}
/** A word that runs on into a pause (whisper often does that) ends where the pause starts; one that starts in a pause starts where it ends. */
function snapToPauses(at, runs) {
  for (const w of at) for (const [a, b] of runs) {
    if (a > w[0] + 0.05 && a < w[1]) w[1] = a
    if (b > w[0] && b < w[1] - 0.05) w[0] = b
  }
  return at
}
/** Match the script's tokens to whisper's words (edit-distance alignment); every token gets a time. */
function alignToScript(tokens, heard) {
  const S = tokens.map(bare), H = heard.map(([w]) => bare(w)), n = S.length, m = H.length
  const near = (a, b) => { if (a === b || (a.length > 3 && b.length > 3 && (a.startsWith(b) || b.startsWith(a)))) return true; const x = skel(a), y = skel(b); return x.length > 0 && (x === y || (x.length >= 3 && y.length >= 3 && lev1(x, y))) }
  const D = Array.from({ length: n + 1 }, (_, i) => { const row = new Float32Array(m + 1); row[0] = i; return row })
  for (let j = 0; j <= m; j++) D[0][j] = j
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) D[i][j] = Math.min(D[i - 1][j - 1] + (near(S[i - 1], H[j - 1]) ? 0 : 1), D[i - 1][j] + 1, D[i][j - 1] + 1)
  const at = new Array(n).fill(null); let i = n, j = m, hits = 0
  while (i > 0 && j > 0) {
    const sub = D[i - 1][j - 1] + (near(S[i - 1], H[j - 1]) ? 0 : 1)
    if (D[i][j] === sub) { at[i - 1] = [heard[j - 1][1], heard[j - 1][2]]; if (near(S[i - 1], H[j - 1])) hits++; i--; j-- }
    else if (D[i][j] === D[i - 1][j] + 1) i--
    else j--
  }
  // tokens whisper missed: share the gap between their timed neighbours
  for (let k = 0; k < n; k++) {
    if (at[k]) continue
    let e = k; while (e < n && !at[e]) e++
    const a = k > 0 ? at[k - 1][1] : (at[e]?.[0] ?? 0) - 0.3 * (e - k), b = e < n ? at[e][0] : a + 0.3 * (e - k), step = Math.max(0.05, (b - a) / (e - k))
    for (let q = k; q < e; q++) at[q] = [Math.max(0, a + step * (q - k)), Math.max(0, a + step * (q - k + 1))]
    k = e - 1
  }
  return { at, score: n ? hits / n : 0 }
}

// ---------- without whisper: cut at the pauses ----------
function silentRuns(x, sr, minGap = 0.12) {
  const hop = Math.round(sr * 0.01), n = Math.floor(x.length / hop), env = new Float32Array(n)
  let peak = 1e-6
  for (let f = 0; f < n; f++) { let a = 0; for (let i = f * hop; i < (f + 1) * hop; i++) a += x[i] * x[i]; env[f] = Math.sqrt(a / hop); peak = Math.max(peak, env[f]) }
  const thr = peak * 0.0126, runs = []; let s = -1
  for (let f = 0; f <= n; f++) {
    const quiet = f < n && env[f] < thr
    if (quiet && s < 0) s = f
    if (!quiet && s >= 0) { if ((f - s) * 0.01 >= minGap) runs.push([s * 0.01, f * 0.01]); s = -1 }
  }
  return runs
}
function readMono(file, SR = 16000) {
  const r = spawnSync(ffmpegPathSync, ['-v', 'error', '-i', file, '-f', 'f32le', '-ac', '1', '-ar', String(SR), '-'], { maxBuffer: 1 << 30 })
  if (r.status !== 0) die(`Could not read ${path.basename(file)}. Is it an audio or video file?`)
  return new Float32Array(r.stdout.buffer, r.stdout.byteOffset, Math.floor(r.stdout.length / 4))
}
let ffmpegPathSync = null

// ---------- lip-sync data ----------
function biquad(x, type, f, sr, q = 0.707) {
  const w = (2 * Math.PI * f) / sr, al = Math.sin(w) / (2 * q), c = Math.cos(w), a0 = 1 + al
  const b = type === 'lp' ? [(1 - c) / 2, 1 - c, (1 - c) / 2] : [(1 + c) / 2, -(1 + c), (1 + c) / 2], a1 = -2 * c, a2 = 1 - al
  const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0
  for (let i = 0; i < x.length; i++) { const v = x[i], o = (b[0] * v + b[1] * x1 + b[2] * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = v; y2 = y1; y1 = o; y[i] = o }
  return y
}
/** voice/mouth.json: for every video frame, [open, wide, round] (0..1), from the loudness and brightness of the voice. */
async function mouthData(vdir, fps = 30) {
  const SR = 16000, r = spawnSync(await ffmpegPath(), ['-v', 'error', '-i', path.join(vdir, 'voice.mp3'), '-f', 'f32le', '-ac', '1', '-ar', String(SR), '-'], { maxBuffer: 1 << 30 })
  if (r.status !== 0) return console.error('lip-sync data skipped: could not read voice/voice.mp3')
  const x = new Float32Array(r.stdout.buffer, r.stdout.byteOffset, Math.floor(r.stdout.length / 4))
  const low = biquad(biquad(x, 'hp', 200, SR), 'lp', 900, SR), high = biquad(biquad(x, 'hp', 2200, SR), 'lp', 5500, SR)
  const hop = SR / fps, n = Math.ceil(x.length / hop), rms = [], lo = [], hi = []
  for (let f = 0; f < n; f++) {
    let a = 0, b = 0, c = 0; const s = Math.floor(f * hop), e = Math.min(x.length, Math.floor(s + hop * 1.5))
    for (let i = s; i < e; i++) { a += x[i] * x[i]; b += low[i] * low[i]; c += high[i] * high[i] }
    const m = Math.max(1, e - s); rms.push(Math.sqrt(a / m)); lo.push(Math.sqrt(b / m)); hi.push(Math.sqrt(c / m))
  }
  const sorted = [...rms].sort((p, q) => p - q), top = sorted[Math.floor(sorted.length * 0.97)] || 1, floor = sorted[Math.floor(sorted.length * 0.3)] * 1.5
  const frames = [], r2 = (v) => Math.round(Math.min(1, Math.max(0, v)) * 100) / 100; let jaw = 0
  for (let f = 0; f < n; f++) {
    const v = Math.max(0, (rms[f] - floor) / Math.max(1e-6, top - floor)), target = Math.min(1, v ** 0.8)
    jaw += (target - jaw) * (target > jaw ? 0.7 : 0.45)
    const bright = hi[f] / Math.max(1e-6, lo[f] + hi[f]), round = jaw * Math.max(0, 0.5 - bright) * 1.4
    frames.push(jaw > 0.06 ? [r2(jaw * 0.88 + jaw * (1 - bright) * 0.45 + round * 0.3 + Math.min(1, v) * 0.55), r2(Math.min(1, bright * 1.6) * jaw), r2(round)] : [0, 0, 0])
  }
  fs.writeFileSync(path.join(vdir, 'mouth.json'), JSON.stringify({ fps, frames }))
}

// ---------- commands ----------
async function check() {
  const cli = whisperCli(), model = whisperModel()
  console.log(`whisper.cpp: ${cli ? cli : 'missing'}`)
  console.log(`whisper model: ${model ? model : 'missing'}`)
  console.log(cli && model ? 'READY: exact word times from your recording.' : 'Without whisper.cpp the lines are cut at the pauses and word times are estimated (leave a short breath between lines).')
  console.log('Voice: your own recording only. Run: node voice.mjs own <your file>')
}

async function own() {
  const story = readStory(), file = args[0] && !args[0].startsWith('--') ? path.resolve(args[0]) : null
  if (!file) die('NO_FILE: give the recording: node voice.mjs own "<path to your voice-over>"')
  if (!fs.existsSync(file)) die(`NO_FILE: ${file} does not exist.`)
  ffmpegPathSync = await ffmpegPath()
  const lang = opt('--lang', story.lang || 'en'), speed = Number(opt('--speed', 1))
  const vdir = path.join(PROJECT, 'voice'), work = path.join(vdir, 'own')
  fs.mkdirSync(work, { recursive: true })
  const texts = story.beats.map((b) => clean(b.line)), toks = texts.map((t) => t.split(/\s+/).filter(Boolean))
  const all = toks.flat()

  // 1) a clean 16 kHz copy for whisper and the pause finder (the original file is never changed)
  const wav16 = path.join(work, 'input16k.wav')
  await ffmpeg('-i', file, '-vn', '-ac', '1', '-ar', '16000', '-c:a', 'pcm_s16le', wav16)
  const x = readMono(wav16), total = x.length / 16000

  // 2) word times: whisper.cpp matched to the script, else the pauses between lines
  let wordAt = null, how = ''
  const heard = transcribe(wav16, lang)
  if (heard?.length) {
    const { at, score } = alignToScript(all, heard)
    if (score >= 0.5) { wordAt = snapToPauses(at, silentRuns(x, 16000, 0.15)); how = `whisper.cpp (${Math.round(score * 100)}% of the script's words heard exactly)` }
    else console.log(`(whisper heard only ${Math.round(score * 100)}% of the script's words: is the recording the approved script, and is --lang right? Cutting at the pauses instead)`)
  }
  if (!wordAt) {
    const runs = silentRuns(x, 16000, 0.25), lens = texts.map((s) => s.length + 4), sum = lens.reduce((a, b) => a + b, 0)
    const speech = (() => { const r = silentRuns(x, 16000, 0.05); const a = r[0]?.[0] === 0 ? r[0][1] : 0, b = r.length && Math.abs(r[r.length - 1][1] - total) < 0.02 ? r[r.length - 1][0] : total; return [a, b] })()
    const cuts = []; let acc = 0, after = speech[0]
    for (let j = 0; j < texts.length - 1; j++) {
      acc += lens[j]; const want = speech[0] + ((speech[1] - speech[0]) * acc) / sum
      let best = null, score = -1e9
      for (const [a, b] of runs) { const c = (a + b) / 2; if (c <= after + 0.2 || c >= speech[1]) continue; const sc = Math.min(1.2, b - a) * 6 - Math.abs(c - want); if (sc > score) { score = sc; best = [a, b] } }
      if (!best) die(`Could not find the pause after line ${j + 1}. Record again with a short breath between lines, or install whisper.cpp for exact word times.`)
      cuts.push(best); after = (best[0] + best[1]) / 2
    }
    const segs = [[speech[0], cuts[0]?.[0] ?? speech[1]], ...cuts.map((c, j) => [c[1], cuts[j + 1]?.[0] ?? speech[1]])]
    wordAt = segs.flatMap(([a, b], j) => spreadWords(texts[j], b - a).map(([, s, e]) => [a + s, a + e]))
    how = 'the pauses between lines (word times estimated)'
  }

  // 3) the voice: the recording from just before the first word to just after the last (nothing inside is cut)
  const from = Math.max(0, wordAt[0][0] - 0.08), to = Math.min(total, wordAt[wordAt.length - 1][1] + 0.35)
  const mp3 = path.join(vdir, 'voice.mp3')
  await ffmpeg('-i', file, '-vn', '-af', `atrim=${from.toFixed(3)}:${to.toFixed(3)},asetpts=PTS-STARTPTS${speed !== 1 ? `,atempo=${speed}` : ''},apad=pad_dur=0.6`, '-ar', '44100', '-ac', '1', '-c:a', 'libmp3lame', '-q:a', '2', mp3)
  const T = (v) => r3((v - from) / speed), dur = r3((to - from) / speed + 0.6)

  // 4) timing.json: every line and every word, in seconds of voice.mp3
  const lines = []; let k = 0
  for (const [i, ws] of toks.entries()) {
    const times = wordAt.slice(k, k + ws.length); k += ws.length
    const words = ws.map((w, q) => ({ word: w, start: T(times[q][0]), end: Math.max(T(times[q][0]) + 0.02, T(times[q][1])) }))
    lines.push({ index: i, text: texts[i], start: r3(Math.max(0, words[0].start - 0.04)), end: r3(words[words.length - 1].end + 0.08), words })
  }
  for (let i = 0; i < lines.length - 1; i++) if (lines[i].end > lines[i + 1].start) lines[i].end = lines[i + 1].start
  if (lines.length && lines[0].start > 0) lines[0].start = 0
  fs.writeFileSync(path.join(vdir, 'timing.json'), JSON.stringify({ provider: 'own', voice: path.basename(file), duration: dur, lines }, null, 1))
  await mouthData(vdir, story.fps ?? 60)
  const n = all.length, spoken = (lines[lines.length - 1].end - lines[0].start) || dur
  console.log(`Done: voice/voice.mp3 (${dur.toFixed(1)}s, ${Math.round((n / spoken) * 60)} words a minute), voice/timing.json (${lines.length} lines) and voice/mouth.json. Word times from ${how}.`)
}

const cmd = process.argv[2]
const run = { check, own }[cmd]
if (!run) die('Usage (in the workspace): node voice.mjs check | own "<your recording>" [--lang en] [--speed 1.0]\nThis edition uses only your own recorded voice-over: no AI voice, no keys.')
await run()
