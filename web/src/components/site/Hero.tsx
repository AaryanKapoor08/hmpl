import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Volume2, VolumeX } from 'lucide-react'
import { sfx } from '@/cinematic/sound'
import { Button } from '@/components/ui/button'
import { ShatterText, type ShatterHandle } from './ShatterText'

/*
 * Hero: real footage of a T-90A on a range (Russian MoD, CC BY 4.0), cut into an
 * 8.6 s loop: it drives at the camera, traverses the turret on the move, fires
 * at range, then fires close up. The headline takes the blast of each shot.
 */

/** Seconds into the loop where the gun fires (measured from the cut). */
const SHOTS = [5.3, 7.47]

export function Hero() {
  const video = useRef<HTMLVideoElement>(null)
  const section = useRef<HTMLElement>(null)
  const line1 = useRef<ShatterHandle>(null)
  const line2 = useRef<ShatterHandle>(null)
  const [sound, setSound] = useState(false)

  useEffect(() => {
    const v = video.current!
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      v.pause()
      v.currentTime = 1.2
      return
    }
    let last = 0
    let raf = 0
    const shot = (big: boolean) => {
      const r = v.getBoundingClientRect()
      // the blast comes from the right, where the tank is
      const x = r.left + r.width * 0.55
      const y = r.top + r.height * 0.45
      line1.current?.blow(x, y, big ? 0.55 : 0.3)
      line2.current?.blow(x, y, big ? 0.55 : 0.3)
      if (big) sfx.fire()
      else sfx.impact(0.5)
      const el = section.current
      if (el) {
        el.classList.remove('jolt')
        void el.offsetWidth
        el.classList.add('jolt')
      }
    }
    const tick = () => {
      const t = v.currentTime
      if (t < last) last = 0 // looped
      SHOTS.forEach((s, i) => {
        if (last < s && t >= s) shot(i === SHOTS.length - 1)
      })
      last = t
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? void v.play().catch(() => {}) : v.pause()))
    io.observe(v)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
    }
  }, [])

  const toggleSound = () => {
    const on = !sound
    setSound(on)
    sfx.enable(on)
  }

  return (
    <section ref={section} id="top" className="relative isolate flex min-h-svh flex-col overflow-hidden bg-ink md:h-svh md:min-h-[680px]">
      <video
        ref={video}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster="/media/hero-t90.jpg"
        aria-hidden="true"
        className="absolute top-0 right-0 -z-20 h-[58svh] w-full object-cover brightness-[.78] contrast-[1.12] saturate-[.55] sepia-[.32] md:h-full md:object-[65%_center]"
      >
        <source src="/media/hero-t90.webm" type="video/webm" />
        <source src="/media/hero-t90.mp4" type="video/mp4" />
      </video>
      {/* the footage fades into the ground on the left, where the copy sits */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(0deg,#0b0c09_0%,#0b0c09_42%,rgba(11,12,9,0)_68%),linear-gradient(180deg,rgba(11,12,9,.75)_0%,rgba(11,12,9,0)_16%)] md:bg-[linear-gradient(90deg,#0b0c09_0%,#0b0c09_28%,rgba(11,12,9,.6)_48%,rgba(11,12,9,0)_68%),linear-gradient(0deg,#0b0c09_0%,rgba(11,12,9,0)_30%),linear-gradient(180deg,rgba(11,12,9,.7)_0%,rgba(11,12,9,0)_18%)]" />

      <div className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col justify-end px-6 pt-[44svh] pb-10 md:px-10 md:pt-28">
        <div className="max-w-[860px]">
          <h1 className="font-wide text-[clamp(38px,5.4vw,92px)] leading-[0.94] text-bone">
            <ShatterText ref={line1} text="Parts for the" className="block" charClassName="worn" />
            <ShatterText ref={line2} text="T-90 & T-72" className="block text-sand" charClassName="worn" />
          </h1>
          <p className="mt-7 max-w-[520px] text-[17px] leading-relaxed text-bone/75">
            For over 65 years Hastinapur Metals has cast, forged and machined parts for armoured
            vehicles. Track, running gear and hull fittings, made to drawing for defence tenders,
            private orders and export.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button asChild size="lg" className="h-12 rounded-none px-6 text-[15px] font-semibold">
              <a href="#enquiry">
                Send an enquiry <ArrowRight className="size-4" />
              </a>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 rounded-none border-bone/30 bg-ink/40 px-6 text-[15px] font-semibold hover:bg-bone/10">
              <a href="#products">See the parts</a>
            </Button>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-end justify-between gap-6 border-t border-border pt-5">
          <dl className="flex flex-wrap gap-x-12 gap-y-4">
            {[
              ['65+ years', 'in metal'],
              ['T-90 and T-72', 'main lines'],
              ['Tender, private, export', 'three ways to buy'],
            ].map(([v, k]) => (
              <div key={k}>
                <dt className="sr-only">{k}</dt>
                <dd className="font-wide text-base text-bone">{v}</dd>
                <dd className="mt-0.5 text-sm text-steel">{k}</dd>
              </div>
            ))}
          </dl>
          <div className="flex items-center gap-5">
            <p className="hidden text-xs text-steel md:block">T-90A live firing. Footage: Russian Ministry of Defence, CC BY 4.0</p>
            <button
              onClick={toggleSound}
              data-no-blast
              aria-pressed={sound}
              className="flex items-center gap-2 border border-border px-3 py-2 text-sm text-sand transition-colors hover:border-bone/40 hover:text-bone aria-pressed:bg-bone aria-pressed:text-ink"
            >
              {sound ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
              Sound {sound ? 'on' : 'off'}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
