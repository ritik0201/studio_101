"use client";

import { useState } from "react";
import Link from "next/link";
import studioData from "@/data/studio.json";
import { resetAllBookingData } from "@/lib/bookingStore";

export default function SiteFooter() {
  const [resetNotice, setResetNotice] = useState(false);

  const handleReset = () => {
    resetAllBookingData();
    setResetNotice(true);
    window.setTimeout(() => setResetNotice(false), 3000);
  };

  return (
    <footer className="border-t border-[#111111]/12 bg-[#EFE8DC]/55 pb-24 md:pb-10">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm space-y-2">
            <div className="flex items-center gap-2">
              <span className="font-display text-lg font-extrabold tracking-tight text-[#111111]">
                {studioData.brand.name}
              </span>
              <span className="rounded border border-[#111111]/15 bg-[#FAF7F2] px-2 py-0.5 text-[11px] font-medium text-[#5A544C]">
                {studioData.brand.handle}
              </span>
            </div>
            <p className="text-sm leading-relaxed text-[#5A544C]">
              {studioData.brand.tagline}
            </p>
            <p className="text-xs text-[#5A544C]">
              {studioData.brand.address}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:gap-12 text-sm">
            <div>
              <h2 className="font-semibold text-[#111111] mb-2.5 text-xs uppercase tracking-wider">
                Explore
              </h2>
              <ul className="space-y-2 text-[#5A544C]">
                <li>
                  <Link href="/" className="hover:text-[#111111] underline-offset-4 hover:underline">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/studio" className="hover:text-[#111111] underline-offset-4 hover:underline">
                    Studio &amp; Rates
                  </Link>
                </li>
                <li>
                  <Link href="/availability" className="hover:text-[#111111] underline-offset-4 hover:underline">
                    Availability
                  </Link>
                </li>
                <li>
                  <Link href="/book" className="hover:text-[#111111] underline-offset-4 hover:underline">
                    Book a Slot
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="font-semibold text-[#111111] mb-2.5 text-xs uppercase tracking-wider">
                Booking &amp; Social
              </h2>
              <ul className="space-y-2 text-[#5A544C]">
                <li>
                  <a
                    href={studioData.brand.instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#111111] underline-offset-4 hover:underline"
                  >
                    Instagram ({studioData.brand.handle})
                  </a>
                </li>
                <li>
                  <Link href="/confirmation" className="hover:text-[#111111] underline-offset-4 hover:underline">
                    View confirmation
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="text-left font-medium text-[#A4381E] hover:underline underline-offset-4 cursor-pointer"
                  >
                    Reset saved bookings
                  </button>
                </li>
              </ul>
              {resetNotice && (
                <p
                  role="status"
                  aria-live="polite"
                  className="mt-2 text-xs font-medium text-[#2D6A4F]"
                >
                  Saved bookings cleared. Schedule restored.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-[#111111]/10 pt-5 text-xs text-[#5A544C] sm:flex-row sm:items-center sm:justify-between">
          <p>
            Interactive booking prototype for {studioData.brand.name}. All bookings stay in your browser&apos;s localStorage.
          </p>
          <p>Unknown rates, address &amp; dimensions marked as Sample.</p>
        </div>
      </div>
    </footer>
  );
}
