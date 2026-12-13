/**
 * Builds the studio artwork in public/images/rlw/ with headless Chrome's canvas (no npm dependencies).
 *   node scripts/build-assets.mjs
 * Set CHROME_PATH if Chrome is not in the default Windows location. Any output can be replaced by a real
 * photograph of the studio's own work under the same file name.
 */
import { spawn } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { illustrations } from './illustrations.mjs'

const OUT = fileURLToPath(new URL('../public/images/rlw/', import.meta.url))
const CDN = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/'
const source = (file, width) => `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(`${CDN}${file}.png`)}&w=${width}&q=92`

const SIDES = {
  crimson: 'hf_20261205_062437_2a8444f8-f6f6-4207-8a98-89a8abfe8f20',
  copper: 'hf_20261205_062536_f2ef62ae-678c-4bbe-8709-72a2b92d65c3',
  obsidian: 'hf_20261205_062537_5960ed82-0103-42e9-b21f-70447b19c036',
  pearl: 'hf_20261205_062538_dc38f3f7-adb0-4614-844f-1db89777eb04',
}
const TOPS = {
  '': 'hf_20261205_062439_5628c6a1-be6d-4042-9ca3-4f1740da7b18', // crimson: car-top-view.jpg
  '-copper': 'hf_20261205_062540_a7c18593-44fc-4826-bdd9-86bdebb7ad04',
  '-obsidian': 'hf_20261205_062541_875bfe39-024f-403d-82c6-c86fe4100f11',
  '-pearl': 'hf_20261205_062543_baee512f-6629-4405-a392-60c2748f8b08',
}
const SEATS = 'hf_20261205_062625_5d775aee-fd95-44ed-9bb3-0bcf480e6b33'
const SEDAN = 'hf_20261205_062627_143b26f2-346a-4e17-8b67-9cfb8f01bcd0'

/* ---------------------------------------------------------------- page-side helpers (run inside Chrome) */

async function load(src) {
  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.src = src
  await img.decode()
  return img
}

function make(width, height) {
  const el = document.createElement('canvas')
  el.width = width
  el.height = height
  return [el, el.getContext('2d', { willReadFrequently: true })]
}

