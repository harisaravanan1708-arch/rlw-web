import type { Palette } from '../data/configurator'
import type { BasePhoto } from '../data/configuratorMedia'

const WIDTH = 1600
const images = new Map<string, Promise<HTMLImageElement>>()
const results = new Map<string, Promise<string>>()

/** Loads and decodes an image once. */
export function preload(src: string): Promise<HTMLImageElement> {
  let p = images.get(src)
  if (!p) {
    p = new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image()
      img.decoding = 'async'
      img.onload = () => resolve(img)
      img.onerror = () => reject(new Error(`Could not load ${src}`))
      img.src = src
    }).then(async (img) => {
      await img.decode().catch(() => undefined)
      return img
    })
    images.set(src, p)
  }
  return p
}

const rgb = (hex: string): [number, number, number] => {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

/** Horizontal then vertical box blur of a luminance plane. */
function blur(src: Float32Array, w: number, h: number, r: number): Float32Array {
  const tmp = new Float32Array(src.length)
  const out = new Float32Array(src.length)
  const span = 2 * r + 1
  for (let y = 0; y < h; y++) {
    let sum = 0
    const row = y * w
    for (let x = -r; x <= r; x++) sum += src[row + Math.min(w - 1, Math.max(0, x))]
    for (let x = 0; x < w; x++) {
      tmp[row + x] = sum / span
      sum += src[row + Math.min(w - 1, x + r + 1)] - src[row + Math.max(0, x - r)]
    }
  }
  for (let x = 0; x < w; x++) {
    let sum = 0
    for (let y = -r; y <= r; y++) sum += tmp[Math.min(h - 1, Math.max(0, y)) * w + x]
    for (let y = 0; y < h; y++) {
      out[y * w + x] = sum / span
      sum += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x]
    }
  }
  return out
}

/**
 * Recolours a dark-leather cabin photo for a palette: leather takes the palette colour while keeping the photo's own
 * light, shadow and grain; coloured (or, for flagged photos, light grey) stitching takes the stitch colour; the window is untouched.
 * Resolves with an object URL for a JPEG, already decoded.
 */
export function recolour(base: BasePhoto, palette: Palette): Promise<string> {
  const key = `${base.src}|${palette.id}`
  let p = results.get(key)
  if (!p) {
    p = preload(base.src).then(async (img) => {
      const w = WIDTH
      const h = Math.round((img.naturalHeight / img.naturalWidth) * w)
      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      if (!ctx) throw new Error('No 2D canvas')
      ctx.drawImage(img, 0, 0, w, h)
      const data = ctx.getImageData(0, 0, w, h)
      const px = data.data

      const main = rgb(palette.main)
      const shade = rgb(palette.bolster)
      const stitch = rgb(palette.stitch)

      const n = w * h
      const lum = new Float32Array(n)
      for (let i = 0, j = 0; j < n; i += 4, j++) lum[j] = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]
      // Smoothed luminance hides JPEG blocking in the deep shadows, which the recolour would otherwise amplify.
      const soft = blur(lum, w, h, 2)
      const local = base.greyStitch ? blur(lum, w, h, 4) : null
      const mainLum = (0.299 * main[0] + 0.587 * main[1] + 0.114 * main[2]) / 255
      const contrast = Math.min(1.25, Math.max(0.8, 1 + (mainLum - 0.4) * 0.5))
      const floor = 0.16 + 0.3 * Math.max(0, mainLum - 0.4)
      const boost = Math.max(1, 1 + (mainLum - 0.4) * 1.5)
      const smooth = (a: number, b: number, v: number) => {
        const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
        return t * t * (3 - 2 * t)
      }

      for (let y = 0, j = 0; y < h; y++) {
        const wy = 1 - smooth(h * 0.25, h * 0.3, y)
        for (let x = 0; x < w; x++, j++) {
          const i = j * 4
          const keep = wy * smooth(w * 0.54, w * 0.585, x) // the window stays as photographed
          if (keep >= 1) continue
          const r = px[i], g = px[i + 1], b = px[i + 2]
          const l = lum[j]
          let tr: number, tg: number, tb: number, k: number

          if (r > 80 && r - Math.max(g, b) > 40) {
            ;[tr, tg, tb] = stitch
            k = Math.min(1.15, r / 190)
          } else if (local && l > 100 && l - local[j] > 36) {
            ;[tr, tg, tb] = stitch
            k = Math.min(1.1, l / 200)
          } else {
            const ls = l + (soft[j] - l) * (1 - smooth(25, 70, l))
            const f = Math.pow(Math.min(1.3, floor + 1.3 * Math.pow(Math.min(255, ls * boost) / 255, 0.55)), contrast)
            const deep = 1 - smooth(4, 22, ls)
            tr = main[0] + (shade[0] - main[0]) * deep
            tg = main[1] + (shade[1] - main[1]) * deep
            tb = main[2] + (shade[2] - main[2]) * deep
            k = f
          }
          let or = tr * k, og = tg * k, ob = tb * k
          if (keep > 0) {
            or += (r - or) * keep
            og += (g - og) * keep
            ob += (b - ob) * keep
          }
          px[i] = Math.min(255, or)
          px[i + 1] = Math.min(255, og)
          px[i + 2] = Math.min(255, ob)
        }
      }
      ctx.putImageData(data, 0, 0)
      const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), 'image/jpeg', 0.9))
      const url = URL.createObjectURL(blob)
      await preload(url)
      return url
    })
    results.set(key, p)
    p.catch(() => results.delete(key))
  }
  return p
}
