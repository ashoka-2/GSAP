import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import { useControls } from "leva";
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { images as defaultImages } from "../../Data/Images.js";
import { useInteractive3D } from "../../hooks/useInteractive3D.js";

const GlobeCard = ({
  url,
  geometry,
  unitDir,
  radius,
  pulseAmount,
  hoverScale,
  phase,
  settingsRef,
  onGlobeDoubleClick,
}) => {
  const texture = useTexture(url);
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);
  const clickAnimRef = useRef({ pop: 0 });

  const quaternion = useMemo(() => {
    const dummy = new THREE.Object3D();
    dummy.position.copy(unitDir);
    dummy.lookAt(unitDir.clone().multiplyScalar(2));
    return dummy.quaternion.clone();
  }, [unitDir]);

  useFrame((state, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const s = settingsRef.current;

    const r =
      radius +
      Math.sin(state.clock.elapsedTime * 1.4 + phase) * pulseAmount +
      clickAnimRef.current.pop * 0.9;
    mesh.position.copy(unitDir).multiplyScalar(r);

    const hoverMult =
      s.enableHover && hovered ? 1 + (hoverScale - 1) * s.hoverPower : 1;
    const targetScale = hoverMult + clickAnimRef.current.pop * 0.25;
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
      quaternion={quaternion}
      position={[unitDir.x * radius, unitDir.y * radius, unitDir.z * radius]}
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
        gsap.fromTo(
          clickAnimRef.current,
          { pop: s.clickPower },
          { pop: 0, duration: 0.85, ease: "elastic.out(1, 0.5)" }
        );
      }}
      onDoubleClick={(event) => {
        event.stopPropagation();
        if (!settingsRef.current.enableDoubleClick) return;
        onGlobeDoubleClick();
      }}
    >
      <meshStandardMaterial map={texture} side={THREE.DoubleSide} />
    </mesh>
  );
};

/**
 * Reusable Fibonacci-lattice 3D globe with Leva hover/click/double-click controls.
 */
const SphereGlobeEffect = ({ images = defaultImages }) => {
  const {
    count,
    radius,
    spinSpeedY,
    spinSpeedX,
    pulseAmount,
    hoverScale,
    cardWidth,
    cardHeight,
  } = useControls("Fibonacci Globe Controls", {
    count: { value: 24, min: 8, max: 48, step: 1, label: "Images" },
    radius: { value: 3.8, min: 2, max: 7, step: 0.1, label: "Radius" },
    spinSpeedY: { value: 0.25, min: -1.5, max: 1.5, step: 0.05, label: "Spin Y" },
    spinSpeedX: { value: 0.08, min: -1, max: 1, step: 0.02, label: "Spin X" },
    pulseAmount: { value: 0.18, min: 0, max: 0.8, step: 0.02, label: "Pulse" },
    hoverScale: { value: 1.35, min: 1, max: 1.8, step: 0.02, label: "Hover Scale" },
    cardWidth: { value: 1.15, min: 0.5, max: 2.5, step: 0.05, label: "Card Width" },
    cardHeight: { value: 1.45, min: 0.5, max: 3, step: 0.05, label: "Card Height" },
  });

  const groupRef = useRef();
  const burstRef = useRef({ speed: 0, dir: 1 });

  const handleGlobeDoubleClick = () => {
    burstRef.current.dir *= -1;
    gsap.fromTo(
      burstRef.current,
      { speed: 4.5 * burstRef.current.dir * settingsRef.current.doubleClickPower },
      { speed: 0, duration: 1.1, ease: "power3.out" }
    );
  };

  const { settingsRef } = useInteractive3D({
    clickSpin: 0,
    onClickAction: () => {
      gsap.fromTo(
        burstRef.current,
        { speed: 2.4 * burstRef.current.dir * settingsRef.current.clickPower },
        { speed: 0, duration: 0.8, ease: "power3.out" }
      );
    },
    onDoubleClickAction: handleGlobeDoubleClick,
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

  const nodes = useMemo(() => {
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    return Array.from({ length: count }, (_, i) => {
      const y = 1 - (i / Math.max(count - 1, 1)) * 2;
      const rAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const unitDir = new THREE.Vector3(
        Math.cos(theta) * rAtY,
        y,
        Math.sin(theta) * rAtY
      ).normalize();

      return {
        key: i,
        url: images[i % images.length],
        unitDir,
        phase: i * 0.4,
      };
    });
  }, [count, images]);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y +=
        (spinSpeedY * burstRef.current.dir + burstRef.current.speed) * delta;
      groupRef.current.rotation.x += delta * spinSpeedX;
    }
  });

  return (
    <group ref={groupRef}>
      {nodes.map((node) => (
        <GlobeCard
          key={node.key}
          url={node.url}
          geometry={geometry}
          unitDir={node.unitDir}
          radius={radius}
          pulseAmount={pulseAmount}
          hoverScale={hoverScale}
          phase={node.phase}
          settingsRef={settingsRef}
          onGlobeDoubleClick={handleGlobeDoubleClick}
        />
      ))}
    </group>
  );
};

export default SphereGlobeEffect;
