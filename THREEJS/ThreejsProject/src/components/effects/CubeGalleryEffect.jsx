import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useControls } from "leva";
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { images as defaultImages } from "../../Data/Images.js";

const TexturedCube = ({
  textures,
  geometry,
  basePosition,
  phase,
  spinSpeedX,
  spinSpeedY,
  waveDepth,
  metalness,
  roughness,
  faceOffset,
}) => {
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);

  const faceTextures = useMemo(
    () =>
      Array.from(
        { length: 6 },
        (_, face) => textures[(faceOffset + face) % textures.length]
      ),
    [textures, faceOffset]
  );

  useFrame((state, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const t = state.clock.elapsedTime;
    mesh.rotation.x += delta * spinSpeedX;
    mesh.rotation.y += delta * spinSpeedY;
    mesh.position.z = basePosition[2] + Math.sin(t * 1.5 + phase) * waveDepth;

    const targetScale = hovered ? 1.24 : 1;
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
      rotation={[phase * 0.5, phase * 0.8, 0]}
      onPointerOver={(event) => {
        event.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {faceTextures.map((tex, faceIdx) => (
        <meshStandardMaterial
          key={faceIdx}
          attach={`material-${faceIdx}`}
          map={tex}
          metalness={metalness}
          roughness={roughness}
        />
      ))}
    </mesh>
  );
};

/**
 * Reusable matrix of 6-sided multi-textured 3D cubes tumbling in harmonic waves.
 */
const CubeGalleryEffect = ({ images = defaultImages }) => {
  const {
    gridCols,
    gridRows,
    cubeSize,
    spacing,
    spinSpeedX,
    spinSpeedY,
    waveDepth,
    metalness,
    roughness,
  } = useControls("3D Cube Wall Controls", {
    gridCols: { value: 4, min: 1, max: 7, step: 1, label: "Columns" },
    gridRows: { value: 3, min: 1, max: 5, step: 1, label: "Rows" },
    cubeSize: { value: 1.35, min: 0.5, max: 2.5, step: 0.05, label: "Cube Size" },
    spacing: { value: 2.1, min: 1, max: 3.8, step: 0.1, label: "Spacing" },
    spinSpeedX: { value: 0.45, min: -2, max: 2, step: 0.05, label: "Spin X" },
    spinSpeedY: { value: 0.65, min: -2, max: 2, step: 0.05, label: "Spin Y" },
    waveDepth: { value: 0.6, min: 0, max: 2.5, step: 0.05, label: "Wave Z" },
    metalness: { value: 0.15, min: 0, max: 1, step: 0.05, label: "Metalness" },
    roughness: { value: 0.4, min: 0, max: 1, step: 0.05, label: "Roughness" },
  });

  const textures = useTexture(images);

  const geometry = useMemo(
    () => new THREE.BoxGeometry(cubeSize, cubeSize, cubeSize),
    [cubeSize]
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  const cubes = useMemo(() => {
    const items = [];
    const totalW = (gridCols - 1) * spacing;
    const totalH = (gridRows - 1) * spacing;

    for (let r = 0; r < gridRows; r++) {
      for (let c = 0; c < gridCols; c++) {
        const idx = r * gridCols + c;
        items.push({
          key: `${r}-${c}`,
          position: [c * spacing - totalW / 2, r * spacing - totalH / 2, 0],
          phase: (c + r) * 0.7,
          faceOffset: idx,
        });
      }
    }
    return items;
  }, [gridCols, gridRows, spacing]);

  return (
    <group>
      {cubes.map((cube) => (
        <TexturedCube
          key={cube.key}
          textures={textures}
          geometry={geometry}
          basePosition={cube.position}
          phase={cube.phase}
          spinSpeedX={spinSpeedX}
          spinSpeedY={spinSpeedY}
          waveDepth={waveDepth}
          metalness={metalness}
          roughness={roughness}
          faceOffset={cube.faceOffset}
        />
      ))}
    </group>
  );
};

export default CubeGalleryEffect;
