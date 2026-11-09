import React from "react"
import type { Token, Voice } from "../data"
import { C, clamp, ramp } from "../theme"

const MAX = 46 // karakter per baris

type Chunk = { toks: Token[]; s: number; e: number }

const cache = new WeakMap<Voice, Chunk[]>()
function chunks(v: Voice): Chunk[] {
  const hit = cache.get(v)
  if (hit) return hit
  const out: Chunk[] = []
  let cur: Token[] = []
  let len = 0
  const flush = () => {
    if (cur.length) out.push({ toks: cur, s: cur[0].s, e: cur.at(-1)!.e })
    cur = []
    len = 0
  }
  for (const t of v.tokens) {
    const l = t.text.length + t.suffix.length + 1 + (t.chip ? 2 : 0)
    if (len + l > MAX && len > 0) flush()
    cur.push(t)
    len += l
    // potong di tanda baca bila baris sudah cukup panjang
    if (/[.,!?:]$/.test(t.text + t.suffix) && len > 24) flush()
  }
  flush()
  cache.set(v, out)
  return out
}

/** Subtitle karaoke: kata menyala tepat saat diucapkan (timestamp TTS), label UI jadi chip. */
export const Caption: React.FC<{ voices: Voice[]; T: number; centerX: number; bottom: number }> = ({ voices, T, centerX, bottom }) => {
  const v = voices.find((v) => T >= v.at - 0.25 && T <= v.at + v.dur + 0.7)
  if (!v) return null
  const lt = T - v.at
  const cs = chunks(v)
  let idx = cs.findIndex((c, i) => lt < (cs[i + 1]?.s ?? Infinity) - 0.06)
  if (idx < 0) idx = cs.length - 1
  const c = cs[idx]
  const startAt = idx === 0 ? -0.25 : c.s - 0.06
  const endAt = cs[idx + 1] ? cs[idx + 1].s - 0.06 : v.dur + 0.7
  const inK = ramp(lt, startAt, startAt + 0.22)
  const outK = idx === cs.length - 1 ? 1 - ramp(lt, endAt - 0.3, endAt) : 1
  return (
    <div style={{ position: "absolute", left: centerX - 800, width: 1600, bottom, textAlign: "center", pointerEvents: "none", opacity: Math.min(inK, outK), filter: inK < 1 ? `blur(${(1 - inK) * 6}px)` : undefined }}>
      <div style={{ display: "inline-block", fontSize: 36, lineHeight: 1.3, fontWeight: 500, letterSpacing: "-0.014em", whiteSpace: "nowrap" }}>
        {c.toks.map((t, i) => {
          const k = clamp((lt - t.s + 0.02) / Math.max(0.08, Math.min(0.22, t.e - t.s)), 0, 1)
          const col = `color-mix(in oklab, ${t.chip ? C.goldInk : C.text} ${Math.round(28 + 72 * k)}%, ${C.bg})`
          return (
            <React.Fragment key={i}>
              <span style={{ color: col, fontWeight: t.chip ? 640 : 500 }}>{t.text}</span>
              {t.suffix && <span style={{ color: `color-mix(in oklab, ${C.text} ${Math.round(28 + 72 * k)}%, ${C.bg})` }}>{t.suffix}</span>}{" "}
            </React.Fragment>
          )
        })}
      </div>
    </div>
  )
}
