import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useLenisScrollTrigger } from "../../../hooks/useLenisScrollTrigger.js";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const KiteScene = lazy(() => import("./KiteScene.jsx"));

function checkWebGLSupport() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

const KiteLoader = () => (
  <div className="flex h-full w-full flex-col items-center justify-center bg-[#14102B] px-6 text-center text-[#B8F2D8]">
    <p className="text-[40px] tracking-[0.04em]" style={{ fontFamily: "'Anton', sans-serif" }}>
      KITE
    </p>
    <p className="mt-2 text-[13px] text-white/75" style={{ fontFamily: "'Manrope', sans-serif" }}>
      Loading stride geometry
    </p>
  </div>
);

const KiteFallback = () => (
  <div className="flex h-full w-full flex-col items-center justify-center bg-[#14102B] px-6 text-center text-white">
    <h1 className="text-[52px] tracking-[0.02em]" style={{ fontFamily: "'Anton', sans-serif" }}>
      KITE STRIDE
    </h1>
    <p className="mt-3 max-w-md text-[15px] text-[#B8F2D8]/85">
      Carbon-tuned running silhouette engineered for rapid forefoot rebound. Enable WebGL to experience the 3D stride trail.
    </p>
    <Link
      to="/"
      className="mt-8 border border-[#B8F2D8]/35 px-6 py-2.5 text-[13px] text-[#B8F2D8] transition-colors hover:bg-[#B8F2D8] hover:text-[#14102B]"
    >
      Return to Index
    </Link>
  </div>
);

/**
 * KITE (/kite): Huge Anton typography gliding behind the flexing 3D runner and scroll-speed slipstream.
 */
