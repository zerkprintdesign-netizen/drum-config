import Link from "next/link";

const BRANDS = [
  "DW", "Pearl", "Tama", "Yamaha", "Ludwig",
  "Gretsch", "Sonor", "Mapex", "Zildjian", "Sabian",
  "Meinl", "Paiste", "LP", "Gibraltar", "Zultan",
];

const STEPS = [
  {
    n: "01",
    title: "Browse real products",
    body: "931 pieces across 15 brands — shells, cymbals, hardware, and latin. Sizes, finishes, and specs all included.",
  },
  {
    n: "02",
    title: "Build your stage plot",
    body: "Drag each piece onto a 2D overhead canvas. Auto-layout positions everything in seconds.",
  },
  {
    n: "03",
    title: "Export your backline sheet",
    body: "One click generates a professional PDF to send to venues, FOH engineers, and backline companies.",
  },
];

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col bg-[#0a0a0a]">
      {/* ── Nav ─────────────────────────────────────────────────────────── */}
      <nav className="border-b border-[#1a1a1a] px-6 py-4 flex items-center justify-between">
        <span className="text-gold font-semibold tracking-widest text-sm uppercase">
          KitPlanner
        </span>
        <div className="flex items-center gap-4 text-sm text-text-secondary">
          <Link href="/builder" className="hover:text-text-primary transition-colors">
            Builder
          </Link>
          <span className="opacity-30">|</span>
          <Link href="/brands" className="hover:text-text-primary transition-colors">
            Brands
          </Link>
        </div>
      </nav>

      {/* ── Hero ────────────────────────────────────────────────────────── */}
      <section className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-0">
        {/* Copy */}
        <div className="flex flex-col justify-center px-8 md:px-16 py-20 lg:py-24">
          <p className="text-[10px] tracking-[0.35em] text-gold uppercase mb-8">
            The Drum Kit Configurator
          </p>
          <h1 className="text-4xl md:text-6xl font-light text-text-primary leading-[1.1] mb-6">
            Build your kit.
            <br />
            <span className="text-text-secondary">Share it with the world.</span>
          </h1>
          <p className="text-text-secondary leading-relaxed mb-10 max-w-sm">
            Browse real products from Pearl, DW, Zildjian, and more. Arrange
            your setup on a visual stage plot and export a professional backline
            sheet — free, no account required.
          </p>
          <div className="flex items-center gap-4 flex-wrap">
            <Link
              href="/builder"
              className="inline-flex items-center gap-2 bg-gold text-[#0a0a0a] px-7 py-3 text-sm font-semibold tracking-wide uppercase hover:bg-gold-light transition-colors"
            >
              Open Builder
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M2 7h10M8 3l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
            <span className="text-text-muted text-xs">
              931 products · 15 brands
            </span>
          </div>
        </div>

        {/* Stage plot illustration */}
        <div className="hidden lg:flex items-center justify-center border-l border-[#1a1a1a] bg-[#080808] p-12">
          <StagePlot />
        </div>
      </section>

      {/* ── Brand strip ─────────────────────────────────────────────────── */}
      <section className="border-t border-[#1a1a1a] py-10 px-8">
        <p className="text-center text-[10px] tracking-[0.3em] text-text-muted uppercase mb-6">
          Supported Brands
        </p>
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-3">
          {BRANDS.map((b) => (
            <span
              key={b}
              className="text-xs text-text-secondary tracking-wide hover:text-text-primary transition-colors cursor-default"
            >
              {b}
            </span>
          ))}
        </div>
      </section>

      {/* ── How it works ────────────────────────────────────────────────── */}
      <section className="border-t border-[#1a1a1a] grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#1a1a1a]">
        {STEPS.map((s) => (
          <div key={s.n} className="p-10">
            <p className="text-3xl font-light text-gold/30 mb-4 tabular-nums">{s.n}</p>
            <h3 className="text-text-primary text-sm font-medium mb-2">{s.title}</h3>
            <p className="text-text-secondary text-sm leading-relaxed">{s.body}</p>
          </div>
        ))}
      </section>

      {/* ── Footer ──────────────────────────────────────────────────────── */}
      <footer className="border-t border-[#1a1a1a] px-6 py-6 flex items-center justify-between text-xs text-text-muted">
        <span>KitPlanner</span>
        <span>Free to use · No account required</span>
      </footer>
    </main>
  );
}

