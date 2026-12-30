import gsap from "gsap";
import { button, folder, useControls } from "leva";
import { useCallback, useEffect, useId, useRef, useState } from "react";

const interactionBus = new EventTarget();

/**
 * Pure GSAP-driven 3D pointer interaction hook (no Leva UI controls attached).
 */
export function useInteractive3DBase({
  hoverDuration = 0.35,
  clickSpin = Math.PI * 0.5,
  doubleClickBurstScale = 0.28,
  onClickAction,
  onDoubleClickAction,
} = {}) {
  const instanceId = useId();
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

  const callbacksRef = useRef({ onClickAction, onDoubleClickAction });
  const settingsRef = useRef({
    enableHover: true,
    hoverPower: 1,
    enableClick: true,
    clickPower: 1,
    enableDoubleClick: true,
    doubleClickPower: 1,
  });

  useEffect(() => {
    callbacksRef.current = { onClickAction, onDoubleClickAction };
  }, [onClickAction, onDoubleClickAction]);

  const triggerClick = useCallback(() => {
    const s = settingsRef.current;
    if (!s.enableClick) return;

    setToggled((prev) => !prev);
    setClickCount((prev) => prev + 1);

    gsap.fromTo(
      animRef.current,
      { clickPulse: s.clickPower },
      { clickPulse: 0, duration: 0.75, ease: "elastic.out(1, 0.5)" }
    );
    if (clickSpin !== 0) {
      gsap.to(animRef.current, {
        spinY: `+=${clickSpin * s.clickPower}`,
        duration: 0.85,
        ease: "power3.out",
      });
    }

    if (callbacksRef.current.onClickAction) {
      callbacksRef.current.onClickAction();
    }
  }, [clickSpin]);

  const triggerDoubleClick = useCallback(() => {
    const s = settingsRef.current;
    if (!s.enableDoubleClick) return;

    gsap.fromTo(
      animRef.current,
      { doubleClickBurst: doubleClickBurstScale * s.doubleClickPower },
      { doubleClickBurst: 0, duration: 1.0, ease: "elastic.out(1, 0.45)" }
    );
    gsap.to(animRef.current, {
      spinY: `+=${Math.PI * 2 * Math.max(0.5, s.doubleClickPower)}`,
      duration: 1.05,
      ease: "power4.inOut",
    });

    if (callbacksRef.current.onDoubleClickAction) {
      callbacksRef.current.onDoubleClickAction();
    }
  }, [doubleClickBurstScale]);

  useEffect(() => {
    const state = animRef.current;
    return () => {
      gsap.killTweensOf(state);
    };
  }, []);

  const onPointerOver = useCallback(
    (event) => {
      event.stopPropagation();
      const s = settingsRef.current;
      if (!s.enableHover) return;
      setHovered(true);
      document.body.style.cursor = "pointer";
      gsap.to(animRef.current, {
        hover: s.hoverPower,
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
    if (!settingsRef.current.enableHover) return;
    if (event.uv) {
      animRef.current.pointerX = (event.uv.x - 0.5) * 2;
      animRef.current.pointerY = (event.uv.y - 0.5) * 2;
    }
  }, []);

  const onClick = useCallback(
    (event) => {
      event.stopPropagation();
      triggerClick();
    },
    [triggerClick]
  );

  const onDoubleClick = useCallback(
    (event) => {
      event.stopPropagation();
      triggerDoubleClick();
    },
    [triggerDoubleClick]
  );

  return {
    instanceId,
    hovered,
    toggled,
    clickCount,
    animRef,
    settingsRef,
    triggerClick,
    triggerDoubleClick,
    bindInteractions: {
      onPointerOver,
      onPointerOut,
      onPointerMove,
      onClick,
      onDoubleClick,
    },
  };
}

/**
 * GSAP-driven 3D pointer interaction hook with built-in Leva Hover, Click, and Double-Click controls.
 */
export function useInteractive3D(options = {}) {
  const base = useInteractive3DBase(options);
  const { instanceId, settingsRef, triggerClick, triggerDoubleClick } = base;

  useEffect(() => {
    const handleClickEvent = () => triggerClick();
    const handleDblClickEvent = () => triggerDoubleClick();
    const clickEvt = `click-${instanceId}`;
    const dblEvt = `dblclick-${instanceId}`;

    interactionBus.addEventListener(clickEvt, handleClickEvent);
    interactionBus.addEventListener(dblEvt, handleDblClickEvent);
    return () => {
      interactionBus.removeEventListener(clickEvt, handleClickEvent);
      interactionBus.removeEventListener(dblEvt, handleDblClickEvent);
    };
  }, [instanceId, triggerClick, triggerDoubleClick]);

  const interactionControls = useControls("Hover & Click Controls", {
    Hover: folder(
      {
        enableHover: { value: true, label: "Enable Hover" },
        hoverPower: { value: 1, min: 0, max: 2.5, step: 0.05, label: "Hover Strength" },
      },
      { collapsed: false }
    ),
    Click: folder(
      {
        enableClick: { value: true, label: "Enable Click" },
        clickPower: { value: 1, min: 0, max: 2.5, step: 0.05, label: "Click Power" },
        "Test Click": button(() =>
          interactionBus.dispatchEvent(new CustomEvent(`click-${instanceId}`))
        ),
      },
      { collapsed: false }
    ),
    "Double Click": folder(
      {
        enableDoubleClick: { value: true, label: "Enable DblClick" },
        doubleClickPower: {
          value: 1,
          min: 0,
          max: 2.5,
          step: 0.05,
          label: "DblClick Power",
        },
        "Test Double Click": button(() =>
          interactionBus.dispatchEvent(new CustomEvent(`dblclick-${instanceId}`))
        ),
      },
      { collapsed: true }
    ),
  });

  useEffect(() => {
    settingsRef.current = {
      enableHover: interactionControls.enableHover,
      hoverPower: interactionControls.hoverPower,
      enableClick: interactionControls.enableClick,
      clickPower: interactionControls.clickPower,
      enableDoubleClick: interactionControls.enableDoubleClick,
      doubleClickPower: interactionControls.doubleClickPower,
    };
  }, [interactionControls, settingsRef]);

  return {
    ...base,
    interactionControls,
  };
}
