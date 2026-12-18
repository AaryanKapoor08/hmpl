import { useEffect, useState } from 'react'
import { company } from '@/data/content'
import { Mark } from './Nav'
import { Wrap } from './Sections'

const YEAR = new Date().getFullYear()

type Credit = { file: string; title: string; source: string; artist: string; license: string }

export function Footer() {
  const [credits, setCredits] = useState<Credit[]>([])
  useEffect(() => {
    fetch('/media/credits.json')
      .then((r) => r.json())
      .then((c: Record<string, Credit>) => setCredits(Object.values(c)))
      .catch(() => {})
  }, [])

  return (
    <footer className="relative border-t border-border bg-[#080906] pt-20 pb-8">
      <div className="hazard absolute inset-x-0 top-0 h-2" />
      <Wrap>
        <p className="font-wide worn text-[clamp(40px,9.6vw,180px)] leading-[0.82] whitespace-nowrap text-hull-2 select-none">Hastinapur</p>
        <div className="mt-12 flex flex-wrap items-start justify-between gap-10 border-t border-border pt-10">
          <div className="flex items-center gap-4 text-bone">
            <Mark className="size-11" />
            <div>
              <p className="font-wide text-base">{company.name}</p>
              <p className="label mt-1 text-steel">Parts for armour. Made to drawing.</p>
            </div>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-8 gap-y-3">
            {[
              ['#works', 'The works'],
              ['#platforms', 'Platforms'],
              ['#products', 'Parts'],
              ['#process', 'Tenders & export'],
              ['#enquiry', 'Enquiry'],
            ].map(([h, l]) => (
              <a key={h} href={h} className="label text-bone/60 hover:text-bone">
                {l}
              </a>
            ))}
          </nav>
        </div>
        <details className="mt-10 text-[13px] text-steel">
          <summary className="label cursor-pointer">Image and footage credits</summary>
          <ul className="mt-4 grid gap-1 pl-4">
            {credits.map((c) => (
              <li key={c.file} className="list-disc">
                <a href={c.source} target="_blank" rel="noreferrer" className="underline-offset-2 hover:underline">
                  {c.title}
                </a>
                {c.artist && <> by {c.artist}</>}, {c.license}
              </li>
            ))}
          </ul>
          <p className="mt-3">Platform photographs are for illustration and do not imply endorsement.</p>
        </details>
        <div className="label mt-8 flex justify-between border-t border-border pt-6 text-steel">
          <span>
            © {YEAR} {company.name}
          </span>
          <span>HMPL / IN</span>
        </div>
      </Wrap>
    </footer>
  )
}