// ── Stage plot SVG ───────────────────────────────────────────────────────────
function StagePlot() {
  return (
    <div className="w-full max-w-lg">
      {/* label */}
      <p className="text-[9px] tracking-[0.3em] text-text-muted uppercase text-center mb-4">
        Stage Plot — Overhead View
      </p>

      <svg
        viewBox="0 0 480 320"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full"
        aria-label="Overhead drum kit stage plot illustration"
      >
        <defs>
          <radialGradient id="bgGrad" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor="#161616" />
            <stop offset="100%" stopColor="#0a0a0a" />
          </radialGradient>
          <style>{`
            @keyframes cymbal-pulse {
              0%, 100% { opacity: 0.75; }
              50% { opacity: 1; }
            }
            .cymbal { animation: cymbal-pulse 3s ease-in-out infinite; }
            .cymbal-b { animation: cymbal-pulse 3s ease-in-out infinite 0.8s; }
            .cymbal-c { animation: cymbal-pulse 3s ease-in-out infinite 1.6s; }
          `}</style>
        </defs>

        {/* Background */}
        <rect width="480" height="320" fill="url(#bgGrad)" />
        <rect width="480" height="320" stroke="#1e1e1e" strokeWidth="1" fill="none" />

        {/* Subtle grid */}
        {[80, 160, 240, 320, 400].map((x) => (
          <line key={`vg${x}`} x1={x} y1="0" x2={x} y2="320" stroke="#ffffff" strokeWidth="0.3" strokeOpacity="0.03" />
        ))}
        {[80, 160, 240].map((y) => (
          <line key={`hg${y}`} x1="0" y1={y} x2="480" y2={y} stroke="#ffffff" strokeWidth="0.3" strokeOpacity="0.03" />
        ))}

        {/* ── Crash 1 (left) ─────────────────────── */}
        <ellipse className="cymbal" cx="112" cy="85" rx="28" ry="7.5" stroke="#c9922a" strokeWidth="1.2" />
        {/* stand */}
        <line x1="112" y1="93" x2="112" y2="112" stroke="#c9922a" strokeWidth="0.8" strokeOpacity="0.35" />

        {/* ── Hi-hat ─────────────────────────────── */}
        {/* bottom plate */}
        <ellipse className="cymbal-b" cx="80" cy="162" rx="30" ry="8" stroke="#c9922a" strokeWidth="1.5" />
        {/* top plate (slightly up, gap between) */}
        <ellipse className="cymbal-b" cx="80" cy="154" rx="30" ry="8" stroke="#c9922a" strokeWidth="1.2" strokeOpacity="0.7" />
        {/* stand */}
        <line x1="80" y1="170" x2="80" y2="195" stroke="#c9922a" strokeWidth="0.8" strokeOpacity="0.35" />

        {/* ── Rack tom 1 (10") ───────────────────── */}
        <circle cx="192" cy="142" r="23" stroke="#c9922a" strokeWidth="1.5" />
        <circle cx="192" cy="142" r="13" stroke="#c9922a" strokeWidth="0.75" strokeOpacity="0.45" />

        {/* ── Rack tom 2 (12") ───────────────────── */}
        <circle cx="270" cy="138" r="26" stroke="#c9922a" strokeWidth="1.5" />
        <circle cx="270" cy="138" r="15" stroke="#c9922a" strokeWidth="0.75" strokeOpacity="0.45" />

        {/* ── Ride cymbal ────────────────────────── */}
        <ellipse className="cymbal-c" cx="398" cy="148" rx="36" ry="9.5" stroke="#c9922a" strokeWidth="1.5" />
        {/* bell */}
        <ellipse cx="398" cy="146" rx="9" ry="4" stroke="#c9922a" strokeWidth="0.9" strokeOpacity="0.6" />
        {/* stand */}
        <line x1="398" y1="158" x2="398" y2="180" stroke="#c9922a" strokeWidth="0.8" strokeOpacity="0.35" />

        {/* ── Crash 2 (right) ────────────────────── */}
        <ellipse className="cymbal" cx="374" cy="84" rx="26" ry="7" stroke="#c9922a" strokeWidth="1.2" strokeOpacity="0.85" />
        <line x1="374" y1="91" x2="374" y2="108" stroke="#c9922a" strokeWidth="0.8" strokeOpacity="0.35" />

        {/* ── Kick drum ──────────────────────────── */}
        <circle cx="236" cy="202" r="54" stroke="#c9922a" strokeWidth="2" />
        <circle cx="236" cy="202" r="38" stroke="#c9922a" strokeWidth="0.75" strokeOpacity="0.4" />
        <circle cx="236" cy="202" r="12" stroke="#c9922a" strokeWidth="0.6" strokeOpacity="0.25" />
        {/* bass drum label */}
        <text x="236" y="230" textAnchor="middle" fill="#c9922a" fillOpacity="0.2" fontSize="7" fontFamily="monospace" letterSpacing="2">KICK</text>

        {/* ── Snare drum ─────────────────────────── */}
        <circle cx="143" cy="218" r="29" stroke="#c9922a" strokeWidth="1.5" />
        <circle cx="143" cy="218" r="17" stroke="#c9922a" strokeWidth="0.75" strokeOpacity="0.45" />
        {/* snare wires */}
        <line x1="118" y1="224" x2="168" y2="224" stroke="#c9922a" strokeWidth="0.6" strokeOpacity="0.5" />
        <line x1="118" y1="227" x2="168" y2="227" stroke="#c9922a" strokeWidth="0.6" strokeOpacity="0.5" />

        {/* ── Floor tom (16") ────────────────────── */}
        <circle cx="348" cy="212" r="35" stroke="#c9922a" strokeWidth="1.5" />
        <circle cx="348" cy="212" r="20" stroke="#c9922a" strokeWidth="0.75" strokeOpacity="0.45" />
        {/* legs */}
        <line x1="330" y1="244" x2="327" y2="256" stroke="#c9922a" strokeWidth="1" strokeOpacity="0.4" />
        <line x1="348" y1="247" x2="348" y2="259" stroke="#c9922a" strokeWidth="1" strokeOpacity="0.4" />
        <line x1="366" y1="244" x2="369" y2="256" stroke="#c9922a" strokeWidth="1" strokeOpacity="0.4" />

        {/* ── Bass drum pedal ────────────────────── */}
        <rect x="216" y="256" width="40" height="10" rx="2" stroke="#c9922a" strokeWidth="0.8" strokeOpacity="0.3" />

        {/* ── Drummer position ───────────────────── */}
        <circle cx="236" cy="293" r="14" stroke="#2a2a2a" strokeWidth="1" strokeDasharray="3 3" />
        <text x="236" y="297" textAnchor="middle" fill="#2a2a2a" fontSize="6" fontFamily="monospace">▲</text>
      </svg>
    </div>
  );
}
