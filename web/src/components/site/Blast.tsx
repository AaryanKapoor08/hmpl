import { useEffect, useRef } from 'react'
import { Particles, makeSprites, type Sprites } from '@/cinematic/particles'
import { sfx } from '@/cinematic/sound'

/*
 * Every click sets off a small charge where the pointer is: a flash, hot
 * fragments, a few dark chunks and a puff of smoke, and the section it hit
 * gives a jolt. Form fields are left alone so typing is not a fight.
 */

export const BLAST_EVENT = 'hmpl:blast'
export type BlastEvent = CustomEvent<{ x: number; y: number; power: number }>

/** Trigger a blast from code (the tank uses this when it fires). */
export function blastAt(x: number, y: number, power = 1) {
  window.dispatchEvent(new CustomEvent(BLAST_EVENT, { detail: { x, y, power } }))
}

const QUIET = 'input, textarea, select, label, [data-no-blast]'

export function Blast() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    const fx = new Particles()
    let sprites: Sprites | null = null
    let raf = 0
    let last = 0
    let dpr = 1
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = innerWidth * dpr
      canvas.height = innerHeight * dpr
    }
    size()
    window.addEventListener('resize', size)

    const loop = (n: number) => {
      const dt = Math.min(0.05, (n - last) / 1000)
      last = n
      fx.update(dt)
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      fx.draw(ctx, sprites!, (x, y) => [x, y], 1)
      if (fx.list.length) raf = requestAnimationFrame(loop)
      else raf = 0
    }

    const charge = (x: number, y: number, power: number) => {
      if (reduced) return
      sprites ??= makeSprites()
      const R = Math.random
      const P = fx
      P.add({ kind: 'flash', x, y, vx: 0, vy: 0, life: 0.09, size: 34 * power, grow: 120, alpha: 1 })
      for (let i = 0; i < 26 * power; i++) {
        const a = R() * Math.PI * 2
        const sp = 220 + R() * 620 * power
        P.add({ kind: 'spark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 160, life: 0.25 + R() * 0.45, size: 1.4, grow: 0, alpha: 1, gravity: 1400, drag: 1.4 })
      }
      for (let i = 0; i < 9 * power; i++) {
        const a = -Math.PI / 2 + (R() - 0.5) * 2.6
        const sp = 160 + R() * 380
        P.add({ kind: 'debris', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.7 + R() * 0.5, size: 1.5 + R() * 2.5, grow: 0, alpha: 1, gravity: 1600, drag: 0.6, spin: (R() - 0.5) * 30 })
      }
      for (let i = 0; i < 8 * power; i++) {
        const a = R() * Math.PI * 2
        const sp = 20 + R() * 70
        P.add({ kind: 'smoke', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, life: 0.9 + R() * 0.8, size: 10 + R() * 14, grow: 90, alpha: 0.55, drag: 2.5, tone: 0.3, warm: 1 })
      }
      for (let i = 0; i < 6 * power; i++) {
        P.add({ kind: 'fire', x, y, vx: (R() - 0.5) * 160, vy: (R() - 0.5) * 160 - 40, life: 0.12 + R() * 0.12, size: 8 + R() * 10, grow: 40, alpha: 0.8, drag: 6 })
      }
      if (!raf) {
        last = performance.now()
        raf = requestAnimationFrame(loop)
      }
    }

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return
      const t = e.target as Element | null
      if (t?.closest(QUIET)) return
      charge(e.clientX, e.clientY, 1)
      sfx.pop()
      const host = t?.closest('section, footer, header') as HTMLElement | null
      if (host && !reduced) {
        host.classList.remove('jolt')
        void host.offsetWidth
        host.classList.add('jolt')
      }
    }
    const onBlast = (e: Event) => {
      const { x, y, power } = (e as BlastEvent).detail
      charge(x, y, power)
    }
    window.addEventListener('pointerdown', onDown)
    window.addEventListener(BLAST_EVENT, onBlast)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', size)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener(BLAST_EVENT, onBlast)
    }
  }, [])

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[70] size-full" />
}
