import React, { Suspense, lazy, useMemo } from "react";
import { Link } from "react-router-dom";
import { VetivaLoader, VetivaWebGLFallback } from "./VetivaFallback.jsx";

const VetivaStage1Scene = lazy(() => import("./VetivaStage1Scene.jsx"));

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

/**
 * VETIVA Stage 1 Route (/vetiva): Centered bottle, opaque amber liquid, lighting & materials only.
 */
const VetivaPage = () => {
  const hasWebGL = useMemo(() => checkWebGLSupport(), []);

  return (
    <div
      className="relative h-screen w-full overflow-hidden bg-[#3B0A14] text-[#F3E9E4]"
      style={{ fontFamily: "'Jost', sans-serif" }}
    >
      <header className="pointer-events-none absolute top-0 left-0 right-0 z-20 flex h-16 items-center justify-between px-6 md:px-12">
        <Link
          to="/"
          className="pointer-events-auto text-[22px] tracking-[0.02em] text-[#F3E9E4] transition-opacity hover:opacity-75"
          style={{ fontFamily: "'Bodoni Moda', Georgia, serif" }}
        >
          Vetiva
        </Link>
        <Link
          to="/"
          className="pointer-events-auto text-[13px] font-normal text-[#D99A9F] transition-colors hover:text-[#F3E9E4]"
        >
          Index
        </Link>
      </header>

      <main className="h-full w-full">
        {hasWebGL ? (
          <Suspense fallback={<VetivaLoader />}>
            <VetivaStage1Scene />
          </Suspense>
        ) : (
          <VetivaWebGLFallback />
        )}
      </main>
    </div>
  );
};

export default VetivaPage;
