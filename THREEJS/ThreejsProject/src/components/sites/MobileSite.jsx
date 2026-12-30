import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import React, { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, ScrambleTextPlugin);

const MODES = [
  { label: "Caliber 09", code: "28,800 VPH" },
  { label: "Titanium", code: "GRADE 5 TI" },
  { label: "Telemetry", code: "0.02S DRIFT" },
];

/**
 * CHRONO // AETHER — Minimal Swiss horology & wearable hardware experience over real Watch GLB.
 */
const MobileSite = ({ scrollerRef, siteVariant, onSelectVariant }) => {
  const rootRef = useRef(null);
  const mode = MODES[siteVariant % MODES.length];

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

      gsap.to(".chrono-scramble", {
        duration: 1.0,
        scrambleText: {
          text: mode.code,
          chars: "0123456789ABCDEF",
          revealDelay: 0.1,
        },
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
    { scope: rootRef, dependencies: [siteVariant] }
  );

  return (
    <div
      ref={rootRef}
      className="w-full text-[#F2F4F8]"
      style={{ fontFamily: "var(--font-sans)" }}
    >
      <section className="flex min-h-screen flex-col justify-between px-8 pt-20 pb-10 md:px-16">
        <div
          className="flex items-center justify-between text-[11px] tracking-[0.2em] uppercase text-white/50"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          <span>CHRONO // AETHER</span>
          <span className="chrono-scramble text-[#8AABF8]">{mode.code}</span>
        </div>

        <div className="my-auto max-w-[520px]">
          <h1 className="chrono-h1 text-[52px] leading-[0.94] font-light tracking-[-0.04em] sm:text-[82px]">
            Time, milled{" "}
            <span
              className="italic font-normal text-[#8AABF8]"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              in silence.
            </span>
          </h1>

          <div className="pointer-events-auto mt-10 flex items-center gap-6">
            {MODES.map((m, idx) => (
              <button
                key={m.label}
                type="button"
                onClick={() => {
                  onSelectVariant(idx);
                  window.dispatchEvent(new CustomEvent("hero-ui-action"));
                }}
                className={`cursor-pointer border-b pb-1 text-[13px] transition-colors ${
                  siteVariant === idx
                    ? "border-[#8AABF8] text-[#8AABF8]"
                    : "border-transparent text-white/50 hover:text-white"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div
          className="flex items-center justify-between text-[11px] tracking-[0.16em] uppercase text-white/40"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          <span>SCROLL TO INSPECT CALIBER</span>
          <span>SAPPHIRE • TITANIUM</span>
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
              className="text-[11px] tracking-[0.2em] text-[#8AABF8]"
              style={{ fontFamily: "var(--font-mono)" }}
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