/** Side render on black → the car on a white studio floor with a soft contact shadow. */
async function side(url, copper) {
  const img = await load(url)
  const W = 3840
  const H = 2160
  const [car, c] = make(W, H)
  c.drawImage(img, 0, 0, W, H)
  const data = c.getImageData(0, 0, W, H)
  const px = data.data

  // Background = near-black pixels connected to the frame edge.
  const outside = new Uint8Array(W * H)
  const stack = []
  const visit = (i) => {
    if (outside[i]) return
    const j = i * 4
    if (Math.max(px[j], px[j + 1], px[j + 2]) > 13) return
    outside[i] = 1
    stack.push(i)
  }
  for (let x = 0; x < W; x++) (visit(x), visit((H - 1) * W + x))
  for (let y = 0; y < H; y++) (visit(y * W), visit(y * W + W - 1))
  while (stack.length) {
    const i = stack.pop()
    const x = i % W
    if (x > 0) visit(i - 1)
    if (x < W - 1) visit(i + 1)
    if (i >= W) visit(i - W)
    if (i < W * (H - 1)) visit(i + W)
  }
  // Tyres are as dark as the backdrop: keep everything inside the two tyre circles.
  for (const hx of [903, 2920]) {
    for (let y = 1333 - 318; y <= 1333 + 266; y++) {
      for (let x = hx - 318; x <= hx + 318; x++) {
        // the tyre, plus the shaded arch above the axle
        if ((x - hx) ** 2 + (y - 1333) ** 2 <= (y < 1300 ? 318 : 266) ** 2) outside[y * W + x] = 0
      }
    }
  }
  // Deep shade inside the body (wheel arches, dark door paint) also reads as backdrop: make the lower half of
  // each column solid. Only the lower half, so the gap under the rear wing stays see-through.
  for (let x = 0; x < W; x++) {
    const from = x > 1200 && x < 2600 ? 1040 : 1150 // nothing is see-through along the doors
    let bottom = 0
    for (let y = from; y <= 1580; y++) if (!outside[y * W + x]) bottom = y
    let top = from
    while (top < bottom && outside[top * W + x]) top++
    let body = false
    for (let y = 700; y < from && !body; y++) body = !outside[y * W + x]
    for (let y = body ? from : top; y <= bottom; y++) outside[y * W + x] = 0
  }
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x
      // one-pixel erosion removes the dark fringe
      const edge = outside[i] || outside[i - 1] || outside[i + 1] || outside[i - W] || outside[i + W]
      px[i * 4 + 3] = edge ? 0 : 255
      if (copper && !edge) {
        const r = px[i * 4]
        const g = px[i * 4 + 1]
        const b = px[i * 4 + 2]
        if (r > g * 1.06 && g >= b * 0.85) {
          // lift the dark ember paint into a burnished copper
          px[i * 4] = Math.min(255, r * 1.5 + 12)
          px[i * 4 + 1] = Math.min(255, g * 1.42 + 6)
          px[i * 4 + 2] = Math.min(255, b * 1.1)
        }
      }
    }
  }
  c.putImageData(data, 0, 0)

  const [out, o] = make(W, H)
  o.fillStyle = '#fff'
  o.fillRect(0, 0, W, H)
  const shadow = (rx, ry, alpha, blur) => {
    o.save()
    o.filter = `blur(${blur}px)`
    o.fillStyle = `rgba(20,24,36,${alpha})`
    o.beginPath()
    o.ellipse(1878, 1604, rx, ry, 0, 0, Math.PI * 2)
    o.fill()
    o.restore()
  }
  shadow(1680, 70, 0.2, 55)
  shadow(1500, 24, 0.3, 18)
  o.filter = 'blur(0.6px)'
  o.drawImage(car, 0, 0)
  return out.toDataURL('image/jpeg', 0.86)
}

/** Top view: lift the pale backdrop to pure white. */
async function topView(url, copper) {
  const img = await load(url)
  const [el, c] = make(img.naturalWidth, img.naturalHeight)
  c.drawImage(img, 0, 0)
  const data = c.getImageData(0, 0, el.width, el.height)
  const px = data.data
  const white = [0, 1, 2].map((k) => Math.max(200, px[(4 * el.width + 4) * 4 + k] - 4))
  for (let i = 0; i < px.length; i += 4) {
    for (let k = 0; k < 3; k++) px[i + k] = Math.min(255, (px[i + k] * 255) / white[k])
    if (copper && px[i] > px[i + 1] * 1.06 && px[i + 1] >= px[i + 2] * 0.85) {
      px[i] = Math.min(255, px[i] * 1.5 + 12)
      px[i + 1] = Math.min(255, px[i + 1] * 1.42 + 6)
      px[i + 2] = Math.min(255, px[i + 2] * 1.1)
    }
  }
  c.putImageData(data, 0, 0)
  return el.toDataURL('image/jpeg', 0.88)
}

