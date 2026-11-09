// Sintesis SFX + musik latar (orisinal, bebas lisensi) -> public/sfx/*.wav, public/music/bed.mp3
// node scripts/gen-sfx.mjs
import { writeFileSync, mkdirSync, rmSync } from "node:fs"
import { join, dirname } from "node:path"
import { fileURLToPath } from "node:url"
import { execFileSync } from "node:child_process"

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..")
const SR = 48000
const TAU = Math.PI * 2
let seed = 1234567
const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1

function wav(path, L, R) {
  const n = L.length
  const buf = Buffer.alloc(44 + n * 4)
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write("WAVE", 8); buf.write("fmt ", 12)
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24)
  buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(n * 4, 40)
  let peak = 1e-9
  for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]))
  const g = Math.min(1, 0.89 / peak) // normalisasi ke ~-1 dBFS
  for (let i = 0; i < n; i++) {
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * g)) * 32767), 44 + i * 4)
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * g)) * 32767), 46 + i * 4)
  }
  writeFileSync(path, buf)
}
const buf = (sec) => [new Float32Array(Math.ceil(sec * SR)), new Float32Array(Math.ceil(sec * SR))]
// filter 1-kutub sederhana
const lp = (x, fc) => { const a = Math.exp(-TAU * fc / SR); let y = 0; return x.map((v) => (y = (1 - a) * v + a * y)) }
const hp = (x, fc) => { const l = lp(x, fc); return x.map((v, i) => v - l[i]) }
// state-variable bandpass dengan cutoff yang bisa berubah
function svfBand(x, fcAt, q = 2) {
  let low = 0, band = 0
  return x.map((v, i) => {
    const f = 2 * Math.sin(Math.PI * Math.min(0.45, fcAt(i / SR) / SR))
    low += f * band
    const high = v - low - band / q
    band += f * high
    return band
  })
}

const SFX = join(ROOT, "public", "sfx")
mkdirSync(SFX, { recursive: true })

