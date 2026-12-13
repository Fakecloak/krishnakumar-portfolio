// Converts source images in assets-src/ (Figma exports) into responsive AVIF + WebP in public/images/
// and writes src/data/images.json with intrinsic sizes, used by <Img> for width/height + srcset.
// SVGs are copied as-is. Run: npm run images
import { readdir, mkdir, copyFile, writeFile, stat } from 'node:fs/promises'
import { join, relative, dirname, extname } from 'node:path'
import sharp from 'sharp'

const SRC = 'assets-src'
const OUT = 'public/images'
const WIDTHS = [480, 960, 1440, 2160]

async function* walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name)
    if (e.isDirectory()) yield* walk(p)
    else yield p
  }
}

const manifest = {}
for await (const file of walk(SRC)) {
  const ext = extname(file).toLowerCase()
  const rel = relative(SRC, file).replace(/\\/g, '/')
  const key = rel.slice(0, -ext.length)
  await mkdir(dirname(join(OUT, rel)), { recursive: true })
  if (ext === '.svg') {
    await copyFile(file, join(OUT, rel))
    continue
  }
  if (!['.png', '.jpg', '.jpeg', '.webp'].includes(ext)) continue
  const img = sharp(file)
  const { width, height, hasAlpha } = await img.metadata()
  const widths = WIDTHS.filter((w) => w < width).concat(width).filter((w, i, a) => a.indexOf(w) === i)
  for (const w of widths) {
    const base = join(OUT, `${key}-${w}`)
    const exists = await stat(`${base}.avif`).then(() => true, () => false)
    if (exists) continue
    const r = sharp(file).resize({ width: w })
    await r.clone().avif({ quality: 52, effort: 4 }).toFile(`${base}.avif`)
    await r.clone().webp({ quality: 76 }).toFile(`${base}.webp`)
  }
  manifest[key] = { w: width, h: height, widths, alpha: !!hasAlpha }
  process.stdout.write('.')
}
await writeFile('src/data/images.json', JSON.stringify(manifest, null, 0))
console.log(`\n${Object.keys(manifest).length} images → ${OUT}`)
