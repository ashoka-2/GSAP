import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useControls } from "leva";
import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { images as defaultImages } from "../../Data/Images.js";
import { useVirtualScroll } from "../../hooks/useVirtualScroll.js";

const SpiralCard = ({ url, geometry, index, total, paramsRef, scrollRef }) => {
  const texture = useTexture(url);
  const meshRef = useRef();

  useFrame(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const { radius, turns, verticalSpan, tilt } = paramsRef.current;
    const progress = scrollRef.current.current;

    const baseT = index / total;
    const wrappedT = (((baseT - progress) % 1) + 1) % 1;
    const centeredT = wrappedT - 0.5;

    const angle = (baseT - progress) * Math.PI * 2 * turns;
    const x = Math.sin(angle) * radius;
    const z = Math.cos(angle) * radius;
    const y = centeredT * verticalSpan;

    mesh.position.set(x, y, z);
    mesh.rotation.set(tilt * centeredT, angle, 0);

    const focus = 1 - Math.min(Math.abs(centeredT) * 1.4, 0.55);
    mesh.scale.setScalar(focus);
  });

  return (
    <mesh ref={meshRef} geometry={geometry}>
      <meshStandardMaterial map={texture} side={THREE.DoubleSide} />
    </mesh>
  );
};

/**
 * Reusable 3D helical spiral gallery driven by wheel/touch scroll.
 */
const ScrollSpiralEffect = ({ images = defaultImages }) => {
  const {
    count,
    radius,
    turns,
    verticalSpan,
    tilt,
    scrollSensitivity,
    autoScroll,
    autoSpeed,
    cardWidth,
    cardHeight,
  } = useControls("Spiral on Scroll Controls", {
    count: { value: 18, min: 6, max: 36, step: 1, label: "Images" },
    radius: { value: 3.4, min: 1.5, max: 7, step: 0.1, label: "Radius" },
    turns: { value: 2.5, min: 1, max: 5, step: 0.25, label: "Spiral Turns" },
    verticalSpan: {
      value: 10,
      min: 4,
      max: 18,
      step: 0.5,
      label: "Vertical Span",
    },
    tilt: { value: 0.35, min: -1, max: 1, step: 0.05, label: "Pitch Tilt" },
    scrollSensitivity: {
      value: 0.0005,
      min: 0.0001,
      max: 0.002,
      step: 0.0001,
      label: "Scroll Speed",
    },
    autoScroll: { value: false, label: "Auto Scroll" },
    autoSpeed: { value: 0.06, min: -0.3, max: 0.3, step: 0.01, label: "Auto Rate" },
    cardWidth: { value: 1.7, min: 0.6, max: 3.5, step: 0.1, label: "Card Width" },
    cardHeight: { value: 2.3, min: 0.8, max: 4.5, step: 0.1, label: "Card Height" },
  });

  const scrollRef = useVirtualScroll({
    sensitivity: scrollSensitivity,
    damping: 7,
    autoScroll,
    autoSpeed,
  });

  const paramsRef = useRef({ radius, turns, verticalSpan, tilt });
  useEffect(() => {
    paramsRef.current = { radius, turns, verticalSpan, tilt };
  }, [radius, turns, verticalSpan, tilt]);

  const geometry = useMemo(
    () => new THREE.PlaneGeometry(cardWidth, cardHeight),
    [cardWidth, cardHeight]
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  const items = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        key: i,
        url: images[i % images.length],
      })),
    [count, images]
  );

  return (
    <group>
      {items.map((item, i) => (
        <SpiralCard
          key={item.key}
          url={item.url}
          geometry={geometry}
          index={i}
          total={count}
          paramsRef={paramsRef}
          scrollRef={scrollRef}
        />
      ))}
    </group>
  );
};

export default ScrollSpiralEffect;
