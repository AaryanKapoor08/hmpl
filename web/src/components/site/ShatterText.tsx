import { forwardRef, useImperativeHandle, useRef } from 'react'
import { cn } from '@/lib/utils'

/*
 * Text that can be blown apart. Each letter is its own span; `blow(x, y)` throws
 * every letter away from that point with spin, then they fall back into place.
 * Clicking the text blows it apart from the click point.
 */

export type ShatterHandle = { blow: (x: number, y: number, force?: number) => void }

type Props = { text: string; className?: string; charClassName?: string; as?: 'h1' | 'h2' | 'span' }

export const ShatterText = forwardRef<ShatterHandle, Props>(function ShatterText({ text, className, charClassName, as = 'span' }, ref) {
  const root = useRef<HTMLElement>(null)

  const blow = (x: number, y: number, force = 1) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    root.current?.querySelectorAll<HTMLSpanElement>('[data-ch]').forEach((el) => {
      const r = el.getBoundingClientRect()
      const cx = r.left + r.width / 2
      const cy = r.top + r.height / 2
      let dx = cx - x
      let dy = cy - y
      const d = Math.max(30, Math.hypot(dx, dy))
      dx /= d
      dy /= d
      // closer letters take more of the blast
      const k = Math.min(1, 260 / d) * force
      if (k < 0.04) return
      const tx = dx * (60 + Math.random() * 140) * k
      const ty = dy * (40 + Math.random() * 110) * k - 30 * k
      const rot = (Math.random() - 0.5) * 120 * k
      el.animate(
        [
          { transform: 'translate(0,0) rotate(0)' },
          { transform: `translate(${tx}px,${ty}px) rotate(${rot}deg)`, offset: 0.25 },
          { transform: `translate(${tx * 0.9}px,${ty * 0.9 + 12}px) rotate(${rot}deg)`, offset: 0.55 },
          { transform: 'translate(0,0) rotate(0)' },
        ],
        { duration: 1100 + Math.random() * 300, easing: 'cubic-bezier(.2,.7,.2,1)' },
      )
    })
  }

  useImperativeHandle(ref, () => ({ blow }))

  const Tag = as
  return (
    <Tag
      ref={root as React.Ref<never>}
      className={cn('cursor-crosshair select-none', className)}
      onPointerDown={(e: React.PointerEvent) => blow(e.clientX, e.clientY, 1.2)}
    >
      <span className="sr-only">{text}</span>
      {text.split(' ').map((word, wi, words) => (
        <span key={wi} aria-hidden="true" className="inline-block whitespace-nowrap">
          {[...word].map((ch, i) => (
            <span key={i} data-ch className={cn('inline-block will-change-transform', charClassName)}>
              {ch}
            </span>
          ))}
          {wi < words.length - 1 && <span className="inline-block">&nbsp;</span>}
        </span>
      ))}
    </Tag>
  )
})
