import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import { useControls } from "leva";
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { images as defaultImages } from "../../Data/Images.js";
import { useInteractive3D } from "../../hooks/useInteractive3D.js";
import { useVirtualScroll } from "../../hooks/useVirtualScroll.js";

const SpiralCard = ({
  url,
  geometry,
  index,
  total,
  paramsRef,
  scrollRef,
  settingsRef,
  onDoubleClickSpiral,
}) => {
  const texture = useTexture(url);
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);
  const clickAnimRef = useRef({ spinY: 0, pop: 0 });

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const { radius, turns, verticalSpan, tilt, hoverScale } = paramsRef.current;
    const s = settingsRef.current;
    const progress = scrollRef.current.current;

    const baseT = index / total;
    const wrappedT = (((baseT - progress) % 1) + 1) % 1;
    const centeredT = wrappedT - 0.5;

    const angle = (baseT - progress) * Math.PI * 2 * turns;
    const x = Math.sin(angle) * radius;
    const z = Math.cos(angle) * radius;
    const y = centeredT * verticalSpan;

    mesh.position.set(x, y, z);
    mesh.rotation.set(tilt * centeredT, angle + clickAnimRef.current.spinY, 0);

    const focus = 1 - Math.min(Math.abs(centeredT) * 1.4, 0.55);
    const hoverMult =
      s.enableHover && hovered ? 1 + (hoverScale - 1) * s.hoverPower : 1;
    const targetScale = focus * hoverMult + clickAnimRef.current.pop;
    const nextScale = THREE.MathUtils.lerp(
      mesh.scale.x,
      targetScale,
      1 - Math.exp(-10 * delta)
    );
    mesh.scale.setScalar(nextScale);
  });

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      onPointerOver={(event) => {
        event.stopPropagation();
        if (!settingsRef.current.enableHover) return;
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "auto";
      }}
      onClick={(event) => {
        event.stopPropagation();
        const s = settingsRef.current;
        if (!s.enableClick) return;
        gsap.to(clickAnimRef.current, {
          spinY: `+=${Math.PI * 2 * s.clickPower}`,
          duration: 0.85,
          ease: "power3.out",
        });
        gsap.fromTo(
          clickAnimRef.current,
          { pop: 0.28 * s.clickPower },
          { pop: 0, duration: 0.75, ease: "elastic.out(1, 0.5)" }
        );
      }}
      onDoubleClick={(event) => {
        event.stopPropagation();
        if (!settingsRef.current.enableDoubleClick) return;
        onDoubleClickSpiral();
      }}
    >
      <meshStandardMaterial map={texture} side={THREE.DoubleSide} />
    </mesh>
  );
};

/**
 * Reusable 3D helical spiral gallery driven by scroll, with Leva hover/click/double-click controls.
 */
const ScrollSpiralEffect = ({ images = defaultImages }) => {
  const {
    count,
    radius,
    turns,
    verticalSpan,
    tilt,
    hoverScale,
    scrollSensitivity,
    autoScroll,
    autoSpeed,
    cardWidth,
    cardHeight,
  } = useControls("Spiral on Scroll Controls", {
    count: { value: 18, min: 6, max: 36, step: 1, label: "Images" },
    radius: { value: 3.4, min: 1.5, max: 7, step: 0.1, label: "Radius" },
    turns: { value: 2.5, min: 1, max: 5, step: 0.25, label: "Spiral Turns" },
    verticalSpan: { value: 10, min: 4, max: 18, step: 0.5, label: "Vertical Span" },
    tilt: { value: 0.35, min: -1, max: 1, step: 0.05, label: "Pitch Tilt" },
    hoverScale: { value: 1.25, min: 1, max: 1.6, step: 0.02, label: "Hover Scale" },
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

  const handleDoubleClickSpiral = () => {
    gsap.to(scrollRef.current, {
      target: scrollRef.current.target + 0.35 * settingsRef.current.doubleClickPower,
      duration: 0.9,
      ease: "power3.out",
    });
  };

  const { animRef, settingsRef } = useInteractive3D({
    clickSpin: Math.PI * 0.3,
    onClickAction: () => {
      gsap.to(scrollRef.current, {
        target: scrollRef.current.target + 0.12 * settingsRef.current.clickPower,
        duration: 0.6,
        ease: "power2.out",
      });
    },
    onDoubleClickAction: handleDoubleClickSpiral,
  });

  const groupRef = useRef();
  const paramsRef = useRef({ radius, turns, verticalSpan, tilt, hoverScale });
  useEffect(() => {
    paramsRef.current = { radius, turns, verticalSpan, tilt, hoverScale };
  }, [radius, turns, verticalSpan, tilt, hoverScale]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      animRef.current.spinY,
      1 - Math.exp(-6 * delta)
    );
  });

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
    <group ref={groupRef}>
      {items.map((item, i) => (
        <SpiralCard
          key={item.key}
          url={item.url}
          geometry={geometry}
          index={i}
          total={count}
          paramsRef={paramsRef}
          scrollRef={scrollRef}
          settingsRef={settingsRef}
          onDoubleClickSpiral={handleDoubleClickSpiral}
        />
      ))}
    </group>
  );
};

export default ScrollSpiralEffect;
