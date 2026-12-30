import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import React, { useRef, useState } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const HARVESTS = [
  {
    lot: "LOT 01 / ETHIOPIA",
    name: "Yirgacheffe Kochere",
    notes: "Bergamot peel, jasmine blossom, raw wildflower honey",
    roast: "Light Filter",
  },
  {
    lot: "LOT 02 / KYOTO",
    name: "Uji First-Flush Tencha",
    notes: "Stone-milled sweet umami, steamed bamboo, jade crema",
    roast: "Ceremonial Grade",
  },
  {
    lot: "LOT 03 / COLOMBIA",
    name: "Huila Pink Bourbon",
    notes: "Blood orange, dark cacao nibs, roasted hazelnut",
    roast: "Espresso Roast",
  },
];

const BREW_PROFILES = [
  { label: "93°C Espresso", ratio: "1:2.1 • 28s", note: "Dense hazelnut crema & dark cocoa finish." },
  { label: "78°C Uji Matcha", ratio: "2g / 70ml • Chasen", note: "Sweet vegetal umami whisked to micro-foam." },
  { label: "4°C Kyoto Drip", ratio: "1:10 • 9 Hours", note: "Slow cold extraction with bright bergamot clarity." },
];

/**
 * KŌHĪ ROASTERY — Editorial serif coffee & matcha website driven by GSAP SplitText & ScrollTrigger.
 */
