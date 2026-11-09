import { W, H, type Clip } from "../data"
import { EASE, clamp } from "../theme"

// Tata letak layar 1920x1080 saat tutorial
export const WX = 48 // window kiri
export const WY = 48 // window atas
export const BAR = 0 // tanpa bilah judul: layar app langsung
export const WS = 0.9 // skala konten (1600 → 1440)
export const WW = W * WS
export const WH = H * WS
export const PANEL_X = WX + WW + 36 // panel kanan

export type Cam = { cx: number; cy: number; s: number }
const FULL: Cam = { cx: W / 2, cy: H / 2, s: 1 }

function camFor(ev: Clip["cams"][number]): Cam {
  if (!ev.rect) return FULL
  const [x, y, w, h] = ev.rect
  const fit = Math.min(W / (w + 90), H / (h + 90))
  return { cx: x + w / 2, cy: y + h / 2, s: clamp(Math.min(ev.zoom ?? 1.5, fit), 1, 2.2) }
}

/** kamera mulus antar-event (dapat disela kapan saja: mulai dari posisi saat ini) */
export function camAt(cams: Clip["cams"], t: number): Cam {
  let cur: Cam = FULL
  for (let i = 0; i < cams.length; i++) {
    const ev = cams[i]
    if (t < ev.t) break
    const next = camFor(ev)
    // transisi i berjalan sampai event berikutnya menyela (atau sampai t)
    const end = i + 1 < cams.length && cams[i + 1].t <= t ? cams[i + 1].t : t
    const k = EASE(clamp((end - ev.t) / 1.1, 0, 1))
    cur = { cx: cur.cx + (next.cx - cur.cx) * k, cy: cur.cy + (next.cy - cur.cy) * k, s: cur.s + (next.s - cur.s) * k }
  }
  return cur
}

export function camTransform(cam: Cam) {
  const tx = clamp(W / 2 - cam.cx * cam.s, W - W * cam.s, 0)
  const ty = clamp(H / 2 - cam.cy * cam.s, H - H * cam.s, 0)
  return { tx, ty }
}

export function cursorAt(pts: Clip["cursor"], t: number): [number, number] {
  if (!pts.length) return [W * 0.6, H * 0.55]
  if (t <= pts[0][0]) return [pts[0][1], pts[0][2]]
  let lo = 0
  let hi = pts.length - 1
  if (t >= pts[hi][0]) return [pts[hi][1], pts[hi][2]]
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (pts[mid][0] <= t) lo = mid
    else hi = mid
  }
  const a = pts[lo]
  const b = pts[hi]
  const k = (t - a[0]) / Math.max(1e-6, b[0] - a[0])
  return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]
}

/** posisi kursor di layar 1920x1080 */
export function cursorOnScreen(clip: Clip, t: number): [number, number] {
  const cam = camAt(clip.cams, t)
  const { tx, ty } = camTransform(cam)
  const [x, y] = cursorAt(clip.cursor, t)
  return [WX + (x * cam.s + tx) * WS, WY + BAR + (y * cam.s + ty) * WS]
}
