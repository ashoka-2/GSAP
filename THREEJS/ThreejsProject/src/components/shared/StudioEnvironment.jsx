import { Environment, Lightformer } from "@react-three/drei";
import React from "react";

/**
 * Procedural studio Lightformer environment for realistic PBR reflections on GLTF/GLB models
 * without relying on external HDR CDN downloads.
 */
const StudioEnvironment = ({ accent = "#3566ef", intensity = 1.2 }) => {
  return (
    <Environment resolution={256} frames={1}>
      <group rotation={[-Math.PI / 4, 0, 0]}>
        <Lightformer
          form="rect"
          intensity={2.4 * intensity}
          position={[0, 5, -3]}
          scale={[10, 4, 1]}
          color="#ffffff"
        />
        <Lightformer
          form="circle"
          intensity={1.8 * intensity}
          position={[-5, 2, 2]}
          scale={[4, 4, 1]}
          color="#f6f0e8"
        />
        <Lightformer
          form="rect"
          intensity={2.2 * intensity}
          position={[5, 1, 2]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[6, 3, 1]}
          color={accent}
        />
        <Lightformer
          form="ring"
          intensity={1.4 * intensity}
          position={[0, -4, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[8, 8, 1]}
          color="#cbd5e1"
        />
      </group>
    </Environment>
  );
};

export default StudioEnvironment;
