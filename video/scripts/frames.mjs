// Cetak frame penting tiap bagian (untuk render still/review). node scripts/frames.mjs
import { readFileSync } from "node:fs"
import { SCENES } from "../record/story.mjs"
const R = (p) => JSON.parse(readFileSync(new URL("../public/" + p, import.meta.url)))
const FPS = 30, XF = 18, CARD = 1.7, LEAD = 0.45, TAIL = 1.0
const end = (n) => R(`audio/${n}.words.json`).at(-1).e
const intro = Math.ceil((1.3 + end("intro") + 1.4) * FPS)
let cur = intro - XF
const out = { intro: [45, 75, Math.round(intro * 0.6)] }
for (const s of SCENES) {
  const clip = R(`clips/${s.id}.json`)
  const c0 = CARD + LEAD + end(`${s.id}-c`) + TAIL
  const frames = Math.ceil((c0 + clip.duration + 0.3) * FPS)
  out[s.id] = { from: cur, card: cur + 30, concept: cur + Math.round((CARD + LEAD + end(`${s.id}-c`) * 0.85) * FPS), demo: cur + Math.round((c0 + 6) * FPS), frames }
  cur += frames - XF
}
const outroFrames = Math.ceil((1 + end("outro") + 8.5) * FPS)
out.outro = { from: cur, list: cur + 150, stack: cur + Math.round((1 + end("outro") + 3) * FPS), thanks: cur + outroFrames - 50 }
out.total = cur + outroFrames
console.log(JSON.stringify(out))
