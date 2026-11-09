import React, { useMemo } from "react"
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame } from "remotion"
import { FPS, OUTRO_VOICE_AT, XF, type DemoProps, type Mode, type SceneData, type Voice } from "./data"
import { GeistFont } from "./font"
import { C, clamp, EASE, FONT, ramp, spring } from "./theme"
import { Caption } from "./components/Caption"
import { MascotScene, type MascotPose } from "./components/Mascot"
import { SceneView } from "./components/Scene"
import { camAt, cursorOnScreen, WW, WX } from "./components/camera"

/* ================= latar: satu warna rata + butir halus ================= */

const Grain: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <svg width="1920" height="1080" style={{ position: "absolute", inset: 0, opacity: 0.05, mixBlendMode: "multiply" }}>
      <filter id="g">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={Math.floor(f / 2) % 12} />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#g)" />
    </svg>
  </AbsoluteFill>
)

/** kata per kata: blur 6px → 0 dan opacity 0 → 1 dalam 0.13 s, jeda 0.067 s, tanpa geser */
const Words: React.FC<{ text: string; t: number; at: number; style?: React.CSSProperties; accent?: string[] }> = ({ text, t, at, style, accent = [] }) => (
  <div style={style}>
    {text.split(" ").map((w, i) => {
      const k = ramp(t, at + i * 0.067, at + i * 0.067 + 0.16)
      return (
        <span key={i} style={{ opacity: k, filter: k < 1 ? `blur(${(1 - k) * 6}px)` : undefined, color: accent.includes(w) ? C.goldInk : undefined }}>
          {w}{" "}
        </span>
      )
    })}
  </div>
)

/* ================= intro ================= */

const Intro: React.FC<{ frames: number }> = ({ frames }) => {
  const f = useCurrentFrame()
  const t = f / FPS
  const out = ramp(f, frames - XF, frames)
  const logo = ramp(t, 1.9, 2.3)
  return (
    <AbsoluteFill style={{ opacity: 1 - out, filter: out > 0 ? `blur(${out * 10}px)` : undefined }}>
      <div style={{ position: "absolute", left: 1000, top: 300, width: 840 }}>
        <Words text="Panduan penggunaan" t={t} at={0.9} style={{ fontSize: 34, color: C.muted, fontWeight: 450, letterSpacing: "-0.01em" }} />
        <Words text="Sistem Informasi Keuangan Wakaf" accent={["Wakaf"]} t={t} at={1.1} style={{ marginTop: 14, fontSize: 92, lineHeight: 1.02, fontWeight: 650, letterSpacing: "-0.045em", color: C.text }} />
        <div style={{ marginTop: 40, display: "flex", alignItems: "center", gap: 18, opacity: logo, filter: logo < 1 ? `blur(${(1 - logo) * 6}px)` : undefined }}>
          <Img src={staticFile("img/logo-bwi.jpg")} style={{ width: 58, height: 58, borderRadius: 99, objectFit: "cover", boxShadow: `0 0 0 1px ${C.line}` }} />
          <div style={{ fontSize: 26, lineHeight: 1.3, color: C.text }}>
            Badan Wakaf Indonesia
            <div style={{ color: C.muted }}>Perwakilan Kabupaten Kudus</div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  )
}

/* ================= penutup: rekap bab → tech stack → terima kasih ================= */

const STACK: { g: string; items: string[] }[] = [
  { g: "Antarmuka", items: ["React 19", "TypeScript", "Vite", "Tailwind CSS 4", "shadcn/ui", "Base UI", "TanStack Query", "React Hook Form", "Zod", "Recharts"] },
  { g: "Server", items: ["Hono", "Cloudflare Workers", "Cloudflare D1", "Cloudflare R2"] },
  { g: "Hosting", items: ["Vercel", "Cloudflare"] },
  { g: "Video ini", items: ["Remotion", "Three.js", "Microsoft Edge TTS"] },
]

