import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import React, { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const FLAVORS = [
  {
    name: "Blood Orange",
    accent: "#FF5C2B",
    code: "01 / CITRUS",
    ingredients: "Sicilian blood orange, Meyer lemon, cold ginger root",
    brix: "11.4° Brix",
  },
  {
    name: "Matcha Yuzu",
    accent: "#B7D938",
    code: "02 / BOTANICAL",
    ingredients: "First-harvest yuzu, ceremonial matcha, crisp cucumber",
    brix: "8.2° Brix",
  },
  {
    name: "Ruby Hibiscus",
    accent: "#E6396B",
    code: "03 / FLORAL",
    ingredients: "Pressed pomegranate, wild hibiscus, tart pink grapefruit",
    brix: "10.6° Brix",
  },
];

/**
 * SOLARIS ELIXIR — Cold-pressed botanical juice website with GSAP marquee & SplitText.
 */
const JuiceSite = ({ scrollerRef, siteVariant, onSelectVariant }) => {
  const rootRef = useRef(null);
  const currentFlavor = FLAVORS[siteVariant % FLAVORS.length];

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const split = SplitText.create(".juice-hero-h1", {
        type: "lines, chars",
        mask: "lines",
      });

      gsap.from(split.chars, {
        yPercent: 105,
        duration: 0.65,
        stagger: 0.015,
        ease: "power3.out",
      });

      gsap.to(".juice-marquee-track", {
        xPercent: -50,
        repeat: -1,
        duration: 18,
        ease: "none",
      });

      gsap.from(".juice-step-card", {
        y: 36,
        opacity: 0,
        duration: 0.65,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".juice-steps-grid",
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
      className="w-full text-[#F8F5EE]"
      style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif" }}
    >
      {/* Screen 1: Botanical Hero */}
      <section className="relative flex min-h-screen flex-col justify-between px-8 pt-20 pb-8 md:px-14">
        <header className="pointer-events-auto flex items-center justify-between border-b border-white/15 pb-4">
          <span
            className="text-[20px] font-extrabold tracking-tight"
            style={{ fontFamily: "'Syne', sans-serif" }}
          >
            SOLARIS
          </span>
          <div className="flex items-center gap-6 text-[13px] text-white/75">
            <span>Cold-Pressed</span>
            <span>Valencia & Kyoto</span>
          </div>
        </header>

        <div className="my-auto max-w-[560px] py-10">
          <span
            className="inline-block text-[12px] font-medium tracking-[0.2em] uppercase"
            style={{ color: currentFlavor.accent }}
          >
            {currentFlavor.code}
          </span>
          <h1
            className="juice-hero-h1 mt-4 text-[48px] leading-[0.95] font-extrabold tracking-[-0.03em] uppercase sm:text-[68px]"
            style={{ fontFamily: "'Syne', sans-serif" }}
          >
            Raw citrus pressed alive.
          </h1>
          <p className="mt-5 max-w-[420px] text-[16px] leading-relaxed text-white/75">
            {currentFlavor.ingredients} — hydraulic pressed within four hours of
            picking, never heat pasteurized.
          </p>

          <div className="pointer-events-auto mt-8 flex flex-wrap gap-2">
            {FLAVORS.map((flavor, idx) => {
              const active = idx === siteVariant;
              return (
                <button
                  key={flavor.name}
                  type="button"
                  onClick={() => {
                    onSelectVariant(idx);
                    window.dispatchEvent(new CustomEvent("hero-ui-action"));
                  }}
                  className="cursor-pointer border px-5 py-3 text-[13px] font-semibold uppercase tracking-wide transition-all duration-150"
                  style={
                    active
                      ? {
                          backgroundColor: flavor.accent,
                          borderColor: flavor.accent,
                          color: "#0D1A12",
                        }
                      : {
                          borderColor: "rgba(255,255,255,0.22)",
                          color: "#F8F5EE",
                        }
                  }
                >
                  {flavor.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Continuous GSAP Marquee Ticker */}
        <div className="overflow-hidden border-y border-white/15 py-3">
          <div className="juice-marquee-track flex w-max gap-10 whitespace-nowrap text-[12px] font-semibold tracking-[0.22em] uppercase text-white/70">
            <span>HYDRAULIC COLD-PRESSED</span>
            <span>•</span>
            <span>ZERO ADDED SUGAR</span>
            <span>•</span>
            <span>4-HOUR HARVEST WINDOW</span>
            <span>•</span>
            <span>HIGH-PRESSURE SEALED</span>
            <span>•</span>
            <span>HYDRAULIC COLD-PRESSED</span>
            <span>•</span>
            <span>ZERO ADDED SUGAR</span>
            <span>•</span>
            <span>4-HOUR HARVEST WINDOW</span>
            <span>•</span>
            <span>HIGH-PRESSURE SEALED</span>
          </div>
        </div>
      </section>

      {/* Screen 2: Sun-Bleached Cream Editorial Breakdown */}
      <section className="pointer-events-auto bg-[#FBF8F1] px-8 py-20 text-[#0D2419] md:px-14">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-2 lg:items-center">
          <div className="overflow-hidden bg-[#0D2419]">
            <img
              src="/generated/hero-juice.jpg"
              alt="Cold-pressed blood orange and yuzu glass bottle"
              className="h-[540px] w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
            />
          </div>

          <div>
            <span
              className="text-[12px] font-semibold tracking-[0.18em] uppercase"
              style={{ color: currentFlavor.accent }}
            >
              Active Blend • {currentFlavor.brix}
            </span>
            <h2
              className="mt-3 text-[40px] leading-[1.02] font-extrabold tracking-tight uppercase sm:text-[52px]"
              style={{ fontFamily: "'Syne', sans-serif" }}
            >
              {currentFlavor.name}
            </h2>
            <p className="mt-4 text-[16px] leading-relaxed text-[#0D2419]/75">
              {currentFlavor.ingredients}. Cold-chain bottled in UV-frosted glass
              to preserve live vitamin C and volatile citrus oils.
            </p>

            <div className="juice-steps-grid mt-10 grid gap-4 sm:grid-cols-3">
              {[
                { num: "01", title: "Dawn Pick", text: "Tree-ripened groves" },
                { num: "02", title: "180 Bar", text: "Slow hydraulic press" },
                { num: "03", title: "2°C Seal", text: "No thermal shock" },
              ].map((step) => (
                <div
                  key={step.num}
                  className="juice-step-card border border-[#0D2419]/15 bg-white p-5"
                >
                  <span
                    className="text-[12px] font-bold"
                    style={{ color: currentFlavor.accent }}
                  >
                    {step.num}
                  </span>
                  <h3 className="mt-2 text-[18px] font-bold">{step.title}</h3>
                  <p className="mt-1 text-[13px] text-[#0D2419]/65">{step.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default JuiceSite;