const CoffeeSite = ({ scrollerRef, siteVariant, onSelectVariant }) => {
  const rootRef = useRef(null);
  const [reservedLot, setReservedLot] = useState(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const split = SplitText.create(".coffee-hero-title", {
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

      gsap.from(".coffee-hero-fade", {
        y: 18,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        delay: 0.2,
        ease: "power2.out",
      });

      gsap.from(".coffee-ledger-row", {
        y: 26,
        opacity: 0,
        duration: 0.6,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".coffee-ledger",
          scroller: scrollerRef.current,
          start: "top 80%",
          once: true,
        },
      });

      gsap.from(".coffee-photo-reveal", {
        scale: 1.08,
        opacity: 0,
        duration: 0.9,
        ease: "power2.out",
        scrollTrigger: {
          trigger: ".coffee-photo-reveal",
          scroller: scrollerRef.current,
          start: "top 82%",
          once: true,
        },
      });

      ScrollTrigger.refresh();
    },
    { scope: rootRef }
  );

  const scrollToSection = (selector) => {
    const el = rootRef.current?.querySelector(selector);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const activeBrew = BREW_PROFILES[siteVariant % BREW_PROFILES.length];

  return (
    <div
      ref={rootRef}
      className="w-full text-[#F6EFE6]"
      style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif" }}
    >
      {/* Screen 1: Full-Viewport Editorial Hero */}
      <section className="relative flex min-h-screen flex-col justify-between px-8 pt-20 pb-12 md:px-14">
        <header className="pointer-events-auto flex items-center justify-between border-b border-white/15 pb-4">
          <span
            className="text-[22px] font-semibold tracking-tight"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
          >
            KŌHĪ ROASTERY
          </span>
          <nav className="hidden items-center gap-8 text-[14px] text-white/75 md:flex">
            <button
              type="button"
              onClick={() => scrollToSection(".coffee-ledger")}
              className="cursor-pointer transition-colors hover:text-white"
            >
              Harvest Ledger
            </button>
            <button
              type="button"
              onClick={() => scrollToSection(".coffee-calibration")}
              className="cursor-pointer transition-colors hover:text-white"
            >
              Brew Calibration
            </button>
          </nav>
          <span className="text-[12px] tracking-[0.14em] uppercase text-[#E2A86B]">
            Kyoto — Portland
          </span>
        </header>

        <div className="my-auto max-w-[560px] py-12">
          <p className="coffee-hero-fade mb-5 text-[12px] tracking-[0.2em] uppercase text-[#E2A86B]">
            Small-Batch Cast Iron Roasting
          </p>
          <h1
            className="coffee-hero-title text-[48px] leading-[0.98] font-semibold tracking-[-0.02em] sm:text-[68px]"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
          >
            Wood-fired espresso and first-flush Kyoto matcha.
          </h1>
          <p className="coffee-hero-fade mt-6 max-w-[420px] text-[16px] leading-relaxed text-white/75">
            Roasted every Tuesday over aged white oak, stone-milled to order,
            and pulled at 9 bars for velvet sweetness.
          </p>
          <div className="coffee-hero-fade pointer-events-auto mt-8 flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => {
                onSelectVariant((siteVariant + 1) % BREW_PROFILES.length);
                window.dispatchEvent(new CustomEvent("hero-ui-action"));
              }}
              className="cursor-pointer bg-[#E2A86B] px-7 py-3.5 text-[14px] font-medium text-[#1A110B] transition-transform duration-150 hover:brightness-110 active:scale-[0.98]"
            >
              Stir Crema & Cycle Roast
            </button>
            <button
              type="button"
              onClick={() => scrollToSection(".coffee-ledger")}
              className="cursor-pointer border-b border-white/40 pb-1 text-[14px] font-medium text-white transition-colors hover:border-[#E2A86B] hover:text-[#E2A86B]"
            >
              Read Harvest Ledger
            </button>
          </div>
        </div>

        <div className="coffee-hero-fade flex items-center justify-between border-t border-white/15 pt-4 text-[12px] text-white/60">
          <span>Scroll to explore tasting ledger & calibration</span>
          <span>Interact with the 3D cup on the right</span>
        </div>
      </section>

      {/* Screen 2: Warm Parchment Editorial Harvest Ledger */}
      <section className="coffee-ledger pointer-events-auto bg-[#F4EDE2] px-8 py-20 text-[#1B120C] md:px-14">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <p className="text-[12px] tracking-[0.18em] uppercase text-[#8A542B]">
              Autumn — Winter Harvest
            </p>
            <h2
              className="mt-3 text-[40px] leading-[1.05] font-semibold sm:text-[52px]"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              Three single-estate lots, tracked from altitude to cup.
            </h2>

            <div className="mt-10 divide-y divide-[#1B120C]/15 border-y border-[#1B120C]/15">
              {HARVESTS.map((item, idx) => (
                <div
                  key={item.lot}
                  className="coffee-ledger-row flex flex-col justify-between gap-4 py-6 sm:flex-row sm:items-center"
                >
                  <div>
                    <span className="text-[11px] tracking-[0.16em] text-[#8A542B]">
                      {item.lot}
                    </span>
                    <h3
                      className="mt-1 text-[26px] font-semibold"
                      style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                    >
                      {item.name}
                    </h3>
                    <p className="mt-1 text-[14px] text-[#1B120C]/70">{item.notes}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-4">
                    <span className="text-[13px] text-[#1B120C]/70">{item.roast}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setReservedLot(idx);
                        onSelectVariant(idx);
                        window.dispatchEvent(new CustomEvent("hero-ui-action"));
                      }}
                      className="cursor-pointer border border-[#1B120C] px-4 py-2 text-[13px] font-medium transition-colors hover:bg-[#1B120C] hover:text-[#F4EDE2]"
                    >
                      {reservedLot === idx ? "Selected" : "Taste"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="overflow-hidden bg-[#1B120C]">
            <img
              src="/generated/hero-coffee.jpg"
              alt="Artisan espresso cup and ceremonial matcha bowl"
              className="coffee-photo-reveal h-[520px] w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
            />
          </div>
        </div>
      </section>

      {/* Screen 3: Interactive Brew Calibration Synced with 3D Shader */}
      <section className="coffee-calibration pointer-events-auto bg-[#160F0B] px-8 py-20 text-[#F6EFE6] md:px-14">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col justify-between gap-6 border-b border-white/15 pb-8 md:flex-row md:items-end">
            <div>
              <p className="text-[12px] tracking-[0.18em] uppercase text-[#E2A86B]">
                Live Vessel Calibration
              </p>
              <h2
                className="mt-2 text-[38px] font-semibold sm:text-[48px]"
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              >
                Tune the extraction profile.
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              {BREW_PROFILES.map((profile, idx) => (
                <button
                  key={profile.label}
                  type="button"
                  onClick={() => {
                    onSelectVariant(idx);
                    window.dispatchEvent(new CustomEvent("hero-ui-action"));
                  }}
                  className={`cursor-pointer border px-5 py-2.5 text-[14px] transition-colors ${
                    siteVariant === idx
                      ? "border-[#E2A86B] bg-[#E2A86B] text-[#160F0B] font-medium"
                      : "border-white/20 text-white/80 hover:border-white/50"
                  }`}
                >
                  {profile.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 grid gap-8 md:grid-cols-2">
            <div>
              <span className="text-[12px] tracking-[0.16em] uppercase text-white/55">
                Active Parameters
              </span>
              <p
                className="mt-2 text-[34px] font-semibold text-[#E2A86B]"
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              >
                {activeBrew.ratio}
              </p>
            </div>
            <p className="text-[18px] leading-relaxed text-white/80">
              {activeBrew.note} Switching profiles updates the 3D porcelain crema
              shader in real time.
            </p>
          </div>

          <footer className="mt-16 flex flex-col justify-between gap-4 border-t border-white/10 pt-6 text-[13px] text-white/50 sm:flex-row">
            <span>Nakagyo Ward, Kyoto • Pearl District, Portland</span>
            <span>hello@kohiroastery.example</span>
          </footer>
        </div>
      </section>
    </div>
  );
};

export default CoffeeSite;
