/*
 * Site content in one place. Anything marked PLACEHOLDER is a stand-in until the
 * real product list, contact details and company facts are supplied.
 */

export const company = {
  name: 'Hastinapur Metals Pvt. Ltd.',
  years: '65+',
  short: 'HMPL',
  // PLACEHOLDER contact details
  phone: '+91 00000 00000',
  email: 'enquiry@example.in',
  address: ['Works address to be added', 'Uttar Pradesh, India'],
  hours: 'Mon to Sat, 09:30 to 18:00 IST',
}

export type Platform = {
  id: string
  name: string
  service: string
  role: string
  img: string
  imgPos?: string
  focus?: boolean
  specs: [string, string][]
  parts: string[]
}

/* Public, widely published figures. Parts lists are PLACEHOLDER. */
export const platforms: Platform[] = [
  {
    id: 't90',
    name: 'T-90S',
    service: 'Bhishma',
    role: 'Main battle tank',
    img: '/media/t90-field.jpg',
    imgPos: '50% 60%',
    focus: true,
    specs: [
      ['Combat weight', '46.5 t'],
      ['Crew', '3'],
      ['Main gun', '125 mm smoothbore, 2A46M'],
      ['Engine', 'V-92S2, 1000 hp'],
      ['Running gear', '6 road wheels per side, torsion bar'],
    ],
    parts: ['Track links and pins', 'Road wheel hubs', 'Drive sprocket rings', 'Idler assemblies', 'Torsion bars', 'Hatch and stowage fittings'],
  },
  {
    id: 't72',
    name: 'T-72M1',
    service: 'Ajeya',
    role: 'Main battle tank',
    img: '/media/t72-bmp2.jpg',
    imgPos: '30% 60%',
    focus: true,
    specs: [
      ['Combat weight', '41.5 t'],
      ['Crew', '3'],
      ['Main gun', '125 mm smoothbore, 2A46'],
      ['Engine', 'V-46-6, 780 hp'],
      ['Running gear', '6 road wheels per side, torsion bar'],
    ],
    parts: ['Track shoes, high-manganese', 'Track pins, induction hardened', 'Sprocket and idler wheels', 'Suspension arms', 'Bronze bushes', 'Engine deck fittings'],
  },
  {
    id: 'arjun',
    name: 'Arjun Mk1A',
    service: 'Arjun',
    role: 'Main battle tank',
    img: '/media/arjun-field.jpg',
    imgPos: '50% 55%',
    specs: [
      ['Combat weight', '68 t'],
      ['Crew', '4'],
      ['Main gun', '120 mm rifled'],
      ['Engine', 'MTU MB 838 Ka-501, 1400 hp'],
      ['Running gear', '7 road wheels per side, hydropneumatic'],
    ],
    parts: ['Machined brackets', 'Precision forgings', 'Fasteners to drawing'],
  },
  {
    id: 'bmp2',
    name: 'BMP-2',
    service: 'Sarath',
    role: 'Infantry fighting vehicle',
    img: '/media/bmp2.jpg',
    imgPos: '50% 60%',
    specs: [
      ['Combat weight', '14 t'],
      ['Crew', '3 + 7 dismounts'],
      ['Main gun', '30 mm 2A42 cannon'],
      ['Engine', 'UTD-20, 300 hp'],
      ['Running gear', '6 road wheels per side, torsion bar'],
    ],
    parts: ['Track links', 'Road wheel discs', 'Hull fittings'],
  },
]

export type Product = {
  code: string
  name: string
  material: string
  grade: string
  process: string
  platforms: string[]
  img?: string
}

/* PLACEHOLDER catalogue: representative parts and materials, to be replaced with
 * the real list. Grades are common Indian / EN designations for this kind of work. */
export const products: Product[] = [
  { code: 'TRK-01', name: 'Track link / shoe', material: 'High-manganese cast steel', grade: 'IS 276 Gr. 1', process: 'Sand cast, water toughened', platforms: ['t72', 't90', 'bmp2'], img: '/media/is2-roadwheel.jpg' },
  { code: 'TRK-02', name: 'Track pin', material: 'Alloy steel', grade: 'EN19 / 42CrMo4', process: 'Forged, induction hardened, ground', platforms: ['t72', 't90'] },
  { code: 'RUN-01', name: 'Road wheel hub', material: 'Aluminium alloy', grade: 'AA 2014', process: 'Closed-die forged, machined', platforms: ['t72', 't90', 'bmp2'] },
  { code: 'RUN-02', name: 'Drive sprocket ring', material: 'Alloy cast steel', grade: 'IS 4899', process: 'Cast, flame hardened teeth', platforms: ['t72', 't90'] },
  { code: 'RUN-03', name: 'Idler wheel', material: 'Cast steel', grade: 'IS 1030 Gr. 280-520W', process: 'Cast, machined, balanced', platforms: ['t72', 't90'] },
  { code: 'SUS-01', name: 'Torsion bar', material: 'Spring steel', grade: 'EN45A / 60Si7', process: 'Forged, shot peened, preset', platforms: ['t72', 't90', 'bmp2'] },
  { code: 'HUL-01', name: 'Hatch and hull fittings', material: 'Armour steel plate', grade: 'RHA to drawing', process: 'Profile cut, machined, welded', platforms: ['t72', 't90', 'arjun'], img: '/media/is2-mantlet.jpg' },
  { code: 'BRG-01', name: 'Bushes and thrust washers', material: 'Bronze', grade: 'PB2 / AB2', process: 'Centrifugal cast, machined', platforms: ['t72', 't90', 'bmp2', 'arjun'] },
  { code: 'FRG-01', name: 'Shafts and precision forgings', material: 'Alloy steel', grade: 'EN24 / EN8', process: 'Forged, heat treated, CNC machined', platforms: ['t72', 't90', 'arjun', 'bmp2'] },
]

export const capabilities = [
  { n: '01', title: 'Casting', body: 'Sand and centrifugal casting in manganese steel, alloy steel and bronze for track, running gear and bush work.' },
  { n: '02', title: 'Forging', body: 'Closed-die forgings in alloy and spring steel for pins, shafts, hubs and suspension parts.' },
  { n: '03', title: 'Machining', body: 'CNC turning and milling to drawing, with in-process gauging against the customer specification.' },
  { n: '04', title: 'Heat treatment and test', body: 'Hardening, tempering and induction hardening, with hardness, chemistry and dimensional reports per lot.' },
]

export const process = [
  ['Enquiry', 'Tender reference or drawing, material, quantity, delivery point.'],
  ['Drawing review', 'We check grade, tolerances and inspection requirements.'],
  ['Quotation', 'Priced from current metal rates. Reviewed and signed off before it is sent.'],
  ['First article', 'Sample lot made and inspected against the drawing.'],
  ['Production', 'Lot manufacture with heat and batch traceability.'],
  ['Dispatch', 'Inspection documents, packing and delivery.'],
] as const
