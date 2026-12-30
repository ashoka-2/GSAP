import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import React, { useEffect, useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, ScrambleTextPlugin);

const WATCH_THEMES = [
  {
    label: "Surgical White",
    accent: "#DC2626",
    code: "CALIBER 01 // STEEL",
    bg: "radial-gradient(circle at 72% 45%, #242A36 0%, #101319 55%, #07080B 100%)",
  },
  {
    label: "Midnight Gold",
    accent: "#F4B856",
    code: "CALIBER 02 // 18K GOLD",
    bg: "radial-gradient(circle at 72% 45%, #3B2B14 0%, #14100B 55%, #080705 100%)",
  },
  {
    label: "Commerce Green",
    accent: "#4D9A58",
    code: "CALIBER 03 // EMERALD",
    bg: "radial-gradient(circle at 72% 45%, #16331D 0%, #0B180E 55%, #060B07 100%)",
  },
  {
    label: "Khronos Red",
    accent: "#E03E3E",
    code: "CALIBER 04 // RACING",
    bg: "radial-gradient(circle at 72% 45%, #3D1214 0%, #14090A 55%, #090506 100%)",
  },
];

/**
 * CHRONO — Real KHR_materials_variants switching synchronized with stage gradient & GSAP.
 */
const MobileSite = ({
  scrollerRef,
  siteVariant,
  onSelectVariant,
  onStageGradientChange,
}) => {
  const rootRef = useRef(null);
  const mode = WATCH_THEMES[siteVariant % WATCH_THEMES.length];

  useEffect(() => {
    if (onStageGradientChange) {
      onStageGradientChange(mode.bg);
    }
  }, [mode.bg, onStageGradientChange]);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const split = SplitText.create(".chrono-h1", {
        type: "lines, words",
        mask: "lines",
      });

      gsap.from(split.words, {
        yPercent: 110,
        opacity: 0,
        duration: 0.75,
        stagger: 0.045,
        ease: "power3.out",
      });

      gsap.utils.toArray(".chrono-chapter").forEach((el) => {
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
      gsap.to(".chrono-scramble", {
        duration: 0.9,
        scrambleText: {
          text: mode.code,
          chars: "0123456789ABCDEF",
          revealDelay: 0.08,
        },
      });
    },
    { scope: rootRef, dependencies: [mode.code] }
  );

  return (
    <div
      ref={rootRef}
      className="w-full text-[#F2F4F8]"
      style={{ fontFamily: "'Plus Jakarta Sans', var(--font-sans)" }}
    >
      <section className="flex min-h-screen flex-col justify-between px-8 pt-20 pb-10 md:px-16">
        <div
          className="flex items-center justify-between text-[11px] tracking-[0.2em] uppercase text-white/50"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          <span>CHRONO // AETHER</span>
          <span className="chrono-scramble" style={{ color: mode.accent }}>
            {mode.code}
          </span>
        </div>

        <div className="my-auto max-w-[540px]">
          <h1 className="chrono-h1 text-[52px] leading-[0.94] font-light tracking-[-0.04em] sm:text-[84px]">
            Time, milled{" "}
            <span
              className="italic font-normal"
              style={{ fontFamily: "var(--font-serif)", color: mode.accent }}
            >
              in silence.
            </span>
          </h1>

          <div className="pointer-events-auto mt-10 flex flex-wrap items-center gap-6">
            {WATCH_THEMES.map((m, idx) => (
              <button
                key={m.label}
                type="button"
                onClick={() => {
                  onSelectVariant(idx);
                  window.dispatchEvent(new CustomEvent("hero-ui-action"));
                }}
                className="flex cursor-pointer items-center gap-2 border-b pb-1 text-[13px] transition-colors"
                style={{
                  borderColor: siteVariant === idx ? m.accent : "transparent",
                  color: siteVariant === idx ? m.accent : "rgba(242,244,248,0.5)",
                }}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: m.accent }}
                />
                <span>{m.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div
          className="flex items-center justify-between text-[11px] tracking-[0.16em] uppercase text-white/40"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          <span>LIVE KHR_MATERIALS_VARIANTS</span>
          <span>SCROLL TO INSPECT CALIBER</span>
        </div>
      </section>

      {[
        { idx: "01", title: "312 Hand-Finished Parts" },
        { idx: "02", title: "Anti-Reflective Sapphire Dome" },
      ].map((ch) => (
        <section
          key={ch.idx}
          className="chrono-chapter flex min-h-[70vh] items-center px-8 md:px-16"
        >
          <div className="max-w-[440px]">
            <span
              className="text-[11px] tracking-[0.2em]"
              style={{ fontFamily: "var(--font-mono)", color: mode.accent }}
            >
              {ch.idx}
            </span>
            <h2 className="mt-3 text-[40px] leading-[0.98] font-light tracking-[-0.03em] sm:text-[58px]">
              {ch.title}
            </h2>
          </div>
        </section>
      ))}
    </div>
  );
};

export default MobileSite;
