/*
 * Hero: a T-90 Bhishma on a dusty range, firing.
 *
 * No video file. One photograph, graded dark and dusty, with a slow camera drift.
 * Every few seconds the gun fires: muzzle jet, brake vents, blast cloud, ground
 * dust lifted by the overpressure, recoil, camera shake, and the round's tracer
 * leaving frame. Dust drifts across the range the whole time. There are no cuts,
 * so the scene never visibly loops.
 */

import { Particles, makeSprites, type Sprites } from './particles'
import { sfx } from './sound'

const SRC = '/media/t90-cropped.jpg'
/* Measured on the photo, as fractions of width / height. */
const MUZZLE = [0.315, 0.292] as const
const BORE = [-0.77, -0.64] as const // unit-ish direction the gun points, image space
const GROUND = [0.5, 0.86] as const

const FIRST_SHOT = 2.4
const INTERVAL = 7.5

type Img = { c: HTMLCanvasElement; w: number; h: number }

function load(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const i = new Image()
    i.decoding = 'async'
    i.onload = () => res(i)
    i.onerror = rej
    i.src = src
  })
}

function grade(i: HTMLImageElement, filter: string, maxW = 2000): Img {
  const s = Math.min(1, maxW / i.naturalWidth)
  const w = Math.round(i.naturalWidth * s)
  const h = Math.round(i.naturalHeight * s)
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const x = c.getContext('2d')!
  x.filter = filter
  x.drawImage(i, 0, 0, w, h)
  return { c, w, h }
}

function makeGrain() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const x = c.getContext('2d')!
  const d = x.createImageData(256, 256)
  for (let i = 0; i < d.data.length; i += 4) {
    const v = Math.random() * 255
    d.data[i] = d.data[i + 1] = d.data[i + 2] = v
    d.data[i + 3] = 255
  }
  x.putImageData(d, 0, 0)
  return c
}

export type BlastDetail = { x: number; y: number }

