import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import { useControls } from "leva";
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { images as defaultImages } from "../../Data/Images.js";
import { useInteractive3D } from "../../hooks/useInteractive3D.js";

const VERTEX_SHADER = /* glsl */ `
  uniform float uHover;
  uniform float uSplash;

  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    pos.z += uSplash * 0.25 * sin(uv.x * 6.2831) * sin(uv.y * 6.2831);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTextureA;
  uniform sampler2D uTextureB;
  uniform float uTime;
  uniform vec2 uPointer;
  uniform vec2 uTrail1;
  uniform vec2 uTrail2;
  uniform vec2 uTrail3;
  uniform float uBlobRadius;
  uniform float uGooeyness;
  uniform float uEdgeSoftness;
  uniform vec3 uRimColor;
  uniform float uRimStrength;
  uniform float uHover;
  uniform float uSplash;
  uniform float uInvert;
  uniform float uAspect;

  varying vec2 vUv;

  float smin(float a, float b, float k) {
    float h = clamp(0.5 + 0.5 * (b - a) / max(k, 0.0001), 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
  }

  float sdCircle(vec2 p, vec2 center, float r) {
    vec2 diff = p - center;
    diff.x *= uAspect;
    return length(diff) - r;
  }

  void main() {
    float radius = uBlobRadius * (0.45 + 0.55 * uHover) + uSplash * 0.22;

    float d0 = sdCircle(vUv, uPointer, radius);
    float d1 = sdCircle(vUv, uTrail1, radius * 0.72);
    float d2 = sdCircle(vUv, uTrail2, radius * 0.55);
    float d3 = sdCircle(vUv, uTrail3, radius * 0.42);

    vec2 orb1 = vec2(0.5 + sin(uTime * 0.9) * 0.22, 0.5 + cos(uTime * 1.1) * 0.22);
    vec2 orb2 = vec2(0.5 + cos(uTime * 0.75) * 0.24, 0.5 + sin(uTime * 0.85) * 0.2);
    float dOrb1 = sdCircle(vUv, orb1, uBlobRadius * 0.45);
    float dOrb2 = sdCircle(vUv, orb2, uBlobRadius * 0.36);

    float d = smin(d0, d1, uGooeyness);
    d = smin(d, d2, uGooeyness);
    d = smin(d, d3, uGooeyness);
    d = smin(d, dOrb1, uGooeyness * 0.9);
    d = smin(d, dOrb2, uGooeyness * 0.9);

    float mask = 1.0 - smoothstep(-uEdgeSoftness, uEdgeSoftness, d);
    float rim = (1.0 - smoothstep(0.0, uEdgeSoftness * 2.5, abs(d))) * uRimStrength;

    vec2 refractUv = vUv + normalize(vUv - uPointer + 0.0001) * (1.0 - mask) * rim * 0.02;
    vec4 texA = texture2D(uTextureA, clamp(vUv, 0.001, 0.999));
    vec4 texB = texture2D(uTextureB, clamp(refractUv, 0.001, 0.999));

    float mixMask = mix(mask, 1.0 - mask, uInvert);
    vec3 color = mix(texA.rgb, texB.rgb, mixMask);
    color += uRimColor * rim;

    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/**
 * Reusable sticky metaball SDF gooey liquid reveal shader with GSAP splash & invert.
 */
const GooeyEffect = ({ images = defaultImages }) => {
  const {
    imageBase,
    imageReveal,
    blobRadius,
    gooeyness,
    trailSpeed,
    edgeSoftness,
    rimColor,
    rimStrength,
    planeWidth,
    planeHeight,
  } = useControls("Gooey Reveal Controls", {
    imageBase: {
      value: 1,
      min: 0,
      max: Math.max(0, images.length - 1),
      step: 1,
      label: "Base Image",
    },
    imageReveal: {
      value: 0,
      min: 0,
      max: Math.max(0, images.length - 1),
      step: 1,
      label: "Reveal Image",
    },
    blobRadius: { value: 0.22, min: 0.05, max: 0.5, step: 0.01, label: "Blob Size" },
    gooeyness: { value: 0.14, min: 0.01, max: 0.35, step: 0.01, label: "Gooeyness" },
    trailSpeed: { value: 7, min: 1, max: 18, step: 0.5, label: "Stickiness" },
    edgeSoftness: { value: 0.02, min: 0.002, max: 0.08, step: 0.002, label: "Soft Edge" },
    rimColor: { value: "#3566ef", label: "Rim Tint" },
    rimStrength: { value: 0.65, min: 0, max: 1.5, step: 0.05, label: "Rim Glow" },
    planeWidth: { value: 4.2, min: 1.5, max: 7, step: 0.1, label: "Width" },
    planeHeight: { value: 5.4, min: 1.5, max: 7, step: 0.1, label: "Height" },
  });

  const texA = useTexture(images[imageBase % images.length]);
  const texB = useTexture(images[imageReveal % images.length]);
  const meshRef = useRef();
  const matRef = useRef();

  const pointerTargetRef = useRef(new THREE.Vector2(0.5, 0.5));
  const trailRef = useRef({
    p: new THREE.Vector2(0.5, 0.5),
    t1: new THREE.Vector2(0.5, 0.5),
    t2: new THREE.Vector2(0.5, 0.5),
    t3: new THREE.Vector2(0.5, 0.5),
  });
  const invertStateRef = useRef({ value: 0, target: 0 });
  const paramsRef = useRef({
    blobRadius,
    gooeyness,
    trailSpeed,
    edgeSoftness,
    rimColor,
    rimStrength,
    aspect: planeWidth / planeHeight,
  });

  useEffect(() => {
    paramsRef.current = {
      blobRadius,
      gooeyness,
      trailSpeed,
      edgeSoftness,
      rimColor,
      rimStrength,
      aspect: planeWidth / planeHeight,
    };
  }, [
    blobRadius,
    gooeyness,
    trailSpeed,
    edgeSoftness,
    rimColor,
    rimStrength,
    planeWidth,
    planeHeight,
  ]);

  const { animRef, bindInteractions } = useInteractive3D({
    clickSpin: 0,
    onDoubleClickAction: () => {
      const next = invertStateRef.current.target === 0 ? 1 : 0;
      invertStateRef.current.target = next;
      gsap.to(invertStateRef.current, {
        value: next,
        duration: 0.75,
        ease: "power3.inOut",
      });
    },
  });

  const geometry = useMemo(
    () => new THREE.PlaneGeometry(planeWidth, planeHeight, 36, 36),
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
    uTime: { value: 0 },
    uPointer: { value: new THREE.Vector2(0.5, 0.5) },
    uTrail1: { value: new THREE.Vector2(0.5, 0.5) },
    uTrail2: { value: new THREE.Vector2(0.5, 0.5) },
    uTrail3: { value: new THREE.Vector2(0.5, 0.5) },
    uBlobRadius: { value: blobRadius },
    uGooeyness: { value: gooeyness },
    uEdgeSoftness: { value: edgeSoftness },
    uRimColor: { value: new THREE.Color(rimColor) },
    uRimStrength: { value: rimStrength },
    uHover: { value: 0 },
    uSplash: { value: 0 },
    uInvert: { value: 0 },
    uAspect: { value: planeWidth / planeHeight },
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
    const trails = trailRef.current;

    const a0 = 1 - Math.exp(-p.trailSpeed * 1.8 * delta);
    const a1 = 1 - Math.exp(-p.trailSpeed * 1.0 * delta);
    const a2 = 1 - Math.exp(-p.trailSpeed * 0.65 * delta);
    const a3 = 1 - Math.exp(-p.trailSpeed * 0.42 * delta);

    trails.p.lerp(pointerTargetRef.current, a0);
    trails.t1.lerp(trails.p, a1);
    trails.t2.lerp(trails.t1, a2);
    trails.t3.lerp(trails.t2, a3);

    mat.uniforms.uTime.value = state.clock.elapsedTime;
    mat.uniforms.uPointer.value.copy(trails.p);
    mat.uniforms.uTrail1.value.copy(trails.t1);
    mat.uniforms.uTrail2.value.copy(trails.t2);
    mat.uniforms.uTrail3.value.copy(trails.t3);
    mat.uniforms.uBlobRadius.value = p.blobRadius;
    mat.uniforms.uGooeyness.value = p.gooeyness;
    mat.uniforms.uEdgeSoftness.value = p.edgeSoftness;
    mat.uniforms.uRimColor.value.set(p.rimColor);
    mat.uniforms.uRimStrength.value = p.rimStrength;
    mat.uniforms.uHover.value = inter.hover;
    mat.uniforms.uSplash.value = inter.clickPulse;
    mat.uniforms.uInvert.value = invertStateRef.current.value;
    mat.uniforms.uAspect.value = p.aspect;

    mesh.rotation.y = THREE.MathUtils.lerp(
      mesh.rotation.y,
      inter.pointerX * 0.14 * inter.hover + inter.spinY,
      1 - Math.exp(-8 * delta)
    );
    mesh.rotation.x = THREE.MathUtils.lerp(
      mesh.rotation.x,
      -inter.pointerY * 0.14 * inter.hover,
      1 - Math.exp(-8 * delta)
    );
  });

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      {...bindInteractions}
      onPointerMove={(event) => {
        bindInteractions.onPointerMove(event);
        if (event.uv) {
          pointerTargetRef.current.copy(event.uv);
        }
      }}
    >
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

export default GooeyEffect;
