import { useEffect, useRef, useState } from "react";
import { sfx } from "@/cinematic/sound";
import { blastAt } from "./Blast";
import { SectionHead, Wrap } from "./Sections";
import { cn } from "@/lib/utils";

/*
 * Inside the T-90: a side photo of a T-90M (Russian MoD footage, CC BY 4.0). A round
 * hits the glacis, the hull turns to an X-ray from the point of impact, and the
 * modules and the spall cone are drawn over it, the way a hit camera in a tank game
 * shows it. The running gear we make is picked out and listed.
 *
 * Everything is in the photo's own pixel space: 1440 x 520.
 */

const W = 1440;
const H = 520;
const HIT = { x: 1112, y: 338 };

type Mod = {
  id: string;
  label: string;
  kind: "crew" | "ammo" | "fuel" | "engine" | "gun";
  d: string;
  hit?: boolean;
};

// Rough internal layout, front on the right.
const MODULES: Mod[] = [
  {
    id: "driver",
    label: "Driver",
    kind: "crew",
    d: "M992 302h56v62h-56z",
    hit: true,
  },
  {
    id: "fuel",
    label: "Front fuel tanks",
    kind: "fuel",
    d: "M1052 300h40l14 30v34h-54z",
    hit: true,
  },
  { id: "gunner", label: "Gunner", kind: "crew", d: "M612 214h52v74h-52z" },
  {
    id: "commander",
    label: "Commander",
    kind: "crew",
    d: "M520 204h52v84h-52z",
  },
  {
    id: "carousel",
    label: "Autoloader carousel",
    kind: "ammo",
    d: "M520 372h330v34H520z",
    hit: true,
  },
  { id: "breech", label: "Gun breech", kind: "gun", d: "M664 226h150v28H664z" },
  {
    id: "engine",
    label: "V-92 engine",
    kind: "engine",
    d: "M176 300h196v92H176z",
  },
  {
    id: "trans",
    label: "Transmission",
    kind: "engine",
    d: "M64 312h106v80H64z",
  },
];

const KIND: Record<Mod["kind"], string> = {
  crew: "#e6c46a",
  ammo: "#e2682a",
  fuel: "#b98a3a",
  engine: "#9aa08c",
  gun: "#c9c4b0",
};

/** Parts we make, with where they sit in the photo. */
const OURS = [
  {
    id: "wheels",
    label: "Road wheel hubs",
    shape: [456, 564, 672, 780, 888, 984]
      .map((x) => `M${x - 47} 445a47 47 0 1 0 94 0a47 47 0 1 0 -94 0`)
      .join(""),
  },
  { id: "torsion", label: "Torsion bars", shape: "M440 424h560v7H440z" },
  {
    id: "track",
    label: "Track links and pins",
    shape: "M330 493H1062M392 350H1096",
  },
  {
    id: "sprocket",
    label: "Drive sprocket rings",
    shape: "M318 392a46 46 0 1 0 92 0a46 46 0 1 0 -92 0",
  },
  {
    id: "idler",
    label: "Idler wheels",
    shape: "M1062 372a36 36 0 1 0 72 0a36 36 0 1 0 -72 0",
  },
];

// spall cone: fragments thrown forward of the hole, through the crew space
const SPALL = Array.from({ length: 18 }, (_, i) => {
  const a = Math.PI + (i / 17 - 0.5) * 0.6 + Math.sin(i * 7.3) * 0.04;
  const len = 220 + ((i * 53) % 200);
  return {
    x2: HIT.x - 40 + Math.cos(a) * len,
    y2: HIT.y + Math.sin(a) * len,
    delay: 0.02 * (i % 7),
  };
});

type Phase = "idle" | "flight" | "hit" | "open";

