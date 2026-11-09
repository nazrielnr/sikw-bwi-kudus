import React from "react"
import { T, formatRupiah } from "./theme"

/* ---------- primitives (gaya shadcn card/button/table asli) ---------- */

export const Card: React.FC<
  React.PropsWithChildren<{ style?: React.CSSProperties; pad?: number; className?: string }>
> = ({ children, style, pad = 20 }) => (
  <div
    style={{
      background: T.card,
      borderRadius: 24,
      border: `1px solid ${T.border}`,
      padding: pad,
      boxShadow: "0 1px 2px oklch(0.2 0.01 60 / 0.04), 0 8px 24px -8px oklch(0.2 0.01 60 / 0.08)",
      ...style,
    }}
  >
    {children}
  </div>
)

export const Btn: React.FC<
  React.PropsWithChildren<{ variant?: "primary" | "outline" | "ghost"; style?: React.CSSProperties; small?: boolean }>
> = ({ children, variant = "primary", style, small }) => {
  const base: React.CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    gap: 7,
    borderRadius: 10,
    fontWeight: 500,
    fontSize: small ? 11 : 13,
    padding: small ? "4px 10px" : "8px 16px",
    whiteSpace: "nowrap",
    ...(variant === "primary"
      ? { background: T.primary, color: T.primaryForeground }
      : variant === "outline"
        ? { background: T.card, color: T.foreground, border: `1px solid ${T.border}` }
        : { background: "transparent", color: T.mutedForeground }),
    ...style,
  }
  return <span style={base}>{children}</span>
}

export const Badge: React.FC<React.PropsWithChildren<{ tone?: "green" | "orange" | "gray" | "red" }>> = ({
  children,
  tone = "gray",
}) => {
  const tones: Record<string, React.CSSProperties> = {
    green: { background: "oklch(0.72 0.17 155 / 0.16)", color: "oklch(0.55 0.14 155)" },
    orange: { background: "oklch(0.63 0.23 35 / 0.14)", color: T.primary },
    gray: { background: T.secondary, color: T.mutedForeground },
    red: { background: "oklch(0.58 0.22 27 / 0.12)", color: T.destructive },
  }
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        borderRadius: 999,
        fontSize: 11,
        fontWeight: 500,
        padding: "3px 9px",
        ...tones[tone],
      }}
    >
      {children}
    </span>
  )
}

/* ---------- text helpers ---------- */

export const H: React.FC<React.PropsWithChildren<{ size?: number; muted?: boolean; style?: React.CSSProperties }>> = ({
  children,
  size = 16,
  muted,
  style,
}) => (
  <span
    style={{
      fontFamily: T.font,
      fontSize: size,
      fontWeight: 500,
      color: muted ? T.mutedForeground : T.foreground,
      ...style,
    }}
  >
    {children}
  </span>
)

export const Num: React.FC<React.PropsWithChildren<{ size?: number; color?: string; style?: React.CSSProperties }>> = ({
  children,
  size = 26,
  color,
  style,
}) => (
  <span
    style={{
      fontFamily: T.font,
      fontSize: size,
      fontWeight: 300,
      letterSpacing: "-0.02em",
      color: color ?? T.foreground,
      ...style,
    }}
  >
    {children}
  </span>
)

export const Money = ({ v, tone }: { v: number; tone: "in" | "out" | "neutral" }) => (
  <span style={{ fontFamily: T.font, fontSize: 13, fontWeight: 500, color: tone === "in" ? T.chart4 : tone === "out" ? T.primary : T.foreground }}>
    {tone === "out" ? "-" : tone === "in" ? "+" : ""}
    {formatRupiah(v).replace("Rp", "Rp ")}
  </span>
)

/* ---------- sidebar app shell ---------- */

export interface NavItem {
  label: string
  icon: string
  badge?: number
  active?: boolean
  indent?: boolean
}

export const SIDEBAR_WIDTH = 232

export const Shell: React.FC<
  React.PropsWithChildren<{ groups: { label?: string; items: NavItem[] }[]; openGroup?: string }>
