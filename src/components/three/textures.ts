import * as THREE from 'three'

type Draw = (g: CanvasRenderingContext2D, size: number) => void

function make(size: number, draw: Draw, repeat: [number, number]) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const g = canvas.getContext('2d')!
  draw(g, size)
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(...repeat)
  texture.anisotropy = 8
  return texture
}

/** Diamond quilting: dark seams on white, used as a bump map. */
const diamond: Draw = (g, s) => {
  g.fillStyle = '#fff'
  g.fillRect(0, 0, s, s)
  g.filter = 'blur(3px)'
  g.strokeStyle = '#333'
  g.lineWidth = 9
  g.beginPath()
  g.moveTo(0, s / 2)
  g.lineTo(s / 2, 0)
  g.lineTo(s, s / 2)
  g.lineTo(s / 2, s)
  g.closePath()
  g.stroke()
  g.fillStyle = '#222'
  for (const [x, y] of [[0, s / 2], [s / 2, 0], [s, s / 2], [s / 2, s]]) {
    g.beginPath()
    g.arc(x, y, 9, 0, Math.PI * 2)
    g.fill()
  }
}

/** Dark holes on white: a colour multiplier and a bump map for perforated panels. */
const perforation: Draw = (g, s) => {
  g.fillStyle = '#fff'
  g.fillRect(0, 0, s, s)
  g.fillStyle = '#161616'
  const step = s / 8
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      g.beginPath()
      g.arc((col + (row % 2 ? 0.5 : 0)) * step + step / 2, row * step + step / 2, step * 0.2, 0, Math.PI * 2)
      g.fill()
    }
  }
}

/** Fine random grain for leatherette and suede. */
const grain: Draw = (g, s) => {
  const image = g.createImageData(s, s)
  for (let i = 0; i < image.data.length; i += 4) {
    const v = 150 + Math.random() * 90
    image.data[i] = image.data[i + 1] = image.data[i + 2] = v
    image.data[i + 3] = 255
  }
  g.putImageData(image, 0, 0)
}

export interface SeatTextures {
  quilt: THREE.CanvasTexture
  perf: THREE.CanvasTexture
  grain: THREE.CanvasTexture
  /** Larger diamond pattern for the floor mats. */
  mat: THREE.CanvasTexture
}

let cache: SeatTextures | null = null

export function getTextures(): SeatTextures {
  cache ??= {
    quilt: make(256, diamond, [3, 4]),
    perf: make(256, perforation, [3, 4]),
    grain: make(256, grain, [5, 5]),
    mat: make(256, diamond, [6, 10]),
  }
  return cache
}
