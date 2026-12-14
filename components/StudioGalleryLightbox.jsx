"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

export default function StudioGalleryLightbox({ spaces }) {
  const [activeIndex, setActiveIndex] = useState(null);

  const isOpen = activeIndex !== null;
  const activeSpace = isOpen ? spaces[activeIndex] : null;

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setActiveIndex(null);
      } else if (event.key === "ArrowRight") {
        setActiveIndex((prev) => (prev === null ? 0 : (prev + 1) % spaces.length));
      } else if (event.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null ? 0 : (prev - 1 + spaces.length) % spaces.length
        );
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, spaces.length]);

  return (
    <div>
      {/* Non-uniform editorial gallery layout */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
        {spaces.map((space, idx) => {
          const spanClass =
            idx === 0
              ? "md:col-span-7"
              : idx === 1
                ? "md:col-span-5"
                : idx === 2
                  ? "md:col-span-5"
                  : idx === 3
                    ? "md:col-span-7"
                    : idx === 4
                      ? "md:col-span-6"
                      : "md:col-span-6";
          const ratioClass =
            idx === 0 || idx === 3
              ? "aspect-[16/10]"
              : "aspect-[4/3]";

          return (
            <figure
              key={space.id}
              className={`${spanClass} group flex flex-col border border-[#111111]/12 bg-[#EFE8DC]/45`}
            >
              <button
                type="button"
                onClick={() => setActiveIndex(idx)}
                className="relative w-full overflow-hidden text-left cursor-zoom-in"
                aria-label={`Open ${space.title} in lightbox`}
              >
                <div className={`relative w-full ${ratioClass} bg-[#EFE8DC]`}>
                  <Image
                    src={space.image}
                    alt={space.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 60vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </div>
                <span className="absolute top-3 left-3 bg-[#FAF7F2]/92 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#111111] border border-[#111111]/12">
                  {space.tag}
                </span>
              </button>

              <figcaption className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="font-display text-lg font-bold text-[#111111]">
                      {space.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      className="shrink-0 text-xs font-semibold text-[#A4381E] hover:underline underline-offset-4 cursor-pointer"
                    >
                      Enlarge
                    </button>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#5A544C]">
                    {space.description}
                  </p>
                </div>
              </figcaption>
            </figure>
          );
        })}
      </div>

      {/* Accessible Modal Lightbox */}
      {isOpen && activeSpace && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${activeSpace.title} photo preview`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/88 p-4"
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="relative w-full max-w-4xl border border-[#FAF7F2]/20 bg-[#FAF7F2] text-[#111111]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#111111]/12 px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#A4381E]">
                  {activeSpace.tag}
                </span>
                <span className="text-xs text-[#5A544C] tabular-nums">
                  {activeIndex + 1} / {spaces.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                className="rounded px-2.5 py-1 text-xs font-semibold text-[#111111] border border-[#111111]/20 hover:bg-[#EFE8DC] cursor-pointer"
              >
                Close (Esc)
              </button>
            </div>

            <div className="relative aspect-[16/10] w-full bg-[#EFE8DC]">
              <Image
                src={activeSpace.image}
                alt={activeSpace.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 900px"
                className="object-contain"
              />
            </div>

            <div className="flex flex-col gap-3 border-t border-[#111111]/12 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-display text-lg font-bold">{activeSpace.title}</h3>
                <p className="mt-1 text-sm text-[#5A544C]">{activeSpace.description}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) => (prev - 1 + spaces.length) % spaces.length)
                  }
                  className="rounded border border-[#111111]/20 bg-[#EFE8DC] px-3 py-1.5 text-xs font-semibold hover:bg-[#111111] hover:text-[#FAF7F2] transition-colors cursor-pointer"
                >
                  ← Prev
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndex((prev) => (prev + 1) % spaces.length)}
                  className="rounded border border-[#111111]/20 bg-[#EFE8DC] px-3 py-1.5 text-xs font-semibold hover:bg-[#111111] hover:text-[#FAF7F2] transition-colors cursor-pointer"
                >
                  Next →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
