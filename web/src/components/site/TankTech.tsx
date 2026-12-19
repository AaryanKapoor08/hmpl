import { useEffect, useRef, useState } from 'react'
import { SectionHead, Wrap } from './Sections'
import { cn } from '@/lib/utils'

/*
 * The T-90 up close: a side photo of a T-90M (Russian MoD footage, CC BY 4.0) marked
 * up like a works drawing. Numbered points sit on the photo; picking one shows what
 * it is and the figure that matters. It steps through on its own until touched.
 *
 * Point positions are in the photo's own pixels: 1440 x 520.
 */

const W = 1440
const H = 520

type Feature = {
  n: number
  x: number
  y: number
  name: string
  figure: string
  unit: string
  body: string
  ours?: boolean
}

const FEATURES: Feature[] = [
  {
    n: 1,
    x: 1180,
    y: 168,
    name: 'Main gun',
    figure: '125',
    unit: 'mm smoothbore',
    body: 'The 2A46M fires armour-piercing fin-stabilised rounds, HEAT and HE-frag, and launches a laser-guided missile through the same barrel.',
  },
  {
    n: 2,
    x: 660,
    y: 300,
    name: 'Autoloader',
    figure: '22',
    unit: 'rounds ready',
    body: 'A carousel under the turret floor holds the ready rounds and loads the gun in about seven seconds. That is why the crew is three, not four.',
  },
  {
    n: 3,
    x: 820,
    y: 214,
    name: 'Reactive armour',
    figure: '2',
    unit: 'layers of protection',
    body: 'Explosive reactive armour blocks on the turret and hull front sit over a composite main armour, and break up a round before it reaches the steel.',
  },
  {
    n: 4,
    x: 440,
    y: 92,
    name: "Commander's sight",
    figure: '360',
    unit: 'degree view',
    body: 'An independent panoramic sight lets the commander find the next target while the gunner is still on the last one.',
  },
  {
    n: 5,
    x: 640,
    y: 170,
    name: 'Fire control',
    figure: '5',
    unit: 'km laser rangefinder',
    body: 'Thermal sights, a laser rangefinder and a ballistic computer give the gunner a first-round hit by day or night, on the move.',
  },
  {
    n: 6,
    x: 250,
    y: 330,
    name: 'Engine',
    figure: '1,000',
    unit: 'hp, V-92S2 diesel',
    body: 'A twelve-cylinder multi-fuel diesel at the back drives 46 tonnes to 60 km/h on the road, with a range of about 550 km.',
  },
  {
    n: 7,
    x: 672,
    y: 445,
    name: 'Road wheels and torsion bars',
    figure: '6',
    unit: 'wheels a side',
    body: 'Each wheel sits on its own torsion bar across the hull floor. They take every rut and every shot the gun fires. We cast, forge and machine them.',
    ours: true,
  },
  {
    n: 8,
    x: 364,
    y: 392,
    name: 'Track and drive sprocket',
    figure: '96',
    unit: 'links a side',
    body: 'Rear-drive sprockets pull a steel track with rubber-bushed pins. Track links, pins and sprocket rings wear out in service. We make all three.',
    ours: true,
  },
]

