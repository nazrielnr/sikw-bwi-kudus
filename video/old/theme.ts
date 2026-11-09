/**
 * Design tokens yang disalin 1:1 dari frontend/src/index.css (light mode).
 * Semua mockup UI memakai token ini agar tampilan video identik dengan app asli.
 */
export const T = {
  background: "oklch(0.965 0.003 60)",
  foreground: "oklch(0.18 0.005 60)",
  card: "oklch(1 0 0)",
  cardForeground: "oklch(0.18 0.005 60)",
  popover: "oklch(1 0 0)",
  popoverForeground: "oklch(0.18 0.005 60)",
  primary: "oklch(0.63 0.23 35)",
  primaryForeground: "oklch(0.99 0 0)",
  secondary: "oklch(0.95 0.004 60)",
  secondaryForeground: "oklch(0.25 0.005 60)",
  muted: "oklch(0.955 0.004 60)",
  mutedForeground: "oklch(0.52 0.01 60)",
  accent: "oklch(0.95 0.02 45)",
  accentForeground: "oklch(0.35 0.1 35)",
  destructive: "oklch(0.58 0.22 27)",
  border: "oklch(0.91 0.004 60)",
  input: "oklch(0.89 0.005 60)",
  ring: "oklch(0.65 0.2 35)",
  chart1: "oklch(0.63 0.23 35)",
  chart2: "oklch(0.85 0.17 90)",
  chart3: "oklch(0.3 0.01 60)",
  chart4: "oklch(0.72 0.17 155)",
  chart5: "oklch(0.65 0.01 60)",
  radius: 14 /* 0.875rem */,
  sidebar: "oklch(0.99 0 0)",
  sidebarForeground: "oklch(0.18 0.005 60)",
  sidebarPrimary: "oklch(0.63 0.23 35)",
  sidebarPrimaryForeground: "oklch(0.99 0 0)",
  sidebarAccent: "oklch(0.95 0.004 60)",
  sidebarAccentForeground: "oklch(0.18 0.005 60)",
  sidebarBorder: "oklch(0.91 0.004 60)",
  sidebarRing: "oklch(0.65 0.2 35)",
  /** Gradien hero card arus kas (dari DashboardPage asli) */
  cashHeroFrom: "oklch(0.66 0.24 38)",
  cashHeroTo: "oklch(0.58 0.23 30)",
  font: "'Geist Variable', 'Geist', sans-serif",
} as const

export const formatRupiah = (v: number): string =>
  v.toLocaleString("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 })
