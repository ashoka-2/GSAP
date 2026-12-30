import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import React, { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const EQ_MODES = [
  { name: "Copper Warm", color: "#D49B54", curve: "M 0 28 Q 70 26, 140 28 T 280 28" },
  { name: "Chrome Flat", color: "#C2C7D1", curve: "M 0 34 Q 70 8, 140 24 T 280 14" },
  { name: "Analog Sub", color: "#E87E42", curve: "M 0 10 Q 70 16, 140 34 T 280 40" },
];

/**
 * SONIC MONOLITH — Warm copper-charcoal mastering aesthetic matched to boombox.glb.
 */
const AudioSite = ({ scrollerRef, siteVariant, onSelectVariant }) => {
  const rootRef = useRef(null);
  const eq = EQ_MODES[siteVariant % EQ_MODES.length];

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const split = SplitText.create(".sonic-h1", {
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

      gsap.utils.toArray(".sonic-chapter").forEach((el) => {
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

  return (
    <div
      ref={rootRef}
      className="w-full text-[#F2EDE6]"
      style={{ fontFamily: "'Plus Jakarta Sans', var(--font-sans)" }}
    >
      <section className="flex min-h-screen flex-col justify-between px-8 pt-20 pb-10 md:px-16">
        <div
          className="flex items-center justify-between text-[11px] tracking-[0.2em] uppercase text-white/50"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          <span>SONIC MONOLITH</span>
          <span style={{ color: eq.color }}>ANALOG MASTERING</span>
        </div>

        <div className="my-auto max-w-[540px]">
          <h1 className="sonic-h1 text-[52px] leading-[0.94] font-light tracking-[-0.04em] sm:text-[84px]">
            Pure{" "}
            <span
              className="italic font-normal"
              style={{ fontFamily: "var(--font-serif)", color: eq.color }}
            >
              resonance.
            </span>
          </h1>

          <div className="pointer-events-auto mt-8 flex items-center gap-6">
            {EQ_MODES.map((m, idx) => (
              <button
                key={m.name}
                type="button"
                onClick={() => {
                  onSelectVariant(idx);
                  window.dispatchEvent(new CustomEvent("hero-ui-action"));
                }}
                className="cursor-pointer border-b pb-1 text-[13px] transition-colors"
                style={{
                  color: siteVariant === idx ? m.color : "rgba(242,237,230,0.48)",
                  borderColor: siteVariant === idx ? m.color : "transparent",
                }}
              >
                {m.name}
              </button>
            ))}
          </div>

          <svg viewBox="0 0 280 48" className="mt-6 h-10 w-[240px]" aria-hidden="true">
            <path
              d={eq.curve}
              fill="none"
              stroke={eq.color}
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div
          className="flex items-center justify-between text-[11px] tracking-[0.16em] uppercase text-white/40"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          <span>SCROLL TO ORBIT ACOUSTIC RIG</span>
          <span>COPPER • CHROME • OBSIDIAN</span>
        </div>
      </section>

      {[
        { idx: "01", title: "Standing Wave Field" },
        { idx: "02", title: "Zero-Distortion Chassis" },
      ].map((ch) => (
        <section
          key={ch.idx}
          className="sonic-chapter flex min-h-[70vh] items-center px-8 md:px-16"
        >
          <div className="max-w-[440px]">
            <span
              className="text-[11px] tracking-[0.2em]"
              style={{ fontFamily: "var(--font-mono)", color: eq.color }}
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

export default AudioSite;
