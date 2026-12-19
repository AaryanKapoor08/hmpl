# HMPL website

Public site for Hastinapur Metals Pvt. Ltd. Vite + React + TypeScript + Tailwind v4 + shadcn/ui, no backend yet.

```
npm install
npm run dev        # http://localhost:5173
npm run build
```

## Where things live

- Hero - real footage of a T-90A on the range (`public/media/hero-t90.*`, an 8.6 s
  loop cut from a Russian MoD clip, CC BY 4.0). `Hero.tsx` knocks the headline about
  on each shot. Cut points: driving at camera 0-2.6 s, turret traverse, shots at 5.3 s
  and 7.47 s. Phones get `hero-t90-720.mp4` (1.6 MB), wider screens `hero-t90.mp4`.
- `LoopVideo.tsx` - every background film goes through this. It plays only while on
  screen, loads only when near, resumes after the app comes back, waits for a touch if
  autoplay is refused (iOS Low Power Mode), unsticks a frozen decoder, and has a pause
  button. Films are H.264 MP4 with keyframes every second and no audio track.
- `TankTech.tsx` - "The T-90 up close": a side photo of a T-90M marked up like a works
  drawing, with numbered points for the gun, autoloader, armour, sights, engine and the
  running gear we make. It steps through on its own until someone picks a point.
- `src/cinematic/` - synthesised gun sound (off by default).
- `src/components/site/` - page sections. `ShatterText.tsx` is the headline that
  shakes apart when the tank fires.
- `src/components/ui/` - shadcn/ui components, plus Aceternity UI's file upload,
  and draggable cards, restyled to the site palette.
- `src/data/content.ts` - all copy, platforms and the product catalogue. Items marked
  PLACEHOLDER need the real details.
- `src/components/Enquiry.tsx` - enquiry form. For now it stores submissions in
  `localStorage` under `hmpl.enquiries`; the backend and agent will replace that.
- `public/media/` - photos and footage from Wikimedia Commons. Licences and authors are
  in `credits.json` and shown in the site footer.

## Review helpers (dev)

- With the OS set to reduce motion, the hero shows a still frame and the T-90 points stop
  stepping on their own.
- `?motion` (dev only) plays everything anyway.
