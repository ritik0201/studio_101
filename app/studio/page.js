import Link from "next/link";
import studioData from "@/data/studio.json";
import StudioGalleryLightbox from "@/components/StudioGalleryLightbox";
import { formatINR } from "@/lib/bookingStore";

export const metadata = {
  title: `Studio & Rates — ${studioData.brand.name}`,
  description: `Explore Studio 1O1 spaces, equipment, amenities, hourly rates (Sample), house rules, and FAQs.`,
};

export default function StudioPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      {/* Page Header */}
      <div className="flex flex-col gap-5 border-b border-[#111111]/12 pb-8 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A4381E]">
            Studio Guide · {studioData.brand.city}
          </p>
          <h1 className="font-display mt-2 text-3xl font-extrabold tracking-tight text-[#111111] sm:text-5xl">
            Space, gear &amp; hourly rates.
          </h1>
          <p className="mt-3 text-base text-[#5A544C]">
            Click any studio frame below to inspect full details. Rates, square footage, and exact street details are marked <span className="font-semibold text-[#111111]">Sample</span> until confirmed.
          </p>
        </div>

        <Link
          href="/availability"
          className="inline-flex shrink-0 items-center justify-center rounded-md bg-[#111111] px-6 py-3 text-sm font-semibold text-[#FAF7F2] hover:bg-[#C4492A] transition-colors"
        >
          Check availability →
        </Link>
      </div>

      {/* Photo Gallery with Lightbox */}
      <section aria-labelledby="gallery-heading" className="py-10 border-b border-[#111111]/12">
        <div className="mb-6 flex items-baseline justify-between gap-4">
          <h2 id="gallery-heading" className="font-display text-2xl font-bold text-[#111111]">
            Standing Sets &amp; Lightbox
          </h2>
          <span className="text-xs text-[#5A544C]">
            {studioData.spaces.length} areas · Select to enlarge
          </span>
        </div>
        <StudioGalleryLightbox spaces={studioData.spaces} />
      </section>

      {/* Size, Specs & Amenities */}
      <section aria-labelledby="specs-heading" className="py-10 border-b border-[#111111]/12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 id="specs-heading" className="font-display text-2xl font-bold text-[#111111]">
              Studio Dimensions &amp; Prep
            </h2>
            <p className="mt-2 text-sm text-[#5A544C]">
              Everything operates under one roof in Mumbai — shoot floor, lounge set, backdrops, and dedicated prep suite.
            </p>

            <dl className="mt-6 divide-y divide-[#111111]/12 border-y border-[#111111]/12">
              <div className="flex items-center justify-between py-3 text-sm">
                <dt className="text-[#5A544C]">Floor Size</dt>
                <dd className="font-semibold text-[#111111] tabular-nums">
                  {studioData.brand.areaSqFt}
                </dd>
              </div>
              <div className="flex items-center justify-between py-3 text-sm">
                <dt className="text-[#5A544C]">Ceiling Height</dt>
                <dd className="font-semibold text-[#111111] tabular-nums">
                  {studioData.brand.ceilingHeight}
                </dd>
              </div>
              <div className="flex items-center justify-between py-3 text-sm">
                <dt className="text-[#5A544C]">Recommended Crew</dt>
                <dd className="font-semibold text-[#111111]">
                  {studioData.brand.capacity}
                </dd>
              </div>
              <div className="flex items-center justify-between py-3 text-sm">
                <dt className="text-[#5A544C]">Operating Window</dt>
                <dd className="font-semibold text-[#111111] tabular-nums">
                  {studioData.brand.timings}
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-7">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A4381E]">
              Amenities Included
            </h3>
            <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {studioData.amenities.map((amenity) => (
                <li
                  key={amenity}
                  className="flex items-start gap-2.5 border border-[#111111]/12 bg-[#EFE8DC]/45 px-4 py-3 text-sm font-medium text-[#111111]"
                >
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#2D6A4F]"
                  />
                  <span>{amenity}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Equipment List */}
      <section aria-labelledby="equipment-heading" className="py-10 border-b border-[#111111]/12">
        <h2 id="equipment-heading" className="font-display text-2xl font-bold text-[#111111]">
          Equipment &amp; Standing Props
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-3">
          {studioData.equipment.map((group) => (
            <div key={group.category} className="border-t-2 border-[#111111] pt-4">
              <h3 className="font-display text-base font-bold text-[#111111]">
                {group.category}
              </h3>
              <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#5A544C]">
                {group.items.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-2 h-1 w-3 shrink-0 bg-[#C4492A]" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Hourly Rates & Add-ons */}
      <section aria-labelledby="rates-heading" className="py-10 border-b border-[#111111]/12">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
          <h2 id="rates-heading" className="font-display text-2xl font-bold text-[#111111]">
            Hourly Rates &amp; Blocks (Sample)
          </h2>
          <span className="text-xs font-medium text-[#5A544C]">
            Consecutive hours only · No upfront payment required
          </span>
        </div>

        <div className="mt-6 divide-y divide-[#111111]/12 border border-[#111111]/15 bg-[#EFE8DC]/40">
          {studioData.rates.map((rate) => (
            <div
              key={rate.id}
              className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="max-w-xl">
                <div className="flex items-center gap-2.5">
                  <h3 className="font-display text-lg font-bold text-[#111111]">
                    {rate.name}
                  </h3>
                  <span className="border border-[#111111]/15 bg-[#FAF7F2] px-2 py-0.5 text-[11px] font-semibold text-[#5A544C]">
                    {rate.badge}
                  </span>
                </div>
                <p className="mt-1 text-sm text-[#5A544C]">{rate.summary}</p>
              </div>
              <div className="flex items-baseline gap-1 sm:text-right">
                <span className="font-sans text-2xl font-extrabold tracking-tight text-[#111111] tabular-nums">
                  {formatINR(rate.pricePerHour)}
                </span>
                <span className="text-xs font-medium text-[#5A544C]">/ hr</span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8">
          <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A4381E]">
            Optional Add-ons (Sample)
          </h3>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {studioData.addons.map((addon) => (
              <div
                key={addon.id}
                className="flex items-start justify-between gap-4 border border-[#111111]/12 bg-[#FAF7F2] p-4"
              >
                <div>
                  <p className="text-sm font-semibold text-[#111111]">{addon.name}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[#5A544C]">
                    {addon.description}
                  </p>
                </div>
                <span className="shrink-0 font-sans text-sm font-bold text-[#111111] tabular-nums">
                  +{formatINR(addon.price)}
                  {addon.pricingType === "per_hour" ? "/hr" : ""}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* House Rules & FAQs */}
      <section className="py-10 border-b border-[#111111]/12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* House Rules */}
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl font-bold text-[#111111]">
              House Rules (Sample)
            </h2>
            <ol className="mt-5 space-y-3 text-sm leading-relaxed text-[#5A544C]">
              {studioData.houseRules.map((rule, idx) => (
                <li key={rule} className="flex gap-3">
                  <span className="font-display text-xs font-bold text-[#A4381E] pt-1 tabular-nums">
                    0{idx + 1}
                  </span>
                  <span>{rule}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* FAQs */}
          <div className="lg:col-span-7">
            <h2 className="font-display text-2xl font-bold text-[#111111]">
              Frequently Asked Questions
            </h2>
            <div className="mt-5 divide-y divide-[#111111]/12 border-y border-[#111111]/12">
              {studioData.faqs.map((faq) => (
                <details key={faq.q} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-[#111111]">
                    <span>{faq.q}</span>
                    <span
                      aria-hidden="true"
                      className="text-lg leading-none text-[#5A544C] transition-transform group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#5A544C]">
                    {faq.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Map Placeholder & Location */}
      <section aria-labelledby="location-heading" className="pt-10">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-stretch">
          <div className="md:col-span-5 flex flex-col justify-between border border-[#111111]/15 bg-[#EFE8DC]/55 p-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A4381E]">
                Map &amp; Access
              </p>
              <h2 id="location-heading" className="font-display mt-2 text-2xl font-bold text-[#111111]">
                Finding {studioData.brand.name}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#5A544C]">
                {studioData.brand.address}
              </p>
              <p className="mt-1 text-sm text-[#5A544C]">
                Landmark: {studioData.brand.landmark}
              </p>
              <p className="mt-4 text-xs text-[#5A544C]">
                Sample Contact: {studioData.brand.contactPhone} · {studioData.brand.contactEmail}
              </p>
            </div>
            <div className="mt-6">
              <Link
                href="/availability"
                className="inline-flex w-full items-center justify-center rounded-md bg-[#111111] px-5 py-3 text-sm font-semibold text-[#FAF7F2] hover:bg-[#C4492A] transition-colors"
              >
                Pick date &amp; time slots →
              </Link>
            </div>
          </div>

          <div
            aria-label="Sample map placeholder for Studio 1O1 Mumbai"
            className="md:col-span-7 relative flex min-h-[240px] flex-col items-center justify-center overflow-hidden border border-[#111111]/15 bg-[#EFE8DC]/35 p-6 text-center"
          >
            {/* Quiet architectural street grid lines */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
              viewBox="0 0 600 280"
              preserveAspectRatio="none"
            >
              <line x1="0" y1="75" x2="600" y2="75" stroke="#8C857B" strokeWidth="1" />
              <line x1="0" y1="185" x2="600" y2="185" stroke="#8C857B" strokeWidth="1.5" />
              <line x1="160" y1="0" x2="160" y2="280" stroke="#8C857B" strokeWidth="1" />
              <line x1="390" y1="0" x2="390" y2="280" stroke="#8C857B" strokeWidth="1.5" />
            </svg>
            <div className="relative z-10 max-w-xs border border-[#111111]/20 bg-[#FAF7F2] px-5 py-4">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#C4492A]" aria-hidden="true" />
              <p className="font-display mt-2 text-base font-bold text-[#111111]">
                {studioData.brand.name} · {studioData.brand.city}
              </p>
              <p className="mt-1 text-xs text-[#5A544C]">
                Map Placeholder — Embed Google Maps pin once exact street address is confirmed.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
