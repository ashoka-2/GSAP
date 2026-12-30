import { ContactShadows } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { useInteractive3DBase } from "../../hooks/useInteractive3D.js";
import NormalizedModel from "../shared/NormalizedModel.jsx";
import StudioEnvironment from "../shared/StudioEnvironment.jsx";

/**
 * MAISON LUMIÈRE 3D Scene — Clean Khronos GlassVaseFlowers GLB with ContactShadows.
 */
const PerfumeHeroScene = ({ scrollProgressRef }) => {
  const modelRef = useRef();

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

    if (modelRef.current) {
      modelRef.current.rotation.y = THREE.MathUtils.lerp(
        modelRef.current.rotation.y,
        0.3 + scrollP * Math.PI * 1.2 + inter.pointerX * 0.25 * inter.hover + inter.spinY,
        alpha
      );
      modelRef.current.rotation.x = THREE.MathUtils.lerp(
        modelRef.current.rotation.x,
        0.08 + scrollP * 0.2 - inter.pointerY * 0.14 * inter.hover,
        alpha
      );
    }
  });

  return (
    <group position={[1.4, -0.15, 0]}>
      <StudioEnvironment accent="#fff7f5" intensity={1.45} />
      <pointLight position={[2, 3, 3]} intensity={14} color="#fff5f2" />

      <group ref={modelRef} rotation={[0.08, 0.3, 0]} {...bindInteractions}>
        <NormalizedModel url="/models/glass_vase.glb" targetSize={4.2} />
      </group>

      <ContactShadows
        position={[0, -2.05, 0]}
        opacity={0.38}
        scale={7}
        blur={2.4}
        far={4}
        color="#362429"
      />
    </group>
  );
};

export default PerfumeHeroScene;
