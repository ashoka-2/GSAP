import React from "react";

/**
 * Designed Stage 1 loader and WebGL fallback using VETIVA Bodoni Moda + Jost tokens.
 */
export const VetivaLoader = () => (
  <div
    className="flex h-full w-full flex-col items-center justify-center bg-[#3B0A14] text-[#F3E9E4]"
    style={{ fontFamily: "'Jost', sans-serif" }}
  >
    <span
      className="text-[36px] tracking-[0.04em]"
      style={{ fontFamily: "'Bodoni Moda', Georgia, serif" }}
    >
      Vetiva
    </span>
    <span className="mt-3 text-[13px] font-light text-[#D99A9F]">
      Preparing crystal flacon
    </span>
  </div>
);

export const VetivaWebGLFallback = () => (
  <div
    className="flex h-full w-full flex-col items-center justify-center bg-[#3B0A14] px-6 text-center text-[#F3E9E4]"
    style={{ fontFamily: "'Jost', sans-serif" }}
  >
    <h1
      className="text-[48px] font-normal tracking-[-0.02em]"
      style={{ fontFamily: "'Bodoni Moda', Georgia, serif" }}
    >
      Vetiva
    </h1>
    <p className="mt-4 max-w-[360px] text-[15px] font-light leading-relaxed text-[#F3E9E4]/80">
      Haitian vetiver, Damascus rose, and fossilized amber resin suspended in
      fluted glass. WebGL is unavailable in this browser context.
    </p>
  </div>
);
