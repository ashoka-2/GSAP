import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import { useControls } from "leva";
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { images as defaultImages } from "../../Data/Images.js";
import { useInteractive3D } from "../../hooks/useInteractive3D.js";

/**
 * Reusable UV-sliced 3D mosaic tile grid with hover, click shockwave, and double-click cycle.
 */
const MosaicTilesEffect = ({ images = defaultImages }) => {
  const [imageOffset, setImageOffset] = useState(0);

  const {
    imageIndex,
    gridSize,
    explosionDepth,
    waveSpeed,
    tileFlip,
    gap,
    planeWidth,
    planeHeight,
  } = useControls("Mosaic Explosion Controls", {
    imageIndex: {
      value: 3,
      min: 0,
      max: Math.max(0, images.length - 1),
      step: 1,
      label: "Image Index",
    },
    gridSize: { value: 6, min: 2, max: 12, step: 1, label: "Grid N x N" },
    explosionDepth: { value: 1.8, min: 0, max: 5, step: 0.1, label: "Explode Z" },
    waveSpeed: { value: 1.6, min: 0, max: 5, step: 0.1, label: "Wave Speed" },
    tileFlip: { value: 0.85, min: 0, max: Math.PI, step: 0.05, label: "Tile Flip" },
    gap: { value: 0.04, min: 0, max: 0.25, step: 0.01, label: "Tile Gap" },
    planeWidth: { value: 4.4, min: 2, max: 7, step: 0.1, label: "Width" },
    planeHeight: { value: 5.2, min: 2, max: 7, step: 0.1, label: "Height" },
  });

  const texture = useTexture(images[(imageIndex + imageOffset) % images.length]);
  const groupRef = useRef();
  const shockRef = useRef({ blast: 0 });

  const { animRef, bindInteractions } = useInteractive3D({
    clickSpin: 0,
    onClickAction: () => {
      gsap.fromTo(
        shockRef.current,
        { blast: 2.0 },
        { blast: 0, duration: 1.0, ease: "elastic.out(1, 0.55)" }
      );
    },
    onDoubleClickAction: () => {
      setImageOffset((prev) => prev + 1);
    },
  });

  const tiles = useMemo(() => {
    const tileW = planeWidth / gridSize;
    const tileH = planeHeight / gridSize;
    const result = [];

    for (let row = 0; row < gridSize; row++) {
      for (let col = 0; col < gridSize; col++) {
        const geo = new THREE.PlaneGeometry(
          Math.max(tileW - gap, 0.05),
          Math.max(tileH - gap, 0.05)
        );
        const uv = geo.attributes.uv;
        const u0 = col / gridSize;
        const u1 = (col + 1) / gridSize;
        const v0 = row / gridSize;
        const v1 = (row + 1) / gridSize;

        for (let i = 0; i < uv.count; i++) {
          const u = uv.getX(i);
          const v = uv.getY(i);
          uv.setXY(i, u0 + u * (u1 - u0), v0 + v * (v1 - v0));
        }
        uv.needsUpdate = true;

        const baseX = (col + 0.5 - gridSize / 2) * tileW;
        const baseY = (row + 0.5 - gridSize / 2) * tileH;
        const dist = Math.hypot(baseX, baseY);

        result.push({
          key: `${row}-${col}`,
          geometry: geo,
          baseX,
          baseY,
          dist,
          phase: (col + row) * 0.45,
        });
      }
    }

    return result;
  }, [gridSize, planeWidth, planeHeight, gap]);

  useEffect(() => {
    return () => {
      tiles.forEach((tile) => tile.geometry.dispose());
    };
  }, [tiles]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;
    const inter = animRef.current;

    const t = state.clock.elapsedTime * waveSpeed;
    const pulse =
      (Math.sin(t) * 0.5 + 0.5) * 0.65 +
      inter.hover * 0.85 +
      shockRef.current.blast * 0.5;

    group.children.forEach((child, idx) => {
      const tile = tiles[idx];
      if (!tile) return;

      const localWave = Math.sin(t - tile.dist * 0.9 + tile.phase) * 0.5 + 0.5;
      const spread = 1 + pulse * 0.25;
      const z =
        (localWave * 0.6 + inter.hover * 0.6 + shockRef.current.blast) *
        explosionDepth;

      child.position.set(tile.baseX * spread, tile.baseY * spread, z);
      child.rotation.set(
        Math.sin(t + tile.phase) * tileFlip * 0.4,
        localWave * tileFlip,
        0
      );
    });

    group.rotation.y = THREE.MathUtils.lerp(
      group.rotation.y,
      inter.spinY + state.pointer.x * 0.16 * inter.hover,
      1 - Math.exp(-7 * delta)
    );
  });

  return (
    <group ref={groupRef} {...bindInteractions}>
      {tiles.map((tile) => (
        <mesh
          key={tile.key}
          geometry={tile.geometry}
          position={[tile.baseX, tile.baseY, 0]}
        >
          <meshStandardMaterial map={texture} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
};

export default MosaicTilesEffect;
