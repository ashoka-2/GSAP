import React, { useEffect, useRef, useState } from "react";

const FRAME_COUNT = 180;

function padFrame(n) {
  return String(n).padStart(3, "0");
}

/**
 * Scroll-scrubbed 180-frame high-precision cinema canvas sourced from the 10s-20s cut
 * of gemini_generated_video_08be913f.mp4. Preloads frames progressively for 60fps
 * bidirectional scrubbing without HTML5 video decode stalls.
 */
const VetivaVideoCanvas = ({ scrollStateRef, isMobile = false }) => {
  const canvasRef = useRef(null);
  const framesRef = useRef(new Array(FRAME_COUNT));
  const renderedIdxRef = useRef(-1);
  const smoothFrameRef = useRef(0);
  const [firstFrameReady, setFirstFrameReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const imgs = framesRef.current;

    const loadFrame = (index) =>
      new Promise((resolve) => {
        const img = new Image();
        img.decoding = "async";
        img.src = `/vetiva/frames/f_${padFrame(index + 1)}.webp`;
        img.onload = () => {
          if (!cancelled) {
            imgs[index] = img;
            if (index === 0) setFirstFrameReady(true);
          }
          resolve();
        };
        img.onerror = () => resolve();
      });

    // Load frame 0 + evenly spaced keyframes immediately, then fill remaining frames in small parallel batches
    const loadAll = async () => {
      await loadFrame(0);
      if (cancelled) return;

      const keyframes = [];
      for (let i = 1; i < FRAME_COUNT; i += 6) {
        keyframes.push(i);
      }
      await Promise.all(keyframes.map(loadFrame));

      const rest = [];
      for (let i = 1; i < FRAME_COUNT; i++) {
        if (i % 6 !== 1) rest.push(i);
      }

      const batchSize = 18;
      for (let start = 0; start < rest.length && !cancelled; start += batchSize) {
        await Promise.all(rest.slice(start, start + batchSize).map(loadFrame));
      }
    };

    loadAll();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return undefined;

    let rafId = 0;

    const syncCanvasSize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = parent.getBoundingClientRect();
      const targetW = Math.max(1, Math.round(rect.width * dpr));
      const targetH = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
        renderedIdxRef.current = -1;
      }
    };

    syncCanvasSize();
    window.addEventListener("resize", syncCanvasSize);

    const drawNearestFrame = (idx) => {
      const imgs = framesRef.current;
      let img = imgs[idx];
      if (!img) {
        for (let offset = 1; offset < FRAME_COUNT; offset++) {
          if (idx - offset >= 0 && imgs[idx - offset]) {
            img = imgs[idx - offset];
            break;
          }
          if (idx + offset < FRAME_COUNT && imgs[idx + offset]) {
            img = imgs[idx + offset];
            break;
          }
        }
      }
      if (!img || !img.complete || img.naturalWidth === 0) return false;

      const cw = canvas.width;
      const ch = canvas.height;
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;

      ctx.fillStyle = "#140605";
      ctx.fillRect(0, 0, cw, ch);

      // Desktop uses clean full-bleed cover framing; mobile frames widescreen cleanly so roots, bottle & splash never crop off-screen
      const scale = isMobile ? Math.max(cw / iw, (ch * 0.56) / ih) : Math.max(cw / iw, ch / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (cw - dw) * 0.5;
      const dy = isMobile ? ch * 0.42 - dh * 0.5 : (ch - dh) * 0.5;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, dx, dy, dw, dh);

      // Subtle atmospheric corner darkening over bottom-right corner & edge feathering into espresso-oxblood ground
      if (isMobile) {
        const topGrad = ctx.createLinearGradient(0, dy, 0, dy + dh * 0.16);
        topGrad.addColorStop(0, "rgba(20, 6, 5, 1)");
        topGrad.addColorStop(1, "rgba(20, 6, 5, 0)");
        ctx.fillStyle = topGrad;
        ctx.fillRect(0, dy, cw, dh * 0.18);

        const botGrad = ctx.createLinearGradient(0, dy + dh * 0.78, 0, dy + dh + 2);
        botGrad.addColorStop(0, "rgba(20, 6, 5, 0)");
        botGrad.addColorStop(1, "rgba(20, 6, 5, 1)");
        ctx.fillStyle = botGrad;
        ctx.fillRect(0, dy + dh * 0.78, cw, dh * 0.24);
      }

      const cornerMask = ctx.createRadialGradient(
        dx + dw * 0.945,
        dy + dh * 0.905,
        dw * 0.012,
        dx + dw * 0.945,
        dy + dh * 0.905,
        dw * 0.095
      );
      cornerMask.addColorStop(0, "rgba(18, 5, 4, 1)");
      cornerMask.addColorStop(0.55, "rgba(18, 5, 4, 0.96)");
      cornerMask.addColorStop(0.82, "rgba(18, 5, 4, 0.55)");
      cornerMask.addColorStop(1, "rgba(18, 5, 4, 0)");
      ctx.fillStyle = cornerMask;
      ctx.fillRect(dx + dw * 0.82, dy + dh * 0.76, dw * 0.18, dh * 0.24);

      return true;
    };

    const tick = () => {
      syncCanvasSize();
      const targetProgress = scrollStateRef ? scrollStateRef.current.progress : 0;
      const targetFrame = Math.min(FRAME_COUNT - 1, Math.max(0, targetProgress * (FRAME_COUNT - 1)));
      smoothFrameRef.current += (targetFrame - smoothFrameRef.current) * 0.28;
      if (Math.abs(targetFrame - smoothFrameRef.current) < 0.08) {
        smoothFrameRef.current = targetFrame;
      }

      const idx = Math.round(smoothFrameRef.current);
      if (idx !== renderedIdxRef.current) {
        const drew = drawNearestFrame(idx);
        if (drew) renderedIdxRef.current = idx;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", syncCanvasSize);
    };
  }, [scrollStateRef, isMobile, firstFrameReady]);

  return (
    <div className="relative h-full w-full bg-[#140605]">
      <canvas
        ref={canvasRef}
        aria-label="Vetiva perfume distillation sequence"
        className="block h-full w-full"
      />
      {/* Top & bottom cinema gradient scrims for crisp UI contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#140605]/85 via-[#140605]/35 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#140605] via-[#140605]/55 to-transparent"
      />
      {!firstFrameReady && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#140605] text-[#F3E9E4]">
          <p
            className="text-[36px] font-black tracking-[-0.02em] text-[#D8B78E]"
            style={{ fontFamily: "'Bodoni Moda', Georgia, serif" }}
          >
            VETIVA
          </p>
          <p className="mt-2 text-[12px] tracking-[0.2em] uppercase text-[#F3E9E4]/65">
            Distilling 10–20s Sequence
          </p>
        </div>
      )}
    </div>
  );
};

export default VetivaVideoCanvas;
