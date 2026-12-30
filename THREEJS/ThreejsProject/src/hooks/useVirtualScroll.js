import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";

/**
 * Reusable wheel + touch virtual scroll hook for Three.js canvas effects.
 * Returns a ref holding { current, target, velocity } updated smoothly every frame.
 */
export function useVirtualScroll({
  sensitivity = 0.002,
  damping = 6,
  autoScroll = false,
  autoSpeed = 0.25,
} = {}) {
  const { gl } = useThree();
  const stateRef = useRef({
    current: 0,
    target: 0,
    velocity: 0,
    lastTouchY: null,
  });

  useEffect(() => {
    const dom = gl.domElement;

    const handleWheel = (event) => {
      event.preventDefault();
      stateRef.current.target += event.deltaY * sensitivity;
    };

    const handleTouchStart = (event) => {
      if (event.touches.length === 1) {
        stateRef.current.lastTouchY = event.touches[0].clientY;
      }
    };

    const handleTouchMove = (event) => {
      if (event.touches.length === 1 && stateRef.current.lastTouchY !== null) {
        const y = event.touches[0].clientY;
        const deltaY = stateRef.current.lastTouchY - y;
        stateRef.current.lastTouchY = y;
        stateRef.current.target += deltaY * sensitivity * 1.5;
      }
    };

    const handleTouchEnd = () => {
      stateRef.current.lastTouchY = null;
    };

    dom.addEventListener("wheel", handleWheel, { passive: false });
    dom.addEventListener("touchstart", handleTouchStart, { passive: true });
    dom.addEventListener("touchmove", handleTouchMove, { passive: true });
    dom.addEventListener("touchend", handleTouchEnd);

    return () => {
      dom.removeEventListener("wheel", handleWheel);
      dom.removeEventListener("touchstart", handleTouchStart);
      dom.removeEventListener("touchmove", handleTouchMove);
      dom.removeEventListener("touchend", handleTouchEnd);
    };
  }, [gl, sensitivity]);

  useFrame((_, delta) => {
    const scroll = stateRef.current;
    if (autoScroll) {
      scroll.target += delta * autoSpeed;
    }
    const previous = scroll.current;
    const alpha = 1 - Math.exp(-damping * delta);
    scroll.current += (scroll.target - scroll.current) * alpha;
    scroll.velocity = delta > 0 ? (scroll.current - previous) / delta : 0;
  });

  return stateRef;
}
