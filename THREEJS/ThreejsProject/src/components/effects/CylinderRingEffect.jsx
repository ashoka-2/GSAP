import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import { useControls } from "leva";
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { images as defaultImages } from "../../Data/Images.js";
import { useInteractive3D } from "../../hooks/useInteractive3D.js";

const RingCard = ({
  url,
  geometry,
  basePosition,
  rotationY,
  phase,
  hoverScale,
  bobAmount,
  settingsRef,
  onRingDoubleClick,
}) => {
  const texture = useTexture(url);
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);
  const clickAnimRef = useRef({ spinY: 0, pop: 0 });

  useFrame((state, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const s = settingsRef.current;

    const bob = Math.sin(state.clock.elapsedTime * 1.4 + phase) * bobAmount;
    mesh.position.set(basePosition[0], basePosition[1] + bob, basePosition[2]);
    mesh.rotation.y = rotationY + clickAnimRef.current.spinY;

    const hoverMult =
      s.enableHover && hovered ? 1 + (hoverScale - 1) * s.hoverPower : 1;
    const targetScale = hoverMult + clickAnimRef.current.pop;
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
      position={basePosition}
      rotation={[0, rotationY, 0]}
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
          { pop: 0.25 * s.clickPower },
          { pop: 0, duration: 0.75, ease: "elastic.out(1, 0.5)" }
        );
      }}
      onDoubleClick={(event) => {
        event.stopPropagation();
        if (!settingsRef.current.enableDoubleClick) return;
        onRingDoubleClick();
      }}
    >
      <meshStandardMaterial map={texture} side={THREE.DoubleSide} />
    </mesh>
  );
};

/**
 * Reusable multi-tier 360-degree kinetic cylindrical image gallery with Leva hover/click controls.
 */
const CylinderRingEffect = ({ images = defaultImages }) => {
  const {
    countPerRow,
    rows,
    radius,
    rowSpacing,
    rotationSpeed,
    tiltAngle,
    hoverScale,
    bobAmount,
    cardWidth,
    cardHeight,
  } = useControls("Cylinder Ring Controls", {
    countPerRow: { value: 9, min: 4, max: 18, step: 1, label: "Cards / Row" },
    rows: { value: 2, min: 1, max: 4, step: 1, label: "Rows" },
    radius: { value: 4.2, min: 2, max: 8, step: 0.1, label: "Ring Radius" },
    rowSpacing: { value: 2.8, min: 1.2, max: 4.5, step: 0.1, label: "Row Gap" },
    rotationSpeed: { value: 0.35, min: -1.5, max: 1.5, step: 0.05, label: "Spin Speed" },
    tiltAngle: { value: 0.16, min: -0.6, max: 0.6, step: 0.02, label: "Tilt" },
    hoverScale: { value: 1.22, min: 1, max: 1.6, step: 0.02, label: "Hover Scale" },
    bobAmount: { value: 0.15, min: 0, max: 0.6, step: 0.02, label: "Float Bob" },
    cardWidth: { value: 1.8, min: 0.8, max: 3.5, step: 0.1, label: "Card Width" },
    cardHeight: { value: 2.4, min: 0.8, max: 4.5, step: 0.1, label: "Card Height" },
  });

  const groupRef = useRef();
  const spinBurstRef = useRef({ speed: 0, dir: 1 });

  const handleRingDoubleClick = () => {
    spinBurstRef.current.dir *= -1;
    gsap.fromTo(
      spinBurstRef.current,
      { speed: 4.5 * spinBurstRef.current.dir * settingsRef.current.doubleClickPower },
      { speed: 0, duration: 1.1, ease: "power3.out" }
    );
  };

  const { settingsRef } = useInteractive3D({
    clickSpin: 0,
    onClickAction: () => {
      gsap.fromTo(
        spinBurstRef.current,
        { speed: 2.2 * spinBurstRef.current.dir * settingsRef.current.clickPower },
        { speed: 0, duration: 0.8, ease: "power3.out" }
      );
    },
    onDoubleClickAction: handleRingDoubleClick,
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

  const cards = useMemo(() => {
    const list = [];
    const totalHeight = (rows - 1) * rowSpacing;

    for (let row = 0; row < rows; row++) {
      const y = row * rowSpacing - totalHeight / 2;
      const rowOffset = (row % 2) * (Math.PI / countPerRow);

      for (let col = 0; col < countPerRow; col++) {
        const angle = (col / countPerRow) * Math.PI * 2 + rowOffset;
        const idx = row * countPerRow + col;
        list.push({
          key: `${row}-${col}`,
          url: images[idx % images.length],
          position: [Math.sin(angle) * radius, y, Math.cos(angle) * radius],
          rotationY: angle,
          phase: idx * 0.65,
        });
      }
    }
    return list;
  }, [countPerRow, rows, radius, rowSpacing, images]);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y +=
        (rotationSpeed * spinBurstRef.current.dir + spinBurstRef.current.speed) *
        delta;
    }
  });

  return (
    <group ref={groupRef} rotation={[tiltAngle, 0, tiltAngle * 0.4]}>
      {cards.map((card) => (
        <RingCard
          key={card.key}
          url={card.url}
          geometry={geometry}
          basePosition={card.position}
          rotationY={card.rotationY}
          phase={card.phase}
          hoverScale={hoverScale}
          bobAmount={bobAmount}
          settingsRef={settingsRef}
          onRingDoubleClick={handleRingDoubleClick}
        />
      ))}
    </group>
  );
};

export default CylinderRingEffect;
