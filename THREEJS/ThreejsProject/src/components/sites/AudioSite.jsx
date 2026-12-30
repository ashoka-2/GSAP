import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import React, { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const EQ_MODES = [
  { name: "Studio Flat", color: "#38BDF8", curve: "M 0 36 Q 80 34, 160 36 T 320 35" },
  { name: "Spatial 360", color: "#3566EF", curve: "M 0 42 Q 70 12, 160 32 T 320 18" },
  { name: "Sub Bass", color: "#818CF8", curve: "M 0 12 Q 70 18, 160 38 T 320 44" },
];

/**
 * SONIC MONOLITH — Acoustic engineering website with live EQ curve & GSAP ScrollTrigger.
 */
const AudioSite = ({ scrollerRef, siteVariant, onSelectVariant }) => {
  const rootRef = useRef(null);
  const eq = EQ_MODES[siteVariant % EQ_MODES.length];

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const split = SplitText.create(".audio-hero-h1", {
        type: "lines, words",
        mask: "lines",
      });

      gsap.from(split.words, {
        yPercent: 105,
        duration: 0.72,
        stagger: 0.045,
        ease: "power3.out",
      });

      gsap.from(".audio-spec-row", {
        y: 26,
        opacity: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".audio-engineering",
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
      className="w-full text-[#EAF0F6]"
      style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif" }}
    >
      {/* Screen 1: Acoustic Studio Hero */}
      <section className="relative flex min-h-screen flex-col justify-between px-8 pt-20 pb-10 md:px-14">
        <header className="pointer-events-auto flex items-center justify-between border-b border-white/10 pb-4">
          <span className="text-[16px] font-semibold tracking-[0.14em] uppercase">
            SONIC MONOLITH
          </span>
          <span
            className="text-[12px]"
            style={{ fontFamily: "'JetBrains Mono', monospace", color: eq.color }}
          >
            24-BIT / 192KHZ LOSSLESS
          </span>
        </header>

        <div className="my-auto max-w-[540px] py-10">
          <h1 className="audio-hero-h1 text-[46px] leading-[0.98] font-semibold tracking-[-0.03em] sm:text-[66px]">
            Silence sculpted in brushed titanium.
          </h1>
          <p className="mt-5 max-w-[420px] text-[16px] leading-relaxed text-white/70">
            40mm beryllium-coated dynamic drivers paired with an eight-mic
            adaptive cancellation array and spatial head tracking.
          </p>

          <div className="pointer-events-auto mt-8 flex flex-wrap gap-3">
            {EQ_MODES.map((mode, idx) => (
              <button
                key={mode.name}
                type="button"
                onClick={() => {
                  onSelectVariant(idx);
                  window.dispatchEvent(new CustomEvent("hero-ui-action"));
                }}
                className="cursor-pointer border px-5 py-2.5 text-[13px] font-medium transition-colors"
                style={
                  siteVariant === idx
                    ? {
                        backgroundColor: mode.color,
                        borderColor: mode.color,
                        color: "#070A0F",
                      }
                    : {
                        borderColor: "rgba(255,255,255,0.2)",
                        color: "#EAF0F6",
                      }
                }
              >
                {mode.name}
              </button>
            ))}
          </div>

          <div className="mt-6 max-w-[340px] border border-white/10 bg-black/35 p-4 backdrop-blur-md">
            <div
              className="flex justify-between text-[11px] text-white/55"
              style={{ fontFamily: "'JetBrains Mono', monospace" }}
            >
              <span>EQ RESPONSE</span>
              <span style={{ color: eq.color }}>{eq.name.toUpperCase()}</span>
            </div>
            <svg viewBox="0 0 320 56" className="mt-2 h-12 w-full" aria-hidden="true">
              <path
                d={eq.curve}
                fill="none"
                stroke={eq.color}
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        <div
          className="flex items-center justify-between border-t border-white/10 pt-4 text-[12px] text-white/50"
          style={{ fontFamily: "'JetBrains Mono', monospace" }}
        >
          <span>40MM BERYLLIUM // 48DB HYBRID ANC</span>
          <span>SCROLL FOR ACOUSTIC LAB</span>
        </div>
      </section>

      {/* Screen 2: Acoustic Lab Section */}
      <section className="audio-engineering pointer-events-auto bg-[#0C1018] px-8 py-20 md:px-14">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <p
              className="text-[12px] tracking-[0.18em] uppercase"
              style={{ fontFamily: "'JetBrains Mono', monospace", color: eq.color }}
            >
              ACOUSTIC CHAMBER METRICS
            </p>
            <h2 className="mt-3 text-[38px] leading-[1.04] font-semibold sm:text-[48px]">
              Studio-grade linearity without cables.
            </h2>

            <div className="mt-10 divide-y divide-white/10 border-y border-white/10">
              {[
                { label: "TRANSDUCER", val: "40mm Pure Beryllium", note: "4Hz — 42kHz frequency response" },
                { label: "NOISE FLOOR", val: "-48dB Adaptive ANC", note: "200k samples/sec real-time phase" },
                { label: "ENDURANCE", val: "42 Hours Lossless", note: "USB-C fast charge 5m → 5h" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="audio-spec-row flex flex-col justify-between gap-2 py-6 sm:flex-row sm:items-center"
                >
                  <div>
                    <span
                      className="text-[11px]"
                      style={{ fontFamily: "'JetBrains Mono', monospace", color: eq.color }}
                    >
                      {item.label}
                    </span>
                    <h3 className="mt-1 text-[22px] font-semibold">{item.val}</h3>
                  </div>
                  <span className="text-[14px] text-white/60">{item.note}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="overflow-hidden border border-white/10 bg-[#07090D]">
            <img
              src="/generated/hero-audio.jpg"
              alt="Sonic Monolith brushed titanium studio headphones"
              className="h-[520px] w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
            />
          </div>
        </div>
      </section>
    </div>
  );
};

export default AudioSite;
