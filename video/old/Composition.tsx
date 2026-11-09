import React from "react"
import { AbsoluteFill, Audio, Sequence, interpolate, useCurrentFrame, useVideoConfig, staticFile } from "remotion"
import { SCRIPT } from "./script"
import { T } from "./theme"
import {
  AccountingMock,
  AdminMock,
  ApprovalMock,
  AssetsMock,
  DashboardMock,
  IntroMock,
  LoginMock,
  OutroMock,
  ReportsMock,
  TransactionFormMock,
  WakifMock,
} from "./mocks"
import { GeistFont } from "./font"

export const FPS = 30
/** Padding sebelum & sesudah narasi tiap scene */
export const PAD_IN = 0.8
export const PAD_OUT = 0.5

/** Durasi tiap klip narasi (detik) — dihasilkan scripts/gen-durations.mjs */
import audioDurations from "../durations.json"
const dur = audioDurations as Record<string, number>

const durations = SCRIPT.map((s) => ((dur[s.id] ?? 28) + PAD_IN + PAD_OUT) * FPS)
const starts: number[] = []
durations.reduce((acc, d, i) => {
  starts[i] = acc
  return acc + d
}, 0)
export const TOTAL_FRAMES = Math.ceil(starts.at(-1)! + durations.at(-1)!)

/* ---------- browser frame ---------- */

const BrowserFrame: React.FC<React.PropsWithChildren> = ({ children }) => (
  <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", background: T.background, fontFamily: T.font }}>
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        borderRadius: 14,
        overflow: "hidden",
        boxShadow: "0 40px 90px -30px oklch(0.2 0.01 60 / 0.35), 0 0 0 1px oklch(0.2 0.01 60 / 0.12)",
        margin: 26,
      }}
    >
      {/* chrome bar */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 18px", background: T.secondary, borderBottom: `1px solid ${T.border}` }}>
        <span style={{ display: "flex", gap: 7 }}>
          {["#f87171", "#fbbf24", "#34d399"].map((c) => (
            <span key={c} style={{ width: 11, height: 11, borderRadius: 999, background: c }} />
          ))}
        </span>
        <div style={{ flex: 1, maxWidth: 420, height: 26, borderRadius: 999, background: T.card, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: T.mutedForeground, gap: 5 }}>
          <span>🔒</span> localhost:5173
        </div>
        <span style={{ fontSize: 15, color: T.mutedForeground }}>⟳</span>
      </div>
      <div style={{ flex: 1, overflow: "hidden", position: "relative" }}>{children}</div>
    </div>
  </AbsoluteFill>
)

/* ---------- scene chrome: judul + langkah + progress ---------- */

const SceneChrome: React.FC<
  React.PropsWithChildren<{ title: string; subtitle?: string; steps?: string[]; sceneIdx: number; sceneLen: number }>