export class T90Scene {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private W = 1
  private H = 1
  private dpr = 1
  private img!: Img
  private sprites!: Sprites
  private grain!: HTMLCanvasElement
  private fx = new Particles()
  private raf = 0
  private running = false
  private t = 0
  private last = 0
  private nextShot = FIRST_SHOT
  private shotAt = -99
  private shake = 0
  private ax = 0.64
  private ay = 0.5
  readonly sound = sfx
  /** called at the moment of firing, with the muzzle position in CSS pixels */
  onFire?: (d: BlastDetail) => void

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d', { alpha: false })!
  }

  async init() {
    const i = await load(SRC)
    // Dusk on a dusty range: crushed, desaturated, pushed toward olive.
    this.img = grade(i, 'contrast(1.28) saturate(0.45) sepia(0.38) brightness(0.56)')
    this.sprites = makeSprites()
    this.grain = makeGrain()
    this.resize()
    // seed some drifting dust so the first frame is not empty
    for (let k = 0; k < 40; k++) this.ambient(1 / 4, true)
  }

  resize() {
    const r = this.canvas.getBoundingClientRect()
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    this.W = Math.max(1, Math.round(r.width * this.dpr))
    this.H = Math.max(1, Math.round(r.height * this.dpr))
    this.canvas.width = this.W
    this.canvas.height = this.H
    const wide = this.W / this.H
    // The tank sits on the right on wide screens, the copy takes the left.
    this.ax = wide > 1.2 ? Math.min(0.72, 0.62 + (wide - 1.2) * 0.15) : 0.52
    this.ay = wide < 0.8 ? 0.27 : 0.52
  }

  play() {
    if (this.running || !this.img) return
    this.running = true
    this.last = performance.now()
    const tick = (n: number) => {
      if (!this.running) return
      const dt = Math.min(0.05, (n - this.last) / 1000)
      this.last = n
      this.step(dt)
      this.draw()
      this.raf = requestAnimationFrame(tick)
    }
    this.raf = requestAnimationFrame(tick)
  }

  pause() {
    this.running = false
    cancelAnimationFrame(this.raf)
  }

  /** Render a single frame at time t (reduced motion, or for review). */
  still(t: number) {
    if (!this.img) return
    this.fx.clear()
    this.t = 0
    this.nextShot = FIRST_SHOT
    this.shotAt = -99
    for (let k = 0; k < 40; k++) this.ambient(1 / 4, true)
    const quiet = this.onFire
    this.onFire = undefined
    while (this.t < t) this.step(1 / 30)
    this.onFire = quiet
    this.draw()
  }

  /** Fire now (used when the user clicks the tank). */
  fireNow() {
    if (this.t - this.shotAt > 1.2) this.nextShot = this.t
  }

  /* ---------------------------------------------------------------- update */

  private R = Math.random

  private count(rate: number, dt: number) {
    const n = rate * dt
    return Math.floor(n) + (this.R() < n % 1 ? 1 : 0)
  }

  private step(dt: number) {
    this.t += dt
    if (this.t >= this.nextShot) {
      this.fire()
      this.shotAt = this.t
      this.nextShot = this.t + INTERVAL
    }
    this.ambient(dt)
    const since = this.t - this.shotAt
    if (since > 0 && since < 2) this.muzzleSmoke(dt)
    this.shake = Math.max(0, this.shake - dt * 2.2)
    this.fx.update(dt)
  }

  /** Dust blowing across the range, low and slow. */
  private ambient(dt: number, seed = false) {
    const R = this.R
    for (let i = 0, n = this.count(10, dt) || (seed ? 1 : 0); i < n; i++) {
      this.fx.add({
        kind: 'smoke',
        x: seed ? R() * 1.1 - 0.05 : -0.08,
        y: 0.55 + R() * 0.45,
        vx: 0.025 + R() * 0.03,
        vy: -0.004 - R() * 0.01,
        life: 9 + R() * 6,
        size: 0.08 + R() * 0.1,
        grow: 0.04,
        alpha: 0.22,
        drag: 0,
        tone: 0.55,
        warm: 1,
      })
    }
  }

  private fire() {
    const [mx, my] = MUZZLE
    const [dx, dy] = BORE
    const R = this.R
    const P = this.fx
    const ang = Math.atan2(dy * this.img.h, dx * this.img.w)
    this.shake = 1
    this.sound.fire()

    P.add({ kind: 'flash', x: mx, y: my, vx: 0, vy: 0, life: 0.09, size: 0.075, grow: 0.5, alpha: 1, stretch: 2.6, ang })
    P.add({ kind: 'flash', x: mx, y: my, vx: 0, vy: 0, life: 0.06, size: 0.065, grow: 0.3, alpha: 0.9 })
    for (let i = 0; i < 16; i++) {
      const sp = 0.25 + R() * 0.7
      const j = (R() - 0.5) * 0.5
      P.add({ kind: 'fire', x: mx, y: my, vx: (dx - dy * j) * sp, vy: (dy + dx * j) * sp, life: 0.07 + R() * 0.08, size: 0.016 + R() * 0.024, grow: 0.6, alpha: 0.9, drag: 5 })
    }
    for (const side of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        const sp = 0.2 + R() * 0.3
        P.add({ kind: 'fire', x: mx, y: my, vx: -dy * side * sp, vy: dx * side * sp, life: 0.06 + R() * 0.05, size: 0.014, grow: 0.8, alpha: 0.8, drag: 8 })
      }
    }
    for (let i = 0; i < 70; i++) {
      const a = R() * Math.PI * 2
      const sp = 0.03 + R() * 0.22
      const fwd = 0.1 + R() * 0.35
      P.add({ kind: 'smoke', x: mx + (R() - 0.5) * 0.015, y: my + (R() - 0.5) * 0.015, vx: Math.cos(a) * sp + dx * fwd, vy: Math.sin(a) * sp * 0.7 + dy * fwd, life: 2.8 + R() * 1.8, size: 0.03 + R() * 0.05, grow: 0.3, alpha: 0.8, drag: 2.4, tone: 0.62 + R() * 0.18, warm: 1 })
    }
    const [gx, gy] = GROUND
    for (let i = 0; i < 60; i++) {
      const side = R() < 0.5 ? -1 : 1
      P.add({ kind: 'smoke', x: gx + (R() - 0.5) * 0.6, y: gy + R() * 0.05, vx: side * (0.04 + R() * 0.22), vy: -0.02 - R() * 0.06, life: 2.6 + R() * 2, size: 0.05 + R() * 0.07, grow: 0.16, alpha: 0.7, drag: 1.3, tone: 0.62, warm: 1 })
    }

    if (this.onFire) {
      const p = this.place()
      this.onFire({ x: (p.ox + mx * p.dw) / this.dpr, y: (p.oy + my * p.dh) / this.dpr })
    }
  }

  private muzzleSmoke(dt: number) {
    const [mx, my] = MUZZLE
    for (let i = 0, n = this.count(28, dt); i < n; i++) {
      this.fx.add({ kind: 'smoke', x: mx, y: my, vx: -0.02 + (this.R() - 0.5) * 0.04, vy: -0.035 - this.R() * 0.03, life: 2 + this.R(), size: 0.018, grow: 0.12, alpha: 0.45, drag: 0.8, tone: 0.66, warm: 1 })
    }
  }

  /* ------------------------------------------------------------------ draw */

  private place() {
    const since = this.t - this.shotAt
    const recoil = since >= 0 ? Math.exp(-since * 9) * 0.03 : 0
    const zoom = 1.04 + Math.sin(this.t * 0.09) * 0.02 - recoil
    const wide = this.W / this.H > 1.2
    // Wide screens: fit the photo to the height and park the tank on the right,
    // leaving open dark ground on the left for the copy. Narrow screens: cover.
    const base = wide ? (this.H / this.img.h) * 0.98 : (this.W / this.img.w) * 1.55
    const cover = base * zoom
    const dw = this.img.w * cover
    const dh = this.img.h * cover
    const fx = 0.46 + Math.sin(this.t * 0.05) * 0.008
    const fy = 0.52
    let ox = this.W * this.ax - fx * dw
    let oy = this.H * this.ay - fy * dh
    if (!wide) ox = Math.min(0, Math.max(this.W - dw, ox))
    if (dh >= this.H) oy = Math.min(0, Math.max(this.H - dh, oy))
    const s = this.shake * this.shake * 22 * this.dpr
    ox += Math.sin(this.t * 91) * s + Math.sin(this.t * 37) * s * 0.6
    oy += Math.cos(this.t * 77) * s * 0.8
    return { ox, oy, dw, dh }
  }

  private draw() {
    const c = this.ctx
    const { W, H } = this
    c.globalCompositeOperation = 'source-over'
    c.globalAlpha = 1
    c.fillStyle = '#0b0c09'
    c.fillRect(0, 0, W, H)
    const p = this.place()
    c.drawImage(this.img.c, p.ox, p.oy, p.dw, p.dh)
    if (p.oy + p.dh < H) {
      // portrait screens: the photo sits at the top and fades into the ground below
      const e = c.createLinearGradient(0, p.oy + p.dh * 0.7, 0, p.oy + p.dh)
      e.addColorStop(0, 'rgba(11,12,9,0)')
      e.addColorStop(1, '#0b0c09')
      c.fillStyle = e
      c.fillRect(0, p.oy + p.dh * 0.7, W, p.dh * 0.3 + 2)
    }
    if (p.oy > 0) {
      const e = c.createLinearGradient(0, p.oy, 0, p.oy + p.dh * 0.25)
      e.addColorStop(0, '#0b0c09')
      e.addColorStop(1, 'rgba(11,12,9,0)')
      c.fillStyle = e
      c.fillRect(0, p.oy - 2, W, p.dh * 0.25 + 2)
    }
    if (p.ox > 0) {
      const e = c.createLinearGradient(p.ox, 0, p.ox + p.dw * 0.3, 0)
      e.addColorStop(0, '#0b0c09')
      e.addColorStop(1, 'rgba(11,12,9,0)')
      c.fillStyle = e
      c.fillRect(p.ox - 2, 0, p.dw * 0.3 + 2, H)
    }

    this.fx.draw(c, this.sprites, (x, y) => [p.ox + x * p.dw, p.oy + y * p.dh], p.dw)

    const since = this.t - this.shotAt
    // the blast lights the whole scene for a moment
    if (since >= 0 && since < 0.4) {
      const k = Math.exp(-since * 16)
      c.globalCompositeOperation = 'lighter'
      c.fillStyle = `rgba(255,186,110,${(0.26 * k).toFixed(3)})`
      c.fillRect(0, 0, W, H)
      c.globalCompositeOperation = 'source-over'
    }
    // tracer: the round leaves frame along the bore line
    if (since >= 0.03 && since < 0.3) this.tracer(p, since)

    // grain
    const ox = Math.floor(this.R() * 256)
    const oy = Math.floor(this.R() * 256)
    c.save()
    c.translate(-ox, -oy)
    c.globalAlpha = 0.08
    c.globalCompositeOperation = 'overlay'
    c.fillStyle = c.createPattern(this.grain, 'repeat')!
    c.fillRect(0, 0, W + 256, H + 256)
    c.restore()

    // vignette
    const g = c.createRadialGradient(W * this.ax, H / 2, Math.min(W, H) * 0.3, W * this.ax, H / 2, Math.max(W, H) * 0.8)
    g.addColorStop(0, 'rgba(0,0,0,0)')
    g.addColorStop(1, 'rgba(0,0,0,0.7)')
    c.fillStyle = g
    c.fillRect(0, 0, W, H)
  }

  private tracer(p: { ox: number; oy: number; dw: number; dh: number }, since: number) {
    const c = this.ctx
    const [mx, my] = MUZZLE
    const sx = p.ox + mx * p.dw
    const sy = p.oy + my * p.dh
    // direction in screen space
    let vx = BORE[0] * p.dw
    let vy = BORE[1] * p.dh
    const l = Math.hypot(vx, vy)
    vx /= l
    vy /= l
    // flatten the climb a little: the round flies almost level toward the left edge
    vy *= 0.35
    const travel = (since - 0.03) * this.W * 6
    const len = this.W * 0.18
    const hx = sx + vx * travel
    const hy = sy + vy * travel
    const g = c.createLinearGradient(hx, hy, hx - vx * len, hy - vy * len)
    g.addColorStop(0, 'rgba(255,240,210,0.95)')
    g.addColorStop(0.15, 'rgba(255,170,70,0.7)')
    g.addColorStop(1, 'rgba(255,120,40,0)')
    c.globalCompositeOperation = 'lighter'
    c.strokeStyle = g
    c.lineCap = 'round'
    c.lineWidth = 3 * this.dpr
    c.beginPath()
    c.moveTo(hx, hy)
    c.lineTo(hx - vx * len, hy - vy * len)
    c.stroke()
    c.globalCompositeOperation = 'source-over'
  }

  dispose() {
    this.pause()
  }
}
