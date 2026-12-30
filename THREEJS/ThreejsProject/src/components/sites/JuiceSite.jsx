import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import React, { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const BLENDS = [
  { name: "Blood Orange", hex: "#FF6333", note: "Cold hydraulic • 11.4° Brix" },
  { name: "Yuzu Matcha", hex: "#B8E036", note: "Wild yuzu • First harvest" },
  { name: "Ruby Hibiscus", hex: "#FF3D74", note: "Raw pressed • Zero heat" },
];

/**
 * SOLARIS — Minimal kinetic botanical web experience over real WaterBottle GLB.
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
      className="w-full text-[#F6F5F0]"
      style={{ fontFamily: "var(--font-sans)" }}
    >
      {/* Screen 1 */}
      <section className="flex min-h-screen flex-col justify-between px-8 pt-20 pb-8 md:px-16">
        <div
          className="flex items-center justify-between text-[11px] tracking-[0.2em] uppercase text-white/50"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          <span>SOLARIS // BOTANICALS</span>
          <span style={{ color: active.hex }}>{active.note}</span>
        </div>

        <div className="my-auto max-w-[540px]">
          <h1 className="solaris-h1 text-[52px] leading-[0.94] font-light tracking-[-0.04em] sm:text-[82px]">
            Pressed{" "}
            <span
              className="italic font-normal"
              style={{ fontFamily: "var(--font-serif)", color: active.hex }}
            >
              alive.
            </span>
          </h1>

          <div className="pointer-events-auto mt-10 flex items-center gap-5">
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
            <span>HYDRAULIC COLD-PRESSED</span>
            <span>4-HOUR HARVEST WINDOW</span>
            <span>ZERO PASTEURIZATION</span>
            <span>HYDRAULIC COLD-PRESSED</span>
            <span>4-HOUR HARVEST WINDOW</span>
            <span>ZERO PASTEURIZATION</span>
          </div>
        </div>
      </section>

      {/* Scroll Chapters */}
      {[
        { idx: "01", title: "180-Bar Hydraulic Extraction" },
        { idx: "02", title: "2°C Cold-Chain Bottling" },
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
