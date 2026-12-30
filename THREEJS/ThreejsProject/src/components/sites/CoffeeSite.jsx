import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import React, { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const CHAPTERS = [
  { index: "01", label: "First Flush", line: "Quiet steep, stone-milled." },
  { index: "02", label: "Stoneware", line: "Hand-thrown clay craft." },
  { index: "03", label: "78°C Ceremony", line: "Held in stillness." },
];

const TEA_NOTES = [
  { name: "Uji Matcha", accent: "#4E6B40", note: "Jade umami • 78°C" },
  { name: "Hojicha", accent: "#8C5633", note: "Toasted twig • 90°C" },
  { name: "Gyokuro", accent: "#6B6150", note: "Shade-grown • 60°C" },
];

/**
 * KŌHĪ — Pure Instrument Serif + warm ceramic linen matched to Poly Haven tea_set_01.
 */
const CoffeeSite = ({ scrollerRef, siteVariant, onSelectVariant }) => {
  const rootRef = useRef(null);
  const active = TEA_NOTES[siteVariant % TEA_NOTES.length];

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

      gsap.to(".kohi-scroll-bar", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: rootRef.current,
          scroller: scrollerRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
        },
      });

      gsap.utils.toArray(".kohi-chapter").forEach((el) => {
        gsap.from(el, {
          y: 44,
          opacity: 0,
          duration: 0.85,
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
      className="w-full text-[#1C1915]"
      style={{ fontFamily: "var(--font-sans)" }}
    >
      <div
        className="kohi-scroll-bar fixed top-0 left-0 right-0 z-40 h-[2px] origin-left scale-x-0"
        style={{ backgroundColor: active.accent }}
      />

      <section className="flex min-h-screen flex-col justify-between px-8 pt-20 pb-10 md:px-16">
        <div
          className="flex items-center justify-between text-[11px] tracking-[0.22em] uppercase text-[#1C1915]/55"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          <span>KŌHĪ // KYOTO</span>
          <span style={{ color: active.accent }}>{active.note}</span>
        </div>

        <div className="my-auto max-w-[540px]">
          <h1
            className="kohi-h1 text-[62px] leading-[0.88] font-normal tracking-[-0.02em] sm:text-[94px]"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Quiet steep,{" "}
            <span className="italic" style={{ color: active.accent }}>
              warm clay.
            </span>
          </h1>

          <div className="pointer-events-auto mt-10 flex items-center gap-7">
            {TEA_NOTES.map((tea, idx) => (
              <button
                key={tea.name}
                type="button"
                onClick={() => {
                  onSelectVariant(idx);
                  window.dispatchEvent(new CustomEvent("hero-ui-action"));
                }}
                className="cursor-pointer border-b pb-1 text-[13px] font-medium transition-colors"
                style={{
                  borderColor: siteVariant === idx ? tea.accent : "transparent",
                  color: siteVariant === idx ? tea.accent : "rgba(28,25,21,0.5)",
                }}
              >
                {tea.name}
              </button>
            ))}
          </div>
        </div>

        <div
          className="flex items-center justify-between text-[11px] tracking-[0.16em] uppercase text-[#1C1915]/45"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          <span>SCROLL TO ROTATE TEA SET</span>
          <span>CLICK TO INSPECT</span>
        </div>
      </section>

      {CHAPTERS.map((ch) => (
        <section
          key={ch.index}
          className="kohi-chapter flex min-h-[70vh] items-center px-8 md:px-16"
        >
          <div className="max-w-[460px]">
            <span
              className="text-[11px] tracking-[0.22em]"
              style={{ fontFamily: "var(--font-mono)", color: active.accent }}
            >
              {ch.index} — {ch.label.toUpperCase()}
            </span>
            <h2
              className="mt-3 text-[46px] leading-[0.94] font-normal sm:text-[68px]"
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
