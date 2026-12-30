import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useControls } from "leva";
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { images as defaultImages } from "../../Data/Images.js";

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uDispersion;
  uniform float uVortexSpeed;
  uniform float uPointSize;
  uniform float uOscillate;

  attribute float aRandom;

  varying vec2 vUv;
  varying float vProgress;

  void main() {
    vUv = uv;
    vec3 pos = position;

    float cycle = mix(1.0, sin(uTime * 0.9) * 0.5 + 0.5, uOscillate);
    float amount = cycle * uDispersion;

    float angle = (length(pos.xy) * 1.1 + uTime * uVortexSpeed + aRandom * 3.14) * amount * 0.65;
    float s = sin(angle);
    float c = cos(angle);
    vec2 rotated = mat2(c, -s, s, c) * pos.xy;

    pos.xy = mix(pos.xy, rotated, clamp(amount * 0.45, 0.0, 1.0));
    pos.z += (aRandom - 0.5) * 3.2 * amount + sin(pos.x * 2.0 + uTime) * 0.45 * amount;

    vProgress = amount;
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = uPointSize * (10.0 / max(-mvPosition.z, 1.0));
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTexture;

  varying vec2 vUv;

  void main() {
    vec2 centered = gl_PointCoord - vec2(0.5);
    float dist = length(centered);
    if (dist > 0.5) discard;

    vec4 tex = texture2D(uTexture, vUv);
    float alpha = smoothstep(0.5, 0.25, dist) * tex.a;

    gl_FragColor = vec4(tex.rgb, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/**
 * Reusable GPU particle cloud sampling image textures into a swirling 3D vortex.
 */
const ParticleVortexEffect = ({ images = defaultImages }) => {
  const {
    imageIndex,
    density,
    dispersion,
    vortexSpeed,
    pointSize,
    oscillate,
    planeWidth,
    planeHeight,
  } = useControls("Particle Vortex Controls", {
    imageIndex: {
      value: 4,
      min: 0,
      max: Math.max(0, images.length - 1),
      step: 1,
      label: "Image Index",
    },
    density: { value: 90, min: 30, max: 150, step: 10, label: "Grid Density" },
    dispersion: {
      value: 0.75,
      min: 0,
      max: 2.2,
      step: 0.05,
      label: "Dispersion",
    },
    vortexSpeed: {
      value: 1.2,
      min: -4,
      max: 4,
      step: 0.1,
      label: "Swirl Speed",
    },
    pointSize: { value: 4.5, min: 1.5, max: 10, step: 0.25, label: "Dot Size" },
    oscillate: { value: true, label: "Breathe Loop" },
    planeWidth: { value: 4.4, min: 2, max: 7, step: 0.1, label: "Width" },
    planeHeight: { value: 5.2, min: 2, max: 7, step: 0.1, label: "Height" },
  });

  const texture = useTexture(images[imageIndex % images.length]);
  const materialRef = useRef();
  const paramsRef = useRef({ dispersion, vortexSpeed, pointSize, oscillate });

  useEffect(() => {
    paramsRef.current = { dispersion, vortexSpeed, pointSize, oscillate };
  }, [dispersion, vortexSpeed, pointSize, oscillate]);

  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(
      planeWidth,
      planeHeight,
      density,
      density
    );
    const count = geo.attributes.position.count;
    const randoms = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      randoms[i] = Math.sin(i * 12.9898) * 43758.5453 - Math.floor(Math.sin(i * 12.9898) * 43758.5453);
    }
    geo.setAttribute("aRandom", new THREE.BufferAttribute(randoms, 1));
    return geo;
  }, [planeWidth, planeHeight, density]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  const [initialUniforms] = useState(() => ({
    uTexture: { value: texture },
    uTime: { value: 0 },
    uDispersion: { value: dispersion },
    uVortexSpeed: { value: vortexSpeed },
    uPointSize: { value: pointSize },
    uOscillate: { value: oscillate ? 1 : 0 },
  }));

  useEffect(() => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTexture.value = texture;
    }
  }, [texture]);

  useFrame((state) => {
    const mat = materialRef.current;
    if (!mat) return;
    const p = paramsRef.current;
    mat.uniforms.uTime.value = state.clock.elapsedTime;
    mat.uniforms.uDispersion.value = p.dispersion;
    mat.uniforms.uVortexSpeed.value = p.vortexSpeed;
    mat.uniforms.uPointSize.value = p.pointSize;
    mat.uniforms.uOscillate.value = p.oscillate ? 1 : 0;
  });

  return (
    <points geometry={geometry}>
      <shaderMaterial
        ref={materialRef}
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        uniforms={initialUniforms}
        transparent
        depthWrite={false}
      />
    </points>
  );
};

export default ParticleVortexEffect;
