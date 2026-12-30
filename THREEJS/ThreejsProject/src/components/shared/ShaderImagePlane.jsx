import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

/**
 * Reusable GLSL shader image plane that binds a texture, uTime, and custom uniforms.
 */
const ShaderImagePlane = ({
  url,
  vertexShader,
  fragmentShader,
  uniforms = {},
  width = 3,
  height = 4,
  widthSegments = 32,
  heightSegments = 32,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  wireframe = false,
  transparent = false,
  side = THREE.DoubleSide,
  onFrame,
  onPointerMove,
  onPointerOver,
  onPointerOut,
  onClick,
  onDoubleClick,
}) => {
  const texture = useTexture(url);
  const meshRef = useRef();
  const materialRef = useRef();
  const latestPropsRef = useRef({ uniforms, onFrame });

  const geometry = useMemo(
    () => new THREE.PlaneGeometry(width, height, widthSegments, heightSegments),
    [width, height, widthSegments, heightSegments]
  );

  const [initialUniforms] = useState(() => {
    const base = {
      uTexture: { value: texture },
      uTime: { value: 0 },
    };

    Object.entries(uniforms).forEach(([key, value]) => {
      base[key] = {
        value:
          value && typeof value.clone === "function" ? value.clone() : value,
      };
    });

    return base;
  });

  useEffect(() => {
    latestPropsRef.current = { uniforms, onFrame };
  }, [uniforms, onFrame]);

  useEffect(() => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTexture.value = texture;
    }
  }, [texture]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((state, delta) => {
    const mat = materialRef.current;
    if (!mat) return;

    mat.uniforms.uTime.value = state.clock.elapsedTime;

    const { uniforms: currentUniforms, onFrame: frameCallback } =
      latestPropsRef.current;

    Object.entries(currentUniforms).forEach(([key, value]) => {
      if (!mat.uniforms[key]) {
        mat.uniforms[key] = {
          value:
            value && typeof value.clone === "function" ? value.clone() : value,
        };
      } else if (
        mat.uniforms[key].value &&
        typeof mat.uniforms[key].value.copy === "function" &&
        value
      ) {
        mat.uniforms[key].value.copy(value);
      } else {
        mat.uniforms[key].value = value;
      }
    });

    if (frameCallback) {
      frameCallback(mat, meshRef.current, state, delta);
    }
  });

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      position={position}
      rotation={rotation}
      scale={scale}
      onPointerMove={onPointerMove}
      onPointerOver={onPointerOver}
      onPointerOut={onPointerOut}
      onClick={onClick}
      onDoubleClick={onDoubleClick}
    >
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={initialUniforms}
        wireframe={wireframe}
        transparent={transparent}
        side={side}
      />
    </mesh>
  );
};

export default ShaderImagePlane;
