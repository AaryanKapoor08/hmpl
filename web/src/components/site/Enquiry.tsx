import { useEffect, useState } from 'react'
import { company, platforms } from '@/data/content'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { FileUpload } from '@/components/ui/file-upload'
import { cn } from '@/lib/utils'
import { SectionHead, Stamp, Wrap } from './Sections'

type Form = {
  type: string
  platform: string
  tender: string
  part: string
  metal: string
  grade: string
  quantity: string
  unit: string
  location: string
  name: string
  company: string
  email: string
  phone: string
  message: string
}

const EMPTY: Form = { type: 'tender', platform: 'none', tender: '', part: '', metal: '', grade: '', quantity: '', unit: 'pcs', location: '', name: '', company: '', email: '', phone: '', message: '' }

type Errors = Partial<Record<keyof Form, string>>

function validate(f: Form): Errors {
  const e: Errors = {}
  if (!f.part.trim()) e.part = 'Tell us which part you need.'
  if (!f.quantity || Number(f.quantity) <= 0) e.quantity = 'Enter a quantity.'
  if (!f.location.trim()) e.location = 'Enter the delivery location.'
  if (!f.name.trim()) e.name = 'Enter your name.'
  if (!f.company.trim()) e.company = 'Enter your company or department.'
  if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'Enter a valid email address.'
  return e
}

/* Until the backend exists, enquiries are kept in localStorage so the flow can be
 * tried end to end. The operations agent will read them from the server later. */
const STORE = 'hmpl.enquiries'

const inputCls = 'h-11 rounded-none border-input bg-ink/60 text-[15px] placeholder:text-bone/25 focus-visible:border-radium focus-visible:ring-radium/20'

