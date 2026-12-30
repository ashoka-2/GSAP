import { Float, Sparkles } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import { useControls } from "leva";
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useInteractive3D } from "../../hooks/useInteractive3D.js";

const FLAVOR_THEMES = [
  { color: "#ff5c2b", glow: "#ff9b42" },
  { color: "#b7d938", glow: "#e3f56b" },
  { color: "#e6396b", glow: "#ff7aa2" },
];

/**
 * Real 3D Procedural Frosted Glass Bottle (LatheGeometry) + Inner Liquid Core + Citrus Droplets.
 */
const JuiceHeroScene = ({ scrollProgressRef, siteVariant = 0 }) => {
  const {
    dropletCount,
    orbitSpeed,
    glassRoughness,
    bottleScale,
  } = useControls("Juice 3D Bottle", {
    dropletCount: { value: 18, min: 6, max: 32, step: 1, label: "Droplets" },
    orbitSpeed: { value: 0.48, min: -2, max: 2, step: 0.04, label: "Orbit Speed" },
    glassRoughness: { value: 0.14, min: 0.02, max: 0.5, step: 0.02, label: "Frost" },
    bottleScale: { value: 1.05, min: 0.6, max: 1.5, step: 0.02, label: "Bottle Scale" },
  });

  const activeFlavor = FLAVOR_THEMES[siteVariant % FLAVOR_THEMES.length];
  const bottleRef = useRef();
  const capRef = useRef();
  const dropletsRef = useRef();

  const { animRef, bindInteractions, triggerClick } = useInteractive3D({
    clickSpin: Math.PI * 0.45,
    onClickAction: () => {
      if (capRef.current) {
        gsap.fromTo(
          capRef.current.position,
          { y: 2.32 },
          { y: 1.98, duration: 0.7, ease: "bounce.out" }
        );
      }
    },
  });

  useEffect(() => {
    const onUiAction = () => {
      triggerClick();
    };
    window.addEventListener("hero-ui-action", onUiAction);
    return () => window.removeEventListener("hero-ui-action", onUiAction);
  }, [triggerClick]);

  const bottleGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, -1.7),
      new THREE.Vector2(0.86, -1.7),
      new THREE.Vector2(0.92, -1.55),
      new THREE.Vector2(0.92, 0.55),
      new THREE.Vector2(0.68, 1.15),
      new THREE.Vector2(0.36, 1.52),
      new THREE.Vector2(0.36, 1.95),
      new THREE.Vector2(0.42, 1.98),
      new THREE.Vector2(0.32, 1.98),
      new THREE.Vector2(0.3, 1.5),
    ];
    return new THREE.LatheGeometry(pts, 48);
  }, []);

  const liquidGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, -1.58),
      new THREE.Vector2(0.82, -1.58),
      new THREE.Vector2(0.82, 0.48),
      new THREE.Vector2(0.62, 1.02),
      new THREE.Vector2(0.0, 1.02),
    ];
    return new THREE.LatheGeometry(pts, 48);
  }, []);

  const capGeo = useMemo(() => new THREE.CylinderGeometry(0.41, 0.41, 0.36, 32), []);
  const dropGeo = useMemo(() => new THREE.SphereGeometry(0.15, 20, 20), []);
  const sliceGeo = useMemo(() => new THREE.TorusGeometry(0.42, 0.07, 14, 32), []);

  useEffect(() => {
    return () => {
      bottleGeo.dispose();
      liquidGeo.dispose();
      capGeo.dispose();
      dropGeo.dispose();
      sliceGeo.dispose();
    };
  }, [bottleGeo, liquidGeo, capGeo, dropGeo, sliceGeo]);

  const droplets = useMemo(
    () =>
      Array.from({ length: dropletCount }, (_, i) => {
        const angle = (i / dropletCount) * Math.PI * 2;
        const r = 2.0 + (i % 3) * 0.55;
        return {
          key: i,
          pos: [Math.cos(angle) * r, ((i % 5) - 2) * 0.72, Math.sin(angle) * r],
          scale: 0.55 + (i % 4) * 0.22,
          isSlice: i % 5 === 0,
        };
      }),
    [dropletCount]
  );

  useFrame((state, delta) => {
    const inter = animRef.current;
    const t = state.clock.elapsedTime;
    const scrollP = scrollProgressRef ? scrollProgressRef.current : 0;
    const alpha = 1 - Math.exp(-7 * delta);

    if (dropletsRef.current) {
      dropletsRef.current.rotation.y +=
        delta * (orbitSpeed + inter.hover * 0.5 + inter.clickPulse * 2.2);
      dropletsRef.current.rotation.z = Math.sin(t * 0.7) * 0.14;
    }

    if (bottleRef.current) {
      const targetScale =
        bottleScale * (1 + inter.hover * 0.08 + inter.clickPulse * 0.12 + inter.doubleClickBurst * 0.26);
      const next = THREE.MathUtils.lerp(bottleRef.current.scale.x, targetScale, alpha);
      bottleRef.current.scale.setScalar(next);

      bottleRef.current.rotation.y = THREE.MathUtils.lerp(
        bottleRef.current.rotation.y,
        -0.3 + scrollP * 2.8 + inter.pointerX * 0.35 * inter.hover + inter.spinY,
        alpha
      );
      bottleRef.current.rotation.z = THREE.MathUtils.lerp(
        bottleRef.current.rotation.z,
        0.12 + scrollP * 0.2 - inter.pointerX * 0.12 * inter.hover,
        alpha
      );
      bottleRef.current.rotation.x = THREE.MathUtils.lerp(
        bottleRef.current.rotation.x,
        -inter.pointerY * 0.16 * inter.hover,
        alpha
      );
    }
  });

  return (
    <group position={[1.95, 0, 0]}>
      <pointLight position={[2.5, 3, 3]} intensity={28} color={activeFlavor.glow} />
      <pointLight position={[-2.5, -2, 2]} intensity={12} color="#ffffff" />

      <Float speed={2.0} rotationIntensity={0.07} floatIntensity={0.3}>
        <group
          ref={bottleRef}
          rotation={[0, -0.3, 0.12]}
          scale={bottleScale}
          {...bindInteractions}
        >
          {/* Inner glowing cold-pressed juice */}
          <mesh geometry={liquidGeo}>
            <meshPhysicalMaterial
              color={activeFlavor.color}
              emissive={activeFlavor.color}
              emissiveIntensity={0.28}
              roughness={0.18}
              clearcoat={0.8}
            />
          </mesh>

          {/* Outer frosted glass shell */}
          <mesh geometry={bottleGeo}>
            <meshPhysicalMaterial
              color="#ffffff"
              roughness={glassRoughness}
              metalness={0.05}
              transparent
              opacity={0.34}
              clearcoat={1}
              clearcoatRoughness={0.08}
            />
          </mesh>

          {/* Brushed cap */}
          <mesh ref={capRef} geometry={capGeo} position={[0, 1.98, 0]}>
            <meshStandardMaterial color="#18211c" metalness={0.8} roughness={0.25} />
          </mesh>
        </group>
      </Float>

      <group ref={dropletsRef}>
        {droplets.map((d) => (
          <mesh
            key={d.key}
            geometry={d.isSlice ? sliceGeo : dropGeo}
            position={d.pos}
            scale={d.scale}
          >
            <meshPhysicalMaterial
              color={d.isSlice ? activeFlavor.glow : activeFlavor.color}
              roughness={0.08}
              clearcoat={1}
            />
          </mesh>
        ))}
      </group>

      <Sparkles count={48} scale={[6, 6, 4]} size={2.4} speed={0.45} color={activeFlavor.glow} />
    </group>
  );
};

export default JuiceHeroScene;
