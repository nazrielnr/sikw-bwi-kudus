// Baca durasi tiap klip narasi dan inject sebagai define ke build Remotion.
// Dipanggil oleh script render; output JSON dipakai webpack override.
import { execFileSync } from "node:child_process"
import { readdirSync, readFileSync, writeFileSync } from "node:fs"
import { join, dirname } from "node:path"
import { fileURLToPath } from "node:url"

const HERE = join(dirname(fileURLToPath(import.meta.url)), "..")
const AUDIO_DIR = join(HERE, "public", "audio")

const durs = {}
for (const f of readdirSync(AUDIO_DIR).filter((f) => f.endsWith(".mp3"))) {
  const out = execFileSync(
    "ffprobe",
    ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", join(AUDIO_DIR, f)],
    { encoding: "utf8" },
  ).trim()
  durs[f.replace(".mp3", "")] = Number(out)
}
const script = JSON.parse(readFileSync(join(HERE, "src", "script.json"), "utf8"))
const missing = script.SCRIPT.filter((s) => !(s.id in durs))
if (missing.length) {
  console.error("MISSING AUDIO:", missing.map((m) => m.id).join(", "))
  process.exit(1)
}
writeFileSync(join(HERE, "durations.json"), JSON.stringify(durs))
console.log("durations.json:", Object.keys(durs).length, "clips")
