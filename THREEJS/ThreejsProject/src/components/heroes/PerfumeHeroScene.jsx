import { Float, Sparkles, useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useControls } from "leva";
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useInteractive3D } from "../../hooks/useInteractive3D.js";

/**
 * Reusable Luxury Perfume Atelier 3D Hero with faceted glass prisms & mist sparkles.
 */
const PerfumeHeroScene = () => {
  const [editionIdx, setEditionIdx] = useState(0);

  const {
    crystalCount,
    orbitSpeed,
    shimmerColor,
    iridescence,
    cardScale,
  } = useControls("Perfume Atelier Hero", {
    crystalCount: { value: 10, min: 3, max: 20, step: 1, label: "Glass Prisms" },
    orbitSpeed: { value: 0.28, min: -1.5, max: 1.5, step: 0.02, label: "Orbit Speed" },
    shimmerColor: { value: "#e5a96d", label: "Amber Gold" },
    iridescence: { value: 0.85, min: 0, max: 1, step: 0.05, label: "Iridescence" },
    cardScale: { value: 1, min: 0.6, max: 1.5, step: 0.02, label: "Hero Scale" },
  });

  const texture = useTexture("/generated/hero-perfume.jpg");
  const flaconRef = useRef();
  const crystalsRef = useRef();

  const { animRef, bindInteractions, triggerClick } = useInteractive3D({
    clickSpin: Math.PI * 0.4,
  });

  useEffect(() => {
    const onUiAction = (event) => {
      const action = event.detail?.actionType || "";
      if (action.startsWith("variant:")) {
        const idx = Number(action.split(":")[1]);
        if (!Number.isNaN(idx)) setEditionIdx(idx);
      }
      triggerClick();
    };
    window.addEventListener("hero-ui-action", onUiAction);
    return () => window.removeEventListener("hero-ui-action", onUiAction);
  }, [triggerClick]);

  const cardGeo = useMemo(() => new THREE.PlaneGeometry(3.4, 4.5), []);
  const frameGeo = useMemo(() => new THREE.BoxGeometry(3.55, 4.65, 0.1), []);
  const prismGeo = useMemo(() => new THREE.OctahedronGeometry(0.28, 0), []);

  useEffect(() => {
    return () => {
      cardGeo.dispose();
      frameGeo.dispose();
      prismGeo.dispose();
    };
  }, [cardGeo, frameGeo, prismGeo]);

  const crystals = useMemo(
    () =>
      Array.from({ length: crystalCount }, (_, i) => {
        const angle = (i / crystalCount) * Math.PI * 2;
        const r = 2.6 + (i % 3) * 0.5;
        return {
          key: i,
          position: [
            Math.cos(angle) * r,
            ((i % 4) - 1.5) * 0.9,
            Math.sin(angle) * r,
          ],
          scale: 0.65 + (i % 3) * 0.25,
        };
      }),
    [crystalCount]
  );

  useFrame((_, delta) => {
    const inter = animRef.current;
    const alpha = 1 - Math.exp(-7 * delta);

    if (crystalsRef.current) {
      crystalsRef.current.rotation.y += delta * (orbitSpeed + inter.clickPulse * 1.4);
      crystalsRef.current.children.forEach((child, idx) => {
        child.rotation.x += delta * (0.3 + idx * 0.04);
        child.rotation.z += delta * 0.25;
      });
    }

    if (flaconRef.current) {
      const editionBoost = 1 + editionIdx * 0.05;
      const targetScale =
        cardScale *
        editionBoost *
        (1 + inter.hover * 0.06 + inter.clickPulse * 0.12 + inter.doubleClickBurst * 0.24);
      const next = THREE.MathUtils.lerp(flaconRef.current.scale.x, targetScale, alpha);
      flaconRef.current.scale.setScalar(next);

      flaconRef.current.rotation.y = THREE.MathUtils.lerp(
        flaconRef.current.rotation.y,
        -0.2 + inter.pointerX * 0.22 * inter.hover + inter.spinY,
        alpha
      );
      flaconRef.current.rotation.x = THREE.MathUtils.lerp(
        flaconRef.current.rotation.x,
        -inter.pointerY * 0.14 * inter.hover,
        alpha
      );
    }
  });

  return (
    <group position={[1.85, 0, 0]}>
      <pointLight position={[2, 2.5, 3]} intensity={20} color={shimmerColor} />
      <pointLight position={[-2, -1.5, 2]} intensity={10} color="#d99ce6" />

      <Float speed={1.5} rotationIntensity={0.07} floatIntensity={0.28}>
        <group ref={flaconRef} rotation={[0, -0.2, 0]} {...bindInteractions}>
          <mesh geometry={frameGeo} position={[0, 0, -0.07]}>
            <meshStandardMaterial color="#1f141e" metalness={0.7} roughness={0.25} />
          </mesh>
          <mesh geometry={cardGeo}>
            <meshStandardMaterial map={texture} side={THREE.DoubleSide} />
          </mesh>
        </group>
      </Float>

      <group ref={crystalsRef}>
        {crystals.map((c) => (
          <mesh
            key={c.key}
            geometry={prismGeo}
            position={c.position}
            scale={c.scale}
          >
            <meshPhysicalMaterial
              color={shimmerColor}
              metalness={0.15}
              roughness={0.08}
              iridescence={iridescence}
              clearcoat={1}
              transparent
              opacity={0.78}
            />
          </mesh>
        ))}
      </group>

      <Sparkles count={60} scale={[6, 6, 4]} size={2.0} speed={0.25} color={shimmerColor} />
    </group>
  );
};

export default PerfumeHeroScene;
