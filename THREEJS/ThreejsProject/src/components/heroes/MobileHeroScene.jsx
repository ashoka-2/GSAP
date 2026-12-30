import { Float, RoundedBox, Sparkles, useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useControls } from "leva";
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useInteractive3D } from "../../hooks/useInteractive3D.js";

const FINISH_COLORS = ["#9ea6b8", "#3566ef", "#23262e"];

/**
 * Reusable 3D Flagship Smartphone Launch Hero with titanium chassis, camera array, and GSAP controls.
 */
const MobileHeroScene = () => {
  const [finishIdx, setFinishIdx] = useState(1);

  const {
    autoRotate,
    orbitRings,
    metalness,
    roughness,
    deviceScale,
  } = useControls("Mobile Flagship Hero", {
    autoRotate: { value: 0.25, min: -1.5, max: 1.5, step: 0.05, label: "Idle Yaw" },
    orbitRings: { value: true, label: "Telemetry Rings" },
    metalness: { value: 0.85, min: 0, max: 1, step: 0.05, label: "Titanium Metal" },
    roughness: { value: 0.22, min: 0.05, max: 0.8, step: 0.02, label: "Roughness" },
    deviceScale: { value: 1, min: 0.6, max: 1.5, step: 0.02, label: "Phone Scale" },
  });

  const screenTex = useTexture("/generated/hero-mobile.jpg");
  const phoneRef = useRef();
  const ringsRef = useRef();
  const frameColor = FINISH_COLORS[finishIdx % FINISH_COLORS.length];

  const { animRef, bindInteractions, triggerClick } = useInteractive3D({
    clickSpin: Math.PI,
  });

  useEffect(() => {
    const onUiAction = (event) => {
      const action = event.detail?.actionType || "";
      if (action.startsWith("variant:")) {
        const idx = Number(action.split(":")[1]);
        if (!Number.isNaN(idx)) setFinishIdx(idx);
      }
      triggerClick();
    };
    window.addEventListener("hero-ui-action", onUiAction);
    return () => window.removeEventListener("hero-ui-action", onUiAction);
  }, [triggerClick]);

  const screenGeo = useMemo(() => new THREE.PlaneGeometry(2.35, 4.75), []);
  const lensGeo = useMemo(() => new THREE.CylinderGeometry(0.18, 0.18, 0.08, 24), []);
  const ringGeo = useMemo(() => new THREE.TorusGeometry(2.9, 0.018, 12, 72), []);

  useEffect(() => {
    return () => {
      screenGeo.dispose();
      lensGeo.dispose();
      ringGeo.dispose();
    };
  }, [screenGeo, lensGeo, ringGeo]);

  useFrame((state, delta) => {
    const inter = animRef.current;
    const t = state.clock.elapsedTime;
    const alpha = 1 - Math.exp(-7 * delta);

    if (phoneRef.current) {
      const targetScale =
        deviceScale * (1 + inter.hover * 0.06 + inter.clickPulse * 0.1 + inter.doubleClickBurst * 0.25);
      const next = THREE.MathUtils.lerp(phoneRef.current.scale.x, targetScale, alpha);
      phoneRef.current.scale.setScalar(next);

      const idleYaw = Math.sin(t * 0.6) * autoRotate;
      phoneRef.current.rotation.y = THREE.MathUtils.lerp(
        phoneRef.current.rotation.y,
        -0.32 + idleYaw + inter.pointerX * 0.28 * inter.hover + inter.spinY,
        alpha
      );
      phoneRef.current.rotation.x = THREE.MathUtils.lerp(
        phoneRef.current.rotation.x,
        0.08 - inter.pointerY * 0.18 * inter.hover,
        alpha
      );
    }

    if (ringsRef.current) {
      ringsRef.current.rotation.z += delta * 0.25;
      ringsRef.current.rotation.y -= delta * 0.18;
    }
  });

  return (
    <group position={[1.85, 0, 0]}>
      <pointLight position={[2, 2.5, 3.5]} intensity={24} color="#6d96ff" />
      <pointLight position={[-2, -2, 2]} intensity={10} color="#ffffff" />

      <Float speed={1.7} rotationIntensity={0.08} floatIntensity={0.28}>
        <group ref={phoneRef} rotation={[0.08, -0.32, 0]} {...bindInteractions}>
          <RoundedBox args={[2.55, 4.95, 0.22]} radius={0.24} smoothness={6}>
            <meshStandardMaterial
              color={frameColor}
              metalness={metalness}
              roughness={roughness}
            />
          </RoundedBox>

          {/* Front OLED Screen */}
          <mesh geometry={screenGeo} position={[0, 0, 0.115]}>
            <meshBasicMaterial map={screenTex} />
          </mesh>

          {/* Back Camera Array */}
          <group position={[-0.62, 1.65, -0.12]}>
            {[
              [0, 0.24],
              [0.44, 0],
              [0, -0.24],
            ].map(([cx, cy], idx) => (
              <mesh
                key={idx}
                geometry={lensGeo}
                position={[cx, cy, 0]}
                rotation={[Math.PI / 2, 0, 0]}
              >
                <meshStandardMaterial color="#0b0d12" metalness={0.95} roughness={0.1} />
              </mesh>
            ))}
          </group>
        </group>
      </Float>

      {orbitRings && (
        <group ref={ringsRef}>
          <mesh geometry={ringGeo} rotation={[Math.PI / 3, 0.3, 0]}>
            <meshBasicMaterial color="#3566ef" transparent opacity={0.42} />
          </mesh>
          <mesh geometry={ringGeo} rotation={[-Math.PI / 3, -0.4, 0]} scale={1.15}>
            <meshBasicMaterial color="#8aabf8" transparent opacity={0.22} />
          </mesh>
        </group>
      )}

      <Sparkles count={45} scale={[6, 6, 4]} size={2.1} speed={0.35} color="#8aabf8" />
    </group>
  );
};

export default MobileHeroScene;
