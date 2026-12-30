import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import React, { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, ScrambleTextPlugin);

const COLORWAYS = [
  { name: "Cobalt Carbon", hex: "#3566EF" },
  { name: "Ice Cyan", hex: "#00D4FF" },
  { name: "Chalk Bone", hex: "#E8E8E4" },
];

/**
 * VORTEX LAB 09 — Brutalist Swiss footwear drop website with ScrambleText & ScrollTrigger lookbook.
 */
const SneakerSite = ({ scrollerRef, siteVariant, onSelectVariant }) => {
  const rootRef = useRef(null);
  const current = COLORWAYS[siteVariant % COLORWAYS.length];

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const split = SplitText.create(".sneaker-hero-h1", {
        type: "lines, chars",
        mask: "lines",
      });

      gsap.from(split.chars, {
        yPercent: 110,
        duration: 0.6,
        stagger: 0.014,
        ease: "power3.out",
      });

      gsap.to(".sneaker-serial", {
        duration: 1.0,
        scrambleText: {
          text: "DROP-09 // 900 NUMBERED PAIRS",
          chars: "09VX#",
          revealDelay: 0.1,
        },
      });

      gsap.from(".sneaker-grid-card", {
        y: 30,
        opacity: 0,
        duration: 0.55,
        stagger: 0.1,
        ease: "power2.out",
        scrollTrigger: {
          trigger: ".sneaker-lookbook",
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
      className="w-full text-[#F2F2F0]"
      style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif" }}
    >
      {/* Screen 1: Brutalist Drop Hero */}
      <section className="relative flex min-h-screen flex-col justify-between px-8 pt-20 pb-10 md:px-14">
        <header className="pointer-events-auto flex items-center justify-between border-b border-white/15 pb-4">
          <span
            className="text-[18px] font-extrabold tracking-tight uppercase"
            style={{ fontFamily: "'Syne', sans-serif" }}
          >
            VORTEX LAB 09
          </span>
          <span
            className="sneaker-serial text-[12px]"
            style={{
              fontFamily: "'JetBrains Mono', monospace",
              color: current.hex,
            }}
          >
            DROP-09 // 900 NUMBERED PAIRS
          </span>
        </header>

        <div className="my-auto max-w-[560px] py-10">
          <h1
            className="sneaker-hero-h1 text-[48px] leading-[0.92] font-extrabold uppercase tracking-[-0.03em] sm:text-[70px]"
            style={{ fontFamily: "'Syne', sans-serif" }}
          >
            Zero drag carbon runner.
          </h1>
          <p className="mt-5 max-w-[420px] text-[16px] leading-relaxed text-white/70">
            3D-knitted monofilament weave suspended over a nitrogen-infused
            carbon torsion plate. Double-click the 3D sculpture to toggle wireframe.
          </p>

          <div className="pointer-events-auto mt-8 flex flex-wrap gap-3">
            {COLORWAYS.map((cw, idx) => {
              const selected = idx === siteVariant;
              return (
                <button
                  key={cw.name}
                  type="button"
                  onClick={() => {
                    onSelectVariant(idx);
                    window.dispatchEvent(new CustomEvent("hero-ui-action"));
                  }}
                  className="cursor-pointer border px-5 py-3 text-[13px] font-semibold uppercase tracking-wide transition-colors"
                  style={
                    selected
                      ? {
                          backgroundColor: cw.hex,
                          borderColor: cw.hex,
                          color: "#0A0C10",
                        }
                      : {
                          borderColor: "rgba(255,255,255,0.22)",
                          color: "#F2F2F0",
                        }
                  }
                >
                  {cw.name}
                </button>
              );
            })}
          </div>
        </div>

        <div
          className="flex items-center justify-between border-t border-white/15 pt-4 text-[12px] text-white/50"
          style={{ fontFamily: "'JetBrains Mono', monospace" }}
        >
          <span>189G // 88% ENERGY RETURN</span>
          <span>SCROLL FOR TECHNICAL LOOKBOOK</span>
        </div>
      </section>

      {/* Screen 2: Stark Off-White Swiss Lookbook */}
      <section className="sneaker-lookbook pointer-events-auto bg-[#EFEFE9] px-8 py-20 text-[#0B0C0E] md:px-14">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div className="overflow-hidden bg-[#0B0C0E]">
            <img
              src="/generated/hero-sneaker.jpg"
              alt="Vortex Lab 09 woven carbon and cobalt athletic runner"
              className="h-[540px] w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
            />
          </div>

          <div>
            <span
              className="text-[12px] font-medium tracking-[0.18em] uppercase"
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                color: "#2D51BF",
              }}
            >
              AERO CHASSIS BREAKDOWN
            </span>
            <h2
              className="mt-3 text-[40px] leading-[0.98] font-extrabold uppercase sm:text-[52px]"
              style={{ fontFamily: "'Syne', sans-serif" }}
            >
              Built for pace, stripped of mass.
            </h2>

            <div className="mt-10 grid gap-px border border-[#0B0C0E]/15 bg-[#0B0C0E]/15 sm:grid-cols-2">
              {[
                { key: "MASS", val: "189 Grams", sub: "Size US 9 verified" },
                { key: "PLATE", val: "Dual Carbon", sub: "Full-length propulsion fork" },
                { key: "UPPER", val: "Monofilament", sub: "Hydrophobic open weave" },
                { key: "REBOUND", val: "88% Return", sub: "Supercritical nitrogen core" },
              ].map((cell) => (
                <div key={cell.key} className="sneaker-grid-card bg-[#EFEFE9] p-6">
                  <span
                    className="text-[11px] text-[#2D51BF]"
                    style={{ fontFamily: "'JetBrains Mono', monospace" }}
                  >
                    {cell.key}
                  </span>
                  <h3 className="mt-2 text-[22px] font-bold">{cell.val}</h3>
                  <p className="mt-1 text-[13px] text-[#0B0C0E]/65">{cell.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default SneakerSite;
