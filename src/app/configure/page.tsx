import Link from "next/link";

const CONFIGURATORS = [
  {
    brand: "Yamaha",
    slug: "yamaha",
    desc: "Recording Custom, PHX, Tour Custom, Stage Custom and more.",
    available: true,
    country: "Japan",
  },
  { brand: "DW",     slug: "dw",     desc: "Design, Performance, Collector's Series.", available: false, country: "USA" },
  { brand: "Pearl",  slug: "pearl",  desc: "Masters, Reference, Session Studio.", available: false, country: "USA" },
  { brand: "Sonor",  slug: "sonor",  desc: "SQ2, SQ1, Vintage, Prolite.", available: false, country: "Germany" },
  { brand: "Tama",   slug: "tama",   desc: "Starclassic, STAR, Club-JAM.", available: false, country: "Japan" },
  { brand: "Ludwig", slug: "ludwig", desc: "Legacy, Classic Maple, Breakbeats.", available: false, country: "USA" },
];

export default function ConfigurePage() {
  return (
    <main className="min-h-screen bg-surface-0 flex flex-col">
      <nav className="border-b px-6 py-4 flex items-center justify-between">
        <Link href="/" className="text-gold text-xs tracking-widest uppercase font-semibold">
          KitPlanner
        </Link>
        <Link href="/builder" className="text-xs text-text-muted hover:text-gold transition-colors">
          Stage Builder →
        </Link>
      </nav>

      <div className="flex-1 px-8 py-16 max-w-5xl mx-auto w-full">
        <p className="text-[9px] tracking-[0.4em] uppercase text-gold mb-4">
          3D Configurators
        </p>
        <h1 className="text-3xl font-light text-text-primary mb-2">
          Design your dream kit.
        </h1>
        <p className="text-text-secondary mb-12 max-w-md">
          Choose a brand to open the 3D configurator. Pick your series, finish, and hardware
          colour — then send it straight to the stage builder.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CONFIGURATORS.map((c) => (
            c.available ? (
              <Link
                key={c.slug}
                href={`/configure/${c.slug}`}
                className="group border border-[#1e1e1e] bg-surface-1 p-6 hover:border-gold transition-all duration-200"
              >
                <div className="flex items-start justify-between mb-3">
                  <h2 className="text-text-primary font-semibold group-hover:text-gold transition-colors">
                    {c.brand}
                  </h2>
                  <span className="text-[9px] text-text-muted">{c.country}</span>
                </div>
                <p className="text-xs text-text-secondary leading-relaxed">{c.desc}</p>
                <p className="text-[9px] text-gold uppercase tracking-widest mt-4">
                  Open Configurator →
                </p>
              </Link>
            ) : (
              <div
                key={c.slug}
                className="border border-[#1a1a1a] bg-surface-1/50 p-6 opacity-50 cursor-not-allowed"
              >
                <div className="flex items-start justify-between mb-3">
                  <h2 className="text-text-secondary font-semibold">{c.brand}</h2>
                  <span className="text-[9px] text-text-muted">{c.country}</span>
                </div>
                <p className="text-xs text-text-muted leading-relaxed">{c.desc}</p>
                <p className="text-[9px] text-text-muted uppercase tracking-widest mt-4">
                  Coming soon
                </p>
              </div>
            )
          ))}
        </div>
      </div>

      <footer className="border-t px-6 py-4 text-xs text-text-muted flex justify-between">
        <span>KitPlanner</span>
        <span>Free to use · No account required</span>
      </footer>
    </main>
  );
}
