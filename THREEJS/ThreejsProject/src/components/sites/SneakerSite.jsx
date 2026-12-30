import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import React, { useEffect, useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, ScrambleTextPlugin);

const SHOE_VARIANTS = [
  {
    name: "Midnight",
    hex: "#4E74FF",
    code: "VARIANT 01 // MIDNIGHT",
    bg: "radial-gradient(circle at 72% 45%, #1A2447 0%, #0C101E 55%, #06080E 100%)",
  },
  {
    name: "Beach",
    hex: "#2FB8B0",
    code: "VARIANT 02 // COASTAL SAND",
    bg: "radial-gradient(circle at 72% 45%, #244446 0%, #152124 55%, #0B1012 100%)",
  },
  {
    name: "Street",
    hex: "#EF5335",
    code: "VARIANT 03 // ASPHALT",
    bg: "radial-gradient(circle at 72% 45%, #3B201C 0%, #161517 55%, #0A0A0B 100%)",
  },
];

/**
 * VORTEX 09 — Real KHR_materials_variants switching synchronized with sneaker texture & stage.
 */
const SneakerSite = ({
  scrollerRef,
  siteVariant,
  onSelectVariant,
  onStageGradientChange,
}) => {
  const rootRef = useRef(null);
  const active = SHOE_VARIANTS[siteVariant % SHOE_VARIANTS.length];

  useEffect(() => {
    if (onStageGradientChange) {
      onStageGradientChange(active.bg);
    }
  }, [active.bg, onStageGradientChange]);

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
    { scope: rootRef }
  );

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.to(".vortex-code", {
        duration: 0.9,
        scrambleText: {
          text: active.code,
          chars: "09VX#",
          revealDelay: 0.08,
        },
      });
    },
    { scope: rootRef, dependencies: [active.code] }
  );

  return (
    <div
      ref={rootRef}
      className="w-full text-[#F2F2F0]"
      style={{ fontFamily: "'Plus Jakarta Sans', var(--font-sans)" }}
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
          <h1 className="vortex-h1 text-[54px] leading-[0.9] font-medium tracking-[-0.04em] sm:text-[88px]">
            Zero{" "}
            <span
              className="italic font-normal"
              style={{ fontFamily: "var(--font-serif)", color: active.hex }}
            >
              drag.
            </span>
          </h1>

          <div className="pointer-events-auto mt-10 flex items-center gap-6">
            {SHOE_VARIANTS.map((d, idx) => (
              <button
                key={d.name}
                type="button"
                onClick={() => {
                  onSelectVariant(idx);
                  window.dispatchEvent(new CustomEvent("hero-ui-action"));
                }}
                className="flex cursor-pointer items-center gap-2 border-b pb-1 text-[13px] transition-opacity"
                style={{
                  opacity: siteVariant === idx ? 1 : 0.45,
                  borderColor: siteVariant === idx ? d.hex : "transparent",
                }}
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
          <span>REAL PBR VARIANT TEXTURES</span>
          <span>DOUBLE-CLICK SHOE FOR WIREFRAME</span>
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
