import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useControls } from "leva";
import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { images as defaultImages } from "../../Data/Images.js";

const GlobeCard = ({ url, geometry, unitDir, radius, pulseAmount, phase }) => {
  const texture = useTexture(url);
  const meshRef = useRef();

  const quaternion = useMemo(() => {
    const dummy = new THREE.Object3D();
    dummy.position.copy(unitDir);
    dummy.lookAt(unitDir.clone().multiplyScalar(2));
    return dummy.quaternion.clone();
  }, [unitDir]);

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const r =
      radius + Math.sin(state.clock.elapsedTime * 1.4 + phase) * pulseAmount;
    mesh.position.copy(unitDir).multiplyScalar(r);
  });

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      quaternion={quaternion}
      position={[unitDir.x * radius, unitDir.y * radius, unitDir.z * radius]}
    >
      <meshStandardMaterial map={texture} side={THREE.DoubleSide} />
    </mesh>
  );
};

/**
 * Reusable Fibonacci-lattice 3D globe of outward-facing image cards.
 */
const SphereGlobeEffect = ({ images = defaultImages }) => {
  const {
    count,
    radius,
    spinSpeedY,
    spinSpeedX,
    pulseAmount,
    cardWidth,
    cardHeight,
  } = useControls("Fibonacci Globe Controls", {
    count: { value: 24, min: 8, max: 48, step: 1, label: "Images" },
    radius: { value: 3.8, min: 2, max: 7, step: 0.1, label: "Radius" },
    spinSpeedY: { value: 0.25, min: -1.5, max: 1.5, step: 0.05, label: "Spin Y" },
    spinSpeedX: { value: 0.08, min: -1, max: 1, step: 0.02, label: "Spin X" },
    pulseAmount: { value: 0.18, min: 0, max: 0.8, step: 0.02, label: "Pulse" },
    cardWidth: { value: 1.15, min: 0.5, max: 2.5, step: 0.05, label: "Card Width" },
    cardHeight: { value: 1.45, min: 0.5, max: 3, step: 0.05, label: "Card Height" },
  });

  const groupRef = useRef();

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
      groupRef.current.rotation.y += delta * spinSpeedY;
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
          phase={node.phase}
        />
      ))}
    </group>
  );
};

export default SphereGlobeEffect;