const KitePage = () => {
  const hasWebGL = useMemo(() => checkWebGLSupport(), []);
  const trackRef = useRef(null);
  const bgLayerRef = useRef(null);
  const marqueeTopRef = useRef(null);
  const marqueeBotRef = useRef(null);
  const c0Ref = useRef(null);
  const c25Ref = useRef(null);
  const c50Ref = useRef(null);
  const c75Ref = useRef(null);
  const c100Ref = useRef(null);

  const scrollStateRef = useRef({ progress: 0 });
  const pointerRef = useRef({ x: 0, y: 0 });
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < 768 : false
  );

  useLenisScrollTrigger({ enabled: true });

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const onPointerMove = (e) => {
      pointerRef.current.x = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      pointerRef.current.y = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
    };
    const onTouchMove = (e) => {
      const t = e.touches?.[0];
      if (!t) return;
      pointerRef.current.x = (t.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      pointerRef.current.y = (t.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, []);

  useGSAP(
    () => {
      const updateStage = (p) => {
        // Depth-sandwich horizontal marquee behind the shoe
        if (marqueeTopRef.current) {
          marqueeTopRef.current.style.transform = `translate3d(${(-p * 52).toFixed(2)}%, 0, 0)`;
        }
        if (marqueeBotRef.current) {
          marqueeBotRef.current.style.transform = `translate3d(${(-38 + p * 44).toFixed(2)}%, 0, 0)`;
        }

        // Ultraviolet surge strictly in 40..62% chapter
        if (bgLayerRef.current) {
          const uvFactor =
            gsap.utils.clamp(0, 1, (p - 0.36) / 0.05) *
            (1 - gsap.utils.clamp(0, 1, (p - 0.59) / 0.06));
          bgLayerRef.current.style.opacity = uvFactor.toFixed(3);
        }

        const setLayer = (el, vis, yOffset = 0) => {
          if (!el) return;
          el.style.opacity = vis.toFixed(3);
          el.style.transform = `translate3d(0, ${yOffset.toFixed(1)}px, 0)`;
          el.style.pointerEvents = vis > 0.25 ? "auto" : "none";
        };

        setLayer(c0Ref.current, 1 - gsap.utils.clamp(0, 1, (p - 0.12) / 0.08), -p * 40);

        const tIn = gsap.utils.clamp(0, 1, (p - 0.17) / 0.06);
        const tOut = 1 - gsap.utils.clamp(0, 1, (p - 0.29) / 0.05);
        setLayer(c25Ref.current, tIn * tOut, (1 - tIn) * 20);

        const fIn = gsap.utils.clamp(0, 1, (p - 0.405) / 0.05);
        const fOut = 1 - gsap.utils.clamp(0, 1, (p - 0.545) / 0.045);
        setLayer(c50Ref.current, fIn * fOut, (1 - fIn) * 22);

        const kIn = gsap.utils.clamp(0, 1, (p - 0.655) / 0.05);
        const kOut = 1 - gsap.utils.clamp(0, 1, (p - 0.785) / 0.04);
        setLayer(c75Ref.current, kIn * kOut, (1 - kIn) * 20);

        const eIn = gsap.utils.clamp(0, 1, (p - 0.86) / 0.06);
        setLayer(c100Ref.current, eIn, (1 - eIn) * 20);
      };

      updateStage(0);

      ScrollTrigger.create({
        trigger: trackRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.55,
        onUpdate: (self) => {
          scrollStateRef.current.progress = self.progress;
          updateStage(self.progress);
        },
      });
    },
    { scope: trackRef }
  );

  return (
    <div
      ref={trackRef}
      className="relative min-h-[500vh] w-full bg-[#14102B] text-white"
      style={{ fontFamily: "'Manrope', sans-serif" }}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Ultraviolet surge layer (#4B1FD1) */}
        <div
          ref={bgLayerRef}
          className="pointer-events-none absolute inset-0 z-0 bg-[#4B1FD1] opacity-0"
        />

        {/* Monumental kinetic Anton typography passing physically BEHIND the 3D shoe */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-center overflow-hidden select-none"
          style={{ fontFamily: "'Anton', sans-serif" }}
        >
          <div
            ref={marqueeTopRef}
            className="whitespace-nowrap text-[clamp(5.5rem,20vw,18rem)] leading-[0.86] tracking-[-0.01em] text-[#B8F2D8]/16"
          >
            KITE STRIDE · CARBON REBOUND · KITE STRIDE
          </div>
          <div
            ref={marqueeBotRef}
            className="mt-2 whitespace-nowrap text-[clamp(5.5rem,20vw,18rem)] leading-[0.86] tracking-[-0.01em] text-[#FF6B57]/18"
          >
            FAST FOREFOOT · TORSION LOCK · FAST FOREFOOT
          </div>
        </div>

        {/* Transparent WebGL stage rendered cleanly IN FRONT of the Anton backdrop marquee */}
        <div className="absolute inset-0 z-20">
          {hasWebGL ? (
            <Suspense fallback={<KiteLoader />}>
              <KiteScene
                scrollStateRef={scrollStateRef}
                pointerRef={pointerRef}
                isMobile={isMobile}
              />
            </Suspense>
          ) : (
            <KiteFallback />
          )}
        </div>

        <header className="pointer-events-none absolute top-0 left-0 right-0 z-40 flex h-16 items-center justify-between px-6 text-white md:px-12">
          <Link
            to="/"
            className="pointer-events-auto text-[24px] tracking-[0.04em]"
            style={{ fontFamily: "'Anton', sans-serif" }}
          >
            KITE
          </Link>
          <div className="pointer-events-auto flex items-center gap-6 text-[13px] opacity-85">
            <Link to="/tide" className="transition-opacity hover:text-[#B8F2D8]">
              Next: Tide
            </Link>
            <Link to="/" className="transition-opacity hover:text-[#B8F2D8]">
              Index
            </Link>
          </div>
        </header>

        {/* 0% */}
        <section
          ref={c0Ref}
          className="pointer-events-none absolute inset-0 z-30 flex flex-col justify-end px-6 pb-7 md:justify-between md:px-14 md:py-16"
        >
          <div className="hidden md:block" />
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <h1
              className="text-[clamp(2.8rem,7vw,7rem)] leading-[0.86] font-extrabold tracking-[-0.04em] text-[#B8F2D8] drop-shadow-[0_14px_36px_rgba(12,8,30,0.65)]"
              style={{ fontFamily: "'Syne', 'Anton', sans-serif" }}
            >
              FLEX UNDER
              <br />
              LOAD
            </h1>
            <p className="max-w-xs text-[14px] leading-relaxed text-white/88 md:text-right">
              Scroll velocity bends the carbon forefoot plate and launches slipstream filaments behind the heel.
            </p>
          </div>
        </section>

        {/* 25% */}
        <section
          ref={c25Ref}
          className="pointer-events-none absolute inset-0 z-30 flex flex-col justify-end px-6 pb-8 opacity-0 md:px-14 md:pb-10"
        >
          <div className="w-full md:max-w-[66vw]">
            <h2
              className="text-[clamp(2.6rem,6.4vw,6.4rem)] leading-[0.86] font-extrabold tracking-[-0.04em] text-[#FF6B57] drop-shadow-[0_12px_34px_rgba(12,8,30,0.65)]"
              style={{ fontFamily: "'Syne', 'Anton', sans-serif" }}
            >
              MIDFOOT TORSION
            </h2>
            <p className="mt-3 max-w-md text-[14px] leading-relaxed text-white/88">
              Dual-axis arch stability twists smoothly through toe-off without sacrificing upper lockdown.
            </p>
          </div>
        </section>

        {/* 50% Ultraviolet */}
        <section
          ref={c50Ref}
          className="pointer-events-none absolute inset-0 z-30 flex flex-col justify-end px-6 pb-8 opacity-0 md:items-end md:px-14 md:pb-10"
        >
          <div className="w-full md:max-w-[68vw] md:text-right">
            <h2
              className="text-[clamp(2.6rem,6.4vw,6.4rem)] leading-[0.86] font-extrabold tracking-[-0.04em] text-[#B8F2D8] drop-shadow-[0_12px_34px_rgba(18,8,65,0.55)]"
              style={{ fontFamily: "'Syne', 'Anton', sans-serif" }}
            >
              VELOCITY WAKE
            </h2>
            <p className="mt-3 max-w-md text-[14px] leading-relaxed text-white/90 md:ml-auto">
              Faster scroll accelerates coral and mint aerodynamic filaments off the beveled spoiler heel.
            </p>
          </div>
        </section>

        {/* 75% */}
        <section
          ref={c75Ref}
          className="pointer-events-none absolute inset-0 z-30 flex flex-col justify-end px-6 pb-8 opacity-0 md:px-14 md:pb-10"
        >
          <div className="w-full md:max-w-[66vw]">
            <h2
              className="text-[clamp(2.6rem,6.4vw,6.4rem)] leading-[0.86] font-extrabold tracking-[-0.04em] text-white drop-shadow-[0_12px_34px_rgba(12,8,30,0.65)]"
              style={{ fontFamily: "'Syne', 'Anton', sans-serif" }}
            >
              FOREFOOT SNAP
            </h2>
            <p className="mt-3 max-w-md text-[14px] leading-relaxed text-[#B8F2D8]/88">
              Rockered outsole geometry channels compressed rebound forward cleanly across dry and wet tarmac.
            </p>
          </div>
        </section>

        {/* 100% */}
        <section
          ref={c100Ref}
          className="pointer-events-none absolute inset-0 z-30 flex flex-col justify-end px-6 pb-8 opacity-0 md:px-14 md:pb-10"
        >
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <h2
                className="text-[clamp(2.8rem,7vw,6.8rem)] leading-[0.86] font-extrabold tracking-[-0.04em] text-[#B8F2D8] drop-shadow-[0_14px_38px_rgba(12,8,30,0.65)]"
                style={{ fontFamily: "'Syne', 'Anton', sans-serif" }}
              >
                KITE STRIDE
              </h2>
              <p className="mt-3 max-w-sm text-[14px] text-white/88">
                Responsive carbon runner in ultraviolet, coral, and mint.
              </p>
            </div>
            <div className="pointer-events-auto flex flex-wrap gap-4">
              <Link
                to="/tide"
                className="inline-flex h-11 items-center border border-[#FF6B57] bg-[#FF6B57] px-6 text-[13px] font-semibold text-[#14102B] transition-colors hover:bg-transparent hover:text-white"
              >
                Explore Tide
              </Link>
              <Link
                to="/"
                className="inline-flex h-11 items-center border border-[#B8F2D8]/40 px-6 text-[13px] text-white transition-colors hover:border-[#B8F2D8]"
              >
                All Studies
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default KitePage;
