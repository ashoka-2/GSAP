import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import { useControls } from "leva";
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { images as defaultImages } from "../../Data/Images.js";
import { useInteractive3D } from "../../hooks/useInteractive3D.js";

const VERTEX_SHADER = /* glsl */ `
  uniform float uProgress;
  uniform float uDisplacement;
  uniform float uHover;
  uniform float uTime;

  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;

    float transitionBand = sin(uProgress * 3.14159265);
    pos.z += sin(uv.x * 8.0 + uTime * 2.5) * cos(uv.y * 8.0 - uTime * 2.0)
      * transitionBand * uDisplacement * 0.6;
    pos.z += uHover * 0.18 * sin(uv.x * 3.14159265);

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTextureA;
  uniform sampler2D uTextureB;
  uniform float uProgress;
  uniform float uNoiseScale;
  uniform float uDisplacement;
  uniform float uEdgeWidth;
  uniform vec3 uEdgeColor;

  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    float n = noise(vUv * uNoiseScale) * 0.65 + noise(vUv * uNoiseScale * 2.2) * 0.35;
    float progress = clamp(uProgress, 0.0, 1.0);

    vec2 disp = vec2(n - 0.5) * uDisplacement * 0.14;
    vec4 texA = texture2D(uTextureA, clamp(vUv + disp * progress, 0.001, 0.999));
    vec4 texB = texture2D(uTextureB, clamp(vUv - disp * (1.0 - progress), 0.001, 0.999));

    float threshold = progress * (1.0 + uEdgeWidth * 2.0) - uEdgeWidth;
    float mask = smoothstep(threshold - uEdgeWidth, threshold + uEdgeWidth, n);
    float edgeGlow = 1.0 - smoothstep(0.0, uEdgeWidth, abs(n - threshold));

    vec3 color = mix(texB.rgb, texA.rgb, mask);
    color = mix(color, uEdgeColor, clamp(edgeGlow * sin(progress * 3.14159265) * 0.85, 0.0, 1.0));

    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/**
 * Reusable noise-driven GLSL image morph with GSAP click transitions & pointer tilt.
 */
const ImageMorphEffect = ({ images = defaultImages }) => {
  const {
    imageA,
    imageB,
    manualProgress,
    autoMorph,
    morphSpeed,
    noiseScale,
    displacement,
    edgeWidth,
    edgeColor,
    hoverTilt,
    planeWidth,
    planeHeight,
  } = useControls("Image Morph Controls", {
    imageA: {
      value: 0,
      min: 0,
      max: Math.max(0, images.length - 1),
      step: 1,
      label: "Image A",
    },
    imageB: {
      value: Math.min(1, images.length - 1),
      min: 0,
      max: Math.max(0, images.length - 1),
      step: 1,
      label: "Image B",
    },
    autoMorph: { value: true, label: "Auto Morph" },
    manualProgress: { value: 0.5, min: 0, max: 1, step: 0.01, label: "Morph Mix" },
    morphSpeed: { value: 0.6, min: 0.1, max: 2.5, step: 0.05, label: "Speed" },
    noiseScale: { value: 4.5, min: 1, max: 14, step: 0.2, label: "Noise Scale" },
    displacement: { value: 0.8, min: 0, max: 2.5, step: 0.05, label: "Warp" },
    edgeWidth: { value: 0.1, min: 0.01, max: 0.3, step: 0.01, label: "Edge Glow" },
    edgeColor: { value: "#3566ef", label: "Glow Color" },
    hoverTilt: { value: 0.28, min: 0, max: 0.8, step: 0.02, label: "Hover Tilt" },
    planeWidth: { value: 4.2, min: 1.5, max: 7, step: 0.1, label: "Width" },
    planeHeight: { value: 5.4, min: 1.5, max: 7, step: 0.1, label: "Height" },
  });

  const texA = useTexture(images[imageA % images.length]);
  const texB = useTexture(images[imageB % images.length]);

  const meshRef = useRef();
  const matRef = useRef();
  const morphTweenRef = useRef({ value: 0, targetToggle: 0 });
  const paramsRef = useRef({
    autoMorph,
    manualProgress,
    morphSpeed,
    noiseScale,
    displacement,
    edgeWidth,
    edgeColor,
    hoverTilt,
  });

  useEffect(() => {
    paramsRef.current = {
      autoMorph,
      manualProgress,
      morphSpeed,
      noiseScale,
      displacement,
      edgeWidth,
      edgeColor,
      hoverTilt,
    };
  }, [
    autoMorph,
    manualProgress,
    morphSpeed,
    noiseScale,
    displacement,
    edgeWidth,
    edgeColor,
    hoverTilt,
  ]);

  const { animRef, bindInteractions } = useInteractive3D({
    clickSpin: 0,
    onClickAction: () => {
      const nextTarget = morphTweenRef.current.targetToggle === 0 ? 1 : 0;
      morphTweenRef.current.targetToggle = nextTarget;
      gsap.to(morphTweenRef.current, {
        value: nextTarget,
        duration: 1.1,
        ease: "power3.inOut",
      });
    },
  });

  const geometry = useMemo(
    () => new THREE.PlaneGeometry(planeWidth, planeHeight, 48, 48),
    [planeWidth, planeHeight]
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  const [initialUniforms] = useState(() => ({
    uTextureA: { value: texA },
    uTextureB: { value: texB },
    uProgress: { value: 0 },
    uNoiseScale: { value: noiseScale },
    uDisplacement: { value: displacement },
    uEdgeWidth: { value: edgeWidth },
    uEdgeColor: { value: new THREE.Color(edgeColor) },
    uHover: { value: 0 },
    uTime: { value: 0 },
  }));

  useEffect(() => {
    if (matRef.current) {
      matRef.current.uniforms.uTextureA.value = texA;
      matRef.current.uniforms.uTextureB.value = texB;
    }
  }, [texA, texB]);

  useFrame((state, delta) => {
    const mat = matRef.current;
    const mesh = meshRef.current;
    if (!mat || !mesh) return;

    const p = paramsRef.current;
    const inter = animRef.current;

    const progress = p.autoMorph
      ? Math.sin(state.clock.elapsedTime * p.morphSpeed) * 0.5 + 0.5
      : THREE.MathUtils.clamp(
          p.manualProgress * 0.5 + morphTweenRef.current.value * 0.5 + inter.clickPulse * 0.25,
          0,
          1
        );

    mat.uniforms.uTime.value = state.clock.elapsedTime;
    mat.uniforms.uProgress.value = progress;
    mat.uniforms.uNoiseScale.value = p.noiseScale;
    mat.uniforms.uDisplacement.value = p.displacement + inter.doubleClickBurst * 3.0;
    mat.uniforms.uEdgeWidth.value = p.edgeWidth;
    mat.uniforms.uEdgeColor.value.set(p.edgeColor);
    mat.uniforms.uHover.value = inter.hover;

    const targetRotX = -inter.pointerY * p.hoverTilt * inter.hover;
    const targetRotY = inter.pointerX * p.hoverTilt * inter.hover + inter.spinY;
    const alpha = 1 - Math.exp(-8 * delta);

    mesh.rotation.x = THREE.MathUtils.lerp(mesh.rotation.x, targetRotX, alpha);
    mesh.rotation.y = THREE.MathUtils.lerp(mesh.rotation.y, targetRotY, alpha);
    mesh.scale.setScalar(1 + inter.hover * 0.04 + inter.clickPulse * 0.08 + inter.doubleClickBurst * 0.25);
  });

  return (
    <mesh ref={meshRef} geometry={geometry} {...bindInteractions}>
      <shaderMaterial
        ref={matRef}
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        uniforms={initialUniforms}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
};

export default ImageMorphEffect;
