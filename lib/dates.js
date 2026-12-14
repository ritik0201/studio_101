export function formatISODate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getTodayISO() {
  return formatISODate(new Date());
}

export function parseISODate(iso) {
  if (!iso || typeof iso !== "string") return null;
  const parts = iso.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  const [y, m, d] = parts;
  return new Date(y, m - 1, d);
}

export function addDaysISO(iso, deltaDays) {
  const date = parseISODate(iso);
  if (!date) return iso;
  date.setDate(date.getDate() + deltaDays);
  return formatISODate(date);
}

export function isPastDate(iso, todayIso = getTodayISO()) {
  if (!iso) return false;
  return iso < todayIso;
}

export function formatReadableDate(iso) {
  const date = parseISODate(iso);
  if (!date) return iso || "";
  return date.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatShortDate(iso) {
  const date = parseISODate(iso);
  if (!date) return iso || "";
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}

export function formatMonthYear(year, monthIndex) {
  const date = new Date(year, monthIndex, 1);
  return date.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
}

export function formatHour(hour) {
  const normalized = ((hour % 24) + 24) % 24;
  const period = normalized >= 12 ? "PM" : "AM";
  const displayHour = normalized % 12 === 0 ? 12 : normalized % 12;
  return `${displayHour}:00 ${period}`;
}

export function formatHourCompact(hour) {
  const normalized = ((hour % 24) + 24) % 24;
  const period = normalized >= 12 ? "pm" : "am";
  const displayHour = normalized % 12 === 0 ? 12 : normalized % 12;
  return `${displayHour}${period}`;
}

export function formatTimeRange(hours) {
  if (!Array.isArray(hours) || hours.length === 0) return "";
  const sorted = [...hours].sort((a, b) => a - b);
  const start = sorted[0];
  const end = sorted[sorted.length - 1] + 1;
  return `${formatHour(start)} – ${formatHour(end)}`;
}

export function formatTimeRangeCompact(hours) {
  if (!Array.isArray(hours) || hours.length === 0) return "";
  const sorted = [...hours].sort((a, b) => a - b);
  const start = sorted[0];
  const end = sorted[sorted.length - 1] + 1;
  return `${formatHourCompact(start)}–${formatHourCompact(end)}`;
}

export function getMonthGridDays(year, monthIndex) {
  const firstDay = new Date(year, monthIndex, 1);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  // Monday-first grid (0 = Mon ... 6 = Sun)
  const leadingEmpty = (firstDay.getDay() + 6) % 7;
  const cells = [];

  for (let i = 0; i < leadingEmpty; i += 1) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    const d = new Date(year, monthIndex, day);
    cells.push({
      day,
      iso: formatISODate(d),
    });
  }
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }
  return cells;
}
