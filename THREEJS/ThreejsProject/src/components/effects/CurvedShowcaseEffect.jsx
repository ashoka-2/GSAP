import { useFrame } from "@react-three/fiber";
import { useControls } from "leva";
import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { images as defaultImages } from "../../Data/Images.js";
import ShaderImagePlane from "../shared/ShaderImagePlane.jsx";

const VERTEX_SHADER = /* glsl */ `
  uniform float uBendStrength;
  uniform float uTime;
  uniform float uDriftSpeed;
  uniform float uPhase;

  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;

    float centeredX = (uv.x - 0.5) * 2.0;
    pos.z -= (centeredX * centeredX) * uBendStrength;
    pos.y += sin(uTime * uDriftSpeed + uPhase) * 0.14;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uVignette;

  varying vec2 vUv;

  void main() {
    vec4 tex = texture2D(uTexture, vUv);
    float edge = smoothstep(0.0, 0.25, vUv.x) * smoothstep(1.0, 0.75, vUv.x);
    vec3 color = tex.rgb * mix(1.0, 0.72 + 0.28 * edge, uVignette);

    gl_FragColor = vec4(color, tex.a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/**
 * Reusable panoramic curved image panels with pointer-driven 3D parallax.
 */
const CurvedShowcaseEffect = ({ images = defaultImages }) => {
  const {
    count,
    bendStrength,
    spacingX,
    depthStep,
    parallaxStrength,
    driftSpeed,
    vignette,
    planeWidth,
    planeHeight,
  } = useControls("Curved Showcase Controls", {
    count: { value: 5, min: 1, max: 9, step: 1, label: "Panels" },
    bendStrength: { value: 0.75, min: 0, max: 2, step: 0.05, label: "Arc Bend" },
    spacingX: { value: 2.8, min: 1, max: 5, step: 0.1, label: "X Spacing" },
    depthStep: { value: 0.85, min: 0, max: 2.5, step: 0.05, label: "Layer Depth" },
    parallaxStrength: {
      value: 0.9,
      min: 0,
      max: 2.5,
      step: 0.05,
      label: "Parallax",
    },
    driftSpeed: { value: 1.1, min: 0, max: 4, step: 0.1, label: "Float Speed" },
    vignette: { value: 0.65, min: 0, max: 1, step: 0.05, label: "Edge Shade" },
    planeWidth: { value: 2.5, min: 1, max: 5, step: 0.1, label: "Width" },
    planeHeight: { value: 3.6, min: 1, max: 6, step: 0.1, label: "Height" },
  });

  const groupRef = useRef();

  const panels = useMemo(() => {
    const mid = (count - 1) / 2;
    return Array.from({ length: count }, (_, i) => {
      const offset = i - mid;
      return {
        key: i,
        url: images[i % images.length],
        position: [
          offset * spacingX,
          (i % 2 === 0 ? 1 : -1) * 0.35,
          -Math.abs(offset) * depthStep,
        ],
        rotation: [0, -offset * 0.2, 0],
        phase: i * 0.9,
      };
    });
  }, [count, spacingX, depthStep, images]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const targetRotY = state.pointer.x * 0.28 * parallaxStrength;
    const targetRotX = -state.pointer.y * 0.16 * parallaxStrength;
    const targetPosX = -state.pointer.x * 0.6 * parallaxStrength;

    const alpha = 1 - Math.exp(-5 * delta);
    group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetRotY, alpha);
    group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, targetRotX, alpha);
    group.position.x = THREE.MathUtils.lerp(group.position.x, targetPosX, alpha);
  });

  return (
    <group ref={groupRef}>
      {panels.map((panel) => (
        <ShaderImagePlane
          key={panel.key}
          url={panel.url}
          vertexShader={VERTEX_SHADER}
          fragmentShader={FRAGMENT_SHADER}
          width={planeWidth}
          height={planeHeight}
          widthSegments={36}
          heightSegments={16}
          position={panel.position}
          rotation={panel.rotation}
          uniforms={{
            uBendStrength: bendStrength,
            uDriftSpeed: driftSpeed,
            uPhase: panel.phase,
            uVignette: vignette,
          }}
        />
      ))}
    </group>
  );
};

export default CurvedShowcaseEffect;
