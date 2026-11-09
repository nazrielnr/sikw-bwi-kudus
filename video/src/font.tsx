import React from "react"
import { staticFile } from "remotion"

let injected = false

/** Muat Geist Variable (font app asli) ke dokumen render Remotion. */
export const GeistFont: React.FC = () => {
  React.useEffect(() => {
    if (injected || typeof document === "undefined") return
    injected = true
    const style = document.createElement("style")
    style.textContent = `
      @font-face {
        font-family: 'Geist Variable';
        font-style: normal;
        font-weight: 100 900;
        font-display: block;
        src: url('${staticFile("fonts/geist-latin-wght-normal.woff2")}') format('woff2-variations');
      }
      @font-face {
        font-family: 'Geist Variable';
        font-style: normal;
        font-weight: 100 900;
        font-display: block;
        src: url('${staticFile("fonts/geist-latin-ext-wght-normal.woff2")}') format('woff2-variations');
      }
    `
    document.head.appendChild(style)
  }, [])
  return null
}
