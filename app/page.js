import Link from "next/link";
import Image from "next/image";
import studioData from "@/data/studio.json";

export default function HomePage() {
  const featuredSpaces = studioData.spaces.slice(0, 4);
  const heroPreviewSpaces = [
    studioData.spaces[4],
    studioData.spaces[1],
    studioData.spaces[2],
  ].filter(Boolean);

  return (
    <div>
      {/* Editorial Split Hero Section */}
      <section className="relative overflow-hidden border-b border-[#111111]/12 bg-gradient-to-b from-[#EFE8DC]/65 via-[#FAF7F2] to-[#FAF7F2]">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:py-14">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:gap-10">
            {/* Left Column: Brand Story, Headline & Primary CTAs */}
            <div className="lg:col-span-5 flex flex-col items-start">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#111111]/15 bg-[#FAF7F2] px-3.5 py-1.5 text-xs font-medium text-[#111111] shadow-[0_1px_2px_rgba(17,17,17,0.04)]">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-[#2D6A4F]"
                />
                <span>{studioData.hero.badge}</span>
              </div>

              <p className="mt-5 text-xs font-semibold uppercase tracking-[0.15em] text-[#A4381E]">
                {studioData.brand.handle} · {studioData.brand.subTagline}
              </p>

              <h1 className="font-display mt-2.5 text-4xl font-extrabold tracking-tight text-[#111111] leading-[1.02] sm:text-5xl lg:text-[3.5rem]">
                {studioData.brand.name}
              </h1>

              <p className="mt-3 text-lg font-semibold leading-snug text-[#111111]/90 sm:text-xl">
                {studioData.brand.tagline}
              </p>

              <p className="mt-3 text-sm leading-relaxed text-[#5A544C] sm:text-base">
                Curved cyclorama, lifestyle lounge, arched alcove, RGB parabolic rig, and private Vanity &amp; MUA suite — all standing and shoot-ready under one roof.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href="/availability"
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-[#111111] px-6 py-3.5 text-sm font-semibold text-[#FAF7F2] shadow-sm hover:bg-[#C4492A] transition-colors"
                >
                  <span>{studioData.hero.ctaLabel}</span>
                  <span aria-hidden="true">→</span>
                </Link>
                <Link
                  href="/studio"
                  className="inline-flex items-center justify-center rounded-md border border-[#111111]/20 bg-[#FAF7F2] px-5 py-3.5 text-sm font-semibold text-[#111111] hover:bg-[#EFE8DC] transition-colors"
                >
                  Explore studio &amp; rates
                </Link>
              </div>

              <dl className="mt-7 grid w-full grid-cols-3 gap-4 border-t border-[#111111]/12 pt-5">
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#5A544C]">
                    Floor
                  </dt>
                  <dd className="mt-0.5 text-xs font-semibold text-[#111111] sm:text-sm tabular-nums">
                    1,200 sq ft
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#5A544C]">
                    From (Sample)
                  </dt>
                  <dd className="mt-0.5 text-xs font-semibold text-[#111111] sm:text-sm tabular-nums">
                    ₹2,000 / hr
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#5A544C]">
                    Daily
                  </dt>
                  <dd className="mt-0.5 text-xs font-semibold text-[#111111] sm:text-sm tabular-nums">
                    08:00 – 22:00
                  </dd>
                </div>
              </dl>
            </div>

            {/* Right Column: Framed Main Stage + Standing Sets Reel */}
            <div className="lg:col-span-7">
              <div className="group relative overflow-hidden rounded-xl border border-[#111111]/15 bg-[#EFE8DC] shadow-[0_20px_50px_-24px_rgba(17,17,17,0.3)]">
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <Image
                    src={studioData.hero.image}
                    alt={studioData.hero.alt}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 660px"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.015]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#111111]/75 via-[#111111]/30 to-transparent"
                  />

                  <div className="absolute top-3 left-3 sm:top-4 sm:left-4 inline-flex items-center gap-1.5 rounded-md border border-[#111111]/12 bg-[#FAF7F2]/92 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#111111] backdrop-blur-sm">
                    Main Floor · Cyclorama
                  </div>

                  <div className="absolute top-3 right-3 sm:top-4 sm:right-4 rounded-md bg-[#111111]/85 px-2.5 py-1 text-[11px] font-medium text-[#FAF7F2] backdrop-blur-sm">
                    Hourly &amp; Full-Day
                  </div>

                  <div className="absolute inset-x-3 bottom-3 sm:inset-x-4 sm:bottom-4 flex items-end justify-between gap-4">
                    <div>
                      <p className="font-display text-sm font-bold text-[#FAF7F2] sm:text-base">
                        Cyclorama &amp; Gel Stage
                      </p>
                      <p className="text-xs text-[#FAF7F2]/85">
                        Overhead grid · RGB &amp; daylight ready
                      </p>
                    </div>
                    <Link
                      href="/availability"
                      className="shrink-0 rounded-md bg-[#FAF7F2] px-3 py-1.5 text-xs font-semibold text-[#111111] hover:bg-[#C4492A] hover:text-[#FAF7F2] transition-colors"
                    >
                      Book floor →
                    </Link>
                  </div>
                </div>
              </div>

              {/* 3-Up Standing Sets Preview Strip */}
              <div className="mt-3 grid grid-cols-3 gap-2.5 sm:gap-3">
                {heroPreviewSpaces.map((space) => (
                  <Link
                    key={space.id}
                    href="/studio"
                    className="group overflow-hidden rounded-lg border border-[#111111]/14 bg-[#FAF7F2] transition-colors hover:border-[#C4492A]/60"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EFE8DC]">
                      <Image
                        src={space.image}
                        alt={space.alt}
                        fill
                        sizes="(max-width: 1024px) 33vw, 210px"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="px-2.5 py-2">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A4381E]">
                        {space.tag}
                      </p>
                      <p className="mt-0.5 truncate text-xs font-semibold text-[#111111]">
                        {space.title}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Key Details Strip (Quiet typographic grid, zero boxed clones) */}
      <section className="border-b border-[#111111]/12 bg-[#FAF7F2]">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <dl className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {studioData.keyHighlights.map((item) => (
              <div
                key={item.label}
                className="border-l-2 border-[#111111]/20 pl-4"
              >
                <dt className="text-xs font-semibold uppercase tracking-wider text-[#5A544C]">
                  {item.label}
                </dt>
                <dd className="mt-1 text-sm font-semibold text-[#111111] tabular-nums">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Short Asymmetric Gallery — Studio Spaces */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A4381E]">
              Inside Studio 1O1
            </p>
            <h2 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl">
              Standing sets built for fast switches.
            </h2>
          </div>
          <Link
            href="/studio"
            className="text-sm font-semibold text-[#111111] underline underline-offset-4 hover:text-[#C4492A]"
          >
            View full gallery &amp; gear →
          </Link>
        </div>

        {/* Asymmetric editorial grid */}
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-12">
          {/* 1. Large Wide Lead Image */}
          <figure className="md:col-span-7 flex flex-col">
            <div className="relative aspect-[16/10] w-full overflow-hidden border border-[#111111]/15 bg-[#EFE8DC]">
              <Image
                src={featuredSpaces[0].image}
                alt={featuredSpaces[0].alt}
                fill
                sizes="(max-width: 768px) 100vw, 58vw"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-3 flex items-baseline justify-between gap-4">
              <div>
                <h3 className="font-display text-base font-bold text-[#111111]">
                  {featuredSpaces[0].title}
                </h3>
                <p className="mt-0.5 text-sm text-[#5A544C]">
                  {featuredSpaces[0].description}
                </p>
              </div>
              <span className="shrink-0 text-xs font-medium text-[#5A544C]">
                {featuredSpaces[0].tag}
              </span>
            </figcaption>
          </figure>

          {/* 2. Tall / Square Second Space */}
          <figure className="md:col-span-5 flex flex-col">
            <div className="relative aspect-[4/3] md:aspect-[4/3.6] w-full overflow-hidden border border-[#111111]/15 bg-[#EFE8DC]">
              <Image
                src={featuredSpaces[1].image}
                alt={featuredSpaces[1].alt}
                fill
                sizes="(max-width: 768px) 100vw, 40vw"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-3">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-display text-base font-bold text-[#111111]">
                  {featuredSpaces[1].title}
                </h3>
                <span className="text-xs font-medium text-[#5A544C]">
                  {featuredSpaces[1].tag}
                </span>
              </div>
              <p className="mt-0.5 text-sm text-[#5A544C]">
                {featuredSpaces[1].description}
              </p>
            </figcaption>
          </figure>

          {/* 3. Narrower Arch Backdrop */}
          <figure className="md:col-span-5 flex flex-col">
            <div className="relative aspect-[4/3] w-full overflow-hidden border border-[#111111]/15 bg-[#EFE8DC]">
              <Image
                src={featuredSpaces[2].image}
                alt={featuredSpaces[2].alt}
                fill
                sizes="(max-width: 768px) 100vw, 40vw"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-3">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-display text-base font-bold text-[#111111]">
                  {featuredSpaces[2].title}
                </h3>
                <span className="text-xs font-medium text-[#5A544C]">
                  {featuredSpaces[2].tag}
                </span>
              </div>
              <p className="mt-0.5 text-sm text-[#5A544C]">
                {featuredSpaces[2].description}
              </p>
            </figcaption>
          </figure>

          {/* 4. Wide Vanity & MUA Prep */}
          <figure className="md:col-span-7 flex flex-col">
            <div className="relative aspect-[16/10] w-full overflow-hidden border border-[#111111]/15 bg-[#EFE8DC]">
              <Image
                src={featuredSpaces[3].image}
                alt={featuredSpaces[3].alt}
                fill
                sizes="(max-width: 768px) 100vw, 58vw"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-3 flex items-baseline justify-between gap-4">
              <div>
                <h3 className="font-display text-base font-bold text-[#111111]">
                  {featuredSpaces[3].title}
                </h3>
                <p className="mt-0.5 text-sm text-[#5A544C]">
                  {featuredSpaces[3].description}
                </p>
              </div>
              <span className="shrink-0 text-xs font-medium text-[#5A544C]">
                {featuredSpaces[3].tag}
              </span>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Location & Direct Booking Callout */}
      <section className="border-t border-[#111111]/12 bg-[#EFE8DC]/50">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A4381E]">
              Location &amp; Hours
            </p>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl">
              {studioData.brand.city} shoot space for creators &amp; teams.
            </h2>
            <p className="text-sm leading-relaxed text-[#5A544C]">
              {studioData.brand.address} — {studioData.brand.landmark}. Open{" "}
              <span className="font-medium text-[#111111]">{studioData.brand.timings}</span>.
            </p>
            <p className="text-xs text-[#5A544C]">
              Note: Placeholder visuals and Sample address/rates shown until clean shoot photos and confirmed tariff sheet are added in <code className="rounded bg-[#FAF7F2] px-1.5 py-0.5">/data/studio.json</code>.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row md:shrink-0">
            <Link
              href="/availability"
              className="inline-flex items-center justify-center rounded-md bg-[#111111] px-6 py-3 text-sm font-semibold text-[#FAF7F2] hover:bg-[#C4492A] transition-colors"
            >
              Check availability
            </Link>
            <Link
              href="/studio"
              className="inline-flex items-center justify-center rounded-md border border-[#111111]/25 bg-[#FAF7F2] px-5 py-3 text-sm font-semibold text-[#111111] hover:bg-[#EFE8DC] transition-colors"
            >
              Rates &amp; house rules
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
