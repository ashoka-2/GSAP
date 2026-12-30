import { ContactShadows } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { useInteractive3DBase } from "../../hooks/useInteractive3D.js";
import NormalizedModel from "../shared/NormalizedModel.jsx";
import StudioEnvironment from "../shared/StudioEnvironment.jsx";

const WATCH_ACCENTS = ["#dc2626", "#f4b856", "#4d9a58", "#e03e3e"];

/**
 * CHRONO 3D Scene — Clean Khronos ChronographWatch GLB with KHR variants & ContactShadows.
 */
const MobileHeroScene = ({ scrollProgressRef, siteVariant = 0 }) => {
  const accent = WATCH_ACCENTS[siteVariant % WATCH_ACCENTS.length];
  const watchRef = useRef();

  const { animRef, bindInteractions, triggerClick } = useInteractive3DBase({
    clickSpin: Math.PI * 0.25,
    doubleClickBurstScale: 0,
  });

  useEffect(() => {
    const onUiAction = () => triggerClick();
    window.addEventListener("hero-ui-action", onUiAction);
    return () => window.removeEventListener("hero-ui-action", onUiAction);
  }, [triggerClick]);

  useFrame((_, delta) => {
    const inter = animRef.current;
    const scrollP = scrollProgressRef ? scrollProgressRef.current : 0;
    const alpha = 1 - Math.exp(-6 * delta);

    if (watchRef.current) {
      watchRef.current.rotation.y = THREE.MathUtils.lerp(
        watchRef.current.rotation.y,
        -0.3 + scrollP * Math.PI * 1.2 + inter.pointerX * 0.25 * inter.hover + inter.spinY,
        alpha
      );
      watchRef.current.rotation.x = THREE.MathUtils.lerp(
        watchRef.current.rotation.x,
        0.22 + scrollP * 0.2 - inter.pointerY * 0.16 * inter.hover,
        alpha
      );
    }
  });

  return (
    <group position={[1.4, -0.1, 0]}>
      <StudioEnvironment accent={accent} intensity={1.45} />
      <pointLight position={[2.5, 3, 3.5]} intensity={14} color="#ffffff" />

      <group ref={watchRef} rotation={[0.22, -0.3, 0]} {...bindInteractions}>
        <NormalizedModel
          url="/models/watch.glb"
          targetSize={4.0}
          variantIndex={siteVariant}
        />
      </group>

      <ContactShadows
        position={[0, -2.05, 0]}
        opacity={0.45}
        scale={7}
        blur={2.4}
        far={4}
        color="#050609"
      />
    </group>
  );
};

export default MobileHeroScene;
