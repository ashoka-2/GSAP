import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import React, { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const BLENDS = [
  { name: "Glacial Mineral", hex: "#5CE0D2", note: "pH 8.4 • Alpine Spring" },
  { name: "Ice Electrolyte", hex: "#A5F3FC", note: "0g Sugar • Sea Salt" },
  { name: "Botanical Mint", hex: "#82D4A5", note: "Cold Infused • Chlorophyll" },
];

/**
 * SOLARIS — Glacial mineral & steel aesthetic matched to WaterBottle.glb.
 */
const JuiceSite = ({ scrollerRef, siteVariant, onSelectVariant }) => {
  const rootRef = useRef(null);
  const active = BLENDS[siteVariant % BLENDS.length];

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const split = SplitText.create(".solaris-h1", {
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

      gsap.to(".solaris-marquee", {
        xPercent: -50,
        repeat: -1,
        duration: 20,
        ease: "none",
      });

      gsap.utils.toArray(".solaris-chapter").forEach((el) => {
        gsap.from(el, {
          y: 36,
          opacity: 0,
          duration: 0.75,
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

  return (
    <div
      ref={rootRef}
      className="w-full text-[#EEF4F4]"
      style={{ fontFamily: "'Plus Jakarta Sans', var(--font-sans)" }}
    >
      <section className="flex min-h-screen flex-col justify-between px-8 pt-20 pb-8 md:px-16">
        <div
          className="flex items-center justify-between text-[11px] tracking-[0.2em] uppercase text-white/50"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          <span>SOLARIS // MINERAL</span>
          <span style={{ color: active.hex }}>{active.note}</span>
        </div>

        <div className="my-auto max-w-[540px]">
          <h1 className="solaris-h1 text-[52px] leading-[0.94] font-light tracking-[-0.04em] sm:text-[84px]">
            Pure{" "}
            <span
              className="italic font-normal"
              style={{ fontFamily: "var(--font-serif)", color: active.hex }}
            >
              mineral.
            </span>
          </h1>

          <div className="pointer-events-auto mt-10 flex items-center gap-6">
            {BLENDS.map((blend, idx) => {
              const selected = idx === siteVariant;
              return (
                <button
                  key={blend.name}
                  type="button"
                  onClick={() => {
                    onSelectVariant(idx);
                    window.dispatchEvent(new CustomEvent("hero-ui-action"));
                  }}
                  className="flex cursor-pointer items-center gap-2.5 text-[13px] transition-opacity"
                  style={{ opacity: selected ? 1 : 0.45 }}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: blend.hex }}
                  />
                  <span>{blend.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div
          className="overflow-hidden border-t border-white/10 pt-3 text-[11px] tracking-[0.2em] uppercase text-white/40"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          <div className="solaris-marquee flex w-max gap-12 whitespace-nowrap">
            <span>DOUBLE-WALL TITANIUM STEEL</span>
            <span>24H COLD RETENTION</span>
            <span>ALPINE MINERAL INFUSION</span>
            <span>DOUBLE-WALL TITANIUM STEEL</span>
            <span>24H COLD RETENTION</span>
            <span>ALPINE MINERAL INFUSION</span>
          </div>
        </div>
      </section>

      {[
        { idx: "01", title: "Brushed Steel Thermal Core" },
        { idx: "02", title: "Zero-Plastic Botanical Seal" },
      ].map((ch) => (
        <section
          key={ch.idx}
          className="solaris-chapter flex min-h-[70vh] items-center px-8 md:px-16"
        >
          <div className="max-w-[440px]">
            <span
              className="text-[11px] tracking-[0.2em]"
              style={{ fontFamily: "var(--font-mono)", color: active.hex }}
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

export default JuiceSite;
