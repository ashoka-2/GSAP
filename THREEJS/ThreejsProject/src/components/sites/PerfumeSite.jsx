import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import React, { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const EDITIONS = [
  { size: "50ml Extrait", concentration: "32% Pure Oil", code: "N° 04" },
  { size: "100ml Flacon", concentration: "32% Pure Oil", code: "N° 04" },
  { size: "Refill Atelier", concentration: "Hand-Sealed", code: "ATELIER" },
];

/**
 * MAISON LUMIÈRE — Parisian haute parfumerie website with GSAP SplitText & olfactory pyramid.
 */
const PerfumeSite = ({ scrollerRef, siteVariant, onSelectVariant }) => {
  const rootRef = useRef(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const split = SplitText.create(".perfume-hero-h1", {
        type: "lines, words",
        mask: "lines",
      });

      gsap.from(split.words, {
        yPercent: 110,
        opacity: 0,
        duration: 0.85,
        stagger: 0.05,
        ease: "power3.out",
      });

      gsap.from(".perfume-note-row", {
        x: -24,
        opacity: 0,
        duration: 0.65,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".perfume-pyramid",
          scroller: scrollerRef.current,
          start: "top 80%",
          once: true,
        },
      });

      ScrollTrigger.refresh();
    },
    { scope: rootRef }
  );

  return (
    <div
      ref={rootRef}
      className="w-full text-[#F6EFEA]"
      style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif" }}
    >
      {/* Screen 1: Parisian Couture Hero */}
      <section className="relative flex min-h-screen flex-col justify-between px-8 pt-20 pb-12 md:px-14">
        <header className="pointer-events-auto flex items-center justify-between border-b border-white/10 pb-4">
          <span
            className="text-[22px] tracking-[0.14em] uppercase"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
          >
            Maison Lumière
          </span>
          <span className="text-[12px] tracking-[0.22em] uppercase text-[#E0B07A]">
            Grasse • Paris
          </span>
        </header>

        <div className="my-auto max-w-[540px] py-10">
          <p className="mb-4 text-[12px] tracking-[0.24em] uppercase text-[#E0B07A]">
            Extrait de Parfum — N° 04
          </p>
          <h1
            className="perfume-hero-h1 text-[50px] leading-[0.95] font-medium italic sm:text-[70px]"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
          >
            Smoked amber, macerated in glass.
          </h1>
          <p className="mt-6 max-w-[410px] text-[15px] leading-relaxed text-white/70">
            Calabrian bergamot, Florentine iris butter, and aged Atlas cedarwood
            rested for 180 days in dark stone amphorae.
          </p>

          <div className="pointer-events-auto mt-8 flex flex-wrap gap-3">
            {EDITIONS.map((ed, idx) => (
              <button
                key={ed.size}
                type="button"
                onClick={() => {
                  onSelectVariant(idx);
                  window.dispatchEvent(new CustomEvent("hero-ui-action"));
                }}
                className={`cursor-pointer border px-5 py-3 text-[13px] tracking-wide transition-colors ${
                  siteVariant === idx
                    ? "border-[#E0B07A] bg-[#E0B07A] text-[#170F16] font-medium"
                    : "border-white/20 text-white/80 hover:border-white/45"
                }`}
              >
                {ed.size}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-white/10 pt-4 text-[12px] text-white/50">
          <span>32% Extrait Concentration</span>
          <span>Click flacon to lift crystal stopper</span>
        </div>
      </section>

      {/* Screen 2: Alabaster Olfactory Pyramid */}
      <section className="perfume-pyramid pointer-events-auto bg-[#F5F0EB] px-8 py-20 text-[#191118] md:px-14">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <div className="overflow-hidden bg-[#191118]">
            <img
              src="/generated/hero-perfume.jpg"
              alt="Sculptural smoked amber crystal perfume flacon"
              className="h-[540px] w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
            />
          </div>

          <div>
            <p className="text-[12px] tracking-[0.2em] uppercase text-[#8E5B3A]">
              Olfactory Architecture
            </p>
            <h2
              className="mt-3 text-[42px] leading-[1.04] font-semibold sm:text-[52px]"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              Three movements of warmth and resin.
            </h2>

            <div className="mt-10 divide-y divide-[#191118]/15 border-y border-[#191118]/15">
              {[
                { tier: "TOP NOTE", title: "Calabrian Bergamot & Black Fig", time: "00 — 30m" },
                { tier: "HEART NOTE", title: "Florentine Iris & Smoked Rose", time: "30m — 04h" },
                { tier: "BASE NOTE", title: "Aged Cedarwood & Labdanum Amber", time: "04h — 18h" },
              ].map((note) => (
                <div
                  key={note.tier}
                  className="perfume-note-row flex items-center justify-between gap-4 py-6"
                >
                  <div>
                    <span className="text-[11px] tracking-[0.18em] text-[#8E5B3A]">
                      {note.tier}
                    </span>
                    <h3
                      className="mt-1 text-[24px] font-medium"
                      style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                    >
                      {note.title}
                    </h3>
                  </div>
                  <span className="text-[13px] text-[#191118]/60">{note.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default PerfumeSite;
