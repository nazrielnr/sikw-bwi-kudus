/**
 * Pencetak dokumen kustom: membaca isi halaman yang sedang tampil (judul, kartu, tabel, daftar rincian),
 * lalu menyusunnya ulang menjadi dokumen HTML tersendiri yang dirancang untuk kertas A4 dan mencetaknya
 * lewat iframe tersembunyi. Elemen antarmuka (tombol, pencarian, filter, sidebar) tidak ikut tercetak.
 */

type Align = "l" | "r" | "c"

type Block =
  | { t: "table"; head: string[]; align: Align[]; rows: string[][]; foot: string[][] }
  | { t: "kv"; items: [string, string][] }
  | { t: "list"; items: string[] }
  | { t: "text"; text: string; heading?: boolean }
  | { t: "section"; title: string; desc: string; tag: string; blocks: Block[] }

export interface PrintMeta {
  org: string
  user: string
  role: string
  /** Tampilkan blok tanda tangan di akhir dokumen (laporan). */
  signature: boolean
  /** Label kecil di pojok kop, mis. "Laporan". */
  docType: string
}

const SKIP =
  "button, input, select, textarea, nav, svg, script, style, [role=tablist], [role=combobox], [data-slot=pagination], [data-print-skip], .sr-only"

const clean = (s: string) => s.replace(/\s+/g, " ").trim()

/** Teks elemen dengan spasi di antara anak-anaknya (textContent biasa menempelkan "Draft" dan "8 Nov"). */
function textOf(el: Node): string {
  if (el.nodeType === Node.TEXT_NODE) return el.textContent ?? ""
  if (!(el instanceof Element)) return ""
  if (el.matches(SKIP)) return ""
  return Array.from(el.childNodes)
    .map((n) => textOf(n))
    .join(el instanceof HTMLElement && getComputedStyle(el).display.startsWith("inline") ? "" : " ")
}

const DASH = "\u2014"
const cellText = (el: Element) => clean(textOf(el)) || DASH

function alignOf(el: Element): Align {
  const c = el.className?.toString() ?? ""
  if (/text-right/.test(c)) return "r"
  if (/text-center/.test(c)) return "c"
  return "l"
}

function readTable(table: HTMLTableElement): Block | null {
  const headCells = Array.from(table.querySelectorAll("thead tr:last-child > th"))
  const keep = headCells.map((th, i) => (clean(th.textContent ?? "") !== "" && !/^aksi$/i.test(clean(th.textContent ?? "")) ? i : -1)).filter((i) => i >= 0)
  const pick = <T,>(arr: T[]) => keep.map((i) => arr[i])
  const readRow = (tr: Element) => {
    const cells = Array.from(tr.children)
    // baris dengan colSpan (mis. "Jumlah" di tfoot) dipadatkan agar kolom angka tetap sejajar
    const expanded: string[] = []
    for (const c of cells) {
      const span = Number((c as HTMLTableCellElement).colSpan) || 1
      expanded.push(cellText(c))
      for (let k = 1; k < span; k += 1) expanded.push("")
    }
    return pick(expanded)
  }
  const rows = Array.from(table.querySelectorAll("tbody tr")).map(readRow)
  const foot = Array.from(table.querySelectorAll("tfoot tr")).map(readRow).map((r) => r.map((v) => (v === DASH ? "" : v)))
  if (keep.length === 0) return null
  const firstBody = table.querySelector("tbody tr")
  const align = keep.map((i) => alignOf(headCells[i]) !== "l" ? alignOf(headCells[i]) : firstBody?.children[i] ? alignOf(firstBody.children[i]) : "l")
  return { t: "table", head: pick(headCells.map((h) => clean(h.textContent ?? ""))), align, rows, foot }
}

function readKv(dl: Element): Block | null {
  const items: [string, string][] = []
  const push = (dt: Element | null, dd: Element | null) => {
    if (dt && dd) items.push([clean(textOf(dt)), clean(textOf(dd)) || DASH])
  }
  const direct = Array.from(dl.children)
  if (direct.length && direct.every((c) => c.tagName === "DT" || c.tagName === "DD")) {
    for (let i = 0; i < direct.length; i += 2) push(direct[i], direct[i + 1] ?? null)
  } else {
    for (const row of direct) push(row.querySelector("dt"), row.querySelector("dd"))
  }
  return items.length ? { t: "kv", items } : null
}

