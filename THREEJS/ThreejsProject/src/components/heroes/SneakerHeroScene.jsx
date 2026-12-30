import { ContactShadows } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { useInteractive3DBase } from "../../hooks/useInteractive3D.js";
import NormalizedModel from "../shared/NormalizedModel.jsx";
import StudioEnvironment from "../shared/StudioEnvironment.jsx";

const SHOE_COLORS = ["#4e74ff", "#2fb8b0", "#ef5335"];

/**
 * VORTEX 09 3D Scene — Clean Khronos MaterialsVariantsShoe GLB with KHR variants & ContactShadows.
 */
const SneakerHeroScene = ({ scrollProgressRef, siteVariant = 0 }) => {
  const accent = SHOE_COLORS[siteVariant % SHOE_COLORS.length];
  const shoeRef = useRef();

  const { animRef, bindInteractions, triggerClick } = useInteractive3DBase({
    clickSpin: Math.PI * 0.35,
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

    if (shoeRef.current) {
      shoeRef.current.rotation.y = THREE.MathUtils.lerp(
        shoeRef.current.rotation.y,
        -0.55 + scrollP * Math.PI * 1.3 + inter.pointerX * 0.28 * inter.hover + inter.spinY,
        alpha
      );
      shoeRef.current.rotation.x = THREE.MathUtils.lerp(
        shoeRef.current.rotation.x,
        0.15 + scrollP * 0.2 - inter.pointerY * 0.14 * inter.hover,
        alpha
      );
    }
  });

  return (
    <group position={[1.35, -0.15, 0]}>
      <StudioEnvironment accent={accent} intensity={1.35} />
      <pointLight position={[2, 2.5, 3]} intensity={12} color="#ffffff" />

      <group ref={shoeRef} rotation={[0.15, -0.55, 0]} {...bindInteractions}>
        <NormalizedModel
          url="/models/sneaker.glb"
          targetSize={4.2}
          variantIndex={siteVariant}
        />
      </group>

      <ContactShadows
        position={[0, -1.75, 0]}
        opacity={0.45}
        scale={7}
        blur={2.4}
        far={4}
        color="#05070e"
      />
    </group>
  );
};

export default SneakerHeroScene;
