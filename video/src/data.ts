import { staticFile } from "remotion"
import { SCENES, INTRO, OUTRO } from "../record/story.mjs"
import { buildPlan } from "./plan.mjs"

export { FPS, XF, CARD, OUTRO_VOICE_AT } from "./plan.mjs"
export const W = 1600 // ukuran CSS rekaman
export const H = 900

export type Word = { w: string; s: number; e: number }
export type Token = { text: string; chip: boolean; suffix: string; s: number; e: number }
export type Voice = { name: string; audio: string; at: number; dur: number; tokens: Token[]; env: number[] }
export type CamEvent = { t: number; rect: [number, number, number, number] | null; zoom?: number }
export type Clip = {
  id: string
  duration: number
  cursor: [number, number, number][]
  clicks: number[][] // [t, x, y, bx, by, bw, bh, done]
  cams: CamEvent[]
  beats: { i: number; t: number }[]
  keys: number[]
  marks: { t: number; rect: [number, number, number, number] | null; label?: string }[]
  navs: number[]
}
export type SceneData = {
  id: string
  title: string
  role: string | null
  index: number
  clip: Clip
  from: number
  frames: number
  clip0: number // detik lokal saat klip mulai (window masuk)
  concept: { kind: string; voice: Voice }
  steps: { title: string; t: number }[] // t = waktu klip
}
export type Mode = { at: number; mode: "intro" | "card" | "concept" | "tutorial" | "outro"; scene?: number }
export type DemoProps = {
  introFrames: number
  scenes: SceneData[]
  outroFrom: number
  outroFrames: number
  total: number
  voices: Voice[] // waktu global (detik)
  modes: Mode[]
}

const norm = (s: string) => s.toLowerCase().replace(/&/g, "dan").replace(/[^a-z0-9]/g, "")

/** Pecah teks tampilan jadi token (chip [..] utuh), lalu cocokkan ke timestamp kata TTS. */
export function align(text: string, words: Word[]): Token[] {
  const toks: Token[] = []
  const re = /\[([^\]]+)\]([^\s[]*)|(\S+)/g
  let m: RegExpExecArray | null
  while ((m = re.exec(text))) {
    if (m[1] !== undefined) toks.push({ text: m[1], chip: true, suffix: m[2] ?? "", s: 0, e: 0 })
    else toks.push({ text: m[3], chip: false, suffix: "", s: 0, e: 0 })
  }
  let wi = 0
  let last = 0
  for (const t of toks) {
    const target = norm(t.text)
    if (!target || wi >= words.length) {
      t.s = t.e = last
      continue
    }
    let acc = ""
    const s = words[wi].s
    let e = words[wi].e
    while (wi < words.length && acc.length < target.length) {
      acc += norm(words[wi].w)
      e = words[wi].e
      wi++
    }
    t.s = s
    t.e = e
    last = e
  }
  return toks
}

const json = (path: string) => fetch(staticFile(path)).then((r) => r.json())

/** Timeline dari plan.mjs (sama persis dengan yang dipakai mixer audio) + token subtitle & envelope mulut. */
export async function loadDemo(): Promise<DemoProps> {
  const plan = await buildPlan(SCENES, INTRO, OUTRO, json)
  const voices: Voice[] = await Promise.all(
    plan.voices.map(async (v) => {
      const [words, env] = await Promise.all([json(`audio/${v.name}.words.json`) as Promise<Word[]>, json(`audio/${v.name}.env.json`) as Promise<number[]>])
      return { name: v.name, audio: `audio/${v.name}.mp3`, at: v.at, dur: v.dur, tokens: align(v.text, words), env }
    }),
  )
  const byName = new Map(voices.map((v) => [v.name, v]))
  const scenes: SceneData[] = plan.scenes.map((s) => ({ ...s, clip: s.clip as Clip, concept: { kind: s.concept.kind, voice: byName.get(s.concept.voiceName)! } }))
  return { introFrames: plan.introFrames, scenes, outroFrom: plan.outroFrom, outroFrames: plan.outroFrames, total: plan.total, voices, modes: plan.modes }
}

export const ROLE: Record<string, string> = { bendahara: "Bendahara", pemeriksa: "Pemeriksa", pengelola_aset: "Pengelola Aset", admin: "Admin" }
