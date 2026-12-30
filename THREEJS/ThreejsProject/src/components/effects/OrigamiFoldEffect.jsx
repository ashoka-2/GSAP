import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useControls } from "leva";
import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { images as defaultImages } from "../../Data/Images.js";

/**
 * Reusable concertina/accordion folding strip geometry effect for an image.
 */
const OrigamiFoldEffect = ({ images = defaultImages }) => {
  const {
    imageIndex,
    foldCount,
    maxFoldAngle,
    foldSpeed,
    planeWidth,
    planeHeight,
    autoAnimate,
    manualFold,
  } = useControls("Origami Fold Controls", {
    imageIndex: {
      value: 5,
      min: 0,
      max: Math.max(0, images.length - 1),
      step: 1,
      label: "Image Index",
    },
    foldCount: { value: 8, min: 3, max: 16, step: 1, label: "Fold Strips" },
    maxFoldAngle: {
      value: 1.05,
      min: 0,
      max: 1.45,
      step: 0.05,
      label: "Max Angle",
    },
    foldSpeed: { value: 1.3, min: 0.2, max: 4, step: 0.1, label: "Fold Speed" },
    autoAnimate: { value: true, label: "Auto Fold" },
    manualFold: { value: 0.5, min: 0, max: 1, step: 0.02, label: "Manual Fold" },
    planeWidth: { value: 4.8, min: 2, max: 7, step: 0.1, label: "Width" },
    planeHeight: { value: 4.6, min: 2, max: 7, step: 0.1, label: "Height" },
  });

  const texture = useTexture(images[imageIndex % images.length]);
  const groupRef = useRef();

  const stripWidth = planeWidth / foldCount;

  const strips = useMemo(() => {
    return Array.from({ length: foldCount }, (_, i) => {
      const geo = new THREE.PlaneGeometry(stripWidth, planeHeight);
      const uv = geo.attributes.uv;
      const u0 = i / foldCount;
      const u1 = (i + 1) / foldCount;

      for (let v = 0; v < uv.count; v++) {
        uv.setX(v, u0 + uv.getX(v) * (u1 - u0));
      }
      uv.needsUpdate = true;

      return { key: i, geometry: geo };
    });
  }, [foldCount, stripWidth, planeHeight]);

  useEffect(() => {
    return () => {
      strips.forEach((s) => s.geometry.dispose());
    };
  }, [strips]);

  useFrame((state) => {
    const group = groupRef.current;
    if (!group) return;

    const factor = autoAnimate
      ? Math.sin(state.clock.elapsedTime * foldSpeed) * 0.5 + 0.5
      : manualFold;

    const angle = factor * maxFoldAngle;
    const projectedStripWidth = stripWidth * Math.cos(angle);
    const totalProjectedWidth = foldCount * projectedStripWidth;

    group.children.forEach((mesh, i) => {
      const isEven = i % 2 === 0;
      const x =
        i * projectedStripWidth +
        projectedStripWidth / 2 -
        totalProjectedWidth / 2;

      mesh.position.set(x, 0, 0);
      mesh.rotation.y = isEven ? angle : -angle;
    });
  });

  return (
    <group ref={groupRef}>
      {strips.map((strip) => (
        <mesh key={strip.key} geometry={strip.geometry}>
          <meshStandardMaterial map={texture} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
};

export default OrigamiFoldEffect;
