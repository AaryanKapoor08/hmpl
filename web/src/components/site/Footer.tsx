import { useEffect, useState } from 'react'
import { company } from '@/data/content'
import { Brand } from './Nav'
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
    <footer className="relative border-t border-border bg-[#080906] pt-16 pb-10 text-[15px] text-bone/70">
      <Wrap>
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Brand size="lg" />
            <p className="mt-5 max-w-[360px] leading-relaxed">
              Castings, forgings and machined parts for armoured vehicles, made to drawing for more than 65 years.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-bone">The works</h3>
            <address className="mt-3 leading-relaxed not-italic">
              {company.address.join(', ')}
              <br />
              {company.phone}
              <br />
              <a href={`mailto:${company.email}`} className="hover:text-bone">
                {company.email}
              </a>
            </address>
          </div>
          <nav aria-label="Footer">
            <h3 className="font-semibold text-bone">On this page</h3>
            <ul className="mt-3 grid gap-1.5">
              {[
                ['#works', 'The works'],
                ['#tank', 'The T-90 up close'],
                ['#platforms', 'Platforms'],
                ['#products', 'Parts'],
                ['#process', 'Tenders and export'],
                ['#enquiry', 'Send an enquiry'],
              ].map(([h, l]) => (
                <li key={h}>
                  <a href={h} className="hover:text-bone">
                    {l}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <details className="mt-12 border-t border-border pt-6 text-[13px] text-steel">
          <summary className="cursor-pointer text-bone/70">Photo and footage credits</summary>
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
          <p className="mt-3">Vehicle photographs and footage are for illustration and do not imply endorsement.</p>
        </details>
        <p className="mt-6 text-[13px] text-steel">
          © {YEAR} {company.name}
        </p>
      </Wrap>
    </footer>
  )
}
