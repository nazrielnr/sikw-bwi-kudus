import React from "react"
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion"
import { CARD, FPS, H, ROLE, W, XF, type Clip, type SceneData } from "../data"
import { C, clamp, EASE, ramp, spring } from "../theme"
import { BAR, camAt, camTransform, cursorAt, PANEL_X, WH, WS, WW, WX, WY } from "./camera"
import { ConceptVisual } from "./Concept"

/* ---------------- kursor (tekan = sedikit mengecil; tanpa cincin klik) ---------------- */

const Cursor: React.FC<{ x: number; y: number; press: number; scale: number }> = ({ x, y, press, scale }) => (
  <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(${x}px, ${y}px) scale(${scale * (1 - press * 0.14)})`, transformOrigin: "3px 2px", filter: "drop-shadow(0 3px 5px rgba(0,0,0,.28))" }}>
    <svg width="28" height="36" viewBox="0 0 24 30" style={{ display: "block" }}>
      <path d="M3 2 L3 22.5 L8.2 18.2 L11.6 26.2 L15 24.8 L11.7 17 L18.5 16.6 Z" fill="#111114" stroke="#ffffff" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  </div>
)

/* ---------------- penanda elemen: bingkai + tab label ---------------- */

type Rect = [number, number, number, number]
const lerpRect = (a: Rect, b: Rect, k: number): Rect => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, a[3] + (b[3] - a[3]) * k]

/**
 * Bingkai emas pada elemen yang sedang dibahas, dengan tab label yang menempel di sisi atasnya.
 * Pindah elemen = bingkai meluncur (0.5 s, ease standar); label berganti dengan blur-swap.
 * Ukuran garis & label dikompensasi skala kamera, jadi selalu sama di layar.
 */
const Marker: React.FC<{ marks: Clip["marks"]; t: number; camS: number }> = ({ marks, t, camS }) => {
  let i = -1
  for (let j = 0; j < marks.length; j++) if (marks[j].t <= t) i = j
  if (i < 0) return null
  const m = marks[i]
  let rect: Rect
  let label: string
  let op: number
  let lk: number
  if (!m.rect) {
    const prev = marks[i - 1]
    if (!prev?.rect) return null
    op = 1 - ramp(t, m.t, m.t + 0.22)
    if (op <= 0) return null
    rect = prev.rect
    label = prev.label ?? ""
    lk = 1
  } else {
    const prev = marks[i - 1]
    const k = EASE(clamp((t - m.t) / 0.5, 0, 1))
    if (prev?.rect) {
      rect = lerpRect(prev.rect, m.rect, k)
      op = 1
    } else {
      rect = m.rect
      op = ramp(t, m.t, m.t + 0.25)
    }
    label = m.label ?? ""
    lk = ramp(t, m.t + 0.15, m.t + 0.4)
  }
  const inv = 1 / camS
  const pad = 6 * inv
  const [x, y, w, h] = [rect[0] - pad, rect[1] - pad, rect[2] + pad * 2, rect[3] + pad * 2]
  const tabH = 30 * inv
  const below = y - tabH < 4
  return (
    <div style={{ opacity: op }}>
      <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 10 * inv, border: `${2 * inv}px solid ${C.gold}`, boxShadow: `0 0 0 9999px rgba(30,30,36,.10)` }} />
      {label && (
        <div style={{ position: "absolute", left: x, top: below ? y + h : y, transform: `translateY(${below ? 0 : -100}%) scale(${inv})`, transformOrigin: below ? "0 0" : "0 100%" }}>
          <div style={{ display: "flex", alignItems: "center", height: 30, padding: "0 12px", borderRadius: below ? "0 0 8px 8px" : "8px 8px 0 0", marginLeft: 10, background: C.gold, color: "#2a1d04", fontSize: 16, fontWeight: 600, letterSpacing: "-0.005em", whiteSpace: "nowrap", opacity: lk, filter: lk < 1 ? `blur(${(1 - lk) * 4}px)` : undefined, fontFamily: "'Geist Variable', sans-serif" }}>
            {label}
          </div>
        </div>
      )}
    </div>
  )
}

/* ---------------- window aplikasi ---------------- */

function stepAt(steps: SceneData["steps"], t: number) {
  let i = 0
  for (let j = 0; j < steps.length; j++) if (steps[j].t <= t + 0.05) i = j
  return i
}

const AppWindow: React.FC<{ scene: SceneData; ct: number }> = ({ scene, ct }) => {
  const t = ct - scene.clip0
  const clip = scene.clip
  const cam = camAt(clip.cams, t)
  const { tx, ty } = camTransform(cam)
  const [cx, cy] = cursorAt(clip.cursor, t)
  const last = clip.clicks.filter((c) => c[0] <= t).at(-1)
  const press = last ? clamp(1 - Math.abs((t - last[0] - 0.06) / 0.13), 0, 1) : 0
  const inv = 1 / Math.pow(cam.s, 0.6)
  // klik ke halaman baru: halaman baru datang sedikit besar lalu mengendap (match cut pada pantulan klik)
  const nav = clip.navs.filter((n) => n <= t && t - n < 0.8).at(-1)
  const nk = nav !== undefined ? EASE(clamp((t - nav - 0.05) / 0.6, 0, 1)) : 1
  const settle = nav !== undefined ? 1 + 0.018 * (1 - nk) : 1
  const nblur = nav !== undefined ? Math.max(0, 1 - (t - nav) / 0.25) * 4 : 0
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: WW, height: BAR + WH, borderRadius: 16, overflow: "hidden", background: C.surface, boxShadow: `0 1px 0 rgba(255,255,255,.8) inset, 0 0 0 1px rgba(24,24,27,.08), 0 18px 40px -18px rgba(20,20,30,.22), 0 50px 100px -40px rgba(20,20,30,.28)` }}>
      <div style={{ position: "absolute", left: 0, top: BAR, width: W, height: H, transformOrigin: "0 0", transform: `scale(${WS})`, overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${settle})`, transformOrigin: "60% 40%", filter: nblur > 0.05 ? `blur(${nblur}px)` : undefined }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${cam.s})` }}>
            <Sequence from={Math.round(scene.clip0 * FPS)} layout="none">
              <OffthreadVideo src={staticFile(`clips/${scene.id}.mp4`)} style={{ width: W, height: H, display: "block" }} muted />
            </Sequence>
            <Marker marks={clip.marks} t={t} camS={cam.s * WS} />
            {t > -0.2 && <Cursor x={cx} y={cy} press={press} scale={inv} />}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ---------------- panel kanan: daftar bab + sub-langkah bab aktif ---------------- */

const Panel: React.FC<{ scenes: SceneData[]; scene: SceneData; ct: number }> = ({ scenes, scene, ct }) => {
  const index = scene.index
  const t = ct - scene.clip0
  const ROW = 36
  const SROW = 28
  const si = stepAt(scene.steps, t)
  const open = EASE(ramp(t, 0.1, 0.8))
  const fill = si + EASE(ramp(t, scene.steps[si].t, scene.steps[si].t + 0.5))
  return (
    <div style={{ position: "absolute", left: PANEL_X, top: WY + 6, width: 1920 - PANEL_X - 40 }}>
      <div style={{ fontSize: 17, color: C.muted }}>
        Bab {index + 1} dari {scenes.length}
      </div>
      <div style={{ marginTop: 14 }}>
        {scenes.map((s, i) => {
          const done = i < index
          const cur = i === index
          return (
            <div key={i}>
              <div style={{ height: ROW, display: "flex", alignItems: "center", gap: 12, fontSize: cur ? 18 : 16, fontWeight: cur ? 620 : 450, letterSpacing: "-0.01em", color: cur ? C.text : done ? C.muted : C.dim }}>
                <span style={{ width: 18, textAlign: "right", fontSize: 13, fontWeight: 600, color: cur ? C.goldInk : C.dim, fontVariantNumeric: "tabular-nums" }}>{i + 1}</span>
                <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.title}</span>
              </div>
              {cur && (
                <div style={{ position: "relative", height: (scene.steps.length * SROW + 10) * open, overflow: "hidden", marginLeft: 30 }}>
                  <div style={{ position: "absolute", left: 0, top: 4, width: 2, height: scene.steps.length * SROW - 8, background: "rgba(24,24,27,.09)" }} />
                  <div style={{ position: "absolute", left: 0, top: 4, width: 2, height: Math.max(0, fill * SROW - 8), background: C.gold }} />
                  {scene.steps.map((st, j) => {
                    const on = j === si
                    return (
                      <div key={j} style={{ height: SROW, display: "flex", alignItems: "center", paddingLeft: 16, fontSize: 15.5, fontWeight: on ? 600 : 450, color: on ? C.text : j < si ? C.muted : C.dim }}>
                        {st.title}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ---------------- pembuka bab: judul → konsep ---------------- */

const Opening: React.FC<{ scene: SceneData; ct: number }> = ({ scene, ct }) => {
  const out = ramp(ct, scene.clip0 - 0.3, scene.clip0 + 0.15)
  if (out >= 1) return null
  const words = scene.title.split(" ")
  // judul besar mendarat (per kata), lalu satu gerakan ke posisi heading saat konsep mulai
  const mv = EASE(ramp(ct, CARD - 0.15, CARD + 0.55))
  const scale = 1 - mv * 0.5
  const lt = ct - (scene.concept.voice.at - scene.from / FPS)
  const vk = ramp(ct, CARD + 0.15, CARD + 0.6)
  return (
    <AbsoluteFill style={{ opacity: 1 - out, filter: out > 0 ? `blur(${out * 10}px)` : undefined }}>
      <div style={{ position: "absolute", left: 150, top: 360 - mv * 270, transform: `scale(${scale})`, transformOrigin: "0 0" }}>
        <div style={{ fontSize: 36 + mv * 12, lineHeight: 1, fontWeight: 520, letterSpacing: "-0.015em", color: C.goldInk, opacity: ramp(ct, 0.15, 0.4), fontVariantNumeric: "tabular-nums" }}>Bab {scene.index + 1}</div>
        <div style={{ marginTop: 18, fontSize: 132, lineHeight: 1, fontWeight: 650, letterSpacing: "-0.05em", color: C.text, whiteSpace: "nowrap" }}>
          {words.map((w, i) => {
            const k = ramp(ct, 0.3 + i * 0.067, 0.46 + i * 0.067)
            return (
              <span key={i} style={{ opacity: k, filter: k < 1 ? `blur(${(1 - k) * 6}px)` : undefined }}>
                {w}{" "}
              </span>
            )
          })}
        </div>
        {scene.role && (
          <div style={{ marginTop: 30, fontSize: 32, color: C.muted, letterSpacing: "-0.01em", opacity: ramp(ct, 0.7, 1.0) * (1 - mv), filter: mv > 0 ? `blur(${mv * 6}px)` : undefined }}>
            Dilakukan oleh <span style={{ color: C.text, fontWeight: 560 }}>{ROLE[scene.role] ?? scene.role}</span>
          </div>
        )}
      </div>
      {ct > CARD - 0.1 && (
        <div style={{ position: "absolute", left: 150, top: 300, width: 1320, height: 640, opacity: vk }}>
          <ConceptVisual kind={scene.concept.kind} tokens={scene.concept.voice.tokens} lt={lt} />
        </div>
      )}
    </AbsoluteFill>
  )
}

/* ---------------- scene ---------------- */

export const SceneView: React.FC<{ scene: SceneData; scenes: SceneData[] }> = ({ scene, scenes }) => {
  const f = useCurrentFrame()
  const ct = f / FPS
  const dur = scene.frames / FPS
  const c0 = scene.clip0
  // masuk: window naik dari bawah dengan pegas 0.8 (sedikit miring 3D lalu rata); keluar: whip horizontal 0.3 s
  const sp = spring(ct - c0 + 0.05, 6.5, 0.8)
  const enter = ramp(ct, c0 - 0.05, c0 + 0.35)
  const exit = clamp((ct - (dur - XF / FPS)) / (XF / FPS), 0, 1)
  const ex = exit * exit * exit // percepatan keluar (ease-in)
  const winStyle: React.CSSProperties = {
    position: "absolute",
    left: WX,
    top: WY,
    width: WW,
    height: BAR + WH,
    opacity: Math.min(enter, 1 - ramp(exit, 0.6, 1)),
    transform: `perspective(2400px) translate(${-ex * 520}px, ${(1 - sp) * 240}px) rotateX(${(1 - sp) * 10}deg)`,
    transformOrigin: "50% 100%",
    filter: ex > 0.02 ? `blur(${ex * 18}px)` : undefined,
  }
  const panelK = ramp(ct, c0 + 0.25, c0 + 0.8)
  return (
    <AbsoluteFill>
      <Opening scene={scene} ct={ct} />
      {ct >= c0 - 0.1 && (
        <>
          <div style={winStyle}>
            <AppWindow scene={scene} ct={ct} />
          </div>
          <div style={{ opacity: Math.min(panelK, 1 - exit), filter: panelK < 1 ? `blur(${(1 - panelK) * 6}px)` : undefined }}>
            <Panel scenes={scenes} scene={scene} ct={ct} />
          </div>
        </>
      )}
    </AbsoluteFill>
  )
}