> = ({ children, groups }) => {
  const activeExists = groups.some((g) => g.items.some((i) => i.active))
  return (
    <div style={{ display: "flex", width: "100%", height: "100%", background: T.background, fontFamily: T.font, color: T.foreground }}>
      {/* Sidebar */}
      <div
        style={{
          width: SIDEBAR_WIDTH,
          minWidth: SIDEBAR_WIDTH,
          background: T.sidebar,
          borderRight: `1px solid ${T.sidebarBorder}`,
          display: "flex",
          flexDirection: "column",
          padding: "16px 12px",
          gap: 18,
        }}
      >
        {/* logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 8px" }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              background: T.sidebarPrimary,
              color: T.sidebarPrimaryForeground,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 15,
              fontWeight: 700,
            }}
          >
            B
          </div>
          <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.15 }}>
            <span style={{ fontSize: 13.5, fontWeight: 600 }}>SIKW-BWI</span>
            <span style={{ fontSize: 10.5, color: T.mutedForeground }}>Kabupaten Kudus</span>
          </div>
        </div>
        {/* nav */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10, overflow: "hidden" }}>
          {groups.map((g, gi) => (
            <div key={gi} style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {g.label ? (
                <span style={{ fontSize: 10, fontWeight: 600, color: T.mutedForeground, padding: "6px 10px 4px", letterSpacing: "0.04em" }}>{g.label.toUpperCase()}</span>
              ) : null}
              {g.items.map((it) => {
                const indent = it.indent ? 22 : 0
                return (
                  <div
                    key={it.label}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 9,
                      marginLeft: indent,
                      padding: "7px 10px",
                      borderRadius: 8,
                      fontSize: 12.5,
                      fontWeight: it.active ? 600 : 450,
                      background: it.active ? T.sidebarAccent : "transparent",
                      color: it.active ? T.sidebarPrimary : T.sidebarForeground,
                    }}
                  >
                    <span style={{ fontSize: 13, opacity: 0.9 }}>{it.icon}</span>
                    <span style={{ flex: 1, whiteSpace: "nowrap", overflow: "hidden" }}>{it.label}</span>
                    {it.badge ? (
                      <span
                        style={{
                          background: T.sidebarPrimary,
                          color: T.sidebarPrimaryForeground,
                          borderRadius: 999,
                          fontSize: 9.5,
                          fontWeight: 700,
                          padding: "1px 6px",
                        }}
                      >
                        {it.badge}
                      </span>
                    ) : null}
                  </div>
                )
              })}
            </div>
          ))}
        </div>
        {/* footer user */}
        <div style={{ marginTop: "auto", display: "flex", alignItems: "center", gap: 9, padding: "8px 10px", borderRadius: 8 }}>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 999,
              background: T.secondary,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 11,
              fontWeight: 700,
              color: T.mutedForeground,
            }}
          >
            GB
          </div>
          <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.2 }}>
            <span style={{ fontSize: 12, fontWeight: 500 }}>Gadis Bendahara</span>
            <span style={{ fontSize: 10, color: T.mutedForeground }}>Bendahara</span>
          </div>
        </div>
      </div>
      {/* main */}
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {/* header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "10px 22px",
            borderBottom: `1px solid ${T.border}`,
            background: T.background,
          }}
        >
          <span style={{ fontSize: 13, fontWeight: 600, flex: 1 }}>Halaman Demo</span>
          <div style={{ width: 15, height: 15, borderRadius: 4, border: `1.5px solid ${T.border}` }} />
          <div style={{ width: 15, height: 15, borderRadius: 4, border: `1.5px solid ${T.border}` }} />
          <div style={{ width: 26, height: 26, borderRadius: 999, background: T.primary, color: T.primaryForeground, fontSize: 10, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>GB</div>
        </div>
        <div style={{ flex: 1, overflow: "hidden", padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>{children}</div>
      </div>
    </div>
  )
}

/* ---------- data table ---------- */

export interface Col {
  key: string
  label: string
  width?: number | string
  align?: "left" | "right"
}

export const Table: React.FC<{ cols: Col[]; rows: React.ReactNode[][]; highlightRow?: number }> = ({
  cols,
  rows,
  highlightRow,
}) => (
  <div style={{ borderRadius: 14, border: `1px solid ${T.border}`, overflow: "hidden" }}>
    <div style={{ display: "flex", background: T.muted, padding: "9px 14px" }}>
      {cols.map((c) => (
        <span key={c.key} style={{ flex: c.width ?? 1, textAlign: c.align ?? "left", fontSize: 11, fontWeight: 600, color: T.mutedForeground }}>
          {c.label}
        </span>
      ))}
    </div>
    {rows.map((r, i) => (
      <div
        key={i}
        style={{
          display: "flex",
          alignItems: "center",
          padding: "10px 14px",
          borderTop: `1px solid ${T.border}`,
          background: highlightRow === i ? T.accent : "transparent",
        }}
      >
        {r.map((cell, j) => (
          <span key={j} style={{ flex: cols[j].width ?? 1, textAlign: cols[j].align ?? "left", fontSize: 12.5, display: "flex", justifyContent: cols[j].align === "right" ? "flex-end" : "flex-start", alignItems: "center", gap: 8 }}>
            {cell}
          </span>
        ))}
      </div>
    ))}
  </div>
)

/* ---------- chart shapes (SVG, gaya dashboard asli) ---------- */

/** Area chart penerimaan + garis putus-putus pengeluaran, khas dashboard oranye. */
export const CashAreaChart: React.FC<{ w: number; h: number; data: { a: number; b: number }[] }> = ({ w, h, data }) => {
  const max = Math.max(...data.flatMap((d) => [d.a, d.b])) * 1.15
  const px = (i: number) => (i / (data.length - 1)) * (w - 8) + 4
  const py = (v: number) => h - 14 - (v / max) * (h - 26)
  const line = (key: "a" | "b") => data.map((d, i) => `${i === 0 ? "M" : "L"}${px(i)},${py(d[key])}`).join(" ")
  const area = `${line("a")} L${px(data.length - 1)},${h - 14} L${px(0)},${h - 14} Z`
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <defs>
        <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke="rgb(255 255 255 / 0.35)" strokeWidth="1.5" />
        </pattern>
      </defs>
      {[0.25, 0.5, 0.75].map((f) => (
        <line key={f} x1={0} x2={w} y1={14 + f * (h - 28)} y2={14 + f * (h - 28)} stroke="rgb(255 255 255 / 0.14)" />
      ))}
      <path d={area} fill="url(#hatch)" />
      <path d={line("a")} fill="none" stroke="oklch(0.92 0.17 95)" strokeWidth={2.5} />
      <path d={line("b")} fill="none" stroke="#fff" strokeWidth={1.75} strokeDasharray="4 4" />
    </svg>
  )
}

