import studioData from "@/data/studio.json";
import { addDaysISO, getTodayISO, isPastDate } from "@/lib/dates";

export const BOOKINGS_STORAGE_KEY = "studio1o1_bookings_v1";
export const DRAFT_STORAGE_KEY = "studio1o1_draft_v1";
export const RESET_EVENT_NAME = "studio1o1:reset";

export function getAllStudioHours() {
  const open = studioData.brand.openHour ?? 8;
  const close = studioData.brand.closeHour ?? 22;
  const hours = [];
  for (let h = open; h < close; h += 1) {
    hours.push(h);
  }
  return hours;
}

/**
 * Seed realistic booked hours relative to today's date so the schedule
 * always feels live and includes one fully-booked day (today + 3).
 */
export function getSeededBookedHours(dateIso, todayIso = getTodayISO()) {
  if (!dateIso || isPastDate(dateIso, todayIso)) return [];

  const allHours = getAllStudioHours();
  if (dateIso === todayIso) return [11, 12, 16, 17];
  if (dateIso === addDaysISO(todayIso, 1)) return [9, 10, 14, 15, 16];
  if (dateIso === addDaysISO(todayIso, 2)) return [13, 14, 19, 20];
  if (dateIso === addDaysISO(todayIso, 3)) return allHours; // Fully booked day
  if (dateIso === addDaysISO(todayIso, 5)) return [10, 11, 12];
  if (dateIso === addDaysISO(todayIso, 7)) return [15, 16, 17, 18];
  if (dateIso === addDaysISO(todayIso, 10)) return [9, 10, 11, 18, 19];
  return [];
}

export function loadSavedBookings() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(BOOKINGS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveConfirmedBooking(booking) {
  if (typeof window === "undefined") return;
  const existing = loadSavedBookings();
  const next = [booking, ...existing.filter((item) => item.ref !== booking.ref)];
  window.localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(next));
}

export function getBookingByRef(ref) {
  if (!ref) return null;
  const all = loadSavedBookings();
  return all.find((b) => b.ref === ref) || null;
}

export function getLatestBooking() {
  const all = loadSavedBookings();
  return all[0] || null;
}

export function loadDraftSelection() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveDraftSelection(draft) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // Ignore storage quota errors in private browsing
  }
}

export function clearDraftSelection() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(DRAFT_STORAGE_KEY);
}

export function resetAllBookingData() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(BOOKINGS_STORAGE_KEY);
  window.localStorage.removeItem(DRAFT_STORAGE_KEY);
  window.dispatchEvent(new CustomEvent(RESET_EVENT_NAME));
}

export function getBookedHoursForDate(
  dateIso,
  savedBookings = loadSavedBookings(),
  todayIso = getTodayISO()
) {
  const set = new Set(getSeededBookedHours(dateIso, todayIso));
  for (const booking of savedBookings) {
    if (booking.date === dateIso && Array.isArray(booking.hours)) {
      for (const h of booking.hours) {
        set.add(Number(h));
      }
    }
  }
  return Array.from(set).sort((a, b) => a - b);
}

export function areHoursAvailable(
  dateIso,
  hours,
  savedBookings = loadSavedBookings(),
  todayIso = getTodayISO()
) {
  if (!dateIso || isPastDate(dateIso, todayIso)) return false;
  if (!Array.isArray(hours) || hours.length === 0) return false;
  const allValid = getAllStudioHours();
  const booked = new Set(getBookedHoursForDate(dateIso, savedBookings, todayIso));
  const sorted = [...hours].map(Number).sort((a, b) => a - b);

  for (let i = 0; i < sorted.length; i += 1) {
    if (!allValid.includes(sorted[i])) return false;
    if (booked.has(sorted[i])) return false;
    if (i > 0 && sorted[i] !== sorted[i - 1] + 1) return false;
  }
  return true;
}

export function getDayStatus(
  dateIso,
  savedBookings = loadSavedBookings(),
  todayIso = getTodayISO()
) {
  if (isPastDate(dateIso, todayIso)) return "past";
  const allHours = getAllStudioHours();
  const booked = getBookedHoursForDate(dateIso, savedBookings, todayIso);
  if (booked.length >= allHours.length) return "full";
  if (booked.length > 0) return "partial";
  return "available";
}

export function findNextAvailableDate(
  fromIso,
  savedBookings = loadSavedBookings(),
  todayIso = getTodayISO()
) {
  let cursor = fromIso < todayIso ? todayIso : fromIso;
  for (let i = 0; i < 60; i += 1) {
    const status = getDayStatus(cursor, savedBookings, todayIso);
    if (status === "available" || status === "partial") {
      return cursor;
    }
    cursor = addDaysISO(cursor, 1);
  }
  return todayIso;
}

export function areConsecutiveHours(hours) {
  if (!Array.isArray(hours) || hours.length === 0) return false;
  const sorted = [...hours].sort((a, b) => a - b);
  for (let i = 1; i < sorted.length; i += 1) {
    if (sorted[i] !== sorted[i - 1] + 1) return false;
  }
  return true;
}

export function resolveRateForSelection(hoursCount, preferredPackageId) {
  const rates = studioData.rates || [];
  const preferred = rates.find((r) => r.id === preferredPackageId);
  if (preferred && hoursCount >= preferred.minHours) {
    return preferred;
  }
  // Otherwise choose the highest-value eligible tier automatically
  const eligible = rates
    .filter((r) => hoursCount >= r.minHours)
    .sort((a, b) => b.minHours - a.minHours);
  return eligible[0] || rates[0];
}

export function calculateBookingPrice({
  hoursCount,
  packageId,
  addonIds = [],
}) {
  const count = Math.max(0, Number(hoursCount) || 0);
  const activeRate = resolveRateForSelection(count, packageId);
  const studioSubtotal = count * (activeRate?.pricePerHour || 0);

  const selectedAddons = (studioData.addons || []).filter((addon) =>
    addonIds.includes(addon.id)
  );
  const addonsTotal = selectedAddons.reduce((sum, addon) => {
    if (addon.pricingType === "per_hour") {
      return sum + addon.price * count;
    }
    return sum + addon.price;
  }, 0);

  return {
    hoursCount: count,
    rateTier: activeRate,
    studioSubtotal,
    selectedAddons,
    addonsTotal,
    total: studioSubtotal + addonsTotal,
  };
}

export function formatINR(amount) {
  const num = Number(amount) || 0;
  return `₹${num.toLocaleString("en-IN")}`;
}

export function validateIndianPhone(rawPhone) {
  if (!rawPhone || typeof rawPhone !== "string") {
    return { valid: false, normalized: "", error: "Enter a 10-digit Indian mobile number." };
  }
  const stripped = rawPhone.replace(/[\s()-]/g, "");
  const match = stripped.match(/^(?:\+91)?([6-9]\d{9})$/);
  if (!match) {
    return {
      valid: false,
      normalized: "",
      error: "Enter a valid 10-digit Indian mobile number (with or without +91).",
    };
  }
  return {
    valid: true,
    normalized: `+91 ${match[1].slice(0, 5)} ${match[1].slice(5)}`,
    error: "",
  };
}

export function createBookingReference() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i += 1) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `S1O1-${code}`;
}
