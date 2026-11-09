import { Easing } from "remotion"

// Palet diambil dari frontend/src/index.css (.dark): grafit netral + emas + hijau.
export const C = {
  // Light mode, diambil dari frontend/src/index.css (:root)
  bg: "#ececef", // latar video: sedikit lebih gelap dari app agar window terangkat
  bg2: "#e7e7ea", // --sidebar oklch(0.935 0.003 285)
  surface: "#f5f5f6", // --background oklch(0.97 0.002 285)
  card: "#ffffff", // --card
  line: "rgba(24,24,27,0.09)", // --border
  text: "#202024", // --foreground oklch(0.22 0.004 285)
  muted: "#6b6b73", // --muted-foreground oklch(0.52 0.006 285)
  dim: "#9b9ba3",
  gold: "#dba548", // --gold oklch(0.78 0.13 75): isi & garis
  goldInk: "#94650f", // emas untuk TEKS (kontras cukup di latar terang)
  goldSoft: "rgba(219,165,72,0.14)",
  green: "#1f9a52", // --chart-4, digelapkan untuk teks
  red: "#cf5634",
  blue: "#4a63cf",
}
export const FONT = "'Geist Variable', 'Geist', system-ui, sans-serif"
export const EASE = Easing.bezier(0.32, 0.72, 0, 1)
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
/** 0→1 dengan kurva standar antara detik a dan b */
export const ramp = (t: number, a: number, b: number) => EASE(clamp((t - a) / (b - a), 0, 1))
/** pegas teredam (overshoot halus), t dalam detik sejak mulai */
export const spring = (t: number, k = 9, z = 0.55) => (t <= 0 ? 0 : 1 - Math.exp(-z * k * t) * Math.cos(k * Math.sqrt(1 - z * z) * t))
