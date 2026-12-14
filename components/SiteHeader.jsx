"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import studioData from "@/data/studio.json";

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/studio", label: "Studio" },
  { href: "/availability", label: "Availability" },
  { href: "/book", label: "Book" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#111111]/12 bg-[#FAF7F2]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-3 group"
          onClick={() => setMenuOpen(false)}
        >
          <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full border border-[#111111]/15 bg-[#FAF7F2]">
            <Image
              src={studioData.brand.logo}
              alt={`${studioData.brand.name} logo`}
              fill
              sizes="36px"
              className="object-cover"
              priority
            />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-base font-extrabold tracking-tight text-[#111111]">
              {studioData.brand.name}
            </span>
            <span className="text-[11px] font-medium text-[#5A544C]">
              {studioData.brand.city} · Shoot Studio
            </span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`px-3.5 py-2 text-sm font-medium rounded-md transition-colors ${
                  active
                    ? "bg-[#EFE8DC] text-[#111111]"
                    : "text-[#5A544C] hover:text-[#111111] hover:bg-[#EFE8DC]/60"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/availability"
            className="ml-3 inline-flex items-center justify-center rounded-md bg-[#111111] px-4 py-2 text-sm font-semibold text-[#FAF7F2] hover:bg-[#C4492A] transition-colors"
          >
            Check availability
          </Link>
        </nav>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 md:hidden">
          <Link
            href="/availability"
            className="inline-flex items-center justify-center rounded-md bg-[#111111] px-3 py-1.5 text-xs font-semibold text-[#FAF7F2]"
            onClick={() => setMenuOpen(false)}
          >
            Availability
          </Link>
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#111111]/20 bg-[#EFE8DC]/60 text-[#111111]"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              {menuOpen ? (
                <>
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </>
              ) : (
                <>
                  <path d="M4 7h16" />
                  <path d="M4 12h16" />
                  <path d="M4 17h16" />
                </>
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {menuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="border-t border-[#111111]/12 bg-[#FAF7F2] px-4 py-3 md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMenuOpen(false)}
                    className={`block rounded-md px-3 py-2.5 text-sm font-medium ${
                      active
                        ? "bg-[#EFE8DC] text-[#111111]"
                        : "text-[#5A544C] hover:bg-[#EFE8DC]/60 hover:text-[#111111]"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
            <li>
              <Link
                href="/confirmation"
                onClick={() => setMenuOpen(false)}
                className="block rounded-md px-3 py-2.5 text-sm font-medium text-[#5A544C] hover:bg-[#EFE8DC]/60 hover:text-[#111111]"
              >
                Last confirmation
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
