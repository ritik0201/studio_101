"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import studioData from "@/data/studio.json";
import { formatReadableDate, formatTimeRange } from "@/lib/dates";
import {
  RESET_EVENT_NAME,
  formatINR,
  getBookingByRef,
  getLatestBooking,
} from "@/lib/bookingStore";
import { downloadBookingICS } from "@/lib/ics";

function ConfirmationInner() {
  const searchParams = useSearchParams();
  const refParam = searchParams.get("ref");

  const [booking, setBooking] = useState(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const sync = () => {
      if (refParam) {
        setBooking(getBookingByRef(refParam));
      } else {
        setBooking(getLatestBooking());
      }
      setHydrated(true);
    };

    sync();
    window.addEventListener(RESET_EVENT_NAME, sync);
    return () => window.removeEventListener(RESET_EVENT_NAME, sync);
  }, [refParam]);

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <p className="text-sm text-[#5A544C]">Loading booking summary…</p>
      </div>
    );
  }

  // Empty state: opened directly with no matching booking in localStorage
  if (!booking) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <div className="border border-[#111111]/15 bg-[#EFE8DC]/45 p-8 text-center sm:p-12">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A4381E]">
            No Booking Reference Found
          </p>
          <h1 className="font-display mt-2 text-2xl font-extrabold text-[#111111] sm:text-3xl">
            No booking to display yet.
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#5A544C]">
            {refParam
              ? `We couldn't find reference "${refParam}" in this browser's booking history (it may have been cleared).`
              : "Pick an available date and consecutive time window to create a booking."}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/availability"
              className="inline-flex items-center justify-center rounded-md bg-[#111111] px-6 py-3 text-sm font-semibold text-[#FAF7F2] hover:bg-[#C4492A] transition-colors"
            >
              Check availability →
            </Link>
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-md border border-[#111111]/20 bg-[#FAF7F2] px-5 py-3 text-sm font-semibold text-[#111111] hover:bg-[#EFE8DC] transition-colors"
            >
              Return home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      {/* Booking Confirmation Notice */}
      <div
        role="status"
        className="border border-[#2D6A4F]/40 bg-[#2D6A4F]/10 px-4 py-3 text-sm text-[#111111]"
      >
        <span className="font-bold text-[#2D6A4F]">Booking Saved:</span>{" "}
        Your reservation is saved locally in your browser&apos;s localStorage with no online payment collected.
      </div>

      {/* Header & Reference */}
      <div className="mt-8 flex flex-col gap-5 border-b border-[#111111]/12 pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A4381E]">
            Booking Confirmed
          </p>
          <h1 className="font-display mt-1.5 text-3xl font-extrabold tracking-tight text-[#111111] sm:text-4xl">
            You&apos;re booked at {studioData.brand.name}.
          </h1>
          <p className="mt-2 text-sm text-[#5A544C]">
            Your selected hours now appear as <span className="font-semibold text-[#111111]">Booked</span> on the studio availability timeline, even after refreshing.
          </p>
        </div>

        <div className="shrink-0 border border-[#111111]/20 bg-[#EFE8DC] px-4 py-3">
          <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#5A544C]">
            Booking Reference
          </span>
          <span className="font-display mt-0.5 block text-xl font-extrabold text-[#111111] tabular-nums">
            {booking.ref}
          </span>
        </div>
      </div>

      {/* Summary Details */}
      <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-12">
        <section
          aria-labelledby="summary-heading"
          className="md:col-span-7 border border-[#111111]/15 bg-[#FAF7F2] p-6"
        >
          <h2 id="summary-heading" className="font-display text-lg font-bold text-[#111111]">
            Session Summary
          </h2>

          <dl className="mt-4 divide-y divide-[#111111]/10 text-sm">
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-[#5A544C]">Date</dt>
              <dd className="font-semibold text-[#111111] text-right">
                {formatReadableDate(booking.date)}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-[#5A544C]">Time Window</dt>
              <dd className="font-semibold text-[#111111] text-right tabular-nums">
                {formatTimeRange(booking.hours)} ({booking.hours.length}{" "}
                {booking.hours.length === 1 ? "hr" : "hrs"})
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-[#5A544C]">Package</dt>
              <dd className="font-medium text-[#111111] text-right">
                {booking.packageName}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-[#5A544C]">Shoot Type</dt>
              <dd className="font-medium text-[#111111] text-right">
                {booking.shootType}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-[#5A544C]">Crew / People</dt>
              <dd className="font-medium text-[#111111] text-right tabular-nums">
                {booking.people}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-[#5A544C]">Contact</dt>
              <dd className="font-medium text-[#111111] text-right">
                {booking.name} · {booking.phone}
                <span className="block text-xs text-[#5A544C]">{booking.email}</span>
              </dd>
            </div>
            {booking.addons && booking.addons.length > 0 && (
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-[#5A544C]">Add-ons</dt>
                <dd className="font-medium text-[#111111] text-right">
                  {booking.addons.map((a) => (
                    <span key={a.id} className="block">
                      {a.name} ({formatINR(a.price)})
                    </span>
                  ))}
                </dd>
              </div>
            )}
            {booking.notes && (
              <div className="py-3">
                <dt className="text-[#5A544C]">Notes</dt>
                <dd className="mt-1 text-sm text-[#111111]">{booking.notes}</dd>
              </div>
            )}
            <div className="flex items-baseline justify-between gap-4 pt-4">
              <dt className="font-bold text-[#111111]">Estimated Total (Sample)</dt>
              <dd className="font-sans text-2xl font-extrabold tracking-tight text-[#111111] tabular-nums">
                {formatINR(booking.total)}
              </dd>
            </div>
          </dl>
        </section>

        {/* Actions Column */}
        <aside className="md:col-span-5 space-y-4">
          <div className="border border-[#111111]/15 bg-[#EFE8DC]/55 p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#111111]">
              Next Steps
            </h2>
            <button
              type="button"
              onClick={() => downloadBookingICS(booking)}
              className="w-full rounded-md bg-[#111111] px-5 py-3 text-sm font-semibold text-[#FAF7F2] hover:bg-[#C4492A] transition-colors cursor-pointer"
            >
              Add to calendar (.ics)
            </button>
            <Link
              href="/availability"
              className="block w-full rounded-md border border-[#111111]/25 bg-[#FAF7F2] px-5 py-3 text-center text-sm font-semibold text-[#111111] hover:bg-[#EFE8DC] transition-colors"
            >
              View updated availability →
            </Link>
            <Link
              href="/studio"
              className="block w-full rounded-md border border-[#111111]/15 px-5 py-2.5 text-center text-xs font-semibold text-[#5A544C] hover:text-[#111111]"
            >
              Review house rules &amp; location
            </Link>
          </div>

          <div className="border border-[#111111]/12 bg-[#FAF7F2] p-5 text-xs leading-relaxed text-[#5A544C]">
            <p className="font-semibold text-[#111111]">Studio Address (Sample)</p>
            <p className="mt-1">{studioData.brand.address}</p>
            <p className="mt-1">{studioData.brand.landmark}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function ConfirmationPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
          <p className="text-sm text-[#5A544C]">Loading confirmation…</p>
        </div>
      }
    >
      <ConfirmationInner />
    </Suspense>
  );
}
