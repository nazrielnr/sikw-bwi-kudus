// Render still frame (satu bundle) untuk review: node scripts/stills.mjs <outDir> name:frame ...
import { bundle } from "@remotion/bundler"
import { renderStill, selectComposition } from "@remotion/renderer"
import { join, dirname } from "node:path"
import { fileURLToPath } from "node:url"
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..")
const [out, ...specs] = process.argv.slice(2)
const serveUrl = await bundle({ entryPoint: join(ROOT, "src/index.tsx"), publicDir: join(ROOT, "public") })
const chromiumOptions = { gl: "angle-egl" }
const composition = await selectComposition({ serveUrl, id: "Demo", chromiumOptions })
for (const s of specs) {
  const [name, frame] = s.split(":")
  await renderStill({ serveUrl, composition, frame: Number(frame), output: join(out, name + ".jpg"), imageFormat: "jpeg", jpegQuality: 85, chromiumOptions, scale: 0.5 })
  console.log("ok", name)
}
