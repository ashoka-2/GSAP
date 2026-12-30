import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import React, { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const CHAPTERS = [
  { idx: "01", note: "Top", line: "Calabrian bergamot." },
  { idx: "02", note: "Heart", line: "Florentine iris & glass." },
  { idx: "03", note: "Base", line: "Aged cedarwood." },
];

/**
 * MAISON LUMIÈRE — Minimal Parisian editorial site over real GlassVaseFlowers GLB.
 */
const PerfumeSite = ({ scrollerRef, siteVariant, onSelectVariant }) => {
  const rootRef = useRef(null);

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
      className="w-full text-[#F6EFEA]"
      style={{ fontFamily: "var(--font-sans)" }}
    >
      <section className="flex min-h-screen flex-col justify-between px-8 pt-20 pb-10 md:px-16">
        <div
          className="flex items-center justify-between text-[11px] tracking-[0.22em] uppercase text-white/50"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          <span>MAISON LUMIÈRE</span>
          <span>GRASSE // 43.6584° N</span>
        </div>

        <div className="my-auto max-w-[520px]">
          <h1
            className="maison-h1 text-[58px] leading-[0.9] font-normal tracking-[-0.02em] sm:text-[86px]"
            style={{ fontFamily: "var(--font-serif)" }}
          >
            Fragile light,{" "}
            <span className="italic text-[#E5A96D]">held in glass.</span>
          </h1>

          <div className="pointer-events-auto mt-10 flex items-center gap-6">
            {["Extrait", "Eau de Parfum", "Atelier"].map((ed, idx) => (
              <button
                key={ed}
                type="button"
                onClick={() => {
                  onSelectVariant(idx);
                  window.dispatchEvent(new CustomEvent("hero-ui-action"));
                }}
                className={`cursor-pointer border-b pb-1 text-[13px] transition-colors ${
                  siteVariant === idx
                    ? "border-[#E5A96D] text-[#E5A96D]"
                    : "border-transparent text-white/50 hover:text-white"
                }`}
              >
                {ed}
              </button>
            ))}
          </div>
        </div>

        <div
          className="flex items-center justify-between text-[11px] tracking-[0.16em] uppercase text-white/40"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          <span>SCROLL FOR OLFACTORY NOTES</span>
          <span>REFRACTIVE GLASS</span>
        </div>
      </section>

      {CHAPTERS.map((ch) => (
        <section
          key={ch.idx}
          className="maison-chapter flex min-h-[70vh] items-center px-8 md:px-16"
        >
          <div className="max-w-[440px]">
            <span
              className="text-[11px] tracking-[0.22em] text-[#E5A96D]"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              {ch.idx} — {ch.note.toUpperCase()}
            </span>
            <h2
              className="mt-3 text-[44px] leading-[0.96] font-normal italic sm:text-[64px]"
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
