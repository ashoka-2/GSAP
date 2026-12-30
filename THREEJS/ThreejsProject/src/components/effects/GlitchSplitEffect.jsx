import { useControls } from "leva";
import React, { useRef } from "react";
import * as THREE from "three";
import { images as defaultImages } from "../../Data/Images.js";
import ShaderImagePlane from "../shared/ShaderImagePlane.jsx";

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uGlitchIntensity;
  uniform float uBurstRate;
  uniform float uHover;

  varying vec2 vUv;

  float hash(float n) {
    return fract(sin(n) * 43758.5453123);
  }

  void main() {
    vUv = uv;
    vec3 pos = position;

    float pulse = step(0.62, sin(uTime * uBurstRate)) + uHover * 0.8;
    float jitter = (hash(floor(uTime * 18.0) + floor(uv.y * 14.0)) - 0.5) * 0.16;
    pos.x += jitter * uGlitchIntensity * pulse;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uTime;
  uniform float uRgbShift;
  uniform float uGlitchIntensity;
  uniform float uScanlines;
  uniform float uSliceSpeed;
  uniform float uBurstRate;
  uniform float uHover;

  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  void main() {
    float burst = max(step(0.65, sin(uTime * uBurstRate)), uHover);
    float sliceRow = floor(vUv.y * 22.0);
    float sliceNoise = hash(vec2(sliceRow, floor(uTime * uSliceSpeed)));
    float sliceOffset = (sliceNoise - 0.5) * 0.08 * uGlitchIntensity * step(0.7, sliceNoise) * burst;

    vec2 uv = vec2(vUv.x + sliceOffset, vUv.y);
    float shift = uRgbShift * (0.4 + burst * 1.4);

    float r = texture2D(uTexture, clamp(uv + vec2(shift, 0.0), 0.001, 0.999)).r;
    float g = texture2D(uTexture, clamp(uv, 0.001, 0.999)).g;
    float b = texture2D(uTexture, clamp(uv - vec2(shift, 0.0), 0.001, 0.999)).b;

    vec3 color = vec3(r, g, b);
    float scan = sin(vUv.y * 260.0 + uTime * 8.0) * 0.5 + 0.5;
    color *= 1.0 - (1.0 - scan) * uScanlines;

    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/**
 * Reusable GLSL RGB chromatic split, slice displacement, and scanline glitch effect.
 */
const GlitchSplitEffect = ({ images = defaultImages }) => {
  const {
    imageIndex,
    rgbShift,
    glitchIntensity,
    scanlines,
    sliceSpeed,
    burstRate,
    planeWidth,
    planeHeight,
  } = useControls("RGB Glitch Controls", {
    imageIndex: {
      value: 2,
      min: 0,
      max: Math.max(0, images.length - 1),
      step: 1,
      label: "Image Index",
    },
    rgbShift: { value: 0.014, min: 0, max: 0.06, step: 0.002, label: "RGB Split" },
    glitchIntensity: {
      value: 0.75,
      min: 0,
      max: 2,
      step: 0.05,
      label: "Glitch Power",
    },
    scanlines: { value: 0.16, min: 0, max: 0.6, step: 0.02, label: "Scanlines" },
    sliceSpeed: { value: 14, min: 1, max: 30, step: 1, label: "Slice Speed" },
    burstRate: { value: 2.2, min: 0.2, max: 8, step: 0.2, label: "Burst Rate" },
    planeWidth: { value: 4.2, min: 1.5, max: 7, step: 0.1, label: "Width" },
    planeHeight: { value: 5.2, min: 1.5, max: 7, step: 0.1, label: "Height" },
  });

  const hoverTargetRef = useRef(0);
  const hoverCurrentRef = useRef(0);

  return (
    <ShaderImagePlane
      url={images[imageIndex % images.length]}
      vertexShader={VERTEX_SHADER}
      fragmentShader={FRAGMENT_SHADER}
      width={planeWidth}
      height={planeHeight}
      widthSegments={24}
      heightSegments={48}
      uniforms={{
        uRgbShift: rgbShift,
        uGlitchIntensity: glitchIntensity,
        uScanlines: scanlines,
        uSliceSpeed: sliceSpeed,
        uBurstRate: burstRate,
        uHover: 0,
      }}
      onPointerOver={() => {
        hoverTargetRef.current = 1;
      }}
      onPointerOut={() => {
        hoverTargetRef.current = 0;
      }}
      onFrame={(mat, _, __, delta) => {
        hoverCurrentRef.current = THREE.MathUtils.lerp(
          hoverCurrentRef.current,
          hoverTargetRef.current,
          1 - Math.exp(-8 * delta)
        );
        mat.uniforms.uHover.value = hoverCurrentRef.current;
      }}
    />
  );
};

export default GlitchSplitEffect;
