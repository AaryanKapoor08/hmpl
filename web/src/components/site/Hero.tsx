import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Volume2, VolumeX } from 'lucide-react'
import { T90Scene } from '@/cinematic/t90'
import { sfx } from '@/cinematic/sound'
import { Button } from '@/components/ui/button'
import { ShatterText, type ShatterHandle } from './ShatterText'

export function Hero() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const section = useRef<HTMLElement>(null)
  const line1 = useRef<ShatterHandle>(null)
  const line2 = useRef<ShatterHandle>(null)
  const scene = useRef<T90Scene | null>(null)
  const [ready, setReady] = useState(false)
  const [rounds, setRounds] = useState(0)
  const [sound, setSound] = useState(false)

  useEffect(() => {
    const c = canvas.current!
    const s = new T90Scene(c)
    scene.current = s
    let alive = true
    const q = new URLSearchParams(location.search)
    const at = q.get('t') // ?t=2.5 freezes the scene at that second, for review
    const still = at !== null || (matchMedia('(prefers-reduced-motion: reduce)').matches && !q.has('motion'))
    if (import.meta.env.DEV) (window as unknown as { __scene: T90Scene }).__scene = s

    s.onFire = ({ x, y }) => {
      setRounds((r) => r + 1)
      // the round passes over the headline: the shock knocks the letters about
      setTimeout(() => {
        line1.current?.blow(x, y, 0.45)
        line2.current?.blow(x, y, 0.45)
      }, 90)
      const el = section.current
      if (el) {
        el.classList.remove('jolt')
        void el.offsetWidth
        el.classList.add('jolt')
      }
    }

    s.init().then(() => {
      if (!alive) return
      setReady(true)
      if (still) s.still(at !== null ? Number(at) : 2.55)
      else s.play()
    })

    const onResize = () => {
      s.resize()
      if (still) s.still(at !== null ? Number(at) : 2.55)
    }
    addEventListener('resize', onResize)
    const io = new IntersectionObserver(([e]) => {
      if (still) return
      if (e.isIntersecting && !document.hidden) s.play()
      else s.pause()
    })
    io.observe(c)
    const onVis = () => (document.hidden ? s.pause() : !still && s.play())
    document.addEventListener('visibilitychange', onVis)
    return () => {
      alive = false
      io.disconnect()
      removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVis)
      s.dispose()
    }
  }, [])

  const toggleSound = () => {
    const on = !sound
    setSound(on)
    sfx.enable(on)
  }

  return (
    <section ref={section} id="top" className="relative isolate flex min-h-svh flex-col overflow-hidden bg-ink md:h-svh md:min-h-[680px]">
      <canvas
        ref={canvas}
        aria-hidden="true"
        onPointerDown={() => scene.current?.fireNow()}
        className={`absolute inset-0 -z-20 h-full w-full cursor-crosshair transition-opacity duration-1000 ${ready ? 'opacity-100' : 'opacity-0'}`}
      />
      {/* keep the left side clean and dark for the copy */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,#0b0c09_0%,rgba(11,12,9,0.92)_28%,rgba(11,12,9,0.35)_52%,rgba(11,12,9,0)_70%),linear-gradient(0deg,#0b0c09_0%,rgba(11,12,9,0)_32%),linear-gradient(180deg,rgba(11,12,9,0.7)_0%,rgba(11,12,9,0)_20%)] max-md:bg-[linear-gradient(0deg,#0b0c09_0%,rgba(11,12,9,0.9)_45%,rgba(11,12,9,0.1)_75%)]" />

      {/* frame on the tank, like a range card */}
      <div aria-hidden="true" className="pointer-events-none absolute top-[17%] right-[5%] bottom-[22%] left-[46%] hidden lg:block">
        <span className="absolute top-0 left-0 size-6 border-t border-l border-bone/50" />
        <span className="absolute top-0 right-0 size-6 border-t border-r border-bone/50" />
        <span className="absolute bottom-0 left-0 size-6 border-b border-l border-bone/50" />
        <span className="absolute right-0 bottom-0 size-6 border-r border-b border-bone/50" />
        <div className="label absolute -top-7 left-0 flex gap-4 text-bone/70">
          <span>T-90S Bhishma</span>
          <span className="text-steel">Т-90С</span>
        </div>
        <div className="label absolute right-0 -bottom-7 text-steel">
          Rounds fired <span className="text-radium tabular-nums">{String(rounds).padStart(3, '0')}</span>
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col justify-end px-6 pt-[46svh] pb-10 md:px-10 md:pt-28">
        <div className="max-w-[920px]">
          <p className="label mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sand">
            <span className="bg-bone px-2 py-1 text-ink">Est. 65+ years</span>
            <span>Tank parts works</span>
            <span className="text-steel">India</span>
          </p>
          <h1 className="font-wide text-[clamp(38px,5.4vw,92px)] leading-[0.94] text-bone">
            <ShatterText ref={line1} text="Parts for the" className="block" charClassName="worn" />
            <ShatterText ref={line2} text="T-90 & T-72" className="block text-sand" charClassName="worn" />
          </h1>
          <p className="mt-7 max-w-[540px] text-[17px] leading-relaxed text-bone/75">
            Hastinapur Metals has cast, forged and machined parts for armoured vehicles for over
            65 years. Running gear, track and hull fittings, made to drawing for defence tenders,
            private orders and export.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button asChild size="lg" className="h-12 rounded-none px-6 font-mono text-xs tracking-wider uppercase">
              <a href="#enquiry">
                Raise an enquiry <ArrowRight className="size-4" />
              </a>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 rounded-none border-bone/30 bg-ink/40 px-6 font-mono text-xs tracking-wider uppercase backdrop-blur-sm hover:bg-bone/10">
              <a href="#products">Parts catalogue</a>
            </Button>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-2 border-t border-border md:grid-cols-4">
          {[
            ['65+', 'Years in metal'],
            ['T-90 / T-72', 'Primary platforms'],
            ['3 routes', 'Tender, private, export'],
          ].map(([v, k]) => (
            <div key={k} className="border-border py-4 pr-4 md:border-r md:pl-4 md:first:pl-0">
              <div className="font-wide text-lg text-bone">{v}</div>
              <div className="label mt-1 text-steel">{k}</div>
            </div>
          ))}
          <div className="flex items-center justify-end py-4 max-md:col-span-2 max-md:justify-start">
            <button
              onClick={toggleSound}
              data-no-blast
              aria-pressed={sound}
              className="label flex items-center gap-2 border border-border px-3 py-2 text-sand transition-colors hover:border-bone/40 hover:text-bone aria-pressed:bg-bone aria-pressed:text-ink"
            >
              {sound ? <Volume2 className="size-3.5" /> : <VolumeX className="size-3.5" />}
              Sound {sound ? 'on' : 'off'}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
