import { useTexture } from "@react-three/drei";
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";

/**
 * Reusable textured 3D image plane component.
 */
const ImagePlane = ({
  url,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  planeWidth = 3,
  planeHeight = 4,
  widthSegments = 1,
  heightSegments = 1,
  centered = false,
  pivotOffset,
  opacity = 1,
  transparent = false,
  onPointerOver,
  onPointerOut,
  onPointerMove,
  onClick,
  onDoubleClick,
}) => {
  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(
      planeWidth,
      planeHeight,
      widthSegments,
      heightSegments
    );
    if (pivotOffset) {
      geo.translate(pivotOffset[0], pivotOffset[1], pivotOffset[2]);
    } else if (!centered) {
      geo.translate(2.5, planeHeight / 2, 0);
    }
    return geo;
  }, [
    planeHeight,
    planeWidth,
    widthSegments,
    heightSegments,
    centered,
    pivotOffset,
  ]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  const texture = useTexture(url);

  return (
    <mesh
      position={position}
      rotation={rotation}
      scale={scale}
      geometry={geometry}
      onPointerOver={onPointerOver}
      onPointerOut={onPointerOut}
      onPointerMove={onPointerMove}
      onClick={onClick}
      onDoubleClick={onDoubleClick}
    >
      <meshStandardMaterial
        map={texture}
        side={THREE.DoubleSide}
        transparent={transparent || opacity < 1}
        opacity={opacity}
      />
    </mesh>
  );
};

export default ImagePlane;
