import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import { useControls } from "leva";
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { images as defaultImages } from "../../Data/Images.js";
import { useInteractive3D } from "../../hooks/useInteractive3D.js";

const HEADLINES = [
  ["LIQUID", "CHROME"],
  ["SPATIAL", "MOTION"],
  ["WEBGL", "SHADERS"],
  ["CREATIVE", "SYSTEMS"],
];

function createEditorialTextTexture({
  lines,
  textColor,
  accentColor,
}) {
  const canvas = document.createElement("canvas");
  canvas.width = 1600;
  canvas.height = 1000;
  const ctx = canvas.getContext("2d");

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.font = "800 220px Inter, ui-sans-serif, system-ui, sans-serif";
  ctx.fillStyle = textColor;
  ctx.fillText(lines[0], canvas.width / 2, canvas.height * 0.38);

  ctx.font = "800 220px Inter, ui-sans-serif, system-ui, sans-serif";
  const grad = ctx.createLinearGradient(250, 0, 1350, 0);
  grad.addColorStop(0, textColor);
  grad.addColorStop(0.5, accentColor);
  grad.addColorStop(1, textColor);
  ctx.fillStyle = grad;
  ctx.fillText(lines[1], canvas.width / 2, canvas.height * 0.64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uHover;
  uniform float uWaveStrength;
  uniform float uWaveSpeed;
  uniform float uShock;

  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;

    float d = distance(uv, uPointer);
    float magnet = exp(-d * 4.0) * uHover * 0.45;
    float wave = sin(uv.x * 7.0 + uTime * uWaveSpeed) * cos(uv.y * 5.0 - uTime * uWaveSpeed * 0.8);
    float shockWave = sin(d * 24.0 - uTime * 10.0) * exp(-d * 3.0) * uShock * 0.65;

    pos.z += wave * uWaveStrength + magnet + shockWave;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTextTex;
  uniform sampler2D uBackdropTex;
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uHover;
  uniform float uChromatic;
  uniform float uShowBackdrop;
  uniform float uInvert;
  uniform float uShock;

  varying vec2 vUv;

  void main() {
    vec2 dir = vUv - uPointer;
    float dist = length(dir) + 0.0001;
    float ripple = sin(dist * 22.0 - uTime * 5.0) * exp(-dist * 4.5) * (0.25 + uHover * 0.85 + uShock);

    vec2 liquidUv = vUv + normalize(dir) * ripple * 0.028;
    float shift = uChromatic * (0.4 + uHover * 1.3 + uShock * 1.5);

    float r = texture2D(uTextTex, clamp(liquidUv + vec2(shift, 0.0), 0.001, 0.999)).r;
    float g = texture2D(uTextTex, clamp(liquidUv, 0.001, 0.999)).g;
    float b = texture2D(uTextTex, clamp(liquidUv - vec2(shift, 0.0), 0.001, 0.999)).b;
    float a = texture2D(uTextTex, clamp(liquidUv, 0.001, 0.999)).a;

    vec3 textCol = vec3(r, g, b);
    if (uInvert > 0.5) {
      textCol = 1.0 - textCol;
    }

    vec3 bgCol = texture2D(uBackdropTex, clamp(liquidUv, 0.001, 0.999)).rgb * 0.42;
    vec3 finalRgb = mix(textCol, mix(bgCol, textCol, a), uShowBackdrop);
    float finalAlpha = mix(a, 1.0, uShowBackdrop);

    gl_FragColor = vec4(finalRgb, finalAlpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/**
 * Reusable GLSL liquid chrome typography shader with click phrase cycling & hover ripples.
 */
const LiquidTextShaderEffect = ({ images = defaultImages }) => {
  const [headlineIdx, setHeadlineIdx] = useState(0);
  const [inverted, setInverted] = useState(false);

  const {
    topWord,
    bottomWord,
    waveStrength,
    waveSpeed,
    chromatic,
    textColor,
    accentColor,
    showBackdrop,
    backdropIndex,
    planeWidth,
    planeHeight,
  } = useControls("Liquid Shader Text", {
    topWord: { value: "", label: "Top Line" },
    bottomWord: { value: "", label: "Bottom Line" },
    waveStrength: { value: 0.16, min: 0, max: 0.8, step: 0.02, label: "Wave" },
    waveSpeed: { value: 2.0, min: 0, max: 6, step: 0.1, label: "Speed" },
    chromatic: { value: 0.012, min: 0, max: 0.05, step: 0.002, label: "RGB Split" },
    textColor: { value: "#f2f2f2", label: "Text Color" },
    accentColor: { value: "#3566ef", label: "Accent Color" },
    showBackdrop: { value: true, label: "Show Backdrop" },
    backdropIndex: {
      value: 0,
      min: 0,
      max: Math.max(0, images.length - 1),
      step: 1,
      label: "Backdrop Image",
    },
    planeWidth: { value: 6.2, min: 3, max: 9, step: 0.1, label: "Width" },
    planeHeight: { value: 3.9, min: 2, max: 7, step: 0.1, label: "Height" },
  });

  const preset = HEADLINES[headlineIdx % HEADLINES.length];
  const lines = useMemo(
    () => [topWord.trim() || preset[0], bottomWord.trim() || preset[1]],
    [topWord, bottomWord, preset]
  );

  const textTex = useMemo(
    () => createEditorialTextTexture({ lines, textColor, accentColor }),
    [lines, textColor, accentColor]
  );

  useEffect(() => {
    return () => {
      textTex.dispose();
    };
  }, [textTex]);

  const backdropTex = useTexture(images[backdropIndex % images.length]);
  const meshRef = useRef();
  const matRef = useRef();
  const pointerRef = useRef(new THREE.Vector2(0.5, 0.5));

  const paramsRef = useRef({
    waveStrength,
    waveSpeed,
    chromatic,
    showBackdrop,
    inverted,
  });

  useEffect(() => {
    paramsRef.current = {
      waveStrength,
      waveSpeed,
      chromatic,
      showBackdrop,
      inverted,
    };
  }, [waveStrength, waveSpeed, chromatic, showBackdrop, inverted]);

  const { animRef, bindInteractions } = useInteractive3D({
    clickSpin: 0,
    onClickAction: () => {
      setHeadlineIdx((prev) => (prev + 1) % HEADLINES.length);
    },
    onDoubleClickAction: () => {
      setInverted((prev) => !prev);
      if (meshRef.current) {
        gsap.fromTo(
          meshRef.current.scale,
          { x: 1.15, y: 1.15, z: 1.15 },
          { x: 1, y: 1, z: 1, duration: 0.7, ease: "elastic.out(1, 0.5)" }
        );
      }
    },
  });

  const geometry = useMemo(
    () => new THREE.PlaneGeometry(planeWidth, planeHeight, 48, 36),
    [planeWidth, planeHeight]
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  const [initialUniforms] = useState(() => ({
    uTextTex: { value: textTex },
    uBackdropTex: { value: backdropTex },
    uTime: { value: 0 },
    uPointer: { value: new THREE.Vector2(0.5, 0.5) },
    uHover: { value: 0 },
    uWaveStrength: { value: waveStrength },
    uWaveSpeed: { value: waveSpeed },
    uChromatic: { value: chromatic },
    uShowBackdrop: { value: showBackdrop ? 1 : 0 },
    uInvert: { value: 0 },
    uShock: { value: 0 },
  }));

  useEffect(() => {
    if (matRef.current) {
      matRef.current.uniforms.uTextTex.value = textTex;
      matRef.current.uniforms.uBackdropTex.value = backdropTex;
    }
  }, [textTex, backdropTex]);

  useFrame((state, delta) => {
    const mat = matRef.current;
    const mesh = meshRef.current;
    if (!mat || !mesh) return;

    const p = paramsRef.current;
    const inter = animRef.current;

    mat.uniforms.uTime.value = state.clock.elapsedTime;
    mat.uniforms.uPointer.value.lerp(pointerRef.current, 0.2);
    mat.uniforms.uHover.value = inter.hover;
    mat.uniforms.uWaveStrength.value = p.waveStrength;
    mat.uniforms.uWaveSpeed.value = p.waveSpeed;
    mat.uniforms.uChromatic.value = p.chromatic;
    mat.uniforms.uShowBackdrop.value = p.showBackdrop ? 1 : 0;
    mat.uniforms.uInvert.value = p.inverted ? 1 : 0;
    mat.uniforms.uShock.value = inter.clickPulse + inter.doubleClickBurst * 2;

    const alpha = 1 - Math.exp(-7 * delta);
    mesh.rotation.y = THREE.MathUtils.lerp(
      mesh.rotation.y,
      inter.pointerX * 0.2 * inter.hover + inter.spinY,
      alpha
    );
    mesh.rotation.x = THREE.MathUtils.lerp(
      mesh.rotation.x,
      -inter.pointerY * 0.16 * inter.hover,
      alpha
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
          pointerRef.current.copy(event.uv);
        }
      }}
    >
      <shaderMaterial
        ref={matRef}
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        uniforms={initialUniforms}
        transparent
        side={THREE.DoubleSide}
      />
    </mesh>
  );
};

export default LiquidTextShaderEffect;