> = ({ children, title, subtitle, steps, sceneIdx, sceneLen }) => {
  const frame = useCurrentFrame()
  const { durationInFrames } = useVideoConfig()
  const appear = interpolate(frame, [6, 24], [0, 1], { extrapolateRight: "clamp" })
  const exit = interpolate(frame, [durationInFrames - 15, durationInFrames], [1, 0], { extrapolateLeft: "clamp" })
  const o = Math.min(appear, exit)
  const progress = frame / durationInFrames
  return (
    <AbsoluteFill style={{ background: T.background, fontFamily: T.font }}>
      {/* header band */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 86,
          padding: "0 40px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: `linear-gradient(180deg, ${T.background}, oklch(0.965 0.003 60 / 0.85))`,
          borderBottom: `1px solid ${T.border}`,
          zIndex: 5,
          opacity: o,
          transform: `translateY(${(1 - o) * -12}px)`,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
          <span style={{ fontSize: 21, fontWeight: 600, letterSpacing: "-0.01em", color: T.foreground }}>{title}</span>
          {subtitle ? <span style={{ fontSize: 12.5, color: T.mutedForeground }}>{subtitle}</span> : null}
        </div>
        {/* progress dots */}
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          {SCRIPT.map((_, i) => (
            <span
              key={i}
              style={{
                width: i === sceneIdx ? 22 : 7,
                height: 7,
                borderRadius: 999,
                background: i === sceneIdx ? T.primary : i < sceneIdx ? "oklch(0.63 0.23 35 / 0.45)" : T.border,
                transition: "all 0.3s",
              }}
            />
          ))}
          <span style={{ fontSize: 11, color: T.mutedForeground, marginLeft: 8 }}>
            {sceneIdx + 1}/{SCRIPT.length}
          </span>
        </div>
      </div>
      {/* progress bar */}
      <div style={{ position: "absolute", top: 85, left: 0, right: 0, height: 3, background: T.border, zIndex: 6 }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${progress * 100}%`, background: T.primary, borderRadius: 999 }} />
      </div>
      {/* app */}
      <div style={{ position: "absolute", top: 96, left: 0, right: 0, bottom: 0, overflow: "hidden" }}>{children}</div>
      {/* steps panel (breakdown langkah) */}
      {steps?.length ? (
        <div
          style={{
            position: "absolute",
            right: 26,
            bottom: 24,
            width: 285,
            background: T.card,
            borderRadius: 18,
            border: `1px solid ${T.border}`,
            boxShadow: "0 16px 40px -16px oklch(0.2 0.01 60 / 0.3)",
            padding: "14px 16px",
            display: "flex",
            flexDirection: "column",
            gap: 9,
            zIndex: 5,
            opacity: o,
            transform: `translateY(${(1 - o) * 16}px)`,
          }}
        >
          <span style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: "0.06em", color: T.primary }}>LANGKAH PENGGUNAAN</span>
          {steps.map((st, i) => {
            const stepIn = interpolate(frame, [14 + i * 10, 30 + i * 10], [0, 1], { extrapolateRight: "clamp" })
            return (
              <div key={i} style={{ display: "flex", gap: 9, alignItems: "flex-start", opacity: stepIn, transform: `translateX(${(1 - stepIn) * 10}px)` }}>
                <span
                  style={{
                    width: 19,
                    height: 19,
                    borderRadius: 999,
                    background: T.accent,
                    color: T.accentForeground,
                    fontSize: 10,
                    fontWeight: 700,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    marginTop: 1,
                  }}
                >
                  {i + 1}
                </span>
                <span style={{ fontSize: 11.5, color: T.foreground, lineHeight: 1.45 }}>{st}</span>
              </div>
            )
          })}
        </div>
      ) : null}
      {/* scene duration tick */}
      <span style={{ position: "absolute", left: 40, bottom: 20, fontSize: 10.5, color: T.mutedForeground, zIndex: 5 }}>
        {Math.round(sceneLen / FPS)} detik
      </span>
    </AbsoluteFill>
  )
}

/* ---------- mockup per scene ---------- */

const MOCKS: Record<string, React.FC> = {
  intro: IntroMock,
  login: LoginMock,
  dashboard: DashboardMock,
  wakif: WakifMock,
  penerimaan: () => <TransactionFormMock kind="in" />,
  pengeluaran: () => <TransactionFormMock kind="out" />,
  approval: ApprovalMock,
  assets: AssetsMock,
  accounting: AccountingMock,
  reports: ReportsMock,
  admin: AdminMock,
}

/* ---------- fade + zoom helper ---------- */

const SceneZoom: React.FC<React.PropsWithChildren> = ({ children }) => {
  const frame = useCurrentFrame()
  const { durationInFrames } = useVideoConfig()
  const enter = interpolate(frame, [0, 24], [0.965, 1], { extrapolateRight: "clamp", easing: (t) => 1 - (1 - t) ** 3 })
  const exit = interpolate(frame, [durationInFrames - 18, durationInFrames], [1, 0.99], { extrapolateLeft: "clamp" })
  const op = Math.min(
    interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" }),
    interpolate(frame, [durationInFrames - 15, durationInFrames], [1, 0], { extrapolateLeft: "clamp" }),
  )
  return (
    <AbsoluteFill style={{ opacity: op, transform: `scale(${Math.min(enter, 1 / exit)})` }}>{children}</AbsoluteFill>
  )
}

/* ---------- main ---------- */

export const Demo: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: T.background }}>
      <GeistFont />
      {SCRIPT.map((scene, i) => {
        const Mock = MOCKS[scene.id]
        const intro = scene.id === "intro"
        return (
          <Sequence key={scene.id} from={Math.round(starts[i])} durationInFrames={Math.round(durations[i])} name={scene.title}>
            <AbsoluteFill>
              <Audio src={staticFile(`audio/${scene.id}.mp3`)} />
              {intro ? (
                <SceneZoom>
                  <Mock />
                </SceneZoom>
              ) : (
                <>
                  <SceneZoom>
                    <BrowserFrame>
                      <Mock />
                    </BrowserFrame>
                  </SceneZoom>
                  <SceneChrome title={scene.title} subtitle={scene.subtitle} steps={scene.steps} sceneIdx={i} sceneLen={durations[i]} />
                </>
              )}
            </AbsoluteFill>
          </Sequence>
        )
      })}
      {/* outro */}
      <Sequence from={Math.round(TOTAL_FRAMES - 3 * FPS)} durationInFrames={3 * FPS} name="Penutup">
        <SceneZoom>
          <OutroMock />
        </SceneZoom>
        <Audio src={staticFile("audio/admin.mp3")} volume={0} />
      </Sequence>
    </AbsoluteFill>
  )
}