/** A 2688×1520 cabin frame, optionally cropped and graded. `grade` is 'none', 'tan' or 'stock'. */
async function cabin(url, crop, grade) {
  const img = await load(url)
  const W = 2688
  const H = 1520
  const [el, c] = make(W, H)
  const k = img.naturalWidth / W
  const [x, y, w] = crop
  c.drawImage(img, x * k, y * k, w * k, ((w * H) / W) * k, 0, 0, W, H)
  if (grade !== 'none') {
    const data = c.getImageData(0, 0, W, H)
    const px = data.data
    let seed = 7
    const noise = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5)
    for (let i = 0; i < px.length; i += 4) {
      const l = 0.3 * px[i] + 0.59 * px[i + 1] + 0.11 * px[i + 2]
      if (grade === 'tan') {
        // black leather → saddle tan, keeping the deepest shadows as black bolsters
        const t = Math.min(1, Math.max(0, (l - 8) / 120))
        const m = Math.pow(t, 0.72)
        px[i] = 14 + m * 226
        px[i + 1] = 10 + m * 156
        px[i + 2] = 9 + m * 102
      } else {
        // flat, faded factory cloth
        const v = 92 + l * 0.34 + noise() * 34
        px[i] = v + 6
        px[i + 1] = v + 2
        px[i + 2] = v - 8
      }
    }
    c.putImageData(data, 0, 0)
    if (grade === 'stock') {
      const [soft, s] = make(W, H)
      s.filter = 'blur(2.5px)'
      s.drawImage(el, 0, 0)
      c.drawImage(soft, 0, 0)
    }
  }
  return el.toDataURL('image/jpeg', 0.84)
}

async function raster(svg) {
  const img = await load(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`)
  const [el, c] = make(2688, 1520)
  c.drawImage(img, 0, 0, 2688, 1520)
  return el.toDataURL('image/jpeg', 0.9)
}

/* ---------------------------------------------------------------- driver */

const profile = mkdtempSync(join(tmpdir(), 'rlw-assets-'))
const chrome = spawn(
  process.env.CHROME_PATH ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  ['--headless=new', '--remote-debugging-port=9351', `--user-data-dir=${profile}`, '--no-first-run', 'about:blank'],
  { stdio: 'ignore' },
)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

try {
  let target
  for (let i = 0; i < 60 && !target; i++) {
    await sleep(200)
    target = (await fetch('http://127.0.0.1:9351/json/list').then((r) => r.json(), () => [])).find((t) => t.type === 'page')
  }
  const ws = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((r) => (ws.onopen = r))
  let id = 0
  const pending = new Map()
  ws.onmessage = ({ data }) => {
    const message = JSON.parse(data)
    pending.get(message.id)?.(message)
  }
  const evaluate = (expression) =>
    new Promise((resolve, reject) => {
      pending.set(++id, ({ result, error }) => {
        if (error || result.exceptionDetails) reject(new Error(error?.message ?? result.exceptionDetails.exception?.description))
        else resolve(result.result.value)
      })
      ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true } }))
    })
  await evaluate([load, make, side, topView, cabin, raster].map((f) => `globalThis.${f.name} = ${f}`).join(';') + ';true')

  mkdirSync(OUT, { recursive: true })
  const only = process.argv[2]
  const save = async (name, call) => {
    if (only && !name.startsWith(only)) return
    writeFileSync(join(OUT, name), Buffer.from((await evaluate(call)).split(',')[1], 'base64'))
    console.log(name, `${Math.round(readFileSync(join(OUT, name)).length / 1024)} KB`)
  }
  const q = JSON.stringify
  for (const [name, file] of Object.entries(SIDES)) await save(`car-side-${name}.jpg`, `side(${q(source(file, 3840))}, ${name === 'copper'})`)
  for (const [suffix, file] of Object.entries(TOPS)) await save(`car-top-view${suffix}.jpg`, `topView(${q(source(file, 2688))}, ${suffix === '-copper'})`)
  const seats = q(source(SEATS, 2688))
  await save('pkg-01-seats-floor.jpg', `cabin(${seats}, [0, 0, 2688], 'none')`)
  await save('pkg-04-sedan-makeover.jpg', `cabin(${q(source(SEDAN, 2688))}, [0, 0, 2688], 'none')`)
  await save('before-stock.jpg', `cabin(${seats}, [0, 190, 1600], 'stock')`)
  await save('after-rlw.jpg', `cabin(${seats}, [0, 190, 1600], 'tan')`)
  for (const [name, svg] of Object.entries(illustrations)) await save(`${name}.jpg`, `raster(${q(svg)})`)
  ws.close()
} finally {
  chrome.kill()
  await sleep(500)
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 })
}