export function TankTech() {
  const [active, setActive] = useState(0)
  const [auto, setAuto] = useState(true)
  const stage = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)

  // step through on its own while in view, until someone picks a point
  useEffect(() => {
    if (!auto || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let visible = false
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.4 })
    io.observe(stage.current!)
    const id = setInterval(() => visible && setActive((a) => (a + 1) % FEATURES.length), 4500)
    return () => {
      clearInterval(id)
      io.disconnect()
    }
  }, [auto])

  const pick = (i: number) => {
    setAuto(false)
    setActive(i)
  }

  const f = FEATURES[active]
  const left = f.x / W < 0.55

  // on a phone the drawing is wider than the screen: keep the active point in view
  useEffect(() => {
    const sc = scroller.current
    if (!sc || sc.scrollWidth <= sc.clientWidth) return
    const x = (FEATURES[active].x / W) * sc.scrollWidth - sc.clientWidth / 2
    sc.scrollTo({ left: Math.max(0, x), behavior: 'smooth' })
  }, [active])

  return (
    <section id="tank" className="relative overflow-hidden border-y border-border bg-[#0d0e0b] py-28 md:py-36">
      <Wrap>
        <SectionHead num="02" kicker="The T-90 up close" title={<>Forty-six tonnes,<br />three crew</>}>
          <p>
            The T-90 is India's main battle tank. Pick a number to see what it carries, from the
            gun down to the running gear our works supplies.
          </p>
        </SectionHead>
      </Wrap>

      <div className="mx-auto max-w-[1400px] md:px-10">
        <div ref={scroller} className="overflow-x-auto px-6 [scrollbar-width:none] md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden">
        <div ref={stage} className="relative isolate aspect-[1440/520] w-full min-w-[780px] overflow-hidden border border-border md:min-w-0">
          <img
            src="media/t90m-side.jpg"
            alt="T-90M tank seen from the side, with numbered points on its main features"
            className="absolute inset-0 size-full brightness-[.72] contrast-[1.1] saturate-[.5] sepia-[.25]"
          />
          {/* drawing grid */}
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(230,224,204,.06)_1px,transparent_1px),linear-gradient(90deg,rgba(230,224,204,.06)_1px,transparent_1px)] bg-[size:48px_48px]" />

          <svg viewBox={`0 0 ${W} ${H}`} className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
            {/* leader from the active point to the edge, like a drawing callout */}
            <line
              x1={f.x}
              y1={f.y}
              x2={left ? 40 : W - 40}
              y2={f.y < 260 ? H - 40 : 40}
              stroke="#e2682a"
              strokeWidth="2"
              className="transition-all duration-500"
            />
            <circle cx={f.x} cy={f.y} r="34" fill="none" stroke="#e2682a" strokeWidth="2">
              <animate attributeName="r" values="22;40;22" dur="2.4s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="1;0.2;1" dur="2.4s" repeatCount="indefinite" />
            </circle>
          </svg>

          {FEATURES.map((x, i) => (
            <button
              key={x.n}
              onClick={() => pick(i)}
              aria-label={x.name}
              aria-pressed={i === active}
              style={{ left: `${(x.x / W) * 100}%`, top: `${(x.y / H) * 100}%` }}
              className={cn(
                'absolute grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center border text-[13px] font-bold transition-colors md:size-9 md:text-[15px]',
                i === active ? 'border-heat bg-heat text-ink' : 'border-bone/70 bg-ink/80 text-bone hover:bg-bone hover:text-ink',
              )}
            >
              {x.n}
            </button>
          ))}

          {/* callout card at the end of the leader */}
          <div
            key={f.n}
            className={cn(
              'absolute hidden w-[300px] animate-[rise_.35s_ease_both] border border-heat/60 bg-ink/90 p-5 backdrop-blur-sm lg:block',
              left ? 'left-6' : 'right-6',
              f.y < 260 ? 'bottom-6' : 'top-6',
            )}
          >
            <p className="text-sm font-semibold text-sand">
              {f.n}. {f.name}
            </p>
            <p className="font-wide mt-2 text-4xl text-bone">
              {f.figure} <span className="text-base font-semibold tracking-normal normal-case [font-family:var(--font-sans)] [font-variation-settings:normal] text-bone/70">{f.unit}</span>
            </p>
          </div>
        </div>
        </div>
        <p className="mt-2 px-6 text-xs text-steel md:hidden">Swipe the drawing to see the whole tank.</p>

        <div className="mt-10 grid gap-10 px-6 md:px-0 lg:grid-cols-[1fr_1.1fr]">
          <ol className="grid grid-cols-1 border-t border-border sm:grid-cols-2">
            {FEATURES.map((x, i) => (
              <li key={x.n}>
                <button
                  onClick={() => pick(i)}
                  className={cn(
                    'flex w-full items-baseline gap-3 border-b border-border py-3 pr-4 text-left transition-colors',
                    i === active ? 'text-bone' : 'text-bone/55 hover:text-bone',
                  )}
                >
                  <span className={cn('w-5 shrink-0 text-sm font-bold', i === active ? 'text-heat' : 'text-steel')}>{x.n}</span>
                  <span className="font-medium">{x.name}</span>
                  {x.ours && <span className="ml-auto shrink-0 text-xs font-semibold text-radium">we make</span>}
                </button>
              </li>
            ))}
          </ol>

          <div key={f.n} className="order-first min-h-[300px] animate-[rise_.35s_ease_both] lg:order-none lg:min-h-0">
            <p className="font-wide text-[clamp(28px,3.4vw,44px)] leading-none text-bone">
              {f.figure} <span className="text-lg font-semibold tracking-normal normal-case [font-family:var(--font-sans)] [font-variation-settings:normal] text-bone/60">{f.unit}</span>
            </p>
            <h3 className="mt-4 text-xl font-semibold text-bone">{f.name}</h3>
            <p className="mt-3 max-w-[560px] text-[16px] leading-relaxed text-bone/75">{f.body}</p>
            {f.ours && (
              <a href="#products" className="mt-6 inline-block border-b border-radium pb-0.5 font-semibold text-radium hover:text-bone">
                See these parts
              </a>
            )}
            <p className="mt-8 text-xs text-steel">Figures for the T-90S in Indian service. Photo: T-90M, Russian Ministry of Defence, CC BY 4.0.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
