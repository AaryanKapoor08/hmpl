import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const LINKS = [
  ['#works', 'The works'],
  ['#platforms', 'Platforms'],
  ['#products', 'Parts'],
  ['#process', 'Tenders & export'],
  ['#enquiry', 'Contact'],
] as const

export function Mark({ className }: { className?: string }) {
  // A cast boss with the works initial, like the foundry mark on a casting.
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={cn('size-9', className)}>
      <rect x="2" y="2" width="36" height="36" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <path d="M11 10h6v7.5h6V10h6v20h-6v-7h-6v7h-6Z" fill="currentColor" />
      <circle cx="6.5" cy="6.5" r="1.4" fill="currentColor" />
      <circle cx="33.5" cy="6.5" r="1.4" fill="currentColor" />
      <circle cx="6.5" cy="33.5" r="1.4" fill="currentColor" />
      <circle cx="33.5" cy="33.5" r="1.4" fill="currentColor" />
    </svg>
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
        <a href="#top" className="flex items-center gap-3 text-bone" onClick={() => setOpen(false)}>
          <Mark />
          <span className="leading-none">
            <span className="font-wide block text-[15px] tracking-wide">Hastinapur Metals</span>
            <span className="label mt-1 block text-[9.5px] text-steel">Pvt. Ltd. · Tank parts works</span>
          </span>
        </a>

        <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
          {LINKS.map(([h, l]) => (
            <a key={h} href={h} className="label text-bone/70 transition-colors hover:text-bone">
              {l}
            </a>
          ))}
          <Button asChild size="sm" className="h-9 rounded-none px-4 font-mono text-[11px] tracking-wider uppercase">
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
          {LINKS.map(([h, l]) => (
            <a key={h} href={h} onClick={() => setOpen(false)} className="font-wide block border-b border-border py-4 text-lg text-bone">
              {l}
            </a>
          ))}
        </nav>
      )}
    </header>
  )
}
