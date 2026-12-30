import { Float, Sparkles } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import { useControls } from "leva";
import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useInteractive3D } from "../../hooks/useInteractive3D.js";

const EXTRACT_COLORS = ["#d48b4b", "#c87840", "#e6b87d"];

/**
 * Real 3D Faceted Crystal Perfume Flacon (octagonal cut glass + inner essence + brass collar + prisms).
 */
const PerfumeHeroScene = ({ scrollProgressRef, siteVariant = 0 }) => {
  const {
    crystalCount,
    iridescence,
    goldColor,
    flaconScale,
  } = useControls("Maison Flacon 3D", {
    crystalCount: { value: 12, min: 4, max: 24, step: 1, label: "Facet Prisms" },
    iridescence: { value: 0.9, min: 0, max: 1, step: 0.05, label: "Iridescence" },
    goldColor: { value: "#e0b07a", label: "Brass Collar" },
    flaconScale: { value: 1.05, min: 0.6, max: 1.5, step: 0.02, label: "Scale" },
  });

  const essenceColor = EXTRACT_COLORS[siteVariant % EXTRACT_COLORS.length];
  const flaconRef = useRef();
  const capRef = useRef();
  const prismsRef = useRef();

  const { animRef, bindInteractions, triggerClick } = useInteractive3D({
    clickSpin: Math.PI * 0.45,
    onClickAction: () => {
      if (capRef.current) {
        gsap.fromTo(
          capRef.current.position,
          { y: 2.22 },
          { y: 1.72, duration: 0.85, ease: "elastic.out(1, 0.5)" }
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

  const glassGeo = useMemo(() => new THREE.CylinderGeometry(1.02, 0.86, 2.55, 8), []);
  const liquidGeo = useMemo(() => new THREE.CylinderGeometry(0.84, 0.72, 1.85, 8), []);
  const collarGeo = useMemo(() => new THREE.CylinderGeometry(0.38, 0.42, 0.38, 24), []);
  const capGeo = useMemo(() => new THREE.OctahedronGeometry(0.55, 0), []);
  const prismGeo = useMemo(() => new THREE.OctahedronGeometry(0.22, 0), []);

  useEffect(() => {
    return () => {
      glassGeo.dispose();
      liquidGeo.dispose();
      collarGeo.dispose();
      capGeo.dispose();
      prismGeo.dispose();
    };
  }, [glassGeo, liquidGeo, collarGeo, capGeo, prismGeo]);

  const prisms = useMemo(
    () =>
      Array.from({ length: crystalCount }, (_, i) => {
        const angle = (i / crystalCount) * Math.PI * 2;
        const r = 2.3 + (i % 3) * 0.5;
        return {
          key: i,
          pos: [Math.cos(angle) * r, ((i % 4) - 1.5) * 0.85, Math.sin(angle) * r],
          scale: 0.65 + (i % 3) * 0.25,
        };
      }),
    [crystalCount]
  );

  useFrame((_, delta) => {
    const inter = animRef.current;
    const scrollP = scrollProgressRef ? scrollProgressRef.current : 0;
    const alpha = 1 - Math.exp(-7 * delta);

    if (prismsRef.current) {
      prismsRef.current.rotation.y +=
        delta * (0.28 + inter.hover * 0.35 + inter.clickPulse * 1.6);
      prismsRef.current.children.forEach((child, idx) => {
        child.rotation.x += delta * (0.3 + idx * 0.04);
        child.rotation.y += delta * 0.25;
      });
    }

    if (flaconRef.current) {
      const editionBoost = 1 + siteVariant * 0.05;
      const targetScale =
        flaconScale *
        editionBoost *
        (1 + inter.hover * 0.07 + inter.clickPulse * 0.1 + inter.doubleClickBurst * 0.24);
      const next = THREE.MathUtils.lerp(flaconRef.current.scale.x, targetScale, alpha);
      flaconRef.current.scale.setScalar(next);

      flaconRef.current.rotation.y = THREE.MathUtils.lerp(
        flaconRef.current.rotation.y,
        0.4 + scrollP * 2.5 + inter.pointerX * 0.35 * inter.hover + inter.spinY,
        alpha
      );
      flaconRef.current.rotation.x = THREE.MathUtils.lerp(
        flaconRef.current.rotation.x,
        0.12 - inter.pointerY * 0.16 * inter.hover,
        alpha
      );
    }
  });

  return (
    <group position={[1.95, -0.1, 0]}>
      <pointLight position={[2.5, 3, 3.5]} intensity={24} color={goldColor} />
      <pointLight position={[-2.5, -1.5, 2]} intensity={10} color="#dca0e8" />

      <Float speed={1.5} rotationIntensity={0.06} floatIntensity={0.25}>
        <group
          ref={flaconRef}
          rotation={[0.12, 0.4, 0]}
          scale={flaconScale}
          {...bindInteractions}
        >
          {/* Inner smoked-amber fragrance essence */}
          <mesh geometry={liquidGeo} position={[0, -0.18, 0]}>
            <meshPhysicalMaterial
              color={essenceColor}
              emissive={essenceColor}
              emissiveIntensity={0.25}
              roughness={0.1}
              clearcoat={1}
            />
          </mesh>

          {/* Outer faceted cut-crystal bottle */}
          <mesh geometry={glassGeo}>
            <meshPhysicalMaterial
              color="#fff5eb"
              roughness={0.08}
              metalness={0.06}
              iridescence={iridescence}
              clearcoat={1}
              transparent
              opacity={0.38}
            />
          </mesh>

          {/* Burnished brass atomizer collar */}
          <mesh geometry={collarGeo} position={[0, 1.38, 0]}>
            <meshStandardMaterial color={goldColor} metalness={0.92} roughness={0.18} />
          </mesh>

          {/* Faceted crystal cap */}
          <mesh ref={capRef} geometry={capGeo} position={[0, 1.72, 0]} scale={[0.9, 1.15, 0.9]}>
            <meshPhysicalMaterial
              color={goldColor}
              roughness={0.1}
              metalness={0.25}
              iridescence={iridescence}
              transparent
              opacity={0.85}
            />
          </mesh>
        </group>
      </Float>

      <group ref={prismsRef}>
        {prisms.map((p) => (
          <mesh key={p.key} geometry={prismGeo} position={p.pos} scale={p.scale}>
            <meshPhysicalMaterial
              color={goldColor}
              roughness={0.08}
              iridescence={iridescence}
              transparent
              opacity={0.78}
            />
          </mesh>
        ))}
      </group>

      <Sparkles count={56} scale={[6, 6, 4]} size={2} speed={0.25} color={goldColor} />
    </group>
  );
};

export default PerfumeHeroScene;
