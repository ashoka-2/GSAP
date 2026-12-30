import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import React, { useRef, useState } from "react";

gsap.registerPlugin(useGSAP);

/**
 * Awwwards-level animated Hero UI overlay synchronized with 3D brand hero scenes.
 */
const HeroOverlay = ({ hero, effectId, onActionPulse }) => {
  const containerRef = useRef(null);
  const [selectedVariant, setSelectedVariant] = useState(0);
  const [statusNote, setStatusNote] = useState("");

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(
        ".gsap-hero-item",
        { y: 22, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.07,
          ease: "power3.out",
          clearProps: "transform,opacity",
        }
      );
    },
    { scope: containerRef, dependencies: [effectId] }
  );

  const handlePrimaryCta = () => {
    setStatusNote(hero.ctaFeedback || "Experience activated");
    if (onActionPulse) onActionPulse("primary");
  };

  const handleSecondaryCta = () => {
    setStatusNote(hero.secondaryFeedback || "Showcase mode toggled");
    if (onActionPulse) onActionPulse("secondary");
  };

  return (
    <div
      ref={containerRef}
      className="pointer-events-none absolute inset-0 z-15 flex flex-col justify-between p-6 pt-20 md:p-10 md:pt-24"
    >
      <div className="my-auto flex max-w-[490px] flex-col gap-5">
        <div className="gsap-hero-item inline-flex w-fit items-center gap-2 rounded-pill border border-white/15 bg-black/35 px-3.5 py-1.5 backdrop-blur-md">
          <span
            className="h-2 w-2 rounded-pill"
            style={{ backgroundColor: hero.accent }}
          />
          <span className="text-[12px] font-medium tracking-wide text-white/85">
            {hero.eyebrow}
          </span>
        </div>

        <h2 className="gsap-hero-item text-[38px] leading-[1.02] font-semibold tracking-[-0.03em] text-white sm:text-[52px] lg:text-[62px]">
          {hero.title}{" "}
          <span style={{ color: hero.accent }}>{hero.accentTitle}</span>
        </h2>

        <p className="gsap-hero-item max-w-[430px] text-[15px] leading-6 text-white/75 sm:text-[16px]">
          {hero.subtitle}
        </p>

        {hero.variants && hero.variants.length > 0 && (
          <div className="gsap-hero-item pointer-events-auto flex flex-wrap items-center gap-2">
            {hero.variants.map((variant, idx) => {
              const active = idx === selectedVariant;
              return (
                <button
                  key={variant}
                  type="button"
                  onClick={() => {
                    setSelectedVariant(idx);
                    setStatusNote(`${variant} selected`);
                    if (onActionPulse) onActionPulse(`variant:${idx}`);
                  }}
                  className={`h-9 cursor-pointer rounded-pill border px-4 text-[13px] font-medium transition-[background,border-color,transform] duration-150 ease-ui active:scale-[0.98] ${
                    active
                      ? "border-transparent text-white shadow-float"
                      : "border-white/15 bg-black/30 text-white/75 backdrop-blur-md hover:bg-white/10 hover:text-white"
                  }`}
                  style={active ? { backgroundColor: hero.accent } : undefined}
                >
                  {variant}
                </button>
              );
            })}
          </div>
        )}

        <div className="gsap-hero-item pointer-events-auto flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={handlePrimaryCta}
            className="inline-flex h-[46px] cursor-pointer items-center gap-2 rounded-pill px-6 text-[15px] font-medium text-white shadow-float transition-[transform,filter] duration-150 ease-ui hover:brightness-110 active:scale-[0.98]"
            style={{ backgroundColor: hero.accent }}
          >
            <span>{hero.primaryCta}</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M5 12H19M13 6L19 12L13 18"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <button
            type="button"
            onClick={handleSecondaryCta}
            className="inline-flex h-[46px] cursor-pointer items-center gap-2 rounded-pill border border-white/20 bg-black/35 px-5 text-[15px] font-medium text-white backdrop-blur-md transition-[background,transform] duration-150 ease-ui hover:bg-white/12 active:scale-[0.98]"
          >
            {hero.secondaryCta}
          </button>
        </div>

        {statusNote && (
          <div className="gsap-hero-item inline-flex w-fit items-center gap-2 rounded-pill border border-white/15 bg-black/45 px-3.5 py-1.5 text-[12px] font-medium text-white/85 backdrop-blur-md">
            <span
              className="h-1.5 w-1.5 rounded-pill"
              style={{ backgroundColor: hero.accent }}
            />
            <span>{statusNote}</span>
          </div>
        )}
      </div>

      <div className="gsap-hero-item hidden items-center justify-between gap-4 border-t border-white/10 pt-4 text-[12px] text-white/60 sm:flex">
        <div className="flex items-center gap-6">
          {hero.metrics.map((metric) => (
            <div key={metric.label} className="flex items-center gap-2">
              <span className="font-semibold text-white/90">{metric.value}</span>
              <span>{metric.label}</span>
            </div>
          ))}
        </div>
        <span>Interactive 3D Hero • Hover, Click & Double-Click Scene</span>
      </div>
    </div>
  );
};

export default HeroOverlay;
