// Sumber tunggal timeline + rencana audio. Dipakai oleh Remotion (src/data.ts, lewat fetch)
// dan oleh scripts/mix-audio.mjs (lewat fs), jadi gambar dan suara tidak mungkin bergeser.
// Plain JS tanpa import remotion supaya bisa jalan di Node.

export const FPS = 30
export const XF = 18 // frame overlap antar-bagian
export const CARD = 1.7 // detik judul bab sebelum visual konsep
export const CONCEPT_LEAD = 0.45 // jeda dari mulai konsep ke narasi konsep
export const CONCEPT_TAIL = 1.0 // jeda setelah narasi konsep sebelum window masuk
export const LEAD = 0.12 // narasi mulai sedikit setelah aksi beat dimulai
export const INTRO_VOICE_AT = 1.3
export const OUTRO_VOICE_AT = 1.0
export const OUTRO_STACK = 8.5 // detik setelah narasi penutup: tech stack + terima kasih

/**
 * @param {typeof import("../record/story.mjs").SCENES} SCENES
 * @param {string} INTRO
 * @param {string} OUTRO
 * @param {(path: string) => Promise<any>} read  membaca JSON dari public/
 */
export async function buildPlan(SCENES, INTRO, OUTRO, read) {
  const end = async (name) => (await read(`audio/${name}.words.json`)).at(-1)?.e ?? 2
  const voices = []
  const modes = [{ at: 0, mode: "intro" }]
  const introDur = await end("intro")
  voices.push({ name: "intro", text: INTRO, at: INTRO_VOICE_AT, dur: introDur })
  const introFrames = Math.ceil((INTRO_VOICE_AT + introDur + 1.4) * FPS)
  let cursor = introFrames - XF
  const scenes = []
  for (let k = 0; k < SCENES.length; k++) {
    const s = SCENES[k]
    const clip = await read(`clips/${s.id}.json`)
    clip.keys ??= []
    clip.marks ??= []
    clip.navs ??= []
    const t0 = cursor / FPS
    const cdur = await end(`${s.id}-c`)
    const conceptVoice = { name: `${s.id}-c`, text: s.concept.say, at: t0 + CARD + CONCEPT_LEAD, dur: cdur }
    voices.push(conceptVoice)
    const clip0 = CARD + CONCEPT_LEAD + cdur + CONCEPT_TAIL
    const frames = Math.ceil((clip0 + clip.duration + 0.3) * FPS)
    const steps = s.beats.map((b, i) => ({ title: b.step, t: clip.beats.find((x) => x.i === i)?.t ?? 0 }))
    scenes.push({ id: s.id, title: s.title, role: s.role, index: k, clip, from: cursor, frames, clip0, concept: { kind: s.concept.kind, voiceName: conceptVoice.name }, steps })
    modes.push({ at: t0, mode: "card", scene: k }, { at: t0 + CARD, mode: "concept", scene: k }, { at: t0 + clip0, mode: "tutorial", scene: k })
    for (let i = 0; i < s.beats.length; i++) {
      const bt = clip.beats.find((x) => x.i === i)?.t ?? 0
      voices.push({ name: `${s.id}-${i}`, text: s.beats[i].say, at: t0 + clip0 + bt + LEAD, dur: await end(`${s.id}-${i}`) })
    }
    cursor += frames - XF
  }
  const outroFrom = cursor
  const outroDur = await end("outro")
  voices.push({ name: "outro", text: OUTRO, at: outroFrom / FPS + OUTRO_VOICE_AT, dur: outroDur })
  modes.push({ at: outroFrom / FPS, mode: "outro" })
  const outroFrames = Math.ceil((OUTRO_VOICE_AT + outroDur + OUTRO_STACK) * FPS)
  return { introFrames, scenes, outroFrom, outroFrames, total: outroFrom + outroFrames, voices, modes }
}

/** Efek suara: [{at (detik), src (path public/), vol}] */
export function buildSfx(p) {
  const out = [
    { at: 0.0, src: "sfx/swell.wav", vol: 0.26 },
    { at: 0.38, src: "sfx/pop.wav", vol: 0.42 },
    { at: 1.05, src: "sfx/impact.wav", vol: 0.4 },
  ]
  for (const sc of p.scenes) {
    const t0 = sc.from / FPS
    const c0 = t0 + sc.clip0
    out.push(
      { at: t0 - 0.3, src: "sfx/whoosh.wav", vol: 0.3 }, // whip antar-bab
      { at: t0 + 0.3, src: "sfx/impact.wav", vol: 0.36 }, // judul bab mendarat
      { at: t0 + 1.65, src: "sfx/whoosh.wav", vol: 0.12 }, // judul → heading konsep
      { at: c0 - 0.1, src: "sfx/whoosh.wav", vol: 0.2 }, // window masuk
    )
    for (const c of sc.clip.clicks) {
      out.push({ at: c0 + c[0], src: "sfx/click.wav", vol: 0.5 })
      if (c[7]) out.push({ at: c0 + c[0] + 0.25, src: "sfx/chime.wav", vol: 0.28 })
    }
    let last = -1
    sc.clip.keys.forEach((k, i) => {
      if (k - last < 0.045) return
      last = k
      out.push({ at: c0 + k, src: `sfx/key${i % 3}.wav`, vol: 0.18 })
    })
    for (const n of sc.clip.navs) out.push({ at: c0 + n + 0.05, src: "sfx/whoosh.wav", vol: 0.08 })
  }
  const o = p.outroFrom / FPS
  out.push({ at: o - 0.4, src: "sfx/swell.wav", vol: 0.24 }, { at: o + 0.5, src: "sfx/impact.wav", vol: 0.3 })
  out.push({ at: p.total / FPS - 3.2, src: "sfx/chime.wav", vol: 0.32 })
  return out.filter((s) => s.at >= 0)
}

/** Volume musik pada detik T: ducking 62% saat narasi (attack 0.3 s, release 0.7 s), fade in/out. */
export function musicVolAt(p, T) {
  const end = p.total / FPS
  let duck = 0
  for (const v of p.voices) {
    if (T < v.at - 0.3 || T > v.at + v.dur + 0.7) continue
    const d = T < v.at ? (v.at - T) / 0.3 : T > v.at + v.dur ? (T - v.at - v.dur) / 0.7 : 0
    duck = Math.max(duck, 1 - Math.min(1, Math.max(0, d)))
  }
  const base = T < 1.2 || T > p.outroFrom / FPS ? 0.5 : 0.32
  const fade = Math.min(Math.min(1, Math.max(0, T / 1.5)), Math.min(1, Math.max(0, (end - T) / 3)))
  return base * (1 - duck * 0.62) * fade
}
