import { useGLTF } from "@react-three/drei";
import React, { useMemo } from "react";
import * as THREE from "three";

/**
 * Loads a GLB/GLTF model, clones it safely, centers its bounding box at origin,
 * and normalizes its largest dimension to `targetSize`.
 */
const NormalizedModel = ({ url, targetSize = 3.6, wireframe = false }) => {
  const { scene } = useGLTF(url);

  const { clonedScene, scale, offset } = useMemo(() => {
    const copy = scene.clone(true);
    copy.traverse((obj) => {
      if (obj.isMesh && obj.material) {
        obj.material = obj.material.clone();
        obj.material.wireframe = wireframe;
      }
    });

    const box = new THREE.Box3().setFromObject(copy);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z, 0.0001);
    const normScale = targetSize / maxDim;

    return {
      clonedScene: copy,
      scale: normScale,
      offset: [-center.x * normScale, -center.y * normScale, -center.z * normScale],
    };
  }, [scene, targetSize, wireframe]);

  return (
    <group position={offset} scale={scale}>
      <primitive object={clonedScene} />
    </group>
  );
};

export default NormalizedModel;
