import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import { useControls } from "leva";
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { images as defaultImages } from "../../Data/Images.js";
import { useInteractive3D } from "../../hooks/useInteractive3D.js";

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
  settingsRef,
  onWallDoubleClick,
}) => {
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);
  const kickRef = useRef({ rot: 0, pop: 0 });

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
    const s = settingsRef.current;

    const t = state.clock.elapsedTime;
    mesh.rotation.x += delta * spinSpeedX;
    mesh.rotation.y += delta * spinSpeedY + kickRef.current.rot;
    kickRef.current.rot *= Math.exp(-6 * delta);
    mesh.position.z =
      basePosition[2] +
      Math.sin(t * 1.5 + phase) * waveDepth +
      kickRef.current.pop * 1.4;

    const hoverMult = s.enableHover && hovered ? 1 + 0.24 * s.hoverPower : 1;
    const targetScale = hoverMult + kickRef.current.pop * 0.25;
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
          kickRef.current,
          { rot: 0.35 * s.clickPower, pop: s.clickPower },
          { rot: 0, pop: 0, duration: 0.85, ease: "elastic.out(1, 0.5)" }
        );
      }}
      onDoubleClick={(event) => {
        event.stopPropagation();
        if (!settingsRef.current.enableDoubleClick) return;
        onWallDoubleClick();
      }}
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
 * Reusable matrix of 6-sided multi-textured 3D cubes with Leva hover/click/double-click controls.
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
  const wallRef = useRef();

  const handleWallDoubleClick = () => {
    if (!wallRef.current) return;
    gsap.to(wallRef.current.rotation, {
      y: `+=${Math.PI * settingsRef.current.doubleClickPower}`,
      duration: 0.9,
      ease: "power3.inOut",
    });
  };

  const { settingsRef } = useInteractive3D({
    clickSpin: 0,
    onClickAction: () => {
      if (!wallRef.current) return;
      gsap.fromTo(
        wallRef.current.scale,
        { x: 1.08, y: 1.08, z: 1.08 },
        { x: 1, y: 1, z: 1, duration: 0.7, ease: "elastic.out(1, 0.5)" }
      );
    },
    onDoubleClickAction: handleWallDoubleClick,
  });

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
    <group ref={wallRef}>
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
          settingsRef={settingsRef}
          onWallDoubleClick={handleWallDoubleClick}
        />
      ))}
    </group>
  );
};

export default CubeGalleryEffect;
