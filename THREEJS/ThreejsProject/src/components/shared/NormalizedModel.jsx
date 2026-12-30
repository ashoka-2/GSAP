import { useGLTF } from "@react-three/drei";
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";

/**
 * Loads a GLB/GLTF model, clones it safely, centers its bounding box at origin,
 * normalizes its largest dimension to `targetSize`, and supports KHR_materials_variants.
 */
const NormalizedModel = ({
  url,
  targetSize = 3.6,
  wireframe = false,
  variantIndex = null,
}) => {
  const gltf = useGLTF(url);

  const { clonedScene, scale, offset } = useMemo(() => {
    const copy = gltf.scene.clone(true);
    copy.traverse((obj) => {
      if (obj.isMesh && obj.material) {
        obj.userData.originalMaterial = obj.material;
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
  }, [gltf.scene, targetSize]);

  useEffect(() => {
    let active = true;

    const applyVariant = async () => {
      const parser = gltf.parser;
      const tasks = [];

      clonedScene.traverse((obj) => {
        if (!obj.isMesh) return;

        const ext = obj.userData?.gltfExtensions?.KHR_materials_variants;
        if (
          variantIndex !== null &&
          ext?.mappings &&
          parser &&
          typeof parser.getDependency === "function"
        ) {
          const match = ext.mappings.find(
            (m) => Array.isArray(m.variants) && m.variants.includes(variantIndex)
          );
          if (match) {
            tasks.push(
              parser.getDependency("material", match.material).then((mat) => {
                if (!active || !mat) return;
                const clonedMat = mat.clone();
                clonedMat.wireframe = wireframe;
                obj.material = clonedMat;
              })
            );
            return;
          }
        }

        if (obj.userData.originalMaterial) {
          const baseMat = obj.userData.originalMaterial.clone();
          baseMat.wireframe = wireframe;
          obj.material = baseMat;
        }
      });

      await Promise.all(tasks);
    };

    applyVariant();
    return () => {
      active = false;
    };
  }, [clonedScene, gltf.parser, variantIndex, wireframe]);

  return (
    <group position={offset} scale={scale}>
      <primitive object={clonedScene} />
    </group>
  );
};

export default NormalizedModel;
