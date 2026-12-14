"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import studioData from "@/data/studio.json";
import MobileStickyBar from "@/components/MobileStickyBar";
import {
  formatHour,
  formatMonthYear,
  formatReadableDate,
  formatShortDate,
  formatTimeRange,
  formatTimeRangeCompact,
  getMonthGridDays,
  getTodayISO,
  isPastDate,
  parseISODate,
} from "@/lib/dates";
import {
  RESET_EVENT_NAME,
  calculateBookingPrice,
  findNextAvailableDate,
  formatINR,
  getAllStudioHours,
  getBookedHoursForDate,
  getDayStatus,
  loadDraftSelection,
  loadSavedBookings,
  saveDraftSelection,
} from "@/lib/bookingStore";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function AvailabilityPage() {
  const router = useRouter();
  const [todayIso, setTodayIso] = useState("");
  const [viewYear, setViewYear] = useState(2026);
  const [viewMonth, setViewMonth] = useState(11);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedHours, setSelectedHours] = useState([]);
  const [savedBookings, setSavedBookings] = useState([]);
  const [selectionHint, setSelectionHint] = useState("");
  const [hydrated, setHydrated] = useState(false);

  const allHours = useMemo(() => getAllStudioHours(), []);

  useEffect(() => {
    const syncState = () => {
      const today = getTodayISO();
      const todayDate = parseISODate(today) || new Date();
      const bookings = loadSavedBookings();
      const draft = loadDraftSelection();

      setTodayIso(today);
      setSavedBookings(bookings);

      if (draft?.date && !isPastDate(draft.date, today)) {
        const draftDateObj = parseISODate(draft.date) || todayDate;
        const bookedSet = new Set(getBookedHoursForDate(draft.date, bookings, today));
        const cleanHours = Array.isArray(draft.hours)
          ? draft.hours.filter((h) => !bookedSet.has(Number(h))).sort((a, b) => a - b)
          : [];
        setSelectedDate(draft.date);
        setSelectedHours(cleanHours);
        setViewYear(draftDateObj.getFullYear());
        setViewMonth(draftDateObj.getMonth());
      } else {
        setSelectedDate(today);
        setSelectedHours([]);
        setViewYear(todayDate.getFullYear());
        setViewMonth(todayDate.getMonth());
      }
      setHydrated(true);
    };

    syncState();
    window.addEventListener(RESET_EVENT_NAME, syncState);
    return () => window.removeEventListener(RESET_EVENT_NAME, syncState);
  }, []);

  const bookedHours = useMemo(() => {
    if (!selectedDate || !todayIso) return [];
    return getBookedHoursForDate(selectedDate, savedBookings, todayIso);
  }, [selectedDate, savedBookings, todayIso]);

  const userBookedHoursSet = useMemo(() => {
    const set = new Set();
    for (const b of savedBookings) {
      if (b.date === selectedDate && Array.isArray(b.hours)) {
        for (const h of b.hours) set.add(Number(h));
      }
    }
    return set;
  }, [savedBookings, selectedDate]);

  const bookedSet = useMemo(() => new Set(bookedHours), [bookedHours]);
  const selectedSet = useMemo(() => new Set(selectedHours), [selectedHours]);
  const isDayFull = hydrated && bookedHours.length >= allHours.length;

  const monthCells = useMemo(
    () => getMonthGridDays(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const todayObj = useMemo(() => parseISODate(todayIso), [todayIso]);
  const canGoPrevMonth = useMemo(() => {
    if (!todayObj) return false;
    return (
      viewYear > todayObj.getFullYear() ||
      (viewYear === todayObj.getFullYear() && viewMonth > todayObj.getMonth())
    );
  }, [todayObj, viewYear, viewMonth]);

  const handleMonthStep = (delta) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    if (
      todayObj &&
      (next.getFullYear() < todayObj.getFullYear() ||
        (next.getFullYear() === todayObj.getFullYear() &&
          next.getMonth() < todayObj.getMonth()))
    ) {
      return;
    }
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const persistSelection = (date, hours) => {
    const currentDraft = loadDraftSelection() || {};
    saveDraftSelection({
      ...currentDraft,
      date,
      hours,
    });
  };

  const handleSelectDate = (dateIso) => {
    if (!dateIso || isPastDate(dateIso, todayIso)) return;
    setSelectedDate(dateIso);
    setSelectedHours([]);
    setSelectionHint("");
    persistSelection(dateIso, []);
  };

  const handleSlotClick = (hour) => {
    if (bookedSet.has(hour)) return;

    const maxConsecutive = studioData.brand.maxConsecutiveHours || 10;

    if (selectedHours.length === 0) {
      const next = [hour];
      setSelectedHours(next);
      setSelectionHint("");
      persistSelection(selectedDate, next);
      return;
    }

    const minH = selectedHours[0];
    const maxH = selectedHours[selectedHours.length - 1];

    // Toggle off edge hour cleanly
    if (hour === minH || hour === maxH) {
      const next = selectedHours.filter((h) => h !== hour);
      setSelectedHours(next);
      setSelectionHint("");
      persistSelection(selectedDate, next);
      return;
    }

    // Extend consecutively from either end
    if (hour === minH - 1 || hour === maxH + 1) {
      if (selectedHours.length >= maxConsecutive) {
        setSelectionHint(`Maximum ${maxConsecutive} consecutive hours per online booking.`);
        return;
      }
      const next = [...selectedHours, hour].sort((a, b) => a - b);
      setSelectedHours(next);
      setSelectionHint("");
      persistSelection(selectedDate, next);
      return;
    }

    // Non-adjacent or interior click: enforce consecutive-only rule by starting fresh at clicked hour
    const next = [hour];
    setSelectedHours(next);
    setSelectionHint(
      `Consecutive hours only — moved selection to ${formatHour(hour)}. Tap an adjacent hour to extend.`
    );
    persistSelection(selectedDate, next);
  };

  const handleJumpToNextAvailable = () => {
    if (!todayIso) return;
    const startSearch = selectedDate ? selectedDate : todayIso;
    const nextIso = findNextAvailableDate(
      startSearch === selectedDate ? (() => {
        const d = parseISODate(selectedDate);
        if (!d) return todayIso;
        d.setDate(d.getDate() + 1);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      })() : startSearch,
      savedBookings,
      todayIso
    );
    const nextDateObj = parseISODate(nextIso);
    if (nextDateObj) {
      setViewYear(nextDateObj.getFullYear());
      setViewMonth(nextDateObj.getMonth());
    }
    handleSelectDate(nextIso);
  };

  const pricing = useMemo(
    () =>
      calculateBookingPrice({
        hoursCount: selectedHours.length,
        packageId: selectedHours.length >= 8 ? "full-day" : selectedHours.length >= 4 ? "half-day" : "standard-hourly",
        addonIds: [],
      }),
    [selectedHours.length]
  );

  const handleProceedToBook = () => {
    if (!selectedDate || selectedHours.length === 0) return;
    persistSelection(selectedDate, selectedHours);
    const params = new URLSearchParams({
      date: selectedDate,
      hours: selectedHours.join(","),
    });
    router.push(`/book?${params.toString()}`);
  };

  const bookHref =
    selectedDate && selectedHours.length > 0
      ? `/book?date=${encodeURIComponent(selectedDate)}&hours=${selectedHours.join(",")}`
      : "/book";

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 pb-28 sm:px-6 sm:py-12 md:pb-16">
      {/* Page Intro */}
      <div className="border-b border-[#111111]/12 pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A4381E]">
          Schedule &amp; Slots
        </p>
        <h1 className="font-display mt-1.5 text-3xl font-extrabold tracking-tight text-[#111111] sm:text-4xl">
          Check availability
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#5A544C] sm:text-base">
          Choose an upcoming date, then pick <span className="font-semibold text-[#111111]">consecutive hours</span> on the day timeline. The schedule updates live with any reservations you create.
        </p>
      </div>

      {/* Main Split: Calendar + Signature Day Timeline */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left Column: Month Calendar + Desktop Selection Summary */}
        <div className="lg:col-span-5 space-y-6">
          <section
            aria-label="Date picker calendar"
            className="border border-[#111111]/15 bg-[#EFE8DC]/45 p-4 sm:p-5"
          >
            <div className="flex items-center justify-between border-b border-[#111111]/12 pb-3">
              <h2 className="font-display text-lg font-bold text-[#111111]">
                {formatMonthYear(viewYear, viewMonth)}
              </h2>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleMonthStep(-1)}
                  disabled={!canGoPrevMonth}
                  aria-label="Previous month"
                  className="inline-flex h-8 w-8 items-center justify-center border border-[#111111]/20 bg-[#FAF7F2] text-sm font-semibold text-[#111111] hover:bg-[#EFE8DC] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => handleMonthStep(1)}
                  aria-label="Next month"
                  className="inline-flex h-8 w-8 items-center justify-center border border-[#111111]/20 bg-[#FAF7F2] text-sm font-semibold text-[#111111] hover:bg-[#EFE8DC] cursor-pointer"
                >
                  →
                </button>
              </div>
            </div>

            {/* Weekday Header */}
            <div className="mt-3 grid grid-cols-7 text-center text-[11px] font-semibold uppercase tracking-wider text-[#5A544C]">
              {WEEKDAYS.map((day) => (
                <div key={day} className="py-1.5">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Grid */}
            <div className="mt-1 grid grid-cols-7 gap-1">
              {monthCells.map((cell, index) => {
                if (!cell) {
                  return <div key={`empty-${index}`} className="h-11" aria-hidden="true" />;
                }

                const past = !todayIso || isPastDate(cell.iso, todayIso);
                const status = hydrated
                  ? getDayStatus(cell.iso, savedBookings, todayIso)
                  : "available";
                const isSelected = cell.iso === selectedDate;
                const isToday = cell.iso === todayIso;

                return (
                  <button
                    key={cell.iso}
                    type="button"
                    disabled={past}
                    onClick={() => handleSelectDate(cell.iso)}
                    aria-label={`${formatReadableDate(cell.iso)}${
                      past
                        ? ", past date unavailable"
                        : status === "full"
                          ? ", fully booked"
                          : status === "partial"
                            ? ", partially booked"
                            : ", available"
                    }`}
                    aria-pressed={isSelected}
                    className={`relative flex h-11 flex-col items-center justify-center border text-sm tabular-nums transition-colors ${
                      past
                        ? "cursor-not-allowed border-transparent bg-transparent text-[#8C857B]/55 line-through"
                        : isSelected
                          ? "border-[#111111] bg-[#111111] font-bold text-[#FAF7F2] cursor-pointer"
                          : status === "full"
                            ? "border-[#111111]/10 bg-[#8C857B]/20 text-[#5A544C] hover:border-[#111111]/35 cursor-pointer"
                            : "border-[#111111]/12 bg-[#FAF7F2] font-medium text-[#111111] hover:border-[#111111]/45 cursor-pointer"
                    }`}
                  >
                    <span>{cell.day}</span>
                    {!past && (
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 h-1.5 w-1.5 rounded-full ${
                          isSelected
                            ? "bg-[#C4492A]"
                            : status === "full"
                              ? "bg-[#8C857B]"
                              : status === "partial"
                                ? "bg-[#C4492A]"
                                : "bg-[#2D6A4F]"
                        }`}
                      />
                    )}
                    {isToday && !isSelected && (
                      <span className="sr-only">(Today)</span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Compact Legend */}
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[#111111]/10 pt-3 text-xs text-[#5A544C]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#2D6A4F]" aria-hidden="true" />
                Open
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#C4492A]" aria-hidden="true" />
                Partial bookings
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#8C857B]" aria-hidden="true" />
                Fully booked
              </span>
            </div>
          </section>

          {/* Desktop Booking Summary Panel */}
          <aside
            aria-label="Selected slot summary"
            className="hidden md:block border border-[#111111]/15 bg-[#FAF7F2] p-5"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A4381E]">
              Selected Window
            </p>
            <p className="font-display mt-1 text-xl font-bold text-[#111111]">
              {selectedDate ? formatReadableDate(selectedDate) : "Select a date"}
            </p>

            {selectedHours.length === 0 ? (
              <div className="mt-4 border border-dashed border-[#111111]/20 bg-[#EFE8DC]/35 p-4 text-sm text-[#5A544C]">
                {isDayFull
                  ? "No open hours remain on this date. Pick another day on the calendar."
                  : "No hours selected yet. Click any green slot on the timeline to begin."}
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <div className="flex items-baseline justify-between border-b border-[#111111]/10 pb-3 text-sm">
                  <span className="text-[#5A544C]">Time</span>
                  <span className="font-semibold text-[#111111] tabular-nums">
                    {formatTimeRange(selectedHours)} ({selectedHours.length}{" "}
                    {selectedHours.length === 1 ? "hr" : "hrs"})
                  </span>
                </div>
                <div className="flex items-baseline justify-between border-b border-[#111111]/10 pb-3 text-sm">
                  <span className="text-[#5A544C]">Rate Tier</span>
                  <span className="font-medium text-[#111111]">
                    {pricing.rateTier.name}
                  </span>
                </div>
                <div className="flex items-baseline justify-between text-base">
                  <span className="font-semibold text-[#111111]">Estimated Studio Total</span>
                  <span className="font-sans text-2xl font-extrabold tracking-tight text-[#111111] tabular-nums">
                    {formatINR(pricing.total)}
                  </span>
                </div>
                <p className="text-xs text-[#5A544C]">
                  Sample hourly rate ({formatINR(pricing.rateTier.pricePerHour)}/hr). Add-ons can be chosen next.
                </p>
              </div>
            )}

            <div className="mt-5 flex items-center gap-3">
              <button
                type="button"
                disabled={selectedHours.length === 0}
                onClick={handleProceedToBook}
                className="flex-1 rounded-md bg-[#111111] px-5 py-3 text-sm font-semibold text-[#FAF7F2] hover:bg-[#C4492A] transition-colors disabled:cursor-not-allowed disabled:bg-[#8C857B]/55 cursor-pointer"
              >
                Continue to book →
              </button>
              {selectedHours.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedHours([]);
                    setSelectionHint("");
                    persistSelection(selectedDate, []);
                  }}
                  className="rounded-md border border-[#111111]/20 px-3.5 py-3 text-xs font-semibold text-[#5A544C] hover:bg-[#EFE8DC] hover:text-[#111111] cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </aside>
        </div>

        {/* Right Column: Signature Day Timeline */}
        <section
          aria-labelledby="timeline-heading"
          className="lg:col-span-7 border border-[#111111]/15 bg-[#FAF7F2]"
        >
          <div className="flex flex-col gap-3 border-b border-[#111111]/12 bg-[#EFE8DC]/45 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5A544C]">
                Day Timeline · 1-Hour Blocks
              </p>
              <h2 id="timeline-heading" className="font-display text-xl font-bold text-[#111111]">
                {selectedDate ? formatReadableDate(selectedDate) : "Loading schedule…"}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs font-medium">
              <span className="inline-flex items-center gap-1.5 text-[#2D6A4F]">
                <span className="h-2.5 w-2.5 bg-[#2D6A4F]" aria-hidden="true" />
                Available
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#111111]">
                <span className="h-2.5 w-2.5 bg-[#111111]" aria-hidden="true" />
                Selected
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#5A544C]">
                <span className="h-2.5 w-2.5 bg-[#8C857B]" aria-hidden="true" />
                Booked
              </span>
            </div>
          </div>

          {/* Inline Hint for Consecutive Rule */}
          {selectionHint && (
            <div
              role="status"
              aria-live="polite"
              className="border-b border-[#C4492A]/25 bg-[#C4492A]/10 px-4 py-2.5 text-xs font-medium text-[#A4381E] sm:px-6"
            >
              {selectionHint}
            </div>
          )}

          {/* Fully Booked Day Empty State */}
          {isDayFull ? (
            <div className="p-8 text-center sm:p-12">
              <div className="mx-auto max-w-md space-y-3">
                <span className="inline-block border border-[#8C857B]/40 bg-[#EFE8DC] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#5A544C]">
                  Fully Booked Day
                </span>
                <h3 className="font-display text-2xl font-bold text-[#111111]">
                  All studio hours are taken on {formatShortDate(selectedDate)}.
                </h3>
                <p className="text-sm text-[#5A544C]">
                  Every slot from {formatHour(allHours[0])} to{" "}
                  {formatHour(allHours[allHours.length - 1] + 1)} is reserved. Jump to the next open date to pick your shoot window.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleJumpToNextAvailable}
                    className="inline-flex items-center justify-center rounded-md bg-[#111111] px-5 py-2.5 text-sm font-semibold text-[#FAF7F2] hover:bg-[#C4492A] transition-colors cursor-pointer"
                  >
                    Jump to next available day →
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-[#111111]/10">
              {allHours.map((hour) => {
                const isBooked = hydrated && bookedSet.has(hour);
                const isSelected = selectedSet.has(hour);
                const isUserBooking = hydrated && userBookedHoursSet.has(hour);
                const minH = selectedHours[0];
                const maxH = selectedHours[selectedHours.length - 1];
                const isAdjacent =
                  !isBooked &&
                  !isSelected &&
                  selectedHours.length > 0 &&
                  (hour === minH - 1 || hour === maxH + 1);

                return (
                  <button
                    key={hour}
                    type="button"
                    disabled={isBooked}
                    onClick={() => handleSlotClick(hour)}
                    aria-pressed={isSelected}
                    aria-label={`${formatHour(hour)} to ${formatHour(hour + 1)}: ${
                      isBooked
                        ? "Booked"
                        : isSelected
                          ? "Selected"
                          : "Available"
                    }`}
                    className={`group flex w-full items-center gap-3 px-4 py-3 text-left transition-colors sm:gap-5 sm:px-6 ${
                      isBooked
                        ? "cursor-not-allowed bg-[#EFE8DC]/60 text-[#5A544C]"
                        : isSelected
                          ? "bg-[#111111] text-[#FAF7F2] cursor-pointer"
                          : "bg-[#FAF7F2] hover:bg-[#EFE8DC]/55 cursor-pointer"
                    }`}
                  >
                    {/* Left Hour Stamp */}
                    <div className="w-28 shrink-0 sm:w-36">
                      <span
                        className={`block text-xs font-bold sm:text-sm tabular-nums ${
                          isSelected
                            ? "text-[#FAF7F2]"
                            : isBooked
                              ? "text-[#5A544C]"
                              : "text-[#111111]"
                        }`}
                      >
                        {formatHour(hour)} – {formatHour(hour + 1)}
                      </span>
                    </div>

                    {/* Signature Horizontal Timeline Track */}
                    <div className="flex flex-1 items-center gap-3">
                      <div
                        className={`h-2.5 flex-1 overflow-hidden border ${
                          isBooked
                            ? "border-[#8C857B]/50 bg-[#8C857B]/35"
                            : isSelected
                              ? "border-[#C4492A] bg-[#C4492A]"
                              : "border-[#2D6A4F]/30 bg-[#2D6A4F]/15 group-hover:bg-[#2D6A4F]/30"
                        }`}
                      />
                    </div>

                    {/* Status Pill */}
                    <div className="w-28 shrink-0 text-right sm:w-32">
                      {isBooked ? (
                        <span className="inline-block border border-[#8C857B]/40 bg-[#8C857B]/18 px-2 py-0.5 text-[11px] font-semibold text-[#5A544C]">
                          {isUserBooking ? "Booked (You)" : "Booked"}
                        </span>
                      ) : isSelected ? (
                        <span className="inline-block bg-[#C4492A] px-2.5 py-0.5 text-[11px] font-semibold text-[#FAF7F2]">
                          Selected
                        </span>
                      ) : (
                        <span className="inline-block border border-[#2D6A4F]/30 bg-[#2D6A4F]/10 px-2 py-0.5 text-[11px] font-semibold text-[#2D6A4F] group-hover:border-[#2D6A4F]">
                          {isAdjacent ? "+ Extend" : "Available"}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Persistent Mobile Bottom Bar */}
      <MobileStickyBar
        dateLabel={selectedDate ? formatShortDate(selectedDate) : ""}
        timeLabel={
          selectedHours.length > 0
            ? `${formatTimeRangeCompact(selectedHours)} (${selectedHours.length}h)`
            : "Select consecutive hours"
        }
        totalLabel={
          selectedHours.length > 0
            ? `${formatINR(pricing.total)} (Sample)`
            : "No slot selected"
        }
        actionLabel="Book →"
        actionHref={bookHref}
        onActionClick={handleProceedToBook}
        disabled={selectedHours.length === 0}
        buttonType="button"
      />
    </div>
  );
}