/** Bar distribusi aset seperti "Komposisi Aset Wakaf". */
export const AssetBars: React.FC<{ bars: { label: string; share: number }[]; h?: number }> = ({ bars, h = 176 }) => (
  <div style={{ display: "flex", gap: 10, flex: 1 }}>
    {bars.map((b) => {
      const hh = Math.max(b.share, 6)
      return (
        <div key={b.label} style={{ flex: 1, display: "flex", flexDirection: "column", gap: 7, alignItems: "center" }}>
          <div style={{ width: "100%", height: h, borderRadius: 12, background: T.muted, position: "relative", overflow: "hidden" }}>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                bottom: 0,
                height: `${hh}%`,
                borderRadius: 12,
                background: `linear-gradient(180deg, oklch(0.63 0.23 35), oklch(0.58 0.23 30))`,
                color: "#fff",
                fontSize: 12,
                fontWeight: 600,
                display: "flex",
                alignItems: "flex-start",
                justifyContent: "center",
                paddingTop: 8,
              }}
            >
              {hh > 22 ? `${Math.round(b.share)}%` : null}
            </div>
          </div>
          <span style={{ fontSize: 10.5, color: T.mutedForeground, textTransform: "capitalize", whiteSpace: "nowrap" }}>{b.label}</span>
        </div>
      )
    })}
  </div>
)

/** Mini sparkline area untuk kartu laporan. */
export const Spark: React.FC<{ w: number; h: number; points: number[]; color: string }> = ({ w, h, points, color }) => {
  const max = Math.max(...points)
  const min = Math.min(...points)
  const px = (i: number) => (i / (points.length - 1)) * w
  const py = (v: number) => h - 3 - ((v - min) / (max - min || 1)) * (h - 8)
  const d = points.map((v, i) => `${i === 0 ? "M" : "L"}${px(i)},${py(v)}`).join(" ")
  return (
    <svg width={w} height={h}>
      <path d={`${d} L${w},${h} L0,${h} Z`} fill={color} opacity={0.18} />
      <path d={d} fill="none" stroke={color} strokeWidth={2} />
    </svg>
  )
}
