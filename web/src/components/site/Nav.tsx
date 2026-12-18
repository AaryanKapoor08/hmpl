import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const LINKS = [
  ['#works', 'The works'],
  ['#xray', 'Inside the T-90'],
  ['#platforms', 'Platforms'],
  ['#products', 'Parts'],
  ['#process', 'Tenders & export'],
] as const

/** The works mark: "HMPL" painted on a plate, the way vehicle numbers are. */
export function Brand({ className, size = 'md' }: { className?: string; size?: 'md' | 'lg' }) {
  return (
    <span className={cn('flex items-center gap-3', className)}>
      <span
        className={cn(
          'worn bg-bone font-black leading-none text-ink [font-family:var(--font-display)] [font-variation-settings:"wdth"_62]',
          size === 'lg' ? 'px-2.5 pt-1.5 pb-1 text-[30px] tracking-[0.06em]' : 'px-2 pt-1 pb-0.5 text-[22px] tracking-[0.06em]',
        )}
      >
        HMPL
      </span>
      <span className={cn('leading-tight text-bone', size === 'lg' ? 'text-lg' : 'text-[15px]')}>
        Hastinapur Metals
      </span>
    </span>
  )
}

export function Nav() {
  const [solid, setSolid] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const on = () => setSolid(scrollY > 40)
    on()
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])

  return (
    <header className={cn('fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300', solid || open ? 'border-border bg-ink/95 backdrop-blur' : 'border-transparent')}>
      <div className="mx-auto flex h-[68px] max-w-[1400px] items-center justify-between gap-6 px-6 md:px-10">
        <a href="#top" aria-label="Hastinapur Metals, home" onClick={() => setOpen(false)}>
          <Brand />
        </a>

        <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
          {LINKS.map(([h, l]) => (
            <a key={h} href={h} className="text-[15px] text-bone/70 transition-colors hover:text-bone">
              {l}
            </a>
          ))}
          <Button asChild size="sm" className="h-9 rounded-none px-4 text-[14px] font-semibold">
            <a href="#enquiry">Enquiry</a>
          </Button>
        </nav>

        <button className="lg:hidden" aria-expanded={open} aria-label="Menu" onClick={() => setOpen(!open)} data-no-blast>
          <span className={cn('block h-0.5 w-6 bg-bone transition', open && 'translate-y-2 rotate-45')} />
          <span className={cn('my-1.5 block h-0.5 w-6 bg-bone transition', open && 'opacity-0')} />
          <span className={cn('block h-0.5 w-6 bg-bone transition', open && '-translate-y-2 -rotate-45')} />
        </button>
      </div>

      {open && (
        <nav aria-label="Mobile" className="border-t border-border px-6 pb-6 lg:hidden">
          {[...LINKS, ['#enquiry', 'Enquiry'] as const].map(([h, l]) => (
            <a key={h} href={h} onClick={() => setOpen(false)} className="block border-b border-border py-4 text-lg text-bone">
              {l}
            </a>
          ))}
        </nav>
      )}
    </header>
  )
}