export function Enquiry() {
  const [f, setF] = useState<Form>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [ref, setRef] = useState<string | null>(null)
  const [drawing, setDrawing] = useState('')
  const [formKey, setFormKey] = useState(0)

  useEffect(() => {
    const onPlat = (e: Event) => setF((x) => ({ ...x, platform: (e as CustomEvent<string>).detail }))
    const onPart = (e: Event) => setF((x) => ({ ...x, part: (e as CustomEvent<string>).detail }))
    addEventListener('hmpl:platform', onPlat)
    addEventListener('hmpl:part', onPart)
    return () => {
      removeEventListener('hmpl:platform', onPlat)
      removeEventListener('hmpl:part', onPart)
    }
  }, [])

  const set = (k: keyof Form, v: string) => {
    setF((x) => ({ ...x, [k]: v }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }))
  }

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault()
    const e = validate(f)
    setErrors(e)
    const first = Object.keys(e)[0]
    if (first) {
      document.getElementById(`f-${first}`)?.focus()
      return
    }
    const now = new Date()
    const id = `ENQ-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`
    try {
      const all = JSON.parse(localStorage.getItem(STORE) || '[]')
      all.push({ id, at: now.toISOString(), ...f, platform: f.platform === 'none' ? '' : f.platform, drawing: drawing || null })
      localStorage.setItem(STORE, JSON.stringify(all))
    } catch {
      // storage can be unavailable (private mode, sandboxed previews); the reference still shows
    }
    setRef(id)
    setF(EMPTY)
    setDrawing('')
    setFormKey((k) => k + 1)
  }

  const field = (k: keyof Form, label: string, props: React.ComponentProps<'input'> = {}) => (
    <div className="grid gap-2">
      <Label htmlFor={`f-${k}`} className="text-[14px] font-medium text-bone/85">
        {label}
      </Label>
      <Input id={`f-${k}`} value={f[k]} onChange={(e) => set(k, e.target.value)} aria-invalid={!!errors[k]} className={inputCls} {...props} />
      {errors[k] && <p className="text-sm text-heat">{errors[k]}</p>}
    </div>
  )

  return (
    <section id="enquiry" className="relative py-28 md:py-36">
      <Wrap>
        <SectionHead num="06" kicker="Enquiry" title="Tell us what you need">
          <p>Part, material, grade, quantity and where it is going. Every enquiry is logged and answered with a quotation that a person has checked.</p>
        </SectionHead>

        <div className="grid items-start gap-10 lg:grid-cols-[1.6fr_1fr]">
          {ref ? (
            <div className="steel relative border border-bone/30 p-10">
              <p className="text-[14px] font-medium text-bone/85">Enquiry logged</p>
              <p className="font-wide mt-3 text-[clamp(28px,4vw,48px)] text-bone">{ref}</p>
              <p className="mt-4 max-w-[480px] text-bone/70">Quote this reference in any follow-up. We reply with a quotation, or with questions about the drawing.</p>
              <Button variant="outline" className="mt-8 h-11 rounded-none text-[15px] font-semibold" onClick={() => setRef(null)}>
                Send another
              </Button>
              <Stamp className="absolute top-6 right-6" no="01" />
            </div>
          ) : (
            <form key={formKey} onSubmit={submit} noValidate className="grid gap-10">
              <fieldset className="grid gap-4">
                <legend className="mb-4 w-full border-b border-border pb-3 text-lg font-semibold text-bone">What kind of order is it?</legend>
                <div role="radiogroup" className="grid grid-cols-1 gap-px bg-border sm:grid-cols-3">
                  {[
                    ['tender', 'Defence tender'],
                    ['private', 'Private order'],
                    ['export', 'Export'],
                  ].map(([v, l]) => (
                    <button
                      type="button"
                      role="radio"
                      aria-checked={f.type === v}
                      key={v}
                      onClick={() => set('type', v)}
                      className={cn('font-wide py-4 text-sm transition-colors', f.type === v ? 'bg-bone text-ink' : 'bg-hull text-bone/70 hover:text-bone')}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset className="grid gap-5">
                <legend className="mb-4 w-full border-b border-border pb-3 text-lg font-semibold text-bone">The part</legend>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <Label className="text-[14px] font-medium text-bone/85">Platform</Label>
                    <Select value={f.platform} onValueChange={(v) => set('platform', v)}>
                      <SelectTrigger className={cn(inputCls, 'w-full')}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-none">
                        <SelectItem value="none">Not platform specific</SelectItem>
                        {platforms.map((p) => (
                          <SelectItem key={p.id} value={p.id}>
                            {p.name} {p.service}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {f.type === 'tender' ? field('tender', 'Tender reference', { placeholder: 'If applicable' }) : <div />}
                </div>
                {field('part', 'Part or description', { placeholder: 'e.g. Track pin, drawing no.' })}
                <div className="grid gap-5 sm:grid-cols-2">
                  {field('metal', 'Metal', { placeholder: 'e.g. Alloy steel' })}
                  {field('grade', 'Grade', { placeholder: 'e.g. EN19' })}
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <Label htmlFor="f-quantity" className="text-[14px] font-medium text-bone/85">
                      Quantity
                    </Label>
                    <div className="grid grid-cols-[1fr_110px]">
                      <Input id="f-quantity" type="number" min={1} inputMode="numeric" value={f.quantity} onChange={(e) => set('quantity', e.target.value)} aria-invalid={!!errors.quantity} className={inputCls} />
                      <Select value={f.unit} onValueChange={(v) => set('unit', v)}>
                        <SelectTrigger aria-label="Unit" className={cn(inputCls, 'w-full border-l-0')}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="rounded-none">
                          <SelectItem value="pcs">pcs</SelectItem>
                          <SelectItem value="sets">sets</SelectItem>
                          <SelectItem value="kg">kg</SelectItem>
                          <SelectItem value="t">tonnes</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    {errors.quantity && <p className="text-sm text-heat">{errors.quantity}</p>}
                  </div>
                  {field('location', 'Delivery location', { placeholder: 'City, state or country' })}
                </div>
                <div className="border border-dashed border-input" data-no-blast>
                  <FileUpload onChange={(files) => setDrawing(files[0]?.name ?? '')} />
                </div>
              </fieldset>

              <fieldset className="grid gap-5">
                <legend className="mb-4 w-full border-b border-border pb-3 text-lg font-semibold text-bone">Who to reply to</legend>
                <div className="grid gap-5 sm:grid-cols-2">
                  {field('name', 'Name', { autoComplete: 'name' })}
                  {field('company', 'Company or department', { autoComplete: 'organization' })}
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  {field('email', 'Email', { type: 'email', autoComplete: 'email' })}
                  {field('phone', 'Phone', { type: 'tel', autoComplete: 'tel' })}
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="f-message" className="text-[14px] font-medium text-bone/85">
                    Notes
                  </Label>
                  <Textarea id="f-message" rows={4} value={f.message} onChange={(e) => set('message', e.target.value)} placeholder="Inspection needs, delivery schedule, anything else" className={cn(inputCls, 'h-auto min-h-28')} />
                </div>
              </fieldset>

              <div>
                <Button type="submit" size="lg" className="h-13 rounded-none px-9 text-[16px] font-semibold">
                  Submit enquiry
                </Button>
              </div>
            </form>
          )}

          <aside id="contact" className="border-t border-border pt-6 text-[15px] leading-relaxed text-bone/80 lg:sticky lg:top-24 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
            <h3 className="text-lg font-semibold text-bone">Rather talk to someone?</h3>
            <p className="mt-2">Call the works or write to us. Tender papers can also go by post to the address below.</p>
            <p className="mt-6">
              <a href={`tel:${company.phone.replace(/\s/g, '')}`} className="text-xl font-semibold text-bone hover:text-sand">
                {company.phone}
              </a>
              <br />
              <a href={`mailto:${company.email}`} className="text-bone underline decoration-bone/30 underline-offset-4 hover:decoration-bone">
                {company.email}
              </a>
            </p>
            <address className="mt-6 not-italic">
              {company.name}
              <br />
              {company.address.join(', ')}
            </address>
            <p className="mt-4 text-bone/60">{company.hours}</p>
          </aside>
        </div>
      </Wrap>
    </section>
  )
}
