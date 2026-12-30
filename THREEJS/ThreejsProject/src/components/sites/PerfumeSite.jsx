import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import React, { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const CHAPTERS = [
  { idx: "01", note: "Top", line: "Dew on rose petal." },
  { idx: "02", note: "Heart", line: "Optical crystal & stem." },
  { idx: "03", note: "Base", line: "Warm sunlit plaster." },
];

const MOODS = [
  { name: "Rose Petal", hex: "#A84E65", code: "BOTANICAL 01" },
  { name: "Sage Stem", hex: "#5A7557", code: "BOTANICAL 02" },
  { name: "Warm Clay", hex: "#8F654D", code: "BOTANICAL 03" },
];

/**
 * MAISON LUMIÈRE — Gallery-light alabaster & blush editorial site matched to glass_vase.glb.
 */
const PerfumeSite = ({ scrollerRef, siteVariant, onSelectVariant }) => {
  const rootRef = useRef(null);
  const mood = MOODS[siteVariant % MOODS.length];

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const split = SplitText.create(".maison-h1", {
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

      gsap.utils.toArray(".maison-chapter").forEach((el) => {
        gsap.from(el, {
          y: 36,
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
      className="w-full text-[#22181C]"
      style={{ fontFamily: "var(--font-sans)" }}
    >
      <section className="flex min-h-screen flex-col justify-between px-8 pt-20 pb-10 md:px-16">
        <div
          className="flex items-center justify-between text-[11px] tracking-[0.22em] uppercase text-[#22181C]/55"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          <span>MAISON LUMIÈRE</span>
          <span style={{ color: mood.hex }}>{mood.code}</span>
        </div>

        <div className="my-auto max-w-[540px]">
          <h1
            className="maison-h1 text-[60px] leading-[0.88] font-normal tracking-[-0.02em] sm:text-[90px]"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Fragile light,{" "}
            <span className="italic" style={{ color: mood.hex }}>
              held in glass.
            </span>
          </h1>

          <div className="pointer-events-auto mt-10 flex items-center gap-6">
            {MOODS.map((m, idx) => (
              <button
                key={m.name}
                type="button"
                onClick={() => {
                  onSelectVariant(idx);
                  window.dispatchEvent(new CustomEvent("hero-ui-action"));
                }}
                className="cursor-pointer border-b pb-1 text-[13px] font-medium transition-colors"
                style={{
                  borderColor: siteVariant === idx ? m.hex : "transparent",
                  color: siteVariant === idx ? m.hex : "rgba(34,24,28,0.48)",
                }}
              >
                {m.name}
              </button>
            ))}
          </div>
        </div>

        <div
          className="flex items-center justify-between text-[11px] tracking-[0.16em] uppercase text-[#22181C]/45"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          <span>SCROLL FOR BOTANICAL NOTES</span>
          <span>OPTICAL CRYSTAL</span>
        </div>
      </section>

      {CHAPTERS.map((ch) => (
        <section
          key={ch.idx}
          className="maison-chapter flex min-h-[70vh] items-center px-8 md:px-16"
        >
          <div className="max-w-[460px]">
            <span
              className="text-[11px] tracking-[0.22em]"
              style={{ fontFamily: "var(--font-mono)", color: mood.hex }}
            >
              {ch.idx} — {ch.note.toUpperCase()}
            </span>
            <h2
              className="mt-3 text-[46px] leading-[0.94] font-normal italic sm:text-[66px]"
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

export default PerfumeSite;
