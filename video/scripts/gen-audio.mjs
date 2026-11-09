// TTS per beat -> public/audio/<name>.mp3 + <name>.words.json + durations.json
// Gratis: edge-tts neural (id-ID-GadisNeural) dengan timestamp per kata (WordBoundary),
// jadi subtitle karaoke sinkron persis dengan suara.
//   TTS_VOICE (default id-ID-GadisNeural), TTS_RATE (default -2%), TTS_PITCH (default +0Hz)
import { execFileSync, execFile } from "node:child_process"
import { promisify } from "node:util"
import { mkdirSync, writeFileSync, existsSync, readFileSync, rmSync } from "node:fs"
import { createHash } from "node:crypto"
import { join, dirname } from "node:path"
import { fileURLToPath } from "node:url"
import { SCENES, INTRO, OUTRO, spoken } from "../record/story.mjs"

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..")
const OUT = join(ROOT, "public", "audio")
mkdirSync(OUT, { recursive: true })
const run = promisify(execFile)
const PY = join(ROOT, ".venv", "bin", "python")
const VOICE = process.env.TTS_VOICE ?? "id-ID-GadisNeural"
const RATE = process.env.TTS_RATE ?? "+10%"
const PITCH = process.env.TTS_PITCH ?? "+0Hz"
const provider = `edge:${VOICE}:${RATE}:${PITCH}:v2`

const jobs = [{ name: "intro", text: INTRO }, ...SCENES.flatMap((s) => [{ name: `${s.id}-c`, text: s.concept.say }, ...s.beats.map((b, i) => ({ name: `${s.id}-${i}`, text: b.say }))]), { name: "outro", text: OUTRO }]
const cacheFile = join(OUT, ".cache.json")
const cache = existsSync(cacheFile) ? JSON.parse(readFileSync(cacheFile, "utf8")) : {}

async function synth(text, file, wordsFile) {
  const raw = file + ".raw.mp3"
  await run(PY, ["-I", join(ROOT, "scripts", "tts.py"), VOICE, RATE, PITCH, spoken(text), raw, wordsFile])
  // hangat & jernih: high-pass, sedikit low-shelf, de-harsh, kompresi ringan, loudness -16 LUFS.
  // TANPA pangkas senyap di awal: timestamp kata harus tetap cocok dengan audio.
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", raw, "-af",
    "highpass=f=75,equalizer=f=180:t=q:w=1:g=2,equalizer=f=3200:t=q:w=1.4:g=-1.5,equalizer=f=9000:t=h:w=1:g=1.5,acompressor=threshold=-20dB:ratio=2.2:attack=10:release=140,loudnorm=I=-16:TP=-1.5:LRA=9",
    "-ar", "48000", "-b:a", "192k", file])
  rmSync(raw)
}

const durs = {}
await Promise.all(
  jobs.map(async (j, k) => {
    await new Promise((r) => setTimeout(r, k * 120)) // jangan banjiri endpoint
    const file = join(OUT, j.name + ".mp3")
    const wf = join(OUT, j.name + ".words.json")
    const key = createHash("sha1").update(provider + "|" + j.text).digest("hex")
    if (cache[j.name] !== key || !existsSync(file) || !existsSync(wf)) {
      for (let a = 0; ; a++) {
        try { await synth(j.text, file, wf); break } catch (e) { if (a >= 3) throw e; await new Promise((r) => setTimeout(r, 1500)) }
      }
      cache[j.name] = key
      console.log("tts", j.name)
    }
    const ef = join(OUT, j.name + ".env.json")
    if (!existsSync(ef) || cache[j.name + ":env"] !== key) {
      // envelope RMS per frame (30 fps) untuk gerak mulut maskot
      const pcm = execFileSync("ffmpeg", ["-loglevel", "error", "-i", file, "-ac", "1", "-ar", "12000", "-f", "s16le", "-"], { maxBuffer: 1 << 28 })
      const step = 400, env = []
      for (let o = 0; o + 2 <= pcm.length; o += step * 2) {
        let sum = 0, n = 0
        for (let k = o; k < Math.min(pcm.length - 1, o + step * 2); k += 2) { const v = pcm.readInt16LE(k) / 32768; sum += v * v; n++ }
        env.push(Math.sqrt(sum / Math.max(1, n)))
      }
      const peak = Math.max(...env, 1e-6)
      writeFileSync(ef, JSON.stringify(env.map((v) => +Math.min(1, v / (peak * 0.8)).toFixed(3))))
      cache[j.name + ":env"] = key
    }
    const words = JSON.parse(readFileSync(wf, "utf8"))
    // durasi "bicara" = akhir kata terakhir (ekor senyap tidak dihitung untuk penjadwalan)
    durs[j.name] = +(words.at(-1)?.e ?? 2).toFixed(3)
  }),
)
writeFileSync(cacheFile, JSON.stringify(cache))
const ordered = Object.fromEntries(jobs.map((j) => [j.name, durs[j.name]]))
writeFileSync(join(OUT, "durations.json"), JSON.stringify(ordered, null, 1))
console.log("provider:", provider, "| klip:", jobs.length, "| total", Object.values(durs).reduce((a, b) => a + b, 0).toFixed(0) + "s")
