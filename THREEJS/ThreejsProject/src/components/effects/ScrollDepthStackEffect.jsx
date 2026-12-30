import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useControls } from "leva";
import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { images as defaultImages } from "../../Data/Images.js";
import { useVirtualScroll } from "../../hooks/useVirtualScroll.js";

const DepthCard = ({ url, geometry, index, total, paramsRef, scrollRef }) => {
  const texture = useTexture(url);
  const meshRef = useRef();
  const matRef = useRef();

  useFrame(() => {
    const mesh = meshRef.current;
    const mat = matRef.current;
    if (!mesh || !mat) return;

    const { depthSpacing, arcSpread, tiltAngle } = paramsRef.current;
    const totalDepth = total * depthSpacing;
    const offset = scrollRef.current.current;

    const rawZ = index * depthSpacing + offset;
    const wrappedZ =
      ((((rawZ + totalDepth * 0.75) % totalDepth) + totalDepth) % totalDepth) -
      totalDepth * 0.75;

    const normalized = wrappedZ / (totalDepth * 0.5);
    const side = index % 2 === 0 ? 1 : -1;

    mesh.position.set(
      side * arcSpread * (0.4 + Math.abs(normalized) * 0.6),
      Math.sin(index * 1.3 + offset * 0.2) * 0.6,
      wrappedZ
    );
    mesh.rotation.set(0, -side * tiltAngle, side * 0.04 * normalized);

    const fadeIn = THREE.MathUtils.smoothstep(wrappedZ, -totalDepth * 0.75, -totalDepth * 0.4);
    const fadeOut = 1 - THREE.MathUtils.smoothstep(wrappedZ, 4.5, 8.5);
    mat.opacity = THREE.MathUtils.clamp(fadeIn * fadeOut, 0, 1);
  });

  return (
    <mesh ref={meshRef} geometry={geometry}>
      <meshStandardMaterial
        ref={matRef}
        map={texture}
        transparent
        side={THREE.DoubleSide}
      />
    </mesh>
  );
};

/**
 * Reusable Z-depth perspective corridor of image cards driven by scroll.
 */
const ScrollDepthStackEffect = ({ images = defaultImages }) => {
  const {
    count,
    depthSpacing,
    arcSpread,
    tiltAngle,
    scrollSensitivity,
    autoScroll,
    autoSpeed,
    cardWidth,
    cardHeight,
  } = useControls("Scroll Depth Stack", {
    count: { value: 12, min: 4, max: 24, step: 1, label: "Cards" },
    depthSpacing: { value: 2.8, min: 1.2, max: 5, step: 0.1, label: "Z Spacing" },
    arcSpread: { value: 1.8, min: 0, max: 4.5, step: 0.1, label: "X Spread" },
    tiltAngle: { value: 0.28, min: 0, max: 0.9, step: 0.02, label: "Tilt Angle" },
    scrollSensitivity: {
      value: 0.012,
      min: 0.002,
      max: 0.04,
      step: 0.001,
      label: "Scroll Speed",
    },
    autoScroll: { value: false, label: "Auto Fly" },
    autoSpeed: { value: 2.5, min: -8, max: 8, step: 0.2, label: "Fly Rate" },
    cardWidth: { value: 2.6, min: 1, max: 4.5, step: 0.1, label: "Width" },
    cardHeight: { value: 3.4, min: 1, max: 5.5, step: 0.1, label: "Height" },
  });

  const scrollRef = useVirtualScroll({
    sensitivity: scrollSensitivity,
    damping: 6,
    autoScroll,
    autoSpeed,
  });

  const paramsRef = useRef({ depthSpacing, arcSpread, tiltAngle });
  useEffect(() => {
    paramsRef.current = { depthSpacing, arcSpread, tiltAngle };
  }, [depthSpacing, arcSpread, tiltAngle]);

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
        <DepthCard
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

export default ScrollDepthStackEffect;
