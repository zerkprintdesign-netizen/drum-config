import Link from "next/link";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col">
      {/* Nav */}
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

      {/* Hero */}
      <section className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
        <p className="text-xs tracking-[0.3em] text-gold uppercase mb-6">
          The Drum Kit Configurator
        </p>
        <h1 className="text-5xl md:text-7xl font-light text-text-primary leading-tight mb-6 max-w-3xl">
          Build your kit.<br />
          <span className="text-text-secondary">Share it with the world.</span>
        </h1>
        <p className="text-text-secondary text-lg max-w-xl mb-12 leading-relaxed">
          Browse real products from Pearl, DW, Zildjian, and more. Assemble your
          ideal setup on a visual stage plot and export a professional backline
          sheet for your venue or sound engineer.
        </p>
        <Link
          href="/builder"
          className="inline-flex items-center gap-2 bg-gold text-surface-0 px-8 py-3 text-sm font-semibold tracking-wide uppercase hover:bg-gold-light transition-colors"
        >
          Open Builder
        </Link>
      </section>

      {/* Feature strip */}
      <section className="border-t border-[#1a1a1a] grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#1a1a1a]">
        {[
          {
            title: "Real Products",
            body: "Every major brand — Pearl, DW, Tama, Yamaha, Zildjian, Sabian, and more. Sizes, finishes, and specs included.",
          },
          {
            title: "Stage Plot Canvas",
            body: "Drag and position each piece on a 2D overhead canvas. The fastest way to visualise your live setup.",
          },
          {
            title: "Backline Export",
            body: "Export a professional PDF spec sheet to send to venues and sound engineers. One click, done.",
          },
        ].map((f) => (
          <div key={f.title} className="p-10">
            <h3 className="text-gold text-xs tracking-widest uppercase mb-3">
              {f.title}
            </h3>
            <p className="text-text-secondary text-sm leading-relaxed">{f.body}</p>
          </div>
        ))}
      </section>

      <footer className="border-t border-[#1a1a1a] px-6 py-6 text-center text-xs text-text-muted">
        KitPlanner — Free to use · No account required
      </footer>
    </main>
  );
}
