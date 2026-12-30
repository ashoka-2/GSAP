import { ContactShadows } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { useInteractive3DBase } from "../../hooks/useInteractive3D.js";
import NormalizedModel from "../shared/NormalizedModel.jsx";
import StudioEnvironment from "../shared/StudioEnvironment.jsx";

const EQ_COLORS = ["#d49b54", "#c2c7d1", "#e87e42"];

/**
 * SONIC MONOLITH 3D Scene — Clean Khronos BoomBox GLB with ContactShadows (no particles).
 */
const AudioHeroScene = ({ scrollProgressRef, siteVariant = 0 }) => {
  const accent = EQ_COLORS[siteVariant % EQ_COLORS.length];
  const boxRef = useRef();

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

    if (boxRef.current) {
      boxRef.current.rotation.y = THREE.MathUtils.lerp(
        boxRef.current.rotation.y,
        Math.PI - 0.35 + scrollP * Math.PI * 1.2 + inter.pointerX * 0.25 * inter.hover + inter.spinY,
        alpha
      );
      boxRef.current.rotation.x = THREE.MathUtils.lerp(
        boxRef.current.rotation.x,
        0.1 - inter.pointerY * 0.14 * inter.hover,
        alpha
      );
    }
  });

  return (
    <group position={[1.4, -0.1, 0]}>
      <StudioEnvironment accent={accent} intensity={1.4} />
      <pointLight position={[2, 2.5, 3]} intensity={14} color={accent} />

      <group ref={boxRef} rotation={[0.1, Math.PI - 0.35, 0]} {...bindInteractions}>
        <NormalizedModel url="/models/boombox.glb" targetSize={3.9} />
      </group>

      <ContactShadows
        position={[0, -1.85, 0]}
        opacity={0.48}
        scale={7}
        blur={2.4}
        far={4}
        color="#080605"
      />
    </group>
  );
};

export default AudioHeroScene;
