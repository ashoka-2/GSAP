import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import React, { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const CHAPTERS = [
  { index: "01", label: "First Flush", line: "Quiet steep, stone-milled." },
  { index: "02", label: "Porcelain", line: "Translucent kiln craft." },
  { index: "03", label: "93°C Ceremony", line: "Held in stillness." },
];

/**
 * KŌHĪ — Ultra-minimal floating editorial typography over live 3D Teacup GLB.
 */
const CoffeeSite = ({ scrollerRef, siteVariant, onSelectVariant }) => {
  const rootRef = useRef(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const split = SplitText.create(".kohi-h1", {
        type: "lines, words",
        mask: "lines",
      });

      gsap.from(split.words, {
        yPercent: 110,
        opacity: 0,
        duration: 0.9,
        stagger: 0.055,
        ease: "power3.out",
      });

      gsap.utils.toArray(".kohi-chapter").forEach((el) => {
        gsap.from(el, {
          y: 40,
          opacity: 0,
          duration: 0.8,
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
      className="w-full text-[#F4EDE4]"
      style={{ fontFamily: "var(--font-sans)" }}
    >
      {/* Screen 1: Airy Negative-Space Hero */}
      <section className="flex min-h-screen flex-col justify-between px-8 pt-20 pb-10 md:px-16">
        <div className="flex items-center justify-between text-[11px] tracking-[0.2em] uppercase text-white/50" style={{ fontFamily: "var(--font-mono)" }}>
          <span>KŌHĪ // KYOTO</span>
          <span>35.0116° N</span>
        </div>

        <div className="my-auto max-w-[520px]">
          <h1
            className="kohi-h1 text-[58px] leading-[0.9] font-normal tracking-[-0.02em] sm:text-[88px]"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Quiet <span className="italic text-[#D99B66]">steep.</span>
          </h1>

          <div className="pointer-events-auto mt-10 flex items-center gap-6">
            {["Matcha", "Sencha", "Oolong"].map((tea, idx) => (
              <button
                key={tea}
                type="button"
                onClick={() => {
                  onSelectVariant(idx);
                  window.dispatchEvent(new CustomEvent("hero-ui-action"));
                }}
                className={`cursor-pointer border-b pb-1 text-[13px] transition-colors ${
                  siteVariant === idx
                    ? "border-[#D99B66] text-[#D99B66]"
                    : "border-transparent text-white/55 hover:text-white"
                }`}
              >
                {tea}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] tracking-[0.16em] uppercase text-white/40" style={{ fontFamily: "var(--font-mono)" }}>
          <span>SCROLL TO ORBIT VESSEL</span>
          <span>DRAG • CLICK • DOUBLE-CLICK</span>
        </div>
      </section>

      {/* Screen 2 & 3: Minimal Scroll Chapters (No filled boxes) */}
      {CHAPTERS.map((ch) => (
        <section
          key={ch.index}
          className="kohi-chapter flex min-h-[70vh] items-center px-8 md:px-16"
        >
          <div className="max-w-[440px]">
            <span
              className="text-[11px] tracking-[0.22em] text-[#D99B66]"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              {ch.index} — {ch.label.toUpperCase()}
            </span>
            <h2
              className="mt-3 text-[44px] leading-[0.96] font-normal sm:text-[64px]"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              {ch.line}
            </h2>
          </div>
        </section>
      ))}
    </div>
  );
};

export default CoffeeSite;
