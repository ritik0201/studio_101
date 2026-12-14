import studioData from "@/data/studio.json";

function pad2(n) {
  return String(n).padStart(2, "0");
}

function escapeICS(value) {
  return String(value || "")
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function formatICSTimestamp(date) {
  return (
    date.getUTCFullYear() +
    pad2(date.getUTCMonth() + 1) +
    pad2(date.getUTCDate()) +
    "T" +
    pad2(date.getUTCHours()) +
    pad2(date.getUTCMinutes()) +
    pad2(date.getUTCSeconds()) +
    "Z"
  );
}

export function generateICSContent(booking) {
  const sortedHours = [...(booking.hours || [])].sort((a, b) => a - b);
  const startHour = sortedHours[0] ?? 10;
  const endHour = (sortedHours[sortedHours.length - 1] ?? 10) + 1;

  const compactDate = String(booking.date || "").replace(/-/g, "");
  const dtStart = `${compactDate}T${pad2(startHour)}0000`;
  const dtEnd = `${compactDate}T${pad2(endHour)}0000`;

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Studio 1O1//Studio Booking//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${escapeICS(booking.ref)}@studio1o1`,
    `DTSTAMP:${formatICSTimestamp(new Date())}`,
    `DTSTART;TZID=Asia/Kolkata:${dtStart}`,
    `DTEND;TZID=Asia/Kolkata:${dtEnd}`,
    `SUMMARY:${escapeICS(`${studioData.brand.name} — ${booking.shootType} (${booking.ref})`)}`,
    `LOCATION:${escapeICS(studioData.brand.address)}`,
    `DESCRIPTION:${escapeICS(
      `Booking Reference: ${booking.ref}\nPackage: ${booking.packageName}\nPeople: ${booking.people}\nEstimated Total: ₹${Number(booking.total || 0).toLocaleString("en-IN")} (Sample)\nNote: Booking created on Studio 1O1 website.`
    )}`,
    "STATUS:CONFIRMED",
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return lines.join("\r\n");
}

export function downloadBookingICS(booking) {
  if (typeof window === "undefined" || !booking) return;
  const content = generateICSContent(booking);
  const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
  const url = window.URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `studio-1o1-${booking.ref || "booking"}.ics`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.URL.revokeObjectURL(url);
}
