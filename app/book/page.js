"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import studioData from "@/data/studio.json";
import MobileStickyBar from "@/components/MobileStickyBar";
import {
  formatReadableDate,
  formatShortDate,
  formatTimeRange,
  formatTimeRangeCompact,
  getTodayISO,
  isPastDate,
} from "@/lib/dates";
import {
  RESET_EVENT_NAME,
  areConsecutiveHours,
  areHoursAvailable,
  calculateBookingPrice,
  clearDraftSelection,
  createBookingReference,
  formatINR,
  loadDraftSelection,
  loadSavedBookings,
  saveConfirmedBooking,
  saveDraftSelection,
  validateIndianPhone,
} from "@/lib/bookingStore";

function BookPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [todayIso, setTodayIso] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedHours, setSelectedHours] = useState([]);
  const [packageId, setPackageId] = useState("standard-hourly");
  const [addonIds, setAddonIds] = useState([]);
  const [savedBookings, setSavedBookings] = useState([]);
  const [hydrated, setHydrated] = useState(false);

  // Form fields
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [shootType, setShootType] = useState(studioData.shootTypes[0]);
  const [people, setPeople] = useState("3");
  const [notes, setNotes] = useState("");

  // Validation & conflict state
  const [errors, setErrors] = useState({});
  const [slotConflictError, setSlotConflictError] = useState("");

  useEffect(() => {
    const hydrate = () => {
      const today = getTodayISO();
      const bookings = loadSavedBookings();
      const draft = loadDraftSelection();

      setTodayIso(today);
      setSavedBookings(bookings);

      const paramDate = searchParams.get("date");
      const paramHoursRaw = searchParams.get("hours");

      let resolvedDate = "";
      let resolvedHours = [];

      if (paramDate && paramHoursRaw) {
        resolvedDate = paramDate;
        resolvedHours = paramHoursRaw
          .split(",")
          .map((x) => Number(x.trim()))
          .filter((n) => !Number.isNaN(n))
          .sort((a, b) => a - b);
      } else if (draft?.date && Array.isArray(draft.hours) && draft.hours.length > 0) {
        resolvedDate = draft.date;
        resolvedHours = [...draft.hours].map(Number).sort((a, b) => a - b);
      }

      if (
        resolvedDate &&
        !isPastDate(resolvedDate, today) &&
        resolvedHours.length > 0 &&
        areConsecutiveHours(resolvedHours)
      ) {
        setSelectedDate(resolvedDate);
        setSelectedHours(resolvedHours);
        const defaultTier =
          resolvedHours.length >= 8
            ? "full-day"
            : resolvedHours.length >= 4
              ? "half-day"
              : "standard-hourly";
        setPackageId(draft?.packageId || defaultTier);
        setAddonIds(Array.isArray(draft?.addonIds) ? draft.addonIds : []);
      } else {
        setSelectedDate("");
        setSelectedHours([]);
      }

      setHydrated(true);
    };

    hydrate();
    window.addEventListener(RESET_EVENT_NAME, hydrate);
    return () => window.removeEventListener(RESET_EVENT_NAME, hydrate);
  }, [searchParams]);

  const slotIsStillAvailable = useMemo(() => {
    if (!hydrated || !selectedDate || selectedHours.length === 0) return false;
    return areHoursAvailable(selectedDate, selectedHours, savedBookings, todayIso);
  }, [hydrated, selectedDate, selectedHours, savedBookings, todayIso]);

  const pricing = useMemo(
    () =>
      calculateBookingPrice({
        hoursCount: selectedHours.length,
        packageId,
        addonIds,
      }),
    [selectedHours.length, packageId, addonIds]
  );

  const toggleAddon = (id) => {
    setAddonIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      saveDraftSelection({
        date: selectedDate,
        hours: selectedHours,
        packageId,
        addonIds: next,
      });
      return next;
    });
  };

  const handlePackageSelect = (id) => {
    setPackageId(id);
    saveDraftSelection({
      date: selectedDate,
      hours: selectedHours,
      packageId: id,
      addonIds,
    });
  };

  const validateAll = () => {
    const nextErrors = {};

    if (!name.trim() || name.trim().length < 2) {
      nextErrors.name = "Enter your full name (at least 2 characters).";
    }

    const phoneResult = validateIndianPhone(phone);
    if (!phoneResult.valid) {
      nextErrors.phone = phoneResult.error;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }

    const peopleNum = Number(people);
    if (!Number.isInteger(peopleNum) || peopleNum < 1 || peopleNum > 20) {
      nextErrors.people = "Enter a crew/group size between 1 and 20.";
    }

    setErrors(nextErrors);
    return {
      isValid: Object.keys(nextErrors).length === 0,
      normalizedPhone: phoneResult.normalized || phone.trim(),
      peopleCount: peopleNum,
    };
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSlotConflictError("");

    const latestBookings = loadSavedBookings();
    setSavedBookings(latestBookings);

    if (!areHoursAvailable(selectedDate, selectedHours, latestBookings, getTodayISO())) {
      setSlotConflictError(
        "These studio hours are no longer available. Please pick another time slot."
      );
      return;
    }

    const { isValid, normalizedPhone, peopleCount } = validateAll();
    if (!isValid) return;

    const ref = createBookingReference();
    const bookingRecord = {
      ref,
      date: selectedDate,
      hours: selectedHours,
      packageId: pricing.rateTier.id,
      packageName: pricing.rateTier.name,
      ratePerHour: pricing.rateTier.pricePerHour,
      addonIds,
      addons: pricing.selectedAddons.map((a) => ({
        id: a.id,
        name: a.name,
        price: a.pricingType === "per_hour" ? a.price * selectedHours.length : a.price,
      })),
      name: name.trim(),
      phone: normalizedPhone,
      email: email.trim(),
      shootType,
      people: peopleCount,
      notes: notes.trim(),
      studioSubtotal: pricing.studioSubtotal,
      addonsTotal: pricing.addonsTotal,
      total: pricing.total,
      createdAt: new Date().toISOString(),
    };

    saveConfirmedBooking(bookingRecord);
    clearDraftSelection();
    router.push(`/confirmation?ref=${encodeURIComponent(ref)}`);
  };

  // Loading state before client hydration
  if (!hydrated) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <p className="text-sm text-[#5A544C]">Loading booking details…</p>
      </div>
    );
  }

  // Empty state: direct /book visit with no selected slot
  if (!selectedDate || selectedHours.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <div className="border border-[#111111]/15 bg-[#EFE8DC]/45 p-8 text-center sm:p-12">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A4381E]">
            No Slot Selected
          </p>
          <h1 className="font-display mt-2 text-2xl font-extrabold text-[#111111] sm:text-3xl">
            Pick your shoot date and hours first.
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#5A544C]">
            Choose consecutive hours on our availability timeline to unlock packages, add-ons, and live pricing.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/availability"
              className="inline-flex items-center justify-center rounded-md bg-[#111111] px-6 py-3 text-sm font-semibold text-[#FAF7F2] hover:bg-[#C4492A] transition-colors"
            >
              Check availability →
            </Link>
            <Link
              href="/studio"
              className="inline-flex items-center justify-center rounded-md border border-[#111111]/20 bg-[#FAF7F2] px-5 py-3 text-sm font-semibold text-[#111111] hover:bg-[#EFE8DC] transition-colors"
            >
              View studio &amp; rates
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 pb-28 sm:px-6 sm:py-12 md:pb-16">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-[#111111]/12 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A4381E]">
            Step 2 of 2 · Studio Reservation
          </p>
          <h1 className="font-display mt-1.5 text-3xl font-extrabold tracking-tight text-[#111111] sm:text-4xl">
            Complete your booking
          </h1>
        </div>
        <Link
          href="/availability"
          className="text-sm font-semibold text-[#111111] underline underline-offset-4 hover:text-[#C4492A]"
        >
          ← Change date or hours
        </Link>
      </div>

      {/* Conflict Guard Banner */}
      {(!slotIsStillAvailable || slotConflictError) && (
        <div
          role="alert"
          className="mt-6 border border-[#C4492A] bg-[#C4492A]/10 p-4 text-sm text-[#111111]"
        >
          <p className="font-semibold text-[#A4381E]">
            {slotConflictError ||
              "One or more of your selected hours have already been booked."}
          </p>
          <p className="mt-1 text-xs text-[#5A544C]">
            Please select a different open block on the availability schedule.
          </p>
          <Link
            href="/availability"
            className="mt-3 inline-block rounded bg-[#111111] px-4 py-2 text-xs font-semibold text-[#FAF7F2] hover:bg-[#C4492A]"
          >
            Choose open hours →
          </Link>
        </div>
      )}

      <form id="booking-form" onSubmit={handleSubmit} noValidate>
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left: Form & Options */}
          <div className="lg:col-span-7 space-y-8">
            {/* Selected Slot Recap */}
            <section className="border border-[#111111]/15 bg-[#EFE8DC]/50 p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#5A544C]">
                    Selected Date &amp; Time
                  </p>
                  <p className="font-display mt-1 text-lg font-bold text-[#111111]">
                    {formatReadableDate(selectedDate)} ·{" "}
                    <span className="tabular-nums">{formatTimeRange(selectedHours)}</span>
                  </p>
                </div>
                <span className="border border-[#2D6A4F]/30 bg-[#2D6A4F]/10 px-2.5 py-1 text-xs font-semibold text-[#2D6A4F] tabular-nums">
                  {selectedHours.length}{" "}
                  {selectedHours.length === 1 ? "consecutive hr" : "consecutive hrs"}
                </span>
              </div>
            </section>

            {/* Package / Rate Tier */}
            <section aria-labelledby="package-heading">
              <h2 id="package-heading" className="font-display text-xl font-bold text-[#111111]">
                1. Package Rate (Sample)
              </h2>
              <p className="mt-1 text-xs text-[#5A544C]">
                Longer consecutive blocks automatically unlock lower hourly rates.
              </p>

              <div className="mt-4 space-y-2.5">
                {studioData.rates.map((rate) => {
                  const eligible = selectedHours.length >= rate.minHours;
                  const active = pricing.rateTier.id === rate.id;
                  return (
                    <label
                      key={rate.id}
                      className={`flex items-start justify-between gap-4 border p-4 transition-colors ${
                        !eligible
                          ? "cursor-not-allowed border-[#111111]/10 bg-[#EFE8DC]/30 opacity-60"
                          : active
                            ? "cursor-pointer border-[#111111] bg-[#EFE8DC]"
                            : "cursor-pointer border-[#111111]/15 bg-[#FAF7F2] hover:bg-[#EFE8DC]/45"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="radio"
                          name="packageId"
                          value={rate.id}
                          disabled={!eligible}
                          checked={active}
                          onChange={() => handlePackageSelect(rate.id)}
                          className="mt-1 h-4 w-4 accent-[#C4492A]"
                        />
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-[#111111]">
                              {rate.name}
                            </span>
                            {!eligible && (
                              <span className="text-[11px] font-medium text-[#A4381E]">
                                Requires {rate.minHours}+ hrs
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-[#5A544C]">{rate.summary}</p>
                        </div>
                      </div>
                      <span className="shrink-0 font-sans text-base font-bold text-[#111111] tabular-nums">
                        {formatINR(rate.pricePerHour)}/hr
                      </span>
                    </label>
                  );
                })}
              </div>
            </section>

            {/* Optional Add-ons */}
            <section aria-labelledby="addons-heading">
              <h2 id="addons-heading" className="font-display text-xl font-bold text-[#111111]">
                2. Optional Add-ons (Sample)
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {studioData.addons.map((addon) => {
                  const checked = addonIds.includes(addon.id);
                  return (
                    <label
                      key={addon.id}
                      className={`flex cursor-pointer items-start justify-between gap-3 border p-4 transition-colors ${
                        checked
                          ? "border-[#111111] bg-[#EFE8DC]"
                          : "border-[#111111]/15 bg-[#FAF7F2] hover:bg-[#EFE8DC]/45"
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAddon(addon.id)}
                          className="mt-1 h-4 w-4 accent-[#C4492A]"
                        />
                        <div>
                          <span className="block text-sm font-semibold text-[#111111]">
                            {addon.name}
                          </span>
                          <span className="mt-1 block text-xs leading-relaxed text-[#5A544C]">
                            {addon.description}
                          </span>
                        </div>
                      </div>
                      <span className="shrink-0 text-xs font-bold text-[#111111] tabular-nums">
                        +{formatINR(addon.price)}
                        {addon.pricingType === "per_hour" ? "/hr" : ""}
                      </span>
                    </label>
                  );
                })}
              </div>
            </section>

            {/* Client Details */}
            <section aria-labelledby="details-heading">
              <h2 id="details-heading" className="font-display text-xl font-bold text-[#111111]">
                3. Your Details
              </h2>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Full Name */}
                <div className="sm:col-span-2">
                  <label htmlFor="client-name" className="block text-xs font-semibold uppercase tracking-wider text-[#111111]">
                    Full Name <span className="text-[#A4381E]">*</span>
                  </label>
                  <input
                    id="client-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) setErrors((prev) => ({ ...prev, name: "" }));
                    }}
                    placeholder="e.g. Ananya Sharma"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "error-name" : undefined}
                    className="mt-1.5 w-full border border-[#111111]/25 bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-[#8C857B]"
                  />
                  {errors.name && (
                    <p id="error-name" role="alert" className="mt-1 text-xs font-medium text-[#A4381E]">
                      {errors.name}
                    </p>
                  )}
                </div>

                {/* Indian Mobile */}
                <div>
                  <label htmlFor="client-phone" className="block text-xs font-semibold uppercase tracking-wider text-[#111111]">
                    Mobile Number (India) <span className="text-[#A4381E]">*</span>
                  </label>
                  <input
                    id="client-phone"
                    type="tel"
                    inputMode="tel"
                    required
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (errors.phone) setErrors((prev) => ({ ...prev, phone: "" }));
                    }}
                    placeholder="+91 98765 43210 or 9876543210"
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? "error-phone" : "hint-phone"}
                    className="mt-1.5 w-full border border-[#111111]/25 bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-[#8C857B] tabular-nums"
                  />
                  <p id="hint-phone" className="mt-1 text-[11px] text-[#5A544C]">
                    10-digit Indian mobile, with or without +91
                  </p>
                  {errors.phone && (
                    <p id="error-phone" role="alert" className="mt-1 text-xs font-medium text-[#A4381E]">
                      {errors.phone}
                    </p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label htmlFor="client-email" className="block text-xs font-semibold uppercase tracking-wider text-[#111111]">
                    Email <span className="text-[#A4381E]">*</span>
                  </label>
                  <input
                    id="client-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((prev) => ({ ...prev, email: "" }));
                    }}
                    placeholder="you@example.com"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? "error-email" : undefined}
                    className="mt-1.5 w-full border border-[#111111]/25 bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-[#8C857B]"
                  />
                  {errors.email && (
                    <p id="error-email" role="alert" className="mt-1 text-xs font-medium text-[#A4381E]">
                      {errors.email}
                    </p>
                  )}
                </div>

                {/* Shoot Type */}
                <div>
                  <label htmlFor="shoot-type" className="block text-xs font-semibold uppercase tracking-wider text-[#111111]">
                    Shoot Type <span className="text-[#A4381E]">*</span>
                  </label>
                  <select
                    id="shoot-type"
                    value={shootType}
                    onChange={(e) => setShootType(e.target.value)}
                    className="mt-1.5 w-full border border-[#111111]/25 bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#111111]"
                  >
                    {studioData.shootTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Number of People */}
                <div>
                  <label htmlFor="crew-count" className="block text-xs font-semibold uppercase tracking-wider text-[#111111]">
                    Number of People <span className="text-[#A4381E]">*</span>
                  </label>
                  <input
                    id="crew-count"
                    type="number"
                    min={1}
                    max={20}
                    required
                    value={people}
                    onChange={(e) => {
                      setPeople(e.target.value);
                      if (errors.people) setErrors((prev) => ({ ...prev, people: "" }));
                    }}
                    aria-invalid={Boolean(errors.people)}
                    aria-describedby={errors.people ? "error-people" : undefined}
                    className="mt-1.5 w-full border border-[#111111]/25 bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#111111] tabular-nums"
                  />
                  {errors.people && (
                    <p id="error-people" role="alert" className="mt-1 text-xs font-medium text-[#A4381E]">
                      {errors.people}
                    </p>
                  )}
                </div>

                {/* Notes */}
                <div className="sm:col-span-2">
                  <label htmlFor="booking-notes" className="block text-xs font-semibold uppercase tracking-wider text-[#111111]">
                    Notes (Optional)
                  </label>
                  <textarea
                    id="booking-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Preferred backdrop color, lighting mood, vanity access time, or equipment requests..."
                    className="mt-1.5 w-full border border-[#111111]/25 bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-[#8C857B]"
                  />
                </div>
              </div>
            </section>
          </div>

          {/* Right: Live Price Summary (Desktop) */}
          <aside
            aria-label="Live price summary"
            className="lg:col-span-5 lg:sticky lg:top-24 border border-[#111111]/20 bg-[#EFE8DC]/55 p-6"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A4381E]">
              Live Summary
            </p>
            <h2 className="font-display mt-1 text-xl font-bold text-[#111111]">
              {studioData.brand.name} · {formatShortDate(selectedDate)}
            </h2>
            <p className="mt-1 text-sm font-medium text-[#5A544C] tabular-nums">
              {formatTimeRange(selectedHours)} ({selectedHours.length}{" "}
              {selectedHours.length === 1 ? "hour" : "hours"})
            </p>

            <dl className="mt-5 space-y-3 border-y border-[#111111]/12 py-4 text-sm">
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-[#5A544C]">
                  {pricing.rateTier.name} × {selectedHours.length} hr
                </dt>
                <dd className="font-semibold text-[#111111] tabular-nums">
                  {formatINR(pricing.studioSubtotal)}
                </dd>
              </div>

              {pricing.selectedAddons.map((addon) => {
                const linePrice =
                  addon.pricingType === "per_hour"
                    ? addon.price * selectedHours.length
                    : addon.price;
                return (
                  <div
                    key={addon.id}
                    className="flex items-baseline justify-between gap-4"
                  >
                    <dt className="text-[#5A544C]">{addon.name}</dt>
                    <dd className="font-semibold text-[#111111] tabular-nums">
                      {formatINR(linePrice)}
                    </dd>
                  </div>
                );
              })}
            </dl>

            <div className="mt-4 flex items-baseline justify-between">
              <span className="text-base font-bold text-[#111111]">
                Estimated Total (Sample)
              </span>
              <span className="font-sans text-3xl font-extrabold tracking-tight text-[#111111] tabular-nums">
                {formatINR(pricing.total)}
              </span>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[#5A544C]">
              No online payment or account required upfront. Submitting reserves these hours in your browser&apos;s localStorage.
            </p>

            <button
              type="submit"
              disabled={!slotIsStillAvailable}
              className="mt-5 hidden md:inline-flex w-full items-center justify-center rounded-md bg-[#111111] px-6 py-3.5 text-sm font-semibold text-[#FAF7F2] hover:bg-[#C4492A] transition-colors disabled:cursor-not-allowed disabled:bg-[#8C857B]/55 cursor-pointer"
            >
              Confirm booking →
            </button>
          </aside>
        </div>

        {/* Mobile Bottom Bar */}
        <MobileStickyBar
          dateLabel={formatShortDate(selectedDate)}
          timeLabel={`${formatTimeRangeCompact(selectedHours)} (${selectedHours.length}h)`}
          totalLabel={`${formatINR(pricing.total)} (Sample)`}
          actionLabel="Confirm booking"
          buttonType="submit"
          disabled={!slotIsStillAvailable}
        />
      </form>
    </div>
  );
}

export default function BookPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
          <p className="text-sm text-[#5A544C]">Loading booking form…</p>
        </div>
      }
    >
      <BookPageInner />
    </Suspense>
  );
}
