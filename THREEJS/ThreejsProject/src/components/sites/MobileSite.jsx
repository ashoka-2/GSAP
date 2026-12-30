import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import React, { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, ScrambleTextPlugin);

const FINISHES = [
  { name: "Natural Titanium", hex: "#A3ABB9", code: "TI-01" },
  { name: "Cobalt Blue", hex: "#3566EF", code: "CB-02" },
  { name: "Obsidian Matte", hex: "#2A2E39", code: "OB-03" },
];

/**
 * AETHER X — Precision hardware launch website with ScrambleText & exploded ScrollTrigger layers.
 */
const MobileSite = ({ scrollerRef, siteVariant, onSelectVariant }) => {
  const rootRef = useRef(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const split = SplitText.create(".mobile-hero-title", {
        type: "lines, words",
        mask: "lines",
      });

      gsap.from(split.words, {
        yPercent: 110,
        duration: 0.7,
        stagger: 0.04,
        ease: "power3.out",
      });

      gsap.to(".mobile-scramble", {
        duration: 1.1,
        scrambleText: {
          text: "AETHER X // 3NM NEURAL SILICON",
          chars: "01X#",
          revealDelay: 0.15,
        },
      });

      gsap.from(".mobile-spec-cell", {
        y: 28,
        opacity: 0,
        duration: 0.55,
        stagger: 0.09,
        ease: "power2.out",
        scrollTrigger: {
          trigger: ".mobile-specs-section",
          scroller: scrollerRef.current,
          start: "top 80%",
          once: true,
        },
      });

      ScrollTrigger.refresh();
    },
    { scope: rootRef }
  );

  return (
    <div
      ref={rootRef}
      className="w-full text-[#F4F6FA]"
      style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif" }}
    >
      {/* Screen 1: Hardware Launch Hero */}
      <section className="relative flex min-h-screen flex-col justify-between px-8 pt-20 pb-10 md:px-14">
        <header className="pointer-events-auto flex items-center justify-between border-b border-white/10 pb-4">
          <span className="text-[16px] font-semibold tracking-[0.12em]">
            AETHER
          </span>
          <span
            className="mobile-scramble text-[12px] text-[#8AABF8]"
            style={{ fontFamily: "'JetBrains Mono', monospace" }}
          >
            AETHER X // 3NM NEURAL SILICON
          </span>
        </header>

        <div className="my-auto max-w-[540px] py-10">
          <h1 className="mobile-hero-title text-[46px] leading-[0.98] font-semibold tracking-[-0.03em] sm:text-[66px]">
            Carved in Grade-5 titanium.
          </h1>
          <p className="mt-5 max-w-[420px] text-[16px] leading-relaxed text-white/70">
            Zero-bezel 120Hz micro-OLED fused to a milled titanium frame. Scroll
            or click the device to explode its internal silicon architecture.
          </p>

          <div className="pointer-events-auto mt-8 flex flex-wrap items-center gap-3">
            {FINISHES.map((finish, idx) => {
              const selected = idx === siteVariant;
              return (
                <button
                  key={finish.code}
                  type="button"
                  onClick={() => {
                    onSelectVariant(idx);
                    window.dispatchEvent(new CustomEvent("hero-ui-action"));
                  }}
                  className={`flex cursor-pointer items-center gap-2.5 border px-4 py-2.5 text-[13px] font-medium transition-colors ${
                    selected
                      ? "border-[#3566EF] bg-[#3566EF]/20 text-white"
                      : "border-white/15 bg-black/30 text-white/70 hover:border-white/35"
                  }`}
                >
                  <span
                    className="h-3 w-3 rounded-full border border-white/40"
                    style={{ backgroundColor: finish.hex }}
                  />
                  <span>{finish.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div
          className="flex items-center justify-between border-t border-white/10 pt-4 text-[12px] text-white/50"
          style={{ fontFamily: "'JetBrains Mono', monospace" }}
        >
          <span>SCROLL TO EXPLODE 3D CHASSIS</span>
          <span>168G // IP68 // 120HZ</span>
        </div>
      </section>

      {/* Screen 2: Exploded Architecture Telemetry */}
      <section className="mobile-specs-section pointer-events-auto bg-[#0D111A] px-8 py-20 md:px-14">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1fr_0.9fr] lg:items-center">
          <div>
            <p
              className="text-[12px] tracking-[0.18em] text-[#8AABF8]"
              style={{ fontFamily: "'JetBrains Mono', monospace" }}
            >
              INTERNAL ARCHITECTURE
            </p>
            <h2 className="mt-3 text-[38px] leading-[1.04] font-semibold tracking-tight sm:text-[48px]">
              Three precision layers, zero wasted millimeter.
            </h2>

            <div className="mt-10 grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2">
              {[
                { label: "DISPLAY LAYER", value: "120Hz LTPO OLED", detail: "2,800 nits peak sapphire glass" },
                { label: "NEURAL SILICON", value: "3nm Aether N1", detail: "42 TOPS dedicated spatial engine" },
                { label: "CHASSIS ALLOY", value: "Grade-5 Titanium", detail: "CNC micro-blasted unibody" },
                { label: "TRIPLE OPTICS", value: "50MP Periscope", detail: "f/1.4 variable titanium aperture" },
              ].map((spec) => (
                <div key={spec.label} className="mobile-spec-cell bg-[#0D111A] p-6">
                  <span
                    className="text-[11px] text-[#8AABF8]"
                    style={{ fontFamily: "'JetBrains Mono', monospace" }}
                  >
                    {spec.label}
                  </span>
                  <h3 className="mt-2 text-[22px] font-semibold">{spec.value}</h3>
                  <p className="mt-1 text-[14px] text-white/60">{spec.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="overflow-hidden border border-white/10 bg-[#07090E]">
            <img
              src="/generated/hero-mobile.jpg"
              alt="Aether X titanium smartphone studio profile"
              className="h-[520px] w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
            />
          </div>
        </div>
      </section>
    </div>
  );
};

export default MobileSite;