/* klik UI: transien tinggi + "thock" rendah, sangat pendek */
{
  const [L, R] = buf(0.09)
  const n = new Float32Array(L.length).map((_, i) => rand() * Math.exp(-i / SR / 0.0025))
  const t = hp(n, 2500)
  for (let i = 0; i < L.length; i++) {
    const s = i / SR
    const body = Math.sin(TAU * (210 - 90 * Math.min(1, s / 0.03)) * s) * Math.exp(-s / 0.018) * 0.7
    L[i] = R[i] = t[i] * 0.9 + body
  }
  wav(join(SFX, "click.wav"), L, R)
}
/* ketikan: 3 varian tick halus */
for (let v = 0; v < 3; v++) {
  const [L, R] = buf(0.05)
  const n = new Float32Array(L.length).map((_, i) => rand() * Math.exp(-i / SR / (0.0018 + v * 0.0006)))
  const b = svfBand(n, () => 3200 + v * 900, 1.5)
  for (let i = 0; i < L.length; i++) { const s = i / SR; L[i] = R[i] = b[i] * 1.4 + Math.sin(TAU * (520 + v * 60) * s) * Math.exp(-s / 0.006) * 0.25 }
  wav(join(SFX, `key${v}.wav`), L, R)
}
/* whoosh: noise dengan bandpass menyapu + pan */
{
  const d = 0.75
  const [L, R] = buf(d)
  const n = new Float32Array(L.length).map(() => rand())
  const b = svfBand(n, (s) => 300 + 2600 * Math.sin(Math.PI * Math.min(1, s / d)) ** 2, 1.2)
  for (let i = 0; i < L.length; i++) {
    const k = i / L.length
    const env = Math.sin(Math.PI * k) ** 1.6
    L[i] = b[i] * env * (1 - k * 0.6)
    R[i] = b[i] * env * (0.4 + k * 0.6)
  }
  wav(join(SFX, "whoosh.wav"), L, R)
}
/* sukses: dua nada bel (E6 → B6) */
{
  const [L, R] = buf(1.6)
  const bell = (f, t0, amp) => {
    for (let i = Math.floor(t0 * SR); i < L.length; i++) {
      const s = i / SR - t0
      const v = (Math.sin(TAU * f * s) + 0.35 * Math.sin(TAU * f * 2.01 * s) * Math.exp(-s / 0.25) + 0.12 * Math.sin(TAU * f * 3.98 * s) * Math.exp(-s / 0.12)) * Math.exp(-s / 0.55) * Math.min(1, s / 0.004) * amp
      L[i] += v; R[i] += v * 0.92
    }
  }
  bell(1318.5, 0, 0.6); bell(1975.5, 0.11, 0.5)
  wav(join(SFX, "chime.wav"), L, R)
}
/* pop: maskot muncul */
{
  const [L, R] = buf(0.18)
  let ph = 0
  for (let i = 0; i < L.length; i++) { const s = i / SR; ph += TAU * (300 + 700 * Math.exp(-s / 0.03)) / SR; L[i] = R[i] = Math.sin(ph) * Math.exp(-s / 0.05) }
  wav(join(SFX, "pop.wav"), L, R)
}
/* swell: crescendo sebelum kartu bab */
{
  const d = 1.1
  const [L, R] = buf(d)
  const n = new Float32Array(L.length).map(() => rand())
  const b = svfBand(n, (s) => 400 + 5000 * (s / d) ** 2, 1.5)
  for (let i = 0; i < L.length; i++) {
    const s = i / SR, k = s / d
    const env = k ** 2.4 * (k > 0.96 ? (1 - k) / 0.04 : 1)
    const tone = Math.sin(TAU * (220 + 220 * k) * s) * 0.25 + Math.sin(TAU * (330 + 330 * k) * s) * 0.15
    L[i] = (b[i] * 0.8 + tone) * env
    R[i] = (b[i] * 0.8 + tone * 0.9) * env
  }
  wav(join(SFX, "swell.wav"), L, R)
}
/* impact: dentum lembut di judul bab */
{
  const [L, R] = buf(1.4)
  const n = lp(new Float32Array(L.length).map((_, i) => rand() * Math.exp(-i / SR / 0.06)), 900)
  let ph = 0
  for (let i = 0; i < L.length; i++) { const s = i / SR; ph += TAU * (48 + 40 * Math.exp(-s / 0.08)) / SR; const v = Math.sin(ph) * Math.exp(-s / 0.45) + n[i] * 0.6; L[i] = R[i] = v }
  wav(join(SFX, "impact.wav"), L, R)
}

