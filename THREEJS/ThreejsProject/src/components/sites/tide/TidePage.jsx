import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useLenisScrollTrigger } from "../../../hooks/useLenisScrollTrigger.js";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const TideScene = lazy(() => import("./TideScene.jsx"));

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

const TideLoader = () => (
  <div className="flex h-full w-full flex-col items-center justify-center bg-[#04202C] px-6 text-center text-[#CFF5E7]">
    <p className="text-[30px] italic" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
      Tide
    </p>
    <p className="mt-2 text-[13px] text-[#CFF5E7]/75" style={{ fontFamily: "'Archivo', sans-serif" }}>
      Pressurizing chronometer case
    </p>
  </div>
);

const TideFallback = () => (
  <div className="flex h-full w-full flex-col items-center justify-center bg-[#04202C] px-6 text-center text-[#CFF5E7]">
    <h1 className="text-[44px]" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}>
      Tide Chronometer
    </h1>
    <p className="mt-3 max-w-md text-[15px] text-[#CFF5E7]/80">
      Mechanical dive watch with Super-LumiNova dial illumination and exhibition brass movement. Enable WebGL to descend.
    </p>
    <Link
      to="/"
      className="mt-8 border border-[#B08D57]/50 px-6 py-2.5 text-[13px] text-[#CFF5E7] transition-colors hover:bg-[#B08D57] hover:text-[#04202C]"
    >
      Return to Index
    </Link>
  </div>
);

/**
 * TIDE (/tide): Thermocline dive chronology with GLSL water caustics, lume glow, and caseback reveal.
 */
