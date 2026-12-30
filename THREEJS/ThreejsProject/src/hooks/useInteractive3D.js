import gsap from "gsap";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Reusable GSAP-driven 3D pointer interaction hook supporting
 * hover, pointer move, click pulse/toggle, and double-click burst.
 */
export function useInteractive3D({
  hoverDuration = 0.35,
  clickSpin = Math.PI * 0.5,
  doubleClickBurstScale = 0.28,
  onClickAction,
  onDoubleClickAction,
} = {}) {
  const [hovered, setHovered] = useState(false);
  const [toggled, setToggled] = useState(false);
  const [clickCount, setClickCount] = useState(0);

  const animRef = useRef({
    hover: 0,
    clickPulse: 0,
    doubleClickBurst: 0,
    spinY: 0,
    pointerX: 0,
    pointerY: 0,
  });

  useEffect(() => {
    const state = animRef.current;
    return () => {
      gsap.killTweensOf(state);
    };
  }, []);

  const onPointerOver = useCallback(
    (event) => {
      event.stopPropagation();
      setHovered(true);
      document.body.style.cursor = "pointer";
      gsap.to(animRef.current, {
        hover: 1,
        duration: hoverDuration,
        ease: "power3.out",
        overwrite: "auto",
      });
    },
    [hoverDuration]
  );

  const onPointerOut = useCallback(() => {
    setHovered(false);
    document.body.style.cursor = "auto";
    gsap.to(animRef.current, {
      hover: 0,
      pointerX: 0,
      pointerY: 0,
      duration: hoverDuration,
      ease: "power3.out",
      overwrite: "auto",
    });
  }, [hoverDuration]);

  const onPointerMove = useCallback((event) => {
    if (event.uv) {
      animRef.current.pointerX = (event.uv.x - 0.5) * 2;
      animRef.current.pointerY = (event.uv.y - 0.5) * 2;
    }
  }, []);

  const onClick = useCallback(
    (event) => {
      event.stopPropagation();
      setToggled((prev) => !prev);
      setClickCount((prev) => prev + 1);

      gsap.fromTo(
        animRef.current,
        { clickPulse: 1 },
        { clickPulse: 0, duration: 0.75, ease: "elastic.out(1, 0.5)" }
      );
      gsap.to(animRef.current, {
        spinY: `+=${clickSpin}`,
        duration: 0.85,
        ease: "power3.out",
      });

      if (onClickAction) {
        onClickAction(event);
      }
    },
    [clickSpin, onClickAction]
  );

  const onDoubleClick = useCallback(
    (event) => {
      event.stopPropagation();
      gsap.fromTo(
        animRef.current,
        { doubleClickBurst: doubleClickBurstScale },
        { doubleClickBurst: 0, duration: 1.0, ease: "elastic.out(1, 0.45)" }
      );
      gsap.to(animRef.current, {
        spinY: `+=${Math.PI * 2}`,
        duration: 1.05,
        ease: "power4.inOut",
      });

      if (onDoubleClickAction) {
        onDoubleClickAction(event);
      }
    },
    [doubleClickBurstScale, onDoubleClickAction]
  );

  return {
    hovered,
    toggled,
    clickCount,
    animRef,
    bindInteractions: {
      onPointerOver,
      onPointerOut,
      onPointerMove,
      onClick,
      onDoubleClick,
    },
  };
}
