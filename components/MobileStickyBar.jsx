"use client";

import Link from "next/link";

export default function MobileStickyBar({
  timeLabel,
  dateLabel,
  totalLabel,
  actionLabel,
  actionHref,
  onActionClick,
  disabled = false,
  buttonType = "link",
}) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#111111]/15 bg-[#FAF7F2]/95 px-4 py-3 backdrop-blur-sm md:hidden">
      <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-[#5A544C]">
            {dateLabel ? `${dateLabel} · ${timeLabel}` : timeLabel}
          </p>
          <p className="font-sans text-base font-extrabold tracking-tight text-[#111111] tabular-nums">
            {totalLabel}
          </p>
        </div>

        {buttonType === "submit" || onActionClick ? (
          <button
            type={buttonType === "submit" ? "submit" : "button"}
            onClick={onActionClick}
            disabled={disabled}
            className="shrink-0 rounded-md bg-[#111111] px-4 py-2.5 text-sm font-semibold text-[#FAF7F2] transition-colors hover:bg-[#C4492A] disabled:cursor-not-allowed disabled:bg-[#8C857B]/60 disabled:text-[#FAF7F2]/90"
          >
            {actionLabel}
          </button>
        ) : (
          <Link
            href={disabled ? "#" : actionHref}
            aria-disabled={disabled ? "true" : undefined}
            tabIndex={disabled ? -1 : undefined}
            onClick={(e) => {
              if (disabled) e.preventDefault();
            }}
            className={`shrink-0 rounded-md px-4 py-2.5 text-sm font-semibold transition-colors ${
              disabled
                ? "cursor-not-allowed bg-[#8C857B]/55 text-[#FAF7F2]"
                : "bg-[#111111] text-[#FAF7F2] hover:bg-[#C4492A]"
            }`}
          >
            {actionLabel}
          </Link>
        )}
      </div>
    </div>
  );
}