export function XRay() {
  const stage = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [focus, setFocus] = useState<string | null>(null);
  const timers = useRef<number[]>([]);

  const run = () => {
    timers.current.forEach(clearTimeout);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPhase("open");
      return;
    }
    setPhase("idle");
    const at = (ms: number, f: () => void) =>
      timers.current.push(window.setTimeout(f, ms));
    at(30, () => {
      setPhase("flight");
      sfx.fire();
    });
    at(430, () => {
      setPhase("hit");
      sfx.impact(1);
      const r = stage.current?.getBoundingClientRect();
      if (r)
        blastAt(
          r.left + (HIT.x / W) * r.width,
          r.top + (HIT.y / H) * r.height,
          1.3,
        );
    });
    at(1500, () => setPhase("open"));
  };

  // fire once when the section comes into view
  useEffect(() => {
    const el = stage.current!;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          run();
          io.disconnect();
        }
      },
      { threshold: 0.55 },
    );
    io.observe(el);
    const t = timers.current;
    return () => {
      io.disconnect();
      t.forEach(clearTimeout);
    };
  }, []);

  const xray = phase === "hit" || phase === "open";
  const open = phase === "open";

  return (
    <section
      id="xray"
      className="relative overflow-hidden border-y border-border bg-[#070806] py-28 md:py-36"
    >
      <Wrap>
        <SectionHead
          num="02"
          kicker="Inside the T-90"
          title={
            <>
              What a hit
              <br />
              does inside
            </>
          }
        >
          <p>
            A long-rod round strikes the front of the hull. The armour stops
            most of it; what gets through throws a cone of spall across the crew
            compartment. Underneath it all is the running gear that carries 46
            tonnes over open ground. That is the part we make.
          </p>
        </SectionHead>
      </Wrap>

      <div className="mx-auto grid max-w-[1400px] gap-10 px-6 md:px-10">
        <div
          ref={stage}
          className="relative isolate aspect-[1440/520] w-full select-none"
          data-no-blast
        >
          {/* photo, darkened once the X-ray is on */}
          <img
            src="/media/xray-t90m.jpg"
            alt="T-90M tank seen from the side"
            className={cn(
              "absolute inset-0 size-full transition-[filter,opacity] duration-700",
              xray ? "opacity-25 brightness-50 grayscale" : "opacity-100",
            )}
          />
          {/* X-ray: opens as a circle from the point of impact */}
          <img
            src="/media/xray-t90m-ghost.webp"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 size-full opacity-85 transition-[clip-path] duration-[1100ms] ease-[cubic-bezier(.2,.7,.2,1)]"
            style={{
              clipPath: `circle(${xray ? 120 : 0}% at ${(HIT.x / W) * 100}% ${(HIT.y / H) * 100}%)`,
            }}
          />

          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="absolute inset-0 size-full overflow-visible"
            aria-hidden="true"
          >
            {/* modules */}
            <g
              className={cn(
                "transition-opacity duration-500",
                open ? "opacity-100" : "opacity-0",
              )}
            >
              {MODULES.map((m) => (
                <g key={m.id}>
                  <path
                    d={m.d}
                    fill={m.hit ? "#b4442c" : KIND[m.kind]}
                    fillOpacity={m.hit ? 0.55 : 0.28}
                    stroke={m.hit ? "#ff6a3a" : KIND[m.kind]}
                    strokeWidth="2"
                  />
                </g>
              ))}
            </g>

            {/* parts we make */}
            <g
              className={cn(
                "transition-opacity duration-500",
                open ? "opacity-100" : "opacity-0",
              )}
            >
              {OURS.map((o) => (
                <path
                  key={o.id}
                  d={o.shape}
                  fill={focus === o.id ? "#c2d66a" : "none"}
                  fillOpacity={0.35}
                  stroke="#c2d66a"
                  strokeWidth={focus === o.id ? 4 : 2}
                  strokeOpacity={focus && focus !== o.id ? 0.25 : 0.95}
                  className="transition-all duration-200"
                />
              ))}
            </g>

            {/* the round */}
            <line
              x1={W + 40}
              y1={HIT.y - 6}
              x2={W + 160}
              y2={HIT.y - 6}
              stroke="#fff4d0"
              strokeWidth="4"
              strokeLinecap="round"
              style={{
                transform:
                  phase === "flight" || phase === "hit" || phase === "open"
                    ? `translateX(${HIT.x - W - 40}px)`
                    : "none",
                transition:
                  phase === "flight"
                    ? "transform .4s cubic-bezier(.5,0,1,1)"
                    : "none",
                opacity: phase === "flight" ? 1 : 0,
              }}
            />
            <line
              x1={W + 40}
              y1={HIT.y - 6}
              x2={W + 460}
              y2={HIT.y - 6}
              stroke="#fff4d0"
              strokeOpacity=".25"
              strokeWidth="1.5"
              style={{
                opacity: phase === "flight" ? 1 : 0,
                transition: "opacity .3s",
              }}
            />

            {/* penetration channel and spall */}
            <g
              className={cn(
                "transition-opacity duration-300",
                xray ? "opacity-100" : "opacity-0",
              )}
            >
              <line
                x1={HIT.x}
                y1={HIT.y}
                x2={HIT.x - 70}
                y2={HIT.y + 2}
                stroke="#ffcf7a"
                strokeWidth="5"
                strokeLinecap="round"
              />
              {SPALL.map((s, i) => (
                <line
                  key={i}
                  x1={HIT.x - 60}
                  y1={HIT.y}
                  x2={s.x2}
                  y2={s.y2}
                  stroke={i % 3 ? "#ffb15a" : "#ffe2a0"}
                  strokeWidth={i % 4 ? 1.4 : 2.2}
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray="1"
                  strokeDashoffset={xray ? 0 : 1}
                  style={{
                    transition: `stroke-dashoffset .5s cubic-bezier(.1,.8,.2,1) ${0.15 + s.delay}s`,
                  }}
                />
              ))}
              <circle cx={HIT.x} cy={HIT.y} r="9" fill="#fff4d0" />
            </g>

            {/* labels for the modules that were hit */}
            <g
              className={cn(
                "transition-opacity duration-500 delay-300",
                open ? "opacity-100" : "opacity-0",
              )}
              fontFamily="Archivo Variable, sans-serif"
              fontSize="22"
              fontWeight="600"
            >
              {[
                { t: "Driver", x: 1020, y: 290, lx: 1020, ly: 236 },
                { t: "Fuel tanks", x: 1080, y: 300, lx: 1170, ly: 262 },
                { t: "Autoloader", x: 600, y: 372, lx: 470, ly: 356 },
              ].map((l) => (
                <g key={l.t}>
                  <line
                    x1={l.x}
                    y1={l.y}
                    x2={l.lx}
                    y2={l.ly + 6}
                    stroke="#e6e0cc"
                    strokeOpacity=".6"
                  />
                  <text x={l.lx} y={l.ly} fill="#e6e0cc" textAnchor="middle">
                    {l.t}
                  </text>
                </g>
              ))}
            </g>
          </svg>
        </div>

        <aside className="grid gap-10 text-[15px] text-bone/75 md:grid-cols-[1fr_1.3fr_1fr]">
          <div>
            <ul className="grid gap-y-2 text-sm">
              {[
                ["#b4442c", "Hit"],
                [KIND.crew, "Crew"],
                [KIND.ammo, "Ammunition"],
                [KIND.fuel, "Fuel"],
                [KIND.engine, "Engine and transmission"],
              ].map(([c, l]) => (
                <li key={l} className="flex items-center gap-3">
                  <span
                    className="size-3 border"
                    style={{ background: `${c}66`, borderColor: c }}
                  />
                  {l}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="flex items-center gap-3 font-semibold text-bone">
              <span className="size-3 border-2 border-radium" />
              Made at Hastinapur
            </h3>
            <ul className="mt-3 border-t border-border">
              {OURS.map((o) => (
                <li key={o.id}>
                  <button
                    data-no-blast
                    onMouseEnter={() => setFocus(o.id)}
                    onMouseLeave={() => setFocus(null)}
                    onFocus={() => setFocus(o.id)}
                    onBlur={() => setFocus(null)}
                    className={cn(
                      "w-full border-b border-border py-2.5 text-left transition-colors",
                      focus === o.id ? "text-radium" : "hover:text-bone",
                    )}
                  >
                    {o.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <button
              data-no-blast
              onClick={run}
              className="w-full border border-bone/30 px-4 py-3 font-semibold text-bone transition-colors hover:bg-bone hover:text-ink"
            >
              Fire again
            </button>
            <p className="mt-4 text-xs leading-relaxed text-steel">
              Internal layout simplified for illustration. Photo: T-90M, Russian
              Ministry of Defence, CC BY 4.0.
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