/* ---------------- musik latar: ambient elegan, 84 BPM, loop mulus ---------------- */
{
  const BPM = 84, beat = 60 / BPM, bar = beat * 4
  const midi = (m) => 440 * 2 ** ((m - 69) / 12)
  // Dmaj9 – Bm11 – Gmaj7 – A6sus (hangat, optimis, tidak kekanakan); 2 bar per akor, 2 putaran dengan variasi
  const chords = [[50, 57, 62, 66, 69, 76], [47, 54, 62, 64, 69, 74], [43, 50, 59, 62, 66, 71], [45, 52, 59, 62, 64, 66]]
  const LEN = chords.length * 2 * bar * 2
  const N = Math.ceil(LEN * SR)
  const L = new Float32Array(N), R = new Float32Array(N)
  const add = (i, l, r) => { const j = ((i % N) + N) % N; L[j] += l; R[j] += r }

  const pad = (f, t0, dur, amp, pan) => {
    const att = 1.6, rel = 2.4
    const i0 = Math.floor(t0 * SR), n = Math.floor((dur + rel) * SR)
    const det = [0.997, 1, 1.004]
    for (let i = 0; i < n; i++) {
      const s = i / SR
      const env = Math.min(1, s / att) * (s > dur ? Math.exp(-(s - dur) / (rel / 3)) : 1)
      let v = 0
      for (const d of det) for (let h = 1; h <= 6; h++) v += Math.sin(TAU * f * d * h * s + h * d) / (h * h * 0.9)
      v *= env * amp * (0.85 + 0.15 * Math.sin(TAU * 0.13 * (t0 + s)))
      add(i0 + i, v * (1 - pan), v * (1 + pan))
    }
  }
  const pluck = (f, t0, amp, pan) => {
    const i0 = Math.floor(t0 * SR), n = Math.floor(1.8 * SR)
    for (let i = 0; i < n; i++) {
      const s = i / SR
      const v = (Math.sin(TAU * f * s) + 0.3 * Math.sin(TAU * f * 2 * s) * Math.exp(-s / 0.2) + 0.08 * Math.sin(TAU * f * 3 * s) * Math.exp(-s / 0.08)) * Math.exp(-s / 0.5) * Math.min(1, s / 0.003) * amp
      add(i0 + i, v * (1 - pan), v * (1 + pan))
    }
  }
  const sub = (f, t0, dur, amp) => {
    const i0 = Math.floor(t0 * SR), n = Math.floor((dur + 0.6) * SR)
    for (let i = 0; i < n; i++) { const s = i / SR; const v = Math.sin(TAU * f * s) * Math.min(1, s / 0.08) * (s > dur ? Math.exp(-(s - dur) / 0.2) : 1) * amp; add(i0 + i, v, v) }
  }
  const shaker = (t0, amp) => {
    const i0 = Math.floor(t0 * SR), n = Math.floor(0.09 * SR)
    const x = hp(new Float32Array(n).map((_, i) => rand() * Math.min(1, i / (0.01 * SR)) * Math.exp(-i / SR / 0.025)), 6000)
    for (let i = 0; i < n; i++) add(i0 + i, x[i] * amp * 0.8, x[i] * amp)
  }

  for (let rep = 0; rep < 2; rep++) {
    chords.forEach((c, ci) => {
      const t0 = (rep * chords.length + ci) * 2 * bar
      c.forEach((m, k) => pad(midi(m + 12 * (k > 2 ? 0 : 0)), t0, 2 * bar, k < 2 ? 0.05 : 0.035, (k % 2 ? 0.35 : -0.35)))
      sub(midi(c[0] - 12), t0, 2 * bar - 0.1, 0.18)
      // arpeggio 8th: naik-turun, putaran kedua lebih rapat
      const arp = [c[2], c[3], c[4], c[5], c[4] + 12, c[5], c[4], c[3]].map((m) => m + 12)
      for (let b = 0; b < 16; b++) {
        if (rep === 0 && b % 2) continue
        pluck(midi(arp[b % arp.length]), t0 + b * beat / 2, 0.075 * (b % 4 === 0 ? 1 : 0.7), Math.sin(b * 1.3) * 0.5)
      }
      for (let b = 0; b < 16; b++) shaker(t0 + b * beat / 2 + (b % 2 ? 0.02 : 0), rep ? (b % 2 ? 0.05 : 0.025) : 0.018)
    })
  }

  // reverb Schroeder (sirkular: 2 lintasan supaya ekor akhir mengalir ke awal → loop mulus)
  const reverb = (x, wet, spread) => {
    const combs = [1557, 1617, 1491, 1422, 1277, 1356].map((d) => ({ d: d + spread, b: new Float32Array(d + spread), i: 0, f: 0 }))
    const aps = [225, 556, 441].map((d) => ({ d, b: new Float32Array(d), i: 0 }))
    const y = new Float32Array(x.length)
    for (let pass = 0; pass < 2; pass++) {
      for (let n = 0; n < x.length; n++) {
        let s = 0
        for (const c of combs) { const o = c.b[c.i]; c.f = o * 0.7 + c.f * 0.3; c.b[c.i] = x[n] * 0.015 + c.f * 0.86; c.i = (c.i + 1) % c.d; s += o }
        for (const a of aps) { const o = a.b[a.i]; const v = -s * 0.5 + o; a.b[a.i] = s + o * 0.5; a.i = (a.i + 1) % a.d; s = v }
        if (pass === 1) y[n] = x[n] + s * wet
      }
    }
    return y
  }
  const Lw = reverb(L, 1.0, 0), Rw = reverb(R, 1.0, 23)
  const MUS = join(ROOT, "public", "music")
  mkdirSync(MUS, { recursive: true })
  const tmp = join(MUS, "bed.wav")
  wav(tmp, Lw, Rw)
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", tmp, "-af", "highpass=f=35,lowpass=f=12000,loudnorm=I=-20:TP=-2:LRA=7", "-ar", "48000", "-b:a", "192k", join(MUS, "bed.mp3")])
  rmSync(tmp)
  console.log("musik", LEN.toFixed(1) + "s loop")
}
console.log("sfx ok")
