// Mix seluruh audio (narasi + SFX + musik dengan ducking) jadi satu file: public/audio/mix.m4a
// Timeline dari src/plan.mjs (sama dengan video). node scripts/mix-audio.mjs
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs"
import { execFileSync } from "node:child_process"
import { join, dirname } from "node:path"
import { fileURLToPath } from "node:url"
import { SCENES, INTRO, OUTRO } from "../record/story.mjs"
import { buildPlan, buildSfx, musicVolAt, FPS } from "../src/plan.mjs"

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..")
const PUB = join(ROOT, "public")
const SR = 48000
const read = async (p) => JSON.parse(readFileSync(join(PUB, p), "utf8"))

const plan = await buildPlan(SCENES, INTRO, OUTRO, read)
const N = Math.ceil((plan.total / FPS) * SR)
const mix = new Float32Array(N * 2)

const cache = new Map()
function decode(rel) {
  if (cache.has(rel)) return cache.get(rel)
  const buf = execFileSync("ffmpeg", ["-v", "error", "-i", join(PUB, rel), "-f", "f32le", "-ac", "2", "-ar", String(SR), "-"], { maxBuffer: 1 << 30 })
  const f = new Float32Array(buf.buffer, buf.byteOffset, buf.byteLength / 4)
  cache.set(rel, f)
  return f
}
function add(rel, at, vol) {
  const src = decode(rel)
  const o = Math.round(at * SR) * 2
  for (let i = 0; i < src.length && o + i < mix.length; i++) if (o + i >= 0) mix[o + i] += src[i] * vol
}

for (const v of plan.voices) add(`audio/${v.name}.mp3`, v.at, 1)
const sfx = buildSfx(plan)
for (const s of sfx) add(s.src, s.at, s.vol)

// musik: diulang sepanjang video, volume dari musicVolAt (sampel tiap 10 ms, diinterpolasi)
const bed = decode("music/bed.mp3")
const step = SR / 100
const vols = Array.from({ length: Math.ceil(N / step) + 2 }, (_, k) => musicVolAt(plan, (k * step) / SR))
for (let n = 0; n < N; n++) {
  const k = n / step
  const k0 = Math.floor(k)
  const g = vols[k0] + (vols[k0 + 1] - vols[k0]) * (k - k0)
  const j = (n * 2) % bed.length
  mix[n * 2] += bed[j] * g
  mix[n * 2 + 1] += bed[j + 1] * g
}

// limiter lembut agar puncak tidak pecah sebelum normalisasi
let peak = 0
for (let i = 0; i < mix.length; i++) peak = Math.max(peak, Math.abs(mix[i]))
for (let i = 0; i < mix.length; i++) { const x = mix[i]; mix[i] = Math.abs(x) > 0.9 ? Math.sign(x) * (0.9 + 0.1 * Math.tanh((Math.abs(x) - 0.9) / 0.1)) : x }

const TMP = join(ROOT, ".tmp")
mkdirSync(TMP, { recursive: true })
const raw = join(TMP, "mix.f32")
writeFileSync(raw, Buffer.from(mix.buffer))
const out = join(PUB, "audio", "mix.m4a")
execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "f32le", "-ar", String(SR), "-ac", "2", "-i", raw, "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", String(SR), "-c:a", "aac", "-b:a", "256k", out])
rmSync(raw)
console.log(`mix ok: ${(N / SR).toFixed(1)} s, ${plan.voices.length} narasi, ${sfx.length} sfx, puncak sebelum limiter ${peak.toFixed(2)} → ${out}`)