const Outro: React.FC<{ frames: number; scenes: SceneData[]; voiceEnd: number }> = ({ frames, scenes, voiceEnd }) => {
  const f = useCurrentFrame()
  const t = f / FPS
  const inK = ramp(t, 0, 0.5)
  const p2 = voiceEnd + 0.4 // mulai tech stack
  const p3 = (frames / FPS) - 3.2 // terima kasih
  const s1 = 1 - ramp(t, p2 - 0.2, p2 + 0.05)
  const s2 = Math.min(ramp(t, p2, p2 + 0.3), 1 - ramp(t, p3 - 0.2, p3 + 0.05))
  const s3 = ramp(t, p3, p3 + 0.3)
  return (
    <AbsoluteFill style={{ opacity: inK }}>
      {s1 > 0 && (
        <div style={{ position: "absolute", left: 150, top: 150, opacity: s1, filter: s1 < 1 ? `blur(${(1 - s1) * 8}px)` : undefined }}>
          <Words text="Seluruh alur, dari awal sampai laporan" t={t} at={0.3} style={{ fontSize: 64, fontWeight: 640, letterSpacing: "-0.04em", color: C.text, width: 1200 }} />
          <div style={{ marginTop: 50, display: "grid", gridTemplateColumns: "repeat(2, 520px)", columnGap: 60 }}>
            {scenes.map((s, i) => {
              const k = ramp(t, 1.0 + i * 0.3, 1.25 + i * 0.3)
              return (
                <div key={s.id} style={{ display: "flex", alignItems: "baseline", gap: 20, padding: "16px 0", borderBottom: `1px solid ${C.line}` }}>
                  <span style={{ width: 34, fontSize: 22, color: k > 0.5 ? C.goldInk : C.dim, fontVariantNumeric: "tabular-nums", fontWeight: 600 }}>{i + 1}</span>
                  <span style={{ fontSize: 30, letterSpacing: "-0.015em", color: `color-mix(in oklab, ${C.text} ${Math.round(25 + 75 * k)}%, ${C.bg})`, fontWeight: 520 }}>{s.title}</span>
                </div>
              )
            })}
          </div>
        </div>
      )}
      {s2 > 0 && (
        <div style={{ position: "absolute", left: 150, top: 150, opacity: s2, filter: s2 < 1 ? `blur(${(1 - s2) * 8}px)` : undefined }}>
          <Words text="Dibangun dengan" t={t} at={p2} style={{ fontSize: 64, fontWeight: 640, letterSpacing: "-0.04em", color: C.text }} />
          <div style={{ marginTop: 46, display: "flex", flexDirection: "column", gap: 34, width: 1250 }}>
            {(() => {
              let n = 0
              return STACK.map((g) => (
                <div key={g.g} style={{ display: "grid", gridTemplateColumns: "190px 1fr", alignItems: "baseline" }}>
                  <span style={{ fontSize: 22, color: C.muted }}>{g.g}</span>
                  <div style={{ display: "flex", flexWrap: "wrap", columnGap: 30, rowGap: 10 }}>
                    {g.items.map((it) => {
                      const k = ramp(t, p2 + 0.35 + n * 0.07, p2 + 0.55 + n++ * 0.07)
                      return <span key={it} style={{ fontSize: 32, fontWeight: 560, letterSpacing: "-0.02em", color: `color-mix(in oklab, ${C.text} ${Math.round(100 * k)}%, ${C.bg})`, filter: k < 1 ? `blur(${(1 - k) * 4}px)` : undefined }}>{it}</span>
                    })}
                  </div>
                </div>
              ))
            })()}
          </div>
        </div>
      )}
      {s3 > 0 && (
        <div style={{ position: "absolute", left: 150, top: 380, opacity: s3 }}>
          <Words text="Terima kasih." t={t} at={p3} style={{ fontSize: 120, fontWeight: 650, letterSpacing: "-0.05em", color: C.text }} />
          <div style={{ marginTop: 26, display: "flex", alignItems: "center", gap: 16, opacity: ramp(t, p3 + 0.4, p3 + 0.8) }}>
            <Img src={staticFile("img/logo-bwi.jpg")} style={{ width: 50, height: 50, borderRadius: 99, objectFit: "cover", boxShadow: `0 0 0 1px ${C.line}` }} />
            <span style={{ fontSize: 28, color: C.muted }}>SIKW-BWI · Badan Wakaf Indonesia Kabupaten Kudus</span>
          </div>
        </div>
      )}
    </AbsoluteFill>
  )
}

/* ================= maskot global ================= */

type Gest = { at: number; dur: number }
const POS: Record<Mode["mode"], { x: number; y: number; s: number }> = {
  intro: { x: 520, y: 540, s: 1.0 },
  card: { x: 1650, y: 620, s: 0.6 },
  concept: { x: 1700, y: 740, s: 0.46 },
  tutorial: { x: 1712, y: 868, s: 0.42 },
  outro: { x: 1580, y: 600, s: 0.72 },
}

function modeAt(modes: Mode[], T: number) {
  let i = 0
  while (i + 1 < modes.length && modes[i + 1].at <= T) i++
  return i
}
const prog = (list: Gest[], T: number) => {
  const g = list.find((g) => T >= g.at && T <= g.at + g.dur)
  return g ? (T - g.at) / g.dur : 0
}

function talkAt(voices: Voice[], T: number) {
  const v = voices.find((v) => T >= v.at && T < v.at + v.env.length / 30)
  if (!v) return 0
  const i = (T - v.at) * 30
  const a = v.env[Math.floor(i)] ?? 0
  const b = v.env[Math.floor(i) + 1] ?? a
  return clamp((a + (b - a) * (i % 1)) * 1.15, 0, 1)
}

