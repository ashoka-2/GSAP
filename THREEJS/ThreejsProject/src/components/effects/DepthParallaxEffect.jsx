import { Sparkles, useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import { useControls } from "leva";
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { images as defaultImages } from "../../Data/Images.js";
import { useInteractive3D } from "../../hooks/useInteractive3D.js";

const DEPTH_VERTEX = /* glsl */ `
  uniform float uRelief;
  uniform vec2 uPointer;

  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float radial = 1.0 - length(uv - vec2(0.5)) * 1.1;
    pos.z += max(radial, 0.0) * uRelief;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const DEPTH_FRAGMENT = /* glsl */ `
  uniform sampler2D uTexture;
  uniform vec2 uPointer;
  uniform float uDepthStrength;
  uniform float uFeather;
  uniform float uOpacity;

  varying vec2 vUv;

  void main() {
    float luma = dot(texture2D(uTexture, vUv).rgb, vec3(0.299, 0.587, 0.114));
    vec2 shiftedUv = vUv + uPointer * (luma - 0.5) * uDepthStrength;
    vec4 tex = texture2D(uTexture, clamp(shiftedUv, 0.001, 0.999));

    vec2 centered = abs(vUv - vec2(0.5)) * 2.0;
    float box = max(centered.x, centered.y);
    float mask = 1.0 - smoothstep(1.0 - uFeather, 1.0, box);

    gl_FragColor = vec4(tex.rgb, tex.a * mask * uOpacity);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/**
 * Reusable multi-layer 3D depth diorama: background + dust + foreground parallax + GSAP split.
 */
const DepthParallaxEffect = ({ images = defaultImages }) => {
  const {
    bgImage,
    fgImage,
    layerGap,
    parallaxPower,
    depthRelief,
    fgScale,
    fgFeather,
    showSparkles,
    planeWidth,
    planeHeight,
  } = useControls("Layered Depth Parallax", {
    bgImage: {
      value: Math.min(1, images.length - 1),
      min: 0,
      max: Math.max(0, images.length - 1),
      step: 1,
      label: "Back Layer",
    },
    fgImage: {
      value: 0,
      min: 0,
      max: Math.max(0, images.length - 1),
      step: 1,
      label: "Front Layer",
    },
    layerGap: { value: 1.15, min: 0.2, max: 3, step: 0.05, label: "Layer Z Gap" },
    parallaxPower: {
      value: 0.55,
      min: 0,
      max: 1.5,
      step: 0.05,
      label: "Parallax",
    },
    depthRelief: {
      value: 0.04,
      min: 0,
      max: 0.14,
      step: 0.005,
      label: "Depth Warp",
    },
    fgScale: { value: 0.72, min: 0.35, max: 1.1, step: 0.02, label: "Front Scale" },
    fgFeather: {
      value: 0.22,
      min: 0.02,
      max: 0.6,
      step: 0.02,
      label: "Edge Feather",
    },
    showSparkles: { value: true, label: "Depth Dust" },
    planeWidth: { value: 4.5, min: 2, max: 7, step: 0.1, label: "Width" },
    planeHeight: { value: 5.6, min: 2, max: 7, step: 0.1, label: "Height" },
  });

  const bgTex = useTexture(images[bgImage % images.length]);
  const fgTex = useTexture(images[fgImage % images.length]);

  const rootRef = useRef();
  const bgMeshRef = useRef();
  const fgMeshRef = useRef();
  const bgMatRef = useRef();
  const fgMatRef = useRef();
  const splitTweenRef = useRef({ extraGap: 0, swapped: false });

  const paramsRef = useRef({
    layerGap,
    parallaxPower,
    depthRelief,
    fgScale,
    fgFeather,
  });

  useEffect(() => {
    paramsRef.current = {
      layerGap,
      parallaxPower,
      depthRelief,
      fgScale,
      fgFeather,
    };
  }, [layerGap, parallaxPower, depthRelief, fgScale, fgFeather]);

  const { animRef, bindInteractions } = useInteractive3D({
    clickSpin: 0,
    onClickAction: () => {
      const targetGap = splitTweenRef.current.swapped ? 0 : 0.85;
      splitTweenRef.current.swapped = !splitTweenRef.current.swapped;
      gsap.to(splitTweenRef.current, {
        extraGap: targetGap,
        duration: 0.9,
        ease: "elastic.out(1, 0.55)",
      });
    },
    onDoubleClickAction: () => {
      gsap.fromTo(
        splitTweenRef.current,
        { extraGap: 2.2 },
        { extraGap: 0, duration: 1.2, ease: "power3.out" }
      );
      splitTweenRef.current.swapped = false;
    },
  });

  const geometry = useMemo(
    () => new THREE.PlaneGeometry(planeWidth, planeHeight, 32, 32),
    [planeWidth, planeHeight]
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  const [bgUniforms] = useState(() => ({
    uTexture: { value: bgTex },
    uPointer: { value: new THREE.Vector2(0, 0) },
    uDepthStrength: { value: depthRelief },
    uRelief: { value: 0.15 },
    uFeather: { value: 0.04 },
    uOpacity: { value: 1 },
  }));

  const [fgUniforms] = useState(() => ({
    uTexture: { value: fgTex },
    uPointer: { value: new THREE.Vector2(0, 0) },
    uDepthStrength: { value: depthRelief * 1.4 },
    uRelief: { value: 0.3 },
    uFeather: { value: fgFeather },
    uOpacity: { value: 0.96 },
  }));

  useEffect(() => {
    if (bgMatRef.current) bgMatRef.current.uniforms.uTexture.value = bgTex;
    if (fgMatRef.current) fgMatRef.current.uniforms.uTexture.value = fgTex;
  }, [bgTex, fgTex]);

  useFrame((state, delta) => {
    const p = paramsRef.current;
    const inter = animRef.current;
    const root = rootRef.current;
    const bgMesh = bgMeshRef.current;
    const fgMesh = fgMeshRef.current;
    const bgMat = bgMatRef.current;
    const fgMat = fgMatRef.current;
    if (!root || !bgMesh || !fgMesh || !bgMat || !fgMat) return;

    const px = state.pointer.x;
    const py = state.pointer.y;
    const alpha = 1 - Math.exp(-7 * delta);

    root.rotation.y = THREE.MathUtils.lerp(
      root.rotation.y,
      px * 0.25 * p.parallaxPower + inter.spinY,
      alpha
    );
    root.rotation.x = THREE.MathUtils.lerp(
      root.rotation.x,
      -py * 0.18 * p.parallaxPower,
      alpha
    );

    const activeGap = p.layerGap + splitTweenRef.current.extraGap;
    bgMesh.position.set(-px * 0.2 * p.parallaxPower, -py * 0.2 * p.parallaxPower, -activeGap * 0.5);
    fgMesh.position.set(px * 0.45 * p.parallaxPower, py * 0.45 * p.parallaxPower, activeGap * 0.5);
    fgMesh.scale.setScalar(p.fgScale + inter.hover * 0.05 + inter.clickPulse * 0.08);

    bgMat.uniforms.uPointer.value.set(px, py);
    bgMat.uniforms.uDepthStrength.value = p.depthRelief;

    fgMat.uniforms.uPointer.value.set(px, py);
    fgMat.uniforms.uDepthStrength.value = p.depthRelief * 1.4;
    fgMat.uniforms.uFeather.value = p.fgFeather;
  });

  return (
    <group ref={rootRef} {...bindInteractions}>
      <mesh ref={bgMeshRef} geometry={geometry} position={[0, 0, -layerGap * 0.5]}>
        <shaderMaterial
          ref={bgMatRef}
          vertexShader={DEPTH_VERTEX}
          fragmentShader={DEPTH_FRAGMENT}
          uniforms={bgUniforms}
          transparent
          side={THREE.DoubleSide}
        />
      </mesh>

      {showSparkles && (
        <Sparkles
          count={55}
          scale={[planeWidth * 1.1, planeHeight * 1.1, layerGap * 1.4]}
          size={2.5}
          speed={0.4}
          color="#8aabf8"
        />
      )}

      <mesh
        ref={fgMeshRef}
        geometry={geometry}
        position={[0, 0, layerGap * 0.5]}
        scale={fgScale}
      >
        <shaderMaterial
          ref={fgMatRef}
          vertexShader={DEPTH_VERTEX}
          fragmentShader={DEPTH_FRAGMENT}
          uniforms={fgUniforms}
          transparent
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};

export default DepthParallaxEffect;