let subtitleEl: Element | null = null

function walk(root: Element, blocks: Block[]) {
  for (const el of Array.from(root.children)) {
    if (el.matches(SKIP) || el.matches("h1") || el === subtitleEl) continue
    if (el.matches("[data-slot=card]")) {
      const title = clean(el.querySelector("[data-slot=card-title]")?.textContent ?? "")
      const desc = clean(el.querySelector("[data-slot=card-description]")?.textContent ?? "")
      const tag = clean(textOf(el.querySelector("[data-slot=card-action]") ?? document.createElement("i")))
      const inner: Block[] = []
      walk(el, inner)
      if (inner.length || title) blocks.push({ t: "section", title, desc, tag, blocks: inner })
    } else if (el.matches("[data-slot=card-title], [data-slot=card-description], [data-slot=card-action]")) {
      continue
    } else if (el.tagName === "TABLE") {
      const t = readTable(el as HTMLTableElement)
      if (t) blocks.push(t)
    } else if (el.tagName === "DL") {
      const kv = readKv(el)
      if (kv) blocks.push(kv)
    } else if (el.tagName === "OL" || el.tagName === "UL") {
      if (el.hasAttribute("data-print-list") || el.tagName === "OL") {
        const items = Array.from(el.children).map((li) => clean(Array.from(li.querySelectorAll(":scope span, :scope div")).filter((n) => n.children.length === 0).map((n) => n.textContent ?? "").join(" · "))).filter(Boolean)
        if (items.length) blocks.push({ t: "list", items })
      }
    } else if (/^H[2-4]$/.test(el.tagName)) {
      const text = clean(textOf(el))
      if (text) blocks.push({ t: "text", text, heading: true })
    } else if (el.tagName === "P") {
      const text = clean(textOf(el))
      if (text) blocks.push({ t: "text", text })
    } else {
      walk(el, blocks)
    }
  }
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

function renderBlock(b: Block): string {
  switch (b.t) {
    case "section":
      return `<section class="sec">
        ${b.title ? `<h2><i></i>${esc(b.title)}${b.tag ? `<em>${esc(b.tag)}</em>` : ""}</h2>` : ""}
        ${b.desc ? `<p class="desc">${esc(b.desc)}</p>` : ""}
        ${b.blocks.map(renderBlock).join("")}
      </section>`
    case "table": {
      const cls = (a: Align) => (a === "r" ? "num" : a === "c" ? "ctr" : "")
      const td = (v: string, i: number) =>
        `<td class="${cls(b.align[i])}${v.length <= 22 ? " nw" : ""}">${esc(v)}</td>`
      return `<table>
        <thead><tr>${b.head.map((h, i) => `<th class="${cls(b.align[i])}">${esc(h)}</th>`).join("")}</tr></thead>
        <tbody>${b.rows.map((r) => `<tr>${r.map(td).join("")}</tr>`).join("")}</tbody>
        ${b.foot.length ? `<tfoot>${b.foot.map((r) => `<tr>${r.map(td).join("")}</tr>`).join("")}</tfoot>` : ""}
      </table>`
    }
    case "kv":
      return `<dl class="kv">${b.items.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`
    case "list":
      return `<ol class="steps">${b.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ol>`
    case "text":
      return b.heading ? `<h3>${esc(b.text)}</h3>` : `<p class="para">${esc(b.text)}</p>`
  }
}

const CSS = (landscape: boolean, footL: string) => `
@page { size: A4 ${landscape ? "landscape" : "portrait"}; margin: ${landscape ? "14mm 14mm 18mm" : "16mm 16mm 20mm"};
  @bottom-left { content: "${footL}"; font: 7.5pt "Helvetica Neue", Arial, sans-serif; color: #86868b; vertical-align: top; padding-top: 3mm; border-top: .4pt solid #d2d2d7 }
  @bottom-right { content: "Halaman " counter(page) " dari " counter(pages); font: 7.5pt "Helvetica Neue", Arial, sans-serif; color: #86868b; vertical-align: top; padding-top: 3mm; border-top: .4pt solid #d2d2d7 } }
* { box-sizing: border-box; margin: 0; padding: 0 }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact }
body { font: 9.5pt/1.45 "Helvetica Neue", "Inter", "Segoe UI", Arial, sans-serif; color: #1d1d1f }
.mast { display: flex; align-items: center; gap: 4mm }
.mast img { width: 17mm; height: 17mm; object-fit: contain }
.mast .org b { display: block; font: 700 12.5pt/1.2 "Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif; letter-spacing: .01em }
.mast .org span { font-size: 7.5pt; letter-spacing: .16em; text-transform: uppercase; color: #86868b }
.mast .tag { margin-left: auto; font-size: 7.5pt; letter-spacing: .2em; text-transform: uppercase; color: #8a6a2a; border: .6pt solid #c9a24d; padding: 1.4mm 3mm; border-radius: 99px }
.rule { position: relative; margin: 4mm 0 7mm; height: .5pt; background: #d2d2d7 }
.rule::before { content: ""; position: absolute; left: 0; top: -1pt; width: 22mm; height: 2.5pt; background: #c9a24d }
h1 { font: 600 22pt/1.15 "Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif; letter-spacing: -.01em }
.sub { margin-top: 2mm; font-size: 10pt; color: #6e6e73; max-width: 150mm }
.meta { display: flex; gap: 10mm; margin: 6mm 0 8mm; padding: 3.2mm 0; border-top: .4pt solid #d2d2d7; border-bottom: .4pt solid #d2d2d7 }
.meta div dt { font-size: 6.8pt; letter-spacing: .16em; text-transform: uppercase; color: #86868b }
.meta div dd { font-size: 9pt; font-weight: 600; margin-top: .6mm }
.sec { margin-top: 7mm; break-inside: auto }
.sec h2 { display: flex; align-items: center; gap: 2.2mm; font-size: 8.5pt; letter-spacing: .14em; text-transform: uppercase; font-weight: 700; padding-bottom: 2mm; border-bottom: .8pt solid #1d1d1f; margin-bottom: 2.4mm }
.sec h2 i { width: 2mm; height: 2mm; background: #c9a24d; transform: rotate(45deg); flex: none }
.sec h2 em { margin-left: auto; font-style: normal; font-weight: 600; letter-spacing: .04em; text-transform: none; color: #6e6e73; font-size: 8pt }
.desc { font-size: 8.5pt; color: #6e6e73; font-style: italic; margin-bottom: 2.6mm }
h3 { font-size: 9pt; font-weight: 700; margin: 4mm 0 1.6mm }
.para { margin: 1.5mm 0; color: #3a3a3c }
table { width: 100%; border-collapse: collapse; font-size: 8.8pt; margin-top: 1mm; font-variant-numeric: tabular-nums }
thead { display: table-header-group } tfoot { display: table-footer-group }
th { text-align: left; font-size: 7pt; letter-spacing: .1em; text-transform: uppercase; color: #6e6e73; font-weight: 700; padding: 2.4mm 2.2mm; border-bottom: 1pt solid #1d1d1f; background: #f5f5f7 }
td { padding: 2.1mm 2.2mm; border-bottom: .4pt solid #e1e1e6; vertical-align: top }
tbody tr:nth-child(even) td { background: #fafafb }
tr { break-inside: avoid }
.num { text-align: right } .ctr { text-align: center } .nw { white-space: nowrap }
tfoot td { font-weight: 700; background: #f6f1e4; border-top: 1pt solid #1d1d1f; border-bottom: 2.2pt double #1d1d1f }
.kv { display: grid; grid-template-columns: repeat(2, 1fr); gap: 0 10mm; margin-top: 1mm }
.kv > div { padding: 2.2mm 0; border-bottom: .4pt solid #e1e1e6; break-inside: avoid }
.kv dt { font-size: 7pt; letter-spacing: .12em; text-transform: uppercase; color: #86868b }
.kv dd { font-size: 10pt; font-weight: 600; margin-top: .5mm }
.steps { list-style: none; margin-top: 1.5mm; padding-left: 5mm; border-left: .8pt solid #c9a24d }
.steps li { position: relative; padding: 1.3mm 0 1.3mm 3mm; font-size: 9pt }
.steps li::before { content: ""; position: absolute; left: -6.1mm; top: 2.6mm; width: 2mm; height: 2mm; border-radius: 50%; background: #c9a24d }
.sign { display: flex; justify-content: space-between; gap: 20mm; margin-top: 14mm; break-inside: avoid; font-size: 9pt }
.sign > div { width: 62mm; text-align: center }
.sign .sp { height: 20mm; border-bottom: .5pt solid #1d1d1f }
.sign b { display: block; margin-top: 1.5mm } .sign small { color: #6e6e73 }
`

export function buildPrintHtml(root: Element, meta: PrintMeta): { html: string; title: string } {
  const h1 = root.querySelector("h1")
  const title = clean(h1?.textContent ?? document.title)
  const sibling = h1?.nextElementSibling
  const subtitle = sibling && sibling.tagName === "P" ? clean(sibling.textContent ?? "") : ""

  subtitleEl = sibling && sibling.tagName === "P" ? sibling : null
  const blocks: Block[] = []
  walk(root, blocks)
  // Blok tanpa kartu (mis. daftar rincian di halaman detail) tetap ikut, dalam urutan aslinya.

  const wide = blocks.some((b) => b.t === "section" && b.blocks.some((x) => x.t === "table" && x.head.length > 6)) ||
    blocks.some((b) => b.t === "table" && b.head.length > 6)
  const now = new Date()
  const stamp = now.toLocaleString("id-ID", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })
  const footL = `${meta.org} · ${title}`.replace(/["\\\n]/g, " ")

  const html = `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>${esc(title)} — ${esc(meta.org)}</title>
<style>${CSS(wide, footL)}</style></head><body>
<header class="mast">
  <img src="${location.origin}/logo-waksya.png" alt="">
  <div class="org"><b>${esc(meta.org)}</b><span>WAKSYA.ID — Wakaf Syariah Terintegrasi</span></div>
  <div class="tag">${esc(meta.docType)}</div>
</header>
<div class="rule"></div>
<h1>${esc(title)}</h1>
${subtitle ? `<p class="sub">${esc(subtitle)}</p>` : ""}
<dl class="meta">
  <div><dt>Tanggal cetak</dt><dd>${esc(stamp)}</dd></div>
  <div><dt>Dicetak oleh</dt><dd>${esc(meta.user)}${meta.role ? ` · ${esc(meta.role)}` : ""}</dd></div>
</dl>
${blocks.map(renderBlock).join("")}
${meta.signature ? `<div class="sign">
  <div><div>Mengetahui,<br>&nbsp;</div><div class="sp"></div><b>&nbsp;</b><small>Pimpinan</small></div>
  <div><div>Kudus, ${esc(now.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }))}<br>Dibuat oleh,</div><div class="sp"></div><b>${esc(meta.user)}</b><small>${esc(meta.role)}</small></div>
</div>` : ""}
</body></html>`
  return { html, title }
}

/** Cetak isi `root` sebagai dokumen kustom; pengguna memilih "Simpan sebagai PDF" di dialog cetak. */
export function printDocument(root: Element, meta: PrintMeta) {
  const { html, title } = buildPrintHtml(root, meta)
  const frame = document.createElement("iframe")
  frame.setAttribute("aria-hidden", "true")
  frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden"
  const prevTitle = document.title
  const done = () => {
    document.title = prevTitle
    frame.remove()
  }
  frame.onload = () => {
    const win = frame.contentWindow
    if (!win) return done()
    const img = win.document.querySelector("img")
    const go = () => {
      document.title = `${title} — ${meta.org}`
      win.focus()
      win.addEventListener("afterprint", done, { once: true })
      win.print()
      setTimeout(done, 60_000)
    }
    if (img && !img.complete) {
      img.onload = go
      img.onerror = go
    } else go()
  }
  frame.srcdoc = html
  document.body.appendChild(frame)
}
