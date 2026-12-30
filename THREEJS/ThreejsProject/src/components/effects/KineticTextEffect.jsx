import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import { useControls } from "leva";
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { images as defaultImages } from "../../Data/Images.js";
import { useInteractive3D } from "../../hooks/useInteractive3D.js";
import { createTextTexture } from "../../utils/createTextTexture.js";

const PHRASES = [
  "SPATIAL MOTION • THREE.JS • ",
  "GSAP KINETIC STUDIO • 3D TYPE • ",
  "INTERACTIVE SHADERS • WEBGL • ",
  "BEYOND FLAT INTERFACES • ",
];

/**
 * Reusable counter-rotating 3D kinetic typography cylinder around floating images.
 */
const KineticTextEffect = ({ images = defaultImages }) => {
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [directionSign, setDirectionSign] = useState(1);

  const {
    customText,
    rings,
    radius,
    ringHeight,
    spinSpeed,
    textColor,
    accentColor,
    outlinedAlternating,
    showCoreImages,
    tilt,
  } = useControls("Kinetic 3D Text Controls", {
    customText: { value: "", label: "Custom Text" },
    rings: { value: 4, min: 1, max: 6, step: 1, label: "Text Rings" },
    radius: { value: 3.4, min: 1.8, max: 6, step: 0.1, label: "Radius" },
    ringHeight: { value: 1.05, min: 0.5, max: 2, step: 0.05, label: "Band Height" },
    spinSpeed: { value: 0.45, min: -2, max: 2, step: 0.05, label: "Spin Speed" },
    textColor: { value: "#f2f2f2", label: "Text Color" },
    accentColor: { value: "#3566ef", label: "Accent Color" },
    outlinedAlternating: { value: true, label: "Alternate Outline" },
    showCoreImages: { value: true, label: "Core Images" },
    tilt: { value: 0.24, min: -0.7, max: 0.7, step: 0.02, label: "Tilt" },
  });

  const activeText = customText.trim() || PHRASES[phraseIdx % PHRASES.length];
  const textures = useTexture(images.slice(0, 4));
  const rootRef = useRef();
  const ringsRef = useRef([]);
  const burstRef = useRef({ scaleBoost: 0, spinBoost: 0 });

  const { animRef, bindInteractions } = useInteractive3D({
    clickSpin: Math.PI * 0.4,
    onClickAction: () => {
      gsap.fromTo(
        burstRef.current,
        { scaleBoost: 0.18, spinBoost: 2.2 },
        { scaleBoost: 0, spinBoost: 0, duration: 0.9, ease: "elastic.out(1, 0.5)" }
      );
    },
    onDoubleClickAction: () => {
      setPhraseIdx((prev) => (prev + 1) % PHRASES.length);
      setDirectionSign((prev) => -prev);
    },
  });

  const filledTex = useMemo(
    () =>
      createTextTexture({
        text: activeText,
        width: 2048,
        height: 256,
        fontSize: 112,
        textColor,
        accentColor,
        outlined: false,
        repeatX: 2,
      }),
    [activeText, textColor, accentColor]
  );

  const outlinedTex = useMemo(
    () =>
      createTextTexture({
        text: activeText,
        width: 2048,
        height: 256,
        fontSize: 112,
        textColor,
        accentColor,
        outlined: true,
        repeatX: 2,
      }),
    [activeText, textColor, accentColor]
  );

  useEffect(() => {
    return () => {
      filledTex.dispose();
      outlinedTex.dispose();
    };
  }, [filledTex, outlinedTex]);

  const cylinderGeo = useMemo(
    () => new THREE.CylinderGeometry(radius, radius, ringHeight, 64, 1, true),
    [radius, ringHeight]
  );

  const coreGeo = useMemo(() => new THREE.PlaneGeometry(2.1, 2.8), []);

  useEffect(() => {
    return () => {
      cylinderGeo.dispose();
      coreGeo.dispose();
    };
  }, [cylinderGeo, coreGeo]);

  useFrame((state, delta) => {
    const root = rootRef.current;
    if (!root) return;

    const inter = animRef.current;
    const speedFactor = 1 - inter.hover * 0.45;
    const totalSpeed =
      (spinSpeed * directionSign * speedFactor + burstRef.current.spinBoost) * delta;

    ringsRef.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const dir = idx % 2 === 0 ? 1 : -1;
      mesh.rotation.y += totalSpeed * dir;
      mesh.scale.setScalar(1 + burstRef.current.scaleBoost * (idx % 2 === 0 ? 1 : -0.5));
    });

    root.rotation.y = THREE.MathUtils.lerp(
      root.rotation.y,
      inter.spinY + state.pointer.x * 0.25,
      1 - Math.exp(-5 * delta)
    );
    root.rotation.x = THREE.MathUtils.lerp(
      root.rotation.x,
      tilt - state.pointer.y * 0.16,
      1 - Math.exp(-5 * delta)
    );
  });

  const ringIndices = useMemo(
    () => Array.from({ length: rings }, (_, i) => i),
    [rings]
  );

  return (
    <group ref={rootRef} rotation={[tilt, 0, 0.08]} {...bindInteractions}>
      {ringIndices.map((idx) => {
        const y = (idx - (rings - 1) / 2) * (ringHeight * 1.15);
        const useOutline = outlinedAlternating && idx % 2 === 1;
        return (
          <mesh
            key={idx}
            ref={(el) => {
              ringsRef.current[idx] = el;
            }}
            geometry={cylinderGeo}
            position={[0, y, 0]}
          >
            <meshBasicMaterial
              map={useOutline ? outlinedTex : filledTex}
              transparent
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        );
      })}

      {showCoreImages &&
        textures.map((tex, i) => {
          const angle = (i / textures.length) * Math.PI * 2;
          const coreR = radius * 0.42;
          return (
            <mesh
              key={i}
              geometry={coreGeo}
              position={[Math.sin(angle) * coreR, 0, Math.cos(angle) * coreR]}
              rotation={[0, angle, 0]}
            >
              <meshStandardMaterial map={tex} side={THREE.DoubleSide} />
            </mesh>
          );
        })}
    </group>
  );
};

export default KineticTextEffect;
