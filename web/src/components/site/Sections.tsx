import { useMemo, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { capabilities, platforms, process, products } from '@/data/content'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { DraggableCardBody, DraggableCardContainer } from '@/components/ui/draggable-card'
import { cn } from '@/lib/utils'
import { LoopVideo } from './LoopVideo'

/* ------------------------------------------------------------------ parts */

export function Wrap({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn('mx-auto w-full max-w-[1400px] px-6 md:px-10', className)}>{children}</div>
}

export function SectionHead({ num, kicker, title, children, className }: { num: string; kicker: string; title: React.ReactNode; children?: React.ReactNode; className?: string }) {
  return (
    <header className={cn('mb-14 grid gap-6 md:grid-cols-[180px_1fr] md:gap-10', className)}>
      <p className="label border-t border-bone/40 pt-3 text-sand" data-num={num}>
        {kicker}
      </p>
      <div>
        <h2 className="font-wide worn text-[clamp(32px,4.4vw,64px)] leading-[0.95] text-bone">{title}</h2>
        {children && <div className="mt-6 max-w-[640px] text-[17px] leading-relaxed text-bone/70">{children}</div>}
      </div>
    </header>
  )
}

/** Factory QC stamp: "ОТК" (technical control department) and "ГОДЕН" (passed). */
export function Stamp({ className, no = '07' }: { className?: string; no?: string }) {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" className={cn('worn size-28 -rotate-12 text-[#b4442c] opacity-80', className)}>
      <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" strokeWidth="4" />
      <circle cx="60" cy="60" r="46" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <text x="60" y="58" textAnchor="middle" fontFamily="Martian Mono" fontSize="24" fontWeight="500" fill="currentColor">ОТК</text>
      <text x="60" y="80" textAnchor="middle" fontFamily="Martian Mono" fontSize="12" fill="currentColor">ГОДЕН № {no}</text>
    </svg>
  )
}

function Bolts() {
  return (
    <>
      {['top-2.5 left-2.5', 'top-2.5 right-2.5', 'bottom-2.5 left-2.5', 'bottom-2.5 right-2.5'].map((p) => (
        <i key={p} aria-hidden="true" className={cn('absolute size-2 rounded-full bg-[radial-gradient(circle_at_35%_35%,#9a9886,#2f3027_70%)] shadow-[0_1px_0_rgba(0,0,0,.6)]', p)} />
      ))}
    </>
  )
}

/* ------------------------------------------------------------------ strip */

export function Strip() {
  const items = ['T-90S Bhishma', 'T-72M1 Ajeya', 'Arjun Mk1A', 'BMP-2 Sarath', 'Defence tenders', 'Private orders', 'Export', 'Made to drawing', 'Inspected by the lot']
  const row = [...items, ...items]
  return (
    <div aria-hidden="true" className="armour-plate relative overflow-hidden border-y border-black/60">
      <div className="hazard absolute inset-x-0 top-0 h-1.5 opacity-90" />
      <div className="flex w-max animate-[ticker_140s_linear_infinite] py-4">
        {row.map((t, i) => (
          <span key={i} className="flex items-center gap-10 px-5 text-lg font-semibold text-bone/85">
            {t}
            <span className="size-2 rotate-45 bg-bone/60" />
          </span>
        ))}
      </div>
      <div className="hazard absolute inset-x-0 bottom-0 h-1.5 opacity-90" />
    </div>
  )
}

/* ------------------------------------------------------------------ works */

