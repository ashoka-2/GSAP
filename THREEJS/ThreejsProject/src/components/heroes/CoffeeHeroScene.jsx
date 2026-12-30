import { ContactShadows } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { useInteractive3DBase } from "../../hooks/useInteractive3D.js";
import NormalizedModel from "../shared/NormalizedModel.jsx";
import StudioEnvironment from "../shared/StudioEnvironment.jsx";

/**
 * KŌHĪ 3D Scene — Real Poly Haven CC0 Ceramic Tea Set GLTF grounded with ContactShadows.
 */
const CoffeeHeroScene = ({ scrollProgressRef }) => {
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
        -0.45 + scrollP * Math.PI * 1.1 + inter.pointerX * 0.25 * inter.hover + inter.spinY,
        alpha
      );
      modelRef.current.rotation.x = THREE.MathUtils.lerp(
        modelRef.current.rotation.x,
        0.22 + scrollP * 0.2 - inter.pointerY * 0.14 * inter.hover,
        alpha
      );
    }
  });

  return (
    <group position={[1.35, -0.25, 0]}>
      <StudioEnvironment accent="#fff7eb" intensity={1.35} />
      <pointLight position={[2, 3.5, 3]} intensity={14} color="#fff5e6" />

      <group ref={modelRef} rotation={[0.22, -0.45, 0]} {...bindInteractions}>
        <NormalizedModel url="/models/tea_set/tea_set_01_1k.gltf" targetSize={4.2} />
      </group>

      <ContactShadows
        position={[0, -1.6, 0]}
        opacity={0.42}
        scale={8}
        blur={2.4}
        far={4}
        color="#2a2118"
      />
    </group>
  );
};

export default CoffeeHeroScene;
