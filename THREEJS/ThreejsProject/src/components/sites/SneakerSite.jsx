import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import React, { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, ScrambleTextPlugin);

const DROPS = [
  { name: "Cobalt", hex: "#3566EF", code: "LAB-09 // 189G" },
  { name: "Cyan", hex: "#00D4FF", code: "AERO // 88% RETURN" },
  { name: "Chalk", hex: "#E8E8E4", code: "MONO // 900 PAIRS" },
];

/**
 * VORTEX 09 — Minimal brutalist drop experience over real MaterialsVariantsShoe GLB.
 */
const SneakerSite = ({ scrollerRef, siteVariant, onSelectVariant }) => {
  const rootRef = useRef(null);
  const active = DROPS[siteVariant % DROPS.length];

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const split = SplitText.create(".vortex-h1", {
        type: "lines, chars",
        mask: "lines",
      });

      gsap.from(split.chars, {
        yPercent: 110,
        duration: 0.6,
        stagger: 0.016,
        ease: "power3.out",
      });

      gsap.to(".vortex-code", {
        duration: 0.9,
        scrambleText: {
          text: active.code,
          chars: "09VX#",
          revealDelay: 0.1,
        },
      });

      gsap.utils.toArray(".vortex-chapter").forEach((el) => {
        gsap.from(el, {
          y: 36,
          opacity: 0,
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            scroller: scrollerRef.current,
            start: "top 75%",
            once: true,
          },
        });
      });

      ScrollTrigger.refresh();
    },
    { scope: rootRef, dependencies: [siteVariant] }
  );

  return (
    <div
      ref={rootRef}
      className="w-full text-[#F2F2F0]"
      style={{ fontFamily: "var(--font-sans)" }}
    >
      <section className="flex min-h-screen flex-col justify-between px-8 pt-20 pb-10 md:px-16">
        <div
          className="flex items-center justify-between text-[11px] tracking-[0.2em] uppercase text-white/50"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          <span>VORTEX // 09</span>
          <span className="vortex-code" style={{ color: active.hex }}>
            {active.code}
          </span>
        </div>

        <div className="my-auto max-w-[540px]">
          <h1 className="vortex-h1 text-[54px] leading-[0.9] font-medium tracking-[-0.04em] sm:text-[86px]">
            Zero{" "}
            <span
              className="italic font-normal"
              style={{ fontFamily: "var(--font-serif)", color: active.hex }}
            >
              drag.
            </span>
          </h1>

          <div className="pointer-events-auto mt-10 flex items-center gap-6">
            {DROPS.map((d, idx) => (
              <button
                key={d.name}
                type="button"
                onClick={() => {
                  onSelectVariant(idx);
                  window.dispatchEvent(new CustomEvent("hero-ui-action"));
                }}
                className="flex cursor-pointer items-center gap-2 text-[13px] transition-opacity"
                style={{ opacity: siteVariant === idx ? 1 : 0.45 }}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: d.hex }}
                />
                <span>{d.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div
          className="flex items-center justify-between text-[11px] tracking-[0.16em] uppercase text-white/40"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          <span>DOUBLE-CLICK SHOE FOR WIREFRAME</span>
          <span>SCROLL TO ROTATE</span>
        </div>
      </section>

      {[
        { idx: "01", title: "Monofilament Weave" },
        { idx: "02", title: "Dual Carbon Fork" },
      ].map((ch) => (
        <section
          key={ch.idx}
          className="vortex-chapter flex min-h-[70vh] items-center px-8 md:px-16"
        >
          <div className="max-w-[440px]">
            <span
              className="text-[11px] tracking-[0.2em]"
              style={{ fontFamily: "var(--font-mono)", color: active.hex }}
            >
              {ch.idx}
            </span>
            <h2 className="mt-3 text-[42px] leading-[0.98] font-light tracking-[-0.03em] sm:text-[60px]">
              {ch.title}
            </h2>
          </div>
        </section>
      ))}
    </div>
  );
};

export default SneakerSite;