const TidePage = () => {
  const hasWebGL = useMemo(() => checkWebGLSupport(), []);
  const trackRef = useRef(null);
  const introTitleRef = useRef(null);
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
      let splitInstance;
      const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

      if (introTitleRef.current && !prefersReduced) {
        splitInstance = SplitText.create(introTitleRef.current, {
          type: "lines,words",
          mask: "lines",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 105,
              opacity: 0,
              duration: 0.9,
              stagger: 0.1,
              ease: "power3.out",
            }),
        });
      }

      const updateChapters = (p) => {
        const setLayer = (el, vis, yOffset = 0) => {
          if (!el) return;
          el.style.opacity = vis.toFixed(3);
          el.style.transform = `translate3d(0, ${yOffset.toFixed(1)}px, 0)`;
          el.style.pointerEvents = vis > 0.25 ? "auto" : "none";
        };

        setLayer(c0Ref.current, 1 - gsap.utils.clamp(0, 1, (p - 0.12) / 0.08), -p * 50);

        const dIn = gsap.utils.clamp(0, 1, (p - 0.17) / 0.06);
        const dOut = 1 - gsap.utils.clamp(0, 1, (p - 0.30) / 0.05);
        setLayer(c25Ref.current, dIn * dOut, (1 - dIn) * 20);

        const lIn = gsap.utils.clamp(0, 1, (p - 0.40) / 0.06);
        const lOut = 1 - gsap.utils.clamp(0, 1, (p - 0.55) / 0.05);
        setLayer(c50Ref.current, lIn * lOut, (1 - lIn) * 20);

        const mIn = gsap.utils.clamp(0, 1, (p - 0.65) / 0.06);
        const mOut = 1 - gsap.utils.clamp(0, 1, (p - 0.80) / 0.05);
        setLayer(c75Ref.current, mIn * mOut, (1 - mIn) * 20);

        const eIn = gsap.utils.clamp(0, 1, (p - 0.86) / 0.06);
        setLayer(c100Ref.current, eIn, (1 - eIn) * 20);
      };

      updateChapters(0);

      ScrollTrigger.create({
        trigger: trackRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.65,
        onUpdate: (self) => {
          scrollStateRef.current.progress = self.progress;
          updateChapters(self.progress);
        },
      });

      return () => splitInstance?.revert();
    },
    { scope: trackRef }
  );

  return (
    <div
      ref={trackRef}
      className="relative min-h-[500vh] w-full bg-[#04202C] text-[#CFF5E7]"
      style={{ fontFamily: "'Archivo', sans-serif" }}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <div className="absolute inset-0 z-0">
          {hasWebGL ? (
            <Suspense fallback={<TideLoader />}>
              <TideScene
                scrollStateRef={scrollStateRef}
                pointerRef={pointerRef}
                isMobile={isMobile}
              />
            </Suspense>
          ) : (
            <TideFallback />
          )}
        </div>

        <header className="pointer-events-none absolute top-0 left-0 right-0 z-30 flex h-16 items-center justify-between px-6 text-[#CFF5E7] md:px-12">
          <Link
            to="/"
            className="pointer-events-auto text-[24px] font-bold tracking-[0.01em]"
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
          >
            Tide
          </Link>
          <div className="pointer-events-auto flex items-center gap-6 text-[13px] opacity-85">
            <Link to="/vetiva" className="transition-opacity hover:opacity-100">
              Loop: Vetiva
            </Link>
            <Link to="/" className="transition-opacity hover:opacity-100">
              Index
            </Link>
          </div>
        </header>

        {/* 0% Sunlit Surface */}
        <section
          ref={c0Ref}
          className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-end px-6 pb-9 md:justify-center md:px-14 md:pb-0"
        >
          <div className="w-full md:max-w-[46vw]">
            <h1
              ref={introTitleRef}
              className="text-[clamp(3.3rem,8.4vw,8.4rem)] leading-[0.84] font-bold tracking-[-0.025em] text-[#CFF5E7] drop-shadow-[0_14px_38px_rgba(4,32,44,0.68)]"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              Calibrated
              <br />
              for quiet
              <br />
              <span className="italic text-[#B08D57]">depth.</span>
            </h1>
            <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-[#CFF5E7]/90">
              Screw-down titanium crown, sapphire crystal, and mechanical heart rated beneath coastal caustics.
            </p>
          </div>
        </section>

        {/* 25% Thermocline Caustics */}
        <section
          ref={c25Ref}
          className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-end px-6 pb-10 opacity-0 md:justify-center md:px-14 md:pb-0"
        >
          <div className="w-full md:max-w-[68vw]">
            <h2
              className="text-[clamp(2.9rem,7.8vw,7.6rem)] leading-[0.86] font-bold tracking-[-0.025em] text-[#CFF5E7] drop-shadow-[0_14px_38px_rgba(4,32,44,0.65)]"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              Refraction over
              <br />
              <span className="italic text-[#B08D57]">matte steel.</span>
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[#CFF5E7]/88">
              As sunlight diffuses into deeper currents, caustic ribbons pass over the brushed chronograph bezel.
            </p>
          </div>
        </section>

        {/* 50% Abyssal Lume */}
        <section
          ref={c50Ref}
          className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-end px-6 pb-10 opacity-0 md:items-end md:justify-center md:px-14 md:pb-0"
        >
          <div className="w-full md:max-w-[64vw] md:text-right">
            <h2
              className="text-[clamp(3rem,7.8vw,7.6rem)] leading-[0.86] font-bold tracking-[-0.025em] text-[#CFF5E7] drop-shadow-[0_14px_38px_rgba(2,16,24,0.65)]"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              Abyssal glow
              <br />
              <span className="italic">in the trench.</span>
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[#CFF5E7]/88 md:ml-auto">
              Phosphorescent Super-LumiNova hands and indices ignite automatically as abyssal twilight swallows ambient water.
            </p>
          </div>
        </section>

        {/* 75% Caseback Movement Reveal */}
        <section
          ref={c75Ref}
          className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-end px-6 pb-10 opacity-0 md:justify-center md:px-14 md:pb-0"
        >
          <div className="w-full md:max-w-[66vw]">
            <h2
              className="text-[clamp(3rem,7.8vw,7.6rem)] leading-[0.86] font-bold tracking-[-0.025em] text-[#CFF5E7] drop-shadow-[0_14px_38px_rgba(2,16,24,0.65)]"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              Brass calibre
              <br />
              <span className="italic text-[#B08D57]">exposed.</span>
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[#CFF5E7]/88">
              The rear plate unlatches to reveal a Côtes de Genève brass rotor, escapement gear train, and oscillating balance wheel.
            </p>
          </div>
        </section>

        {/* 100% Closing Silhouette */}
        <section
          ref={c100Ref}
          className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-end px-6 pb-9 opacity-0 md:justify-center md:px-14 md:pb-0"
        >
          <div className="w-full md:max-w-[56vw]">
            <h2
              className="text-[clamp(3.2rem,7.8vw,7.8rem)] leading-[0.86] font-bold tracking-[-0.025em] text-[#CFF5E7] drop-shadow-[0_14px_38px_rgba(2,16,24,0.65)]"
              style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
            >
              Tide
              <br />
              Chronometer
            </h2>
            <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-[#CFF5E7]/88">
              Abyssal dive instrument with luminous indices and exposed mechanical movement.
            </p>
            <div className="pointer-events-auto mt-7 flex flex-wrap gap-4">
              <Link
                to="/vetiva"
                className="inline-flex h-11 items-center border border-[#B08D57] bg-[#B08D57] px-6 text-[13px] font-medium text-[#04202C] transition-colors hover:bg-transparent hover:text-[#CFF5E7]"
              >
                Revisit Vetiva
              </Link>
              <Link
                to="/"
                className="inline-flex h-11 items-center border border-[#CFF5E7]/35 px-6 text-[13px] text-[#CFF5E7] transition-colors hover:border-[#CFF5E7]"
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

export default TidePage;