const MascotLayer: React.FC<{ p: DemoProps; T: number; g: { waves: Gest[]; nods: Gest[]; joys: Gest[] } }> = ({ p, T, g }) => {
  const mi = modeAt(p.modes, T)
  const m = p.modes[mi]
  const prev = p.modes[Math.max(0, mi - 1)]
  const a = POS[prev.mode]
  const b = POS[m.mode]
  // perpindahan: pegas teredam 0.75 (premium, sedikit overshoot)
  const k = mi === 0 ? 1 : spring(T - m.at, 6.5, 0.75)
  const x = a.x + (b.x - a.x) * k
  const y = a.y + (b.y - a.y) * k - Math.sin(clamp(k, 0, 1) * Math.PI) * (mi === 0 ? 0 : 60) // melengkung, bukan garis lurus
  let s = a.s + (b.s - a.s) * k
  if (m.mode === "intro") s *= clamp(spring(T - 0.35, 9, 0.5), 0, 1.2)
  let lookX = Math.sin(T * 0.6) * 0.1
  let lookY = 0.05
  let point = 0
  if (m.mode === "tutorial" && m.scene !== undefined) {
    const sc = p.scenes[m.scene]
    const ct = T - sc.from / FPS - sc.clip0
    const [cx, cy] = cursorOnScreen(sc.clip, ct)
    lookX = clamp((cx - x) / 800, -1, 0.6)
    lookY = clamp(-(cy - (y - 60)) / 600, -0.8, 0.8)
    point = clamp((camAt(sc.clip.cams, ct).s - 1.05) / 0.35, 0, 1)
  } else if (m.mode === "card" || m.mode === "concept" || m.mode === "outro") lookX = -0.5
  else if (m.mode === "intro") lookX = 0.3
  const pose: MascotPose = { t: T, talk: talkAt(p.voices, T), lookX, lookY, wave: prog(g.waves, T), point, nod: prog(g.nods, T), joy: prog(g.joys, T) }
  const SIZE = 720
  return (
    <div style={{ position: "absolute", left: x - SIZE / 2, top: y - SIZE / 2, width: SIZE, height: SIZE, transform: `scale(${s})`, transformOrigin: "50% 50%" }}>
      <MascotScene p={pose} width={SIZE} height={SIZE} />
    </div>
  )
}

/* ================= suara =================
   Narasi, SFX dan musik di-mix jadi satu file oleh scripts/mix-audio.mjs
   (timeline dari src/plan.mjs, sama dengan gambar). */

/* ================= root ================= */

export const Demo: React.FC<DemoProps> = (p) => {
  const f = useCurrentFrame()
  const T = f / FPS
  const g = useMemo(() => {
    const waves: Gest[] = [{ at: 0.7, dur: 1.8 }]
    const nods: Gest[] = []
    const joys: Gest[] = []
    for (const sc of p.scenes) {
      const t0 = sc.from / FPS
      waves.push({ at: t0 + 0.4, dur: 1.3 })
      for (const c of sc.clip.clicks) {
        if (c[7]) joys.push({ at: t0 + sc.clip0 + c[0] + 0.2, dur: 1.0 })
        else nods.push({ at: t0 + sc.clip0 + c[0], dur: 0.5 })
      }
    }
    const o = p.outroFrom / FPS
    joys.push({ at: o + 0.5, dur: 1.1 })
    waves.push({ at: p.total / FPS - 3.0, dur: 2.2 })
    return { waves, nods: nods.filter((n) => !joys.some((j) => Math.abs(j.at - n.at) < 1.2)), joys }
  }, [p])
  if (!p.scenes.length) return <AbsoluteFill style={{ background: C.bg }} />
  const mode = p.modes[modeAt(p.modes, T)].mode
  const capX = mode === "tutorial" ? WX + WW / 2 : mode === "concept" ? 780 : mode === "outro" ? 760 : 960
  const endFade = ramp(f, p.total - 30, p.total)
  const outroVoice = p.voices.at(-1)!
  return (
    <AbsoluteFill style={{ background: C.bg, fontFamily: FONT, color: C.text, fontFeatureSettings: '"ss01", "cv11"' }}>
      <GeistFont />
      <Sequence from={0} durationInFrames={p.introFrames} name="Intro">
        <Intro frames={p.introFrames} />
      </Sequence>
      {p.scenes.map((s) => (
        <Sequence key={s.id} from={s.from} durationInFrames={s.frames} name={s.title}>
          <SceneView scene={s} scenes={p.scenes} />
        </Sequence>
      ))}
      <Sequence from={p.outroFrom} durationInFrames={p.outroFrames} name="Penutup">
        <Outro frames={p.outroFrames} scenes={p.scenes} voiceEnd={OUTRO_VOICE_AT + outroVoice.dur} />
      </Sequence>
      <MascotLayer p={p} T={T} g={g} />
      <Caption voices={p.voices} T={T} centerX={capX} bottom={mode === "tutorial" ? 40 : 70} />
      <div style={{ position: "absolute", left: 0, bottom: 0, height: 3, width: `${(f / p.total) * 100}%`, background: C.gold }} />
      <Grain f={f} />
      <AbsoluteFill style={{ background: C.bg, opacity: endFade, pointerEvents: "none" }} />
      <Audio src={staticFile("audio/mix.m4a")} />
    </AbsoluteFill>
  )
}
void EASE
