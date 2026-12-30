import { ContactShadows } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { useInteractive3DBase } from "../../hooks/useInteractive3D.js";
import NormalizedModel from "../shared/NormalizedModel.jsx";
import StudioEnvironment from "../shared/StudioEnvironment.jsx";

const MINERAL_ACCENTS = ["#5ce0d2", "#a5f3fc", "#82d4a5"];

/**
 * SOLARIS 3D Scene — Clean Khronos WaterBottle GLB with ContactShadows (no particles).
 */
const JuiceHeroScene = ({ scrollProgressRef, siteVariant = 0 }) => {
  const accent = MINERAL_ACCENTS[siteVariant % MINERAL_ACCENTS.length];
  const bottleRef = useRef();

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

    if (bottleRef.current) {
      bottleRef.current.rotation.y = THREE.MathUtils.lerp(
        bottleRef.current.rotation.y,
        -0.3 + scrollP * Math.PI * 1.4 + inter.pointerX * 0.25 * inter.hover + inter.spinY,
        alpha
      );
      bottleRef.current.rotation.z = THREE.MathUtils.lerp(
        bottleRef.current.rotation.z,
        0.08 - inter.pointerX * 0.08 * inter.hover,
        alpha
      );
    }
  });

  return (
    <group position={[1.45, -0.1, 0]}>
      <StudioEnvironment accent={accent} intensity={1.4} />
      <pointLight position={[2, 2.5, 3]} intensity={14} color={accent} />

      <group ref={bottleRef} rotation={[0, -0.3, 0.08]} {...bindInteractions}>
        <NormalizedModel url="/models/bottle.glb" targetSize={4.2} />
      </group>

      <ContactShadows
        position={[0, -2.05, 0]}
        opacity={0.48}
        scale={7}
        blur={2.4}
        far={4}
        color="#040d0d"
      />
    </group>
  );
};

export default JuiceHeroScene;
