/* A small particle system for smoke, fire, flash, sparks and debris.
 * Positions and sizes are in image-fraction space; the engine projects them. */

export type Kind = 'smoke' | 'fire' | 'flash' | 'spark' | 'debris'

export type P = {
  kind: Kind
  x: number
  y: number
  vx: number
  vy: number
  life: number
  size: number
  grow: number
  alpha: number
  drag?: number
  gravity?: number
  /** smoke grey level 0..1 */
  tone?: number
  /** tint smoke toward dust */
  warm?: number
  spin?: number
  /** flash only: elongation along `ang` (radians, screen space) */
  stretch?: number
  ang?: number
  age?: number
  rot?: number
}

export type Sprites = { puff: HTMLCanvasElement; fire: HTMLCanvasElement; flash: HTMLCanvasElement }

function sprite(size: number, paint: (x: CanvasRenderingContext2D, s: number) => void) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  paint(c.getContext('2d')!, size)
  return c
}

export function makeSprites(): Sprites {
  // Puff: lumpy soft disc built from many soft blobs, so smoke is not a perfect circle.
  const puff = sprite(128, (x, s) => {
    for (let i = 0; i < 18; i++) {
      const a = Math.random() * Math.PI * 2
      const r = Math.random() * s * 0.18
      const cx = s / 2 + Math.cos(a) * r
      const cy = s / 2 + Math.sin(a) * r
      const rr = s * (0.16 + Math.random() * 0.18)
      const g = x.createRadialGradient(cx, cy, 0, cx, cy, rr)
      g.addColorStop(0, 'rgba(255,255,255,0.34)')
      g.addColorStop(1, 'rgba(255,255,255,0)')
      x.fillStyle = g
      x.fillRect(0, 0, s, s)
    }
  })
  const fire = sprite(64, (x, s) => {
    const g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2)
    g.addColorStop(0, 'rgba(255,214,140,0.85)')
    g.addColorStop(0.3, 'rgba(250,140,45,0.5)')
    g.addColorStop(0.65, 'rgba(190,60,15,0.16)')
    g.addColorStop(1, 'rgba(120,30,5,0)')
    x.fillStyle = g
    x.fillRect(0, 0, s, s)
  })
  const flash = sprite(128, (x, s) => {
    const g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2)
    g.addColorStop(0, 'rgba(255,255,255,1)')
    g.addColorStop(0.12, 'rgba(255,245,210,0.95)')
    g.addColorStop(0.35, 'rgba(255,180,80,0.5)')
    g.addColorStop(1, 'rgba(255,120,40,0)')
    x.fillStyle = g
    x.fillRect(0, 0, s, s)
  })
  return { puff, fire, flash }
}

/** Smoke sprites are white; pre-tint a few grey/dust levels to avoid per-frame filters. */
const tintCache = new Map<string, HTMLCanvasElement>()
function tinted(puff: HTMLCanvasElement, tone: number, warm: number) {
  const tq = Math.round(tone * 10) / 10
  const key = `${tq}:${warm}`
  let c = tintCache.get(key)
  if (!c) {
    c = document.createElement('canvas')
    c.width = puff.width
    c.height = puff.height
    const x = c.getContext('2d')!
    x.drawImage(puff, 0, 0)
    x.globalCompositeOperation = 'source-in'
    const v = Math.round(tq * 255)
    x.fillStyle = warm ? `rgb(${Math.min(255, v + 20)},${v},${Math.max(0, v - 30)})` : `rgb(${v},${v},${Math.max(0, v - 6)})`
    x.fillRect(0, 0, c.width, c.height)
    tintCache.set(key, c)
  }
  return c
}

export class Particles {
  list: P[] = []

  add(p: P) {
    p.age = 0
    p.rot = Math.random() * Math.PI * 2
    if (this.list.length < 1800) this.list.push(p)
  }

  clear() {
    this.list.length = 0
  }

  update(dt: number) {
    const out: P[] = []
    for (const p of this.list) {
      p.age! += dt
      if (p.age! >= p.life) continue
      const drag = Math.exp(-(p.drag ?? 0) * dt)
      p.vx *= drag
      p.vy *= drag
      p.vy += (p.gravity ?? 0) * dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.size += p.grow * dt * (p.kind === 'smoke' ? 0.35 : 0.2)
      p.rot! += (p.spin ?? 0.15) * dt
      out.push(p)
    }
    this.list = out
  }

  draw(c: CanvasRenderingContext2D, s: Sprites, proj: (x: number, y: number) => [number, number], scale: number) {
    // smoke first (normal blend), then fire/flash/sparks additively on top
    for (const p of this.list) {
      if (p.kind !== 'smoke') continue
      const k = p.age! / p.life
      const a = p.alpha * Math.min(1, k * 6) * (1 - k) ** 1.3
      if (a < 0.01) continue
      const [x, y] = proj(p.x, p.y)
      const r = p.size * scale
      c.globalAlpha = a
      c.save()
      c.translate(x, y)
      c.rotate(p.rot!)
      c.drawImage(tinted(s.puff, p.tone ?? 0.5, p.warm ?? 0), -r, -r, r * 2, r * 2)
      c.restore()
    }
    for (const p of this.list) {
      if (p.kind !== 'debris') continue
      const [x, y] = proj(p.x, p.y)
      const r = p.size * scale
      c.globalAlpha = 1 - p.age! / p.life
      c.fillStyle = '#16120d'
      c.save()
      c.translate(x, y)
      c.rotate(p.rot!)
      c.fillRect(-r, -r * 0.6, r * 2, r * 1.2)
      c.restore()
    }
    c.globalCompositeOperation = 'lighter'
    for (const p of this.list) {
      const k = p.age! / p.life
      if (p.kind === 'fire') {
        const [x, y] = proj(p.x, p.y)
        const r = p.size * scale
        c.globalAlpha = p.alpha * (1 - k) ** 2
        if (p.stretch) {
          // flame tongue: stretched along its heading, narrowing as it dies
          const st = p.stretch * (1 + k * 0.6)
          c.save()
          c.translate(x, y)
          c.rotate(p.ang ?? 0)
          c.drawImage(s.fire, -r * st, -r / st, r * 2 * st, (r * 2) / st)
          c.restore()
        } else {
          c.drawImage(s.fire, x - r, y - r, r * 2, r * 2)
        }
      } else if (p.kind === 'flash') {
        const [x, y] = proj(p.x, p.y)
        const r = p.size * scale
        const st = p.stretch ?? 1
        c.globalAlpha = p.alpha * (1 - k) ** 1.5
        c.save()
        c.translate(x, y)
        c.rotate(p.ang ?? 0)
        // elongated flashes sit ahead of their origin, like a muzzle jet
        c.drawImage(s.flash, st > 1 ? -r * 0.4 : -r, -r / st, r * 2 * st, (r * 2) / st)
        c.restore()
      } else if (p.kind === 'spark') {
        const [x, y] = proj(p.x, p.y)
        const [x2, y2] = proj(p.x - p.vx * 0.007, p.y - p.vy * 0.007)
        c.globalAlpha = 1 - k
        c.strokeStyle = k < 0.4 ? '#fff4d0' : '#ffae4a'
        c.lineWidth = Math.max(1, p.size * scale)
        c.beginPath()
        c.moveTo(x, y)
        c.lineTo(x2, y2)
        c.stroke()
      }
    }
    c.globalCompositeOperation = 'source-over'
    c.globalAlpha = 1
  }
}
