import { Float, Sparkles } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import { useControls } from "leva";
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useInteractive3D } from "../../hooks/useInteractive3D.js";
import NormalizedModel from "../shared/NormalizedModel.jsx";
import StudioEnvironment from "../shared/StudioEnvironment.jsx";

const SONIC_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uFreq;
  uniform float uShock;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float d = length(uv - vec2(0.5)) * 2.0;
    pos.z += sin(d * uFreq * 4.0 - uTime * 4.0) * (0.06 + uShock * 0.22) * (1.0 - smoothstep(0.4, 1.0, d));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const SONIC_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uFreq;
  uniform vec3 uColor;
  uniform float uHover;
  varying vec2 vUv;

  void main() {
    float d = length(vUv - vec2(0.5)) * 2.0;
    float wave = sin(d * uFreq * 5.0 - uTime * 4.5) * 0.5 + 0.5;
    float ring = smoothstep(0.08, 0.0, abs(wave - 0.5));
    float mask = smoothstep(0.98, 0.2, d);
    float alpha = ring * mask * (0.32 + uHover * 0.35);

    gl_FragColor = vec4(uColor, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const EQ_PRESETS = [
  { color: "#38bdf8", freq: 3.5 },
  { color: "#3566ef", freq: 5.2 },
  { color: "#818cf8", freq: 2.2 },
];

/**
 * SONIC MONOLITH 3D Scene — Real Khronos BoomBox GLB + GLSL Acoustic Wave Field.
 */
const AudioHeroScene = ({ scrollProgressRef, siteVariant = 0 }) => {
  const { modelScale, wireframe, showField } = useControls("Sonic BoomBox GLB", {
    modelScale: { value: 3.9, min: 1.5, max: 6, step: 0.1, label: "Model Size" },
    showField: { value: true, label: "Sound Field" },
    wireframe: { value: false, label: "Wireframe" },
  });

  const preset = EQ_PRESETS[siteVariant % EQ_PRESETS.length];
  const boxRef = useRef();
  const fieldMatRef = useRef();
  const shockRef = useRef({ value: 0 });

  const { animRef, bindInteractions, triggerClick } = useInteractive3D({
    clickSpin: Math.PI * 0.45,
    onClickAction: () => {
      gsap.fromTo(
        shockRef.current,
        { value: 1.4 },
        { value: 0, duration: 0.9, ease: "elastic.out(1, 0.5)" }
      );
    },
  });

  useEffect(() => {
    const onUiAction = () => triggerClick();
    window.addEventListener("hero-ui-action", onUiAction);
    return () => window.removeEventListener("hero-ui-action", onUiAction);
  }, [triggerClick]);

  const fieldGeo = useMemo(() => new THREE.PlaneGeometry(6.5, 6.5, 48, 48), []);
  useEffect(() => () => fieldGeo.dispose(), [fieldGeo]);

  const [fieldUniforms] = useState(() => ({
    uTime: { value: 0 },
    uFreq: { value: preset.freq },
    uShock: { value: 0 },
    uHover: { value: 0 },
    uColor: { value: new THREE.Color(preset.color) },
  }));

  useFrame((state, delta) => {
    const inter = animRef.current;
    const t = state.clock.elapsedTime;
    const scrollP = scrollProgressRef ? scrollProgressRef.current : 0;
    const alpha = 1 - Math.exp(-6 * delta);

    if (fieldMatRef.current) {
      fieldMatRef.current.uniforms.uTime.value = t;
      fieldMatRef.current.uniforms.uFreq.value = preset.freq;
      fieldMatRef.current.uniforms.uShock.value = shockRef.current.value;
      fieldMatRef.current.uniforms.uHover.value = inter.hover;
      fieldMatRef.current.uniforms.uColor.value.set(preset.color);
    }

    if (boxRef.current) {
      const beat = Math.sin(t * 4.2) * 0.018;
      const targetScale =
        1 + beat + inter.hover * 0.08 + inter.clickPulse * 0.12 + inter.doubleClickBurst * 0.24;
      const next = THREE.MathUtils.lerp(boxRef.current.scale.x, targetScale, alpha);
      boxRef.current.scale.setScalar(next);

      boxRef.current.rotation.y = THREE.MathUtils.lerp(
        boxRef.current.rotation.y,
        Math.PI - 0.35 + scrollP * Math.PI * 2.0 + inter.pointerX * 0.35 * inter.hover + inter.spinY,
        alpha
      );
      boxRef.current.rotation.x = THREE.MathUtils.lerp(
        boxRef.current.rotation.x,
        0.1 - inter.pointerY * 0.2 * inter.hover,
        alpha
      );
    }
  });

  return (
    <group position={[1.4, -0.05, 0]}>
      <StudioEnvironment accent={preset.color} intensity={1.35} />
      <pointLight position={[2, 2.5, 3]} intensity={18} color={preset.color} />

      {showField && (
        <mesh geometry={fieldGeo} position={[0, 0, -1.4]}>
          <shaderMaterial
            ref={fieldMatRef}
            vertexShader={SONIC_VERTEX}
            fragmentShader={SONIC_FRAGMENT}
            uniforms={fieldUniforms}
            transparent
            depthWrite={false}
          />
        </mesh>
      )}

      <Float speed={1.6} rotationIntensity={0.05} floatIntensity={0.22}>
        <group ref={boxRef} rotation={[0.1, Math.PI - 0.35, 0]} {...bindInteractions}>
          <NormalizedModel
            url="/models/boombox.glb"
            targetSize={modelScale}
            wireframe={wireframe}
          />
        </group>
      </Float>

      <Sparkles count={38} scale={[6, 5, 4]} size={2} speed={0.35} color={preset.color} />
    </group>
  );
};

export default AudioHeroScene;
