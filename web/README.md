# HMPL website

Public site for Hastinapur Metals Pvt. Ltd. Vite + React + TypeScript + Tailwind v4 + shadcn/ui, no backend yet.

```
npm install
npm run dev        # http://localhost:5173
npm run build
```

## Where things live

- `src/cinematic/` - the hero "video". It is not a video file: one T-90 photograph,
  graded and slowly drifting, with the gun firing every few seconds (muzzle jet, blast
  cloud, ground dust, recoil, shake, tracer) drawn on a canvas (`t90.ts`, effects in
  `particles.ts`, synthesised sound in `sound.ts`, off by default).
- `src/components/site/` - page sections. `Blast.tsx` sets off a small charge on every
  click; `ShatterText.tsx` is the headline that gets blown apart.
- `src/components/ui/` - shadcn/ui components, plus Aceternity UI's file upload,
  draggable cards and split-flap board, restyled to the site palette.
- `src/data/content.ts` - all copy, platforms and the product catalogue. Items marked
  PLACEHOLDER need the real details.
- `src/components/Enquiry.tsx` - enquiry form. For now it stores submissions in
  `localStorage` under `hmpl.enquiries`; the backend and agent will replace that.
- `public/media/` - photos and footage from Wikimedia Commons. Licences and authors are
  in `credits.json` and shown in the site footer.

## Review helpers (dev)

- `?t=2.45` freezes the hero scene at that second (the first shot is at 2.4 s).
- `?motion` plays the cinematic even when the OS asks for reduced motion.