export function Works() {
  return (
    <section id="works" className="relative py-28 md:py-36">
      <Wrap>
        <SectionHead num="01" kicker="The works" title={<>Sixty-five years<br />of iron, steel<br />and bronze</>}>
          <p>
            Hastinapur Metals makes the parts of an armoured vehicle that take the load, the shock and
            the wear. Most of our work goes into the T-90 and T-72 fleets. We bid on defence tenders,
            take private orders for heavy vehicle parts, and ship to buyers outside India.
          </p>
        </SectionHead>

        <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr]">
          <ol className="border-t border-border">
            {capabilities.map((c) => (
              <li key={c.n} className="group grid grid-cols-[56px_1fr] gap-4 border-b border-border py-7 transition-colors hover:bg-hull/60">
                <span className="label pt-1.5 text-steel">{c.n}</span>
                <div>
                  <h3 className="font-wide text-2xl text-bone">{c.title}</h3>
                  <p className="mt-2 max-w-[520px] text-[15.5px] leading-relaxed text-bone/65">{c.body}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="armour-plate relative p-6 md:p-10">
            <Bolts />
            <p className="label text-bone/70">What we pour, forge and cut</p>
            <table className="mt-6 w-full text-left text-[15px]">
              <thead>
                <tr className="border-b border-bone/25 text-bone/60">
                  <th className="label pb-3 font-semibold">Material</th>
                  <th className="label pb-3 font-semibold">Grades</th>
                  <th className="label pb-3 font-semibold">Goes into</th>
                </tr>
              </thead>
              <tbody className="text-bone/90">
                {[
                  ['Manganese steel', 'IS 276, Hadfield', 'Track links, sprocket rings'],
                  ['Alloy steel', 'EN19, EN24, EN36', 'Track pins, shafts, hubs'],
                  ['Spring steel', 'EN45, 60Si7', 'Torsion bars'],
                  ['Cast steel', 'IS 1030', 'Idler and hull brackets'],
                  ['Bronze', 'LTB2, PB1', 'Bushes and bearings'],
                ].map(([m, g, u]) => (
                  <tr key={m} className="border-b border-black/30 align-top">
                    <td className="py-3.5 pr-4 font-semibold text-bone">{m}</td>
                    <td className="py-3.5 pr-4">{g}</td>
                    <td className="py-3.5 text-bone/75">{u}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-6 max-w-[420px] text-sm leading-relaxed text-bone/60">
              Every lot ships with its heat number, chemistry and hardness report. Other grades to the buyer's specification.
            </p>
            <Stamp className="absolute -right-6 -bottom-10 hidden md:block" />
          </div>
        </div>
      </Wrap>
    </section>
  )
}

/* -------------------------------------------------------------- platforms */

export function Platforms() {
  const [id, setId] = useState(platforms[0].id)
  const p = platforms.find((x) => x.id === id)!
  return (
    <section id="platforms" className="steel relative border-y border-border py-28 md:py-36">
      <Wrap>
        <SectionHead num="02" kicker="Platforms" title="Built for the fleet in service">
          <p>Our main lines are for the T-90 and T-72. We also make parts to drawing for the Arjun and BMP-2.</p>
        </SectionHead>

        <Tabs value={id} onValueChange={setId}>
          <TabsList className="grid h-auto! w-full grid-cols-2 gap-px rounded-none bg-border p-0 md:grid-cols-4">
            {platforms.map((x) => (
              <TabsTrigger
                key={x.id}
                value={x.id}
                className="relative h-auto flex-col items-start rounded-none border-0 bg-hull px-5 py-4 text-left data-[state=active]:bg-bone data-[state=active]:text-ink data-[state=active]:shadow-none dark:data-[state=active]:border-transparent dark:data-[state=active]:bg-bone dark:data-[state=active]:text-ink"
              >
                <span className="font-wide text-[15px] leading-tight sm:text-lg xl:text-xl">{x.name}</span>
                <span className="label mt-1.5 flex items-center gap-2 font-medium opacity-70">
                  {x.service}
                  {x.focus && <span className="text-heat">· main line</span>}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div key={p.id} className="mt-8 grid animate-[rise_.45s_ease_both] gap-10 lg:grid-cols-[1.5fr_1fr]">
          <figure className="relative min-h-[320px] overflow-hidden bg-black md:min-h-[500px]">
            <img src={p.img} alt={`${p.name} ${p.service}`} className="absolute inset-0 size-full object-cover saturate-[.7] contrast-[1.08] sepia-[.15]" style={{ objectPosition: p.imgPos }} />
            <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(0,0,0,.8),transparent_45%)]" />
            <figcaption className="absolute bottom-6 left-6 flex items-baseline gap-4">
              <span className="font-wide worn text-5xl text-bone md:text-6xl">{p.name}</span>
              <span className="label text-sand">{p.service}</span>
            </figcaption>
          </figure>
          <div>
            <p className="label text-steel">{p.role}</p>
            <table className="mt-4 w-full text-[15px]">
              <tbody>
                {p.specs.map(([k, v]) => (
                  <tr key={k} className="border-b border-border">
                    <th className="label w-[42%] py-3 pr-4 text-left align-top font-normal text-steel">{k}</th>
                    <td className="py-3 text-bone">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <h3 className="font-wide mt-8 text-lg text-bone">Parts we supply</h3>
            <ul className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">
              {p.parts.map((x) => (
                <li key={x} className="flex items-baseline gap-3 text-[15px] text-bone/80">
                  <span className="h-px w-3 shrink-0 translate-y-[-3px] bg-heat" />
                  {x}
                </li>
              ))}
            </ul>
            <Button asChild className="mt-8 h-11 rounded-none px-5 text-[15px] font-semibold">
              <a href="#enquiry" onClick={() => dispatchEvent(new CustomEvent('hmpl:platform', { detail: p.id }))}>
                Enquire for {p.name}
              </a>
            </Button>
          </div>
        </div>
      </Wrap>
    </section>
  )
}

/* ---------------------------------------------------------------- footage */

export function Footage() {
  return (
    <section className="relative flex h-[88vh] min-h-[520px] items-end overflow-hidden bg-black">
      <LoopVideo
        poster="media/t90-yudh.jpg"
        sources={[{ src: 'media/footage-t72.mp4' }]}
        className="absolute inset-0 size-full object-cover contrast-[1.15] saturate-[.55] sepia-[.3]"
        buttonClassName="absolute top-6 right-5 z-10 md:right-10"
      />
      <div className="absolute inset-0 bg-[linear-gradient(0deg,#0b0c09,rgba(11,12,9,.15)_55%),linear-gradient(180deg,rgba(11,12,9,.85),transparent_22%)]" />
      <Wrap className="relative pb-10">
        <p className="label mb-4 text-sand">Live fire</p>
        <p className="font-wide worn text-[clamp(40px,7.2vw,128px)] leading-[0.88] text-bone">
          Made for the
          <br />
          moment it fires
        </p>
        <p className="label mt-6 text-steel">T-72 live firing. Footage: Russian Ministry of Defence, CC BY 4.0.</p>
      </Wrap>
    </section>
  )
}

/* --------------------------------------------------------------- products */

export function Products() {
  const [filter, setFilter] = useState('all')
  const shown = useMemo(() => (filter === 'all' ? products : products.filter((p) => p.platforms.includes(filter))), [filter])
  const names = Object.fromEntries(platforms.map((p) => [p.id, p.name]))
  return (
    <section id="products" className="relative py-28 md:py-36">
      <Wrap>
        <SectionHead num="03" kicker="Parts" title="Parts, materials and grades">
          <p>A sample of what leaves the works. Every part is made to the buyer's drawing and specification, so send the drawing with your enquiry.</p>
        </SectionHead>

        <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter by platform">
          {[['all', 'All platforms'], ...platforms.map((p) => [p.id, p.name])].map(([k, l]) => (
            <button
              key={k}
              onClick={() => setFilter(k)}
              aria-pressed={filter === k}
              className="label border border-border px-4 py-2.5 text-bone/75 transition-colors hover:border-bone/40 hover:text-bone aria-pressed:border-bone aria-pressed:bg-bone aria-pressed:text-ink"
            >
              {l}
            </button>
          ))}
        </div>

        <div className="grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((p) => (
            <article key={p.code} className="group steel relative flex animate-[rise_.35s_ease_both] flex-col p-6 transition-colors hover:bg-hull-2">
              <header className="label flex justify-between gap-3 text-steel">
                <span className="text-heat">{p.code}</span>
                <span className="text-right">{p.platforms.map((x) => names[x]).join(' / ')}</span>
              </header>
              <h3 className="font-wide mt-8 text-[22px] leading-tight text-bone">{p.name}</h3>
              <dl className="mt-5 grid gap-2.5 text-[14.5px]">
                {(
                  [
                    ['Material', p.material],
                    ['Grade', p.grade],
                    ['Process', p.process],
                  ] as const
                ).map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[84px_1fr] gap-3">
                    <dt className="label pt-0.5 text-steel">{k}</dt>
                    <dd className="text-bone/85">{v}</dd>
                  </div>
                ))}
              </dl>
              <a
                href="#enquiry"
                onClick={() => dispatchEvent(new CustomEvent('hmpl:part', { detail: `${p.code} ${p.name}` }))}
                className="label mt-8 inline-flex items-center gap-2 self-start text-bone transition-colors group-hover:text-radium"
              >
                Request quote <ArrowUpRight className="size-3.5" />
              </a>
            </article>
          ))}
        </div>
      </Wrap>
    </section>
  )
}

/* ------------------------------------------------------------ field prints */

const PRINTS = [
  { src: 'media/t90-parade-2025.jpg', cap: 'T-90 Bhishma, Republic Day rehearsal', cls: 'top-6 left-[4%] -rotate-6 max-md:top-[0px]! max-md:left-[6%]!' },
  { src: 'media/t72-bmp2.jpg', cap: 'T-72 Ajeya and BMP-2', cls: 'top-24 left-[28%] rotate-3 max-md:top-[110px]! max-md:left-[20%]!' },
  { src: 'media/arjun-field.jpg', cap: 'Arjun Mk1A, field trials', cls: 'top-4 left-[52%] -rotate-2 max-md:top-[220px]! max-md:left-[8%]!' },
  { src: 'media/t90-yudh.jpg', cap: 'T-90s on the range', cls: 'top-36 right-[4%] rotate-6 max-md:top-[330px]! max-md:left-[22%]!' },
  { src: 'media/bmp2.jpg', cap: 'BMP-2 Sarath', cls: 'top-56 left-[14%] rotate-[8deg] max-md:top-[440px]! max-md:left-[4%]!' },
  { src: 'media/t90-rajpath-2021.jpg', cap: 'T-90 column, Rajpath', cls: 'top-64 left-[44%] -rotate-[5deg] max-md:top-[550px]! max-md:left-[16%]!' },
]

export function FieldPrints() {
  return (
    <section className="relative overflow-hidden border-y border-border bg-hull py-28 md:py-32">
      <Wrap>
        <SectionHead num="04" kicker="Field prints" title="Where the parts end up">
          <p>Prints from the range and the parade ground. Pick them up and move them about.</p>
        </SectionHead>
      </Wrap>
      <DraggableCardContainer className="relative mx-auto h-[560px] w-full max-w-[1400px] max-md:h-[860px]">
        {PRINTS.map((p, i) => (
          <DraggableCardBody
            key={p.src}
            className={cn('absolute min-h-0 w-64 rounded-none bg-[#ece6d4] p-3 pb-10 md:w-80', p.cls)}
          >
            <img src={p.src} alt={p.cap} draggable={false} className="pointer-events-none relative z-10 aspect-[4/3] w-full object-cover saturate-[.75] sepia-[.2]" />
            <p className="absolute bottom-3 left-3 z-10 text-[12px] font-medium text-ink/70">
              {String(i + 1).padStart(2, '0')} · {p.cap}
            </p>
          </DraggableCardBody>
        ))}
      </DraggableCardContainer>
    </section>
  )
}

/* ---------------------------------------------------------------- process */

export function Process() {
  return (
    <section id="process" className="armour-plate relative py-28 md:py-36">
      <Bolts />
      <Wrap>
        <SectionHead num="05" kicker="How we work" title="Tenders, private orders and export" className="[&_h2]:text-bone" />
        <div className="grid gap-px bg-black/35 md:grid-cols-3">
          {[
            ['Defence tenders', 'We bid against government and defence PSU tenders for armoured vehicle spares. Send the tender number and we work from its schedule of requirements.'],
            ['Private orders', 'The same casting, forging and machining lines take private orders for heavy vehicle and equipment parts, in batch sizes that suit the buyer.'],
            ['Export', 'Parts for overseas fleets of T-72 and T-90 family vehicles, supplied subject to Indian export licensing.'],
          ].map(([t, d]) => (
            <div key={t} className="bg-armour/70 p-7">
              <h3 className="font-wide text-xl text-bone">{t}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-bone/75">{d}</p>
            </div>
          ))}
        </div>

        <ol className="mt-16 grid gap-y-10 sm:grid-cols-2 lg:grid-cols-6">
          {process.map(([t, d], i) => (
            <li key={t} className="relative pr-6">
              <div className="flex items-center gap-3">
                <span className="label grid size-10 place-items-center border border-bone/50 bg-ink text-bone">{String(i + 1).padStart(2, '0')}</span>
                <span className="hidden h-px flex-1 bg-[repeating-linear-gradient(90deg,rgba(230,224,204,.45)_0_8px,transparent_8px_14px)] lg:block" />
              </div>
              <h4 className="font-wide mt-5 text-base text-bone">{t}</h4>
              <p className="mt-2 text-[14px] leading-relaxed text-bone/70">{d}</p>
            </li>
          ))}
        </ol>
      </Wrap>
    </section>
  )
}
