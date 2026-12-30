import { Float, Sparkles, useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import { useControls } from "leva";
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useInteractive3D } from "../../hooks/useInteractive3D.js";

const EQ_PRESETS = [
  { color: "#38bdf8", speed: 1.3 },
  { color: "#3566ef", speed: 1.9 },
  { color: "#818cf8", speed: 2.5 },
];

/**
 * Reusable Spatial Audio Studio Hero with expanding acoustic wave rings & GSAP controls.
 */
const AudioHeroScene = () => {
  const [presetIdx, setPresetIdx] = useState(0);

  const {
    waveCount,
    pulseSpeed,
    bassBoost,
    cardScale,
  } = useControls("Spatial Audio Hero", {
    waveCount: { value: 5, min: 2, max: 9, step: 1, label: "Sound Rings" },
    pulseSpeed: { value: 1.4, min: 0.2, max: 4, step: 0.1, label: "Wave Speed" },
    bassBoost: { value: 1.0, min: 0.2, max: 2.5, step: 0.05, label: "Bass Pulse" },
    cardScale: { value: 1, min: 0.6, max: 1.5, step: 0.02, label: "Hero Scale" },
  });

  const preset = EQ_PRESETS[presetIdx % EQ_PRESETS.length];
  const texture = useTexture("/generated/hero-audio.jpg");
  const headRef = useRef();
  const wavesRef = useRef();
  const waveShockRef = useRef({ boost: 0 });

  const { animRef, bindInteractions, triggerClick } = useInteractive3D({
    clickSpin: Math.PI * 0.35,
    onClickAction: () => {
      gsap.fromTo(
        waveShockRef.current,
        { boost: 1.8 },
        { boost: 0, duration: 0.9, ease: "power3.out" }
      );
    },
  });

  useEffect(() => {
    const onUiAction = (event) => {
      const action = event.detail?.actionType || "";
      if (action.startsWith("variant:")) {
        const idx = Number(action.split(":")[1]);
        if (!Number.isNaN(idx)) setPresetIdx(idx);
      }
      triggerClick();
    };
    window.addEventListener("hero-ui-action", onUiAction);
    return () => window.removeEventListener("hero-ui-action", onUiAction);
  }, [triggerClick]);

  const cardGeo = useMemo(() => new THREE.PlaneGeometry(3.4, 4.5), []);
  const frameGeo = useMemo(() => new THREE.BoxGeometry(3.56, 4.66, 0.1), []);
  const waveGeo = useMemo(() => new THREE.TorusGeometry(1.7, 0.022, 16, 72), []);

  useEffect(() => {
    return () => {
      cardGeo.dispose();
      frameGeo.dispose();
      waveGeo.dispose();
    };
  }, [cardGeo, frameGeo, waveGeo]);

  useFrame((state, delta) => {
    const inter = animRef.current;
    const t = state.clock.elapsedTime;
    const alpha = 1 - Math.exp(-7 * delta);

    if (wavesRef.current) {
      const activeSpeed = pulseSpeed * preset.speed * 0.35;
      wavesRef.current.children.forEach((ring, idx) => {
        const phase = (t * activeSpeed + idx / waveCount) % 1;
        const scale =
          0.75 +
          phase * (1.85 + bassBoost * 0.4 + inter.hover * 0.3 + waveShockRef.current.boost * 0.5);
        ring.scale.setScalar(scale);
        ring.position.z = -0.35 - phase * 1.4;
        if (ring.material) {
          ring.material.opacity = (1 - phase) * (0.55 + inter.hover * 0.25);
        }
      });
    }

    if (headRef.current) {
      const beat = Math.sin(t * 4.5) * 0.025 * bassBoost;
      const targetScale =
        cardScale * (1 + beat + inter.hover * 0.06 + inter.clickPulse * 0.12 + inter.doubleClickBurst * 0.24);
      const next = THREE.MathUtils.lerp(headRef.current.scale.x, targetScale, alpha);
      headRef.current.scale.setScalar(next);

      headRef.current.rotation.y = THREE.MathUtils.lerp(
        headRef.current.rotation.y,
        -0.2 + inter.pointerX * 0.22 * inter.hover + inter.spinY,
        alpha
      );
      headRef.current.rotation.x = THREE.MathUtils.lerp(
        headRef.current.rotation.x,
        -inter.pointerY * 0.14 * inter.hover,
        alpha
      );
    }
  });

  const waveIndices = useMemo(
    () => Array.from({ length: waveCount }, (_, i) => i),
    [waveCount]
  );

  return (
    <group position={[1.85, 0, 0]}>
      <pointLight position={[2, 2, 3]} intensity={24} color={preset.color} />
      <pointLight position={[-2, -2, 2]} intensity={10} color="#ffffff" />

      <Float speed={1.7} rotationIntensity={0.07} floatIntensity={0.28}>
        <group ref={headRef} rotation={[0, -0.2, 0]} {...bindInteractions}>
          <mesh geometry={frameGeo} position={[0, 0, -0.07]}>
            <meshStandardMaterial color="#121822" metalness={0.8} roughness={0.25} />
          </mesh>
          <mesh geometry={cardGeo}>
            <meshStandardMaterial map={texture} side={THREE.DoubleSide} />
          </mesh>
        </group>
      </Float>

      <group ref={wavesRef}>
        {waveIndices.map((idx) => (
          <mesh key={idx} geometry={waveGeo}>
            <meshBasicMaterial color={preset.color} transparent opacity={0.45} />
          </mesh>
        ))}
      </group>

      <Sparkles count={48} scale={[6, 6, 4]} size={2.2} speed={0.4} color={preset.color} />
    </group>
  );
};

export default AudioHeroScene;
