import { Float, Sparkles } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useControls } from "leva";
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useInteractive3D } from "../../hooks/useInteractive3D.js";
import NormalizedModel from "../shared/NormalizedModel.jsx";
import StudioEnvironment from "../shared/StudioEnvironment.jsx";

const RIPPLE_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uHover;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float d = length(uv - vec2(0.5));
    pos.z += sin(d * 24.0 - uTime * 2.2) * (0.04 + uHover * 0.08) * (1.0 - smoothstep(0.2, 0.5, d));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const RIPPLE_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uHover;
  varying vec2 vUv;

  void main() {
    float d = length(vUv - vec2(0.5)) * 2.0;
    float ring = sin(d * 22.0 - uTime * 2.4) * 0.5 + 0.5;
    float mask = smoothstep(0.98, 0.25, d);
    float alpha = (0.12 + ring * (0.18 + uHover * 0.22)) * mask;
    gl_FragColor = vec4(uColor, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const ACCENTS = ["#d99b66", "#8ab878", "#c97b53"];

/**
 * KŌHĪ 3D Scene — Real Khronos DiffuseTransmissionTeacup GLB + GLSL Zen Ripple Field.
 */
const CoffeeHeroScene = ({ scrollProgressRef, siteVariant = 0 }) => {
  const { modelScale, rippleTint, wireframe } = useControls("KŌHĪ Teacup GLB", {
    modelScale: { value: 3.8, min: 1.5, max: 6, step: 0.1, label: "Model Size" },
    rippleTint: { value: "#d99b66", label: "Ripple Tint" },
    wireframe: { value: false, label: "Wireframe" },
  });

  const modelRef = useRef();
  const rippleMatRef = useRef();
  const activeAccent = ACCENTS[siteVariant % ACCENTS.length] || rippleTint;

  const { animRef, bindInteractions, triggerClick } = useInteractive3D({
    clickSpin: Math.PI * 0.5,
  });

  useEffect(() => {
    const onUiAction = () => triggerClick();
    window.addEventListener("hero-ui-action", onUiAction);
    return () => window.removeEventListener("hero-ui-action", onUiAction);
  }, [triggerClick]);

  const discGeo = useMemo(() => new THREE.PlaneGeometry(7, 7, 48, 48), []);
  useEffect(() => () => discGeo.dispose(), [discGeo]);

  const [rippleUniforms] = useState(() => ({
    uTime: { value: 0 },
    uHover: { value: 0 },
    uColor: { value: new THREE.Color(activeAccent) },
  }));

  useFrame((state, delta) => {
    const inter = animRef.current;
    const t = state.clock.elapsedTime;
    const scrollP = scrollProgressRef ? scrollProgressRef.current : 0;
    const alpha = 1 - Math.exp(-6 * delta);

    if (rippleMatRef.current) {
      rippleMatRef.current.uniforms.uTime.value = t;
      rippleMatRef.current.uniforms.uHover.value = inter.hover;
      rippleMatRef.current.uniforms.uColor.value.set(activeAccent);
    }

    if (modelRef.current) {
      modelRef.current.rotation.y = THREE.MathUtils.lerp(
        modelRef.current.rotation.y,
        -0.4 + scrollP * Math.PI * 1.8 + inter.pointerX * 0.4 * inter.hover + inter.spinY,
        alpha
      );
      modelRef.current.rotation.x = THREE.MathUtils.lerp(
        modelRef.current.rotation.x,
        0.22 + scrollP * 0.45 - inter.pointerY * 0.22 * inter.hover,
        alpha
      );
      const targetScale =
        1 + inter.hover * 0.08 + inter.clickPulse * 0.12 + inter.doubleClickBurst * 0.25;
      const next = THREE.MathUtils.lerp(modelRef.current.scale.x, targetScale, alpha);
      modelRef.current.scale.setScalar(next);
    }
  });

  return (
    <group position={[1.4, -0.2, 0]}>
      <StudioEnvironment accent={activeAccent} intensity={1.3} />
      <pointLight position={[2, 3, 3]} intensity={14} color={activeAccent} />

      <Float speed={1.4} rotationIntensity={0.05} floatIntensity={0.2}>
        <group ref={modelRef} {...bindInteractions}>
          <NormalizedModel
            url="/models/tea_cup.glb"
            targetSize={modelScale}
            wireframe={wireframe}
          />
        </group>
      </Float>

      <mesh
        geometry={discGeo}
        position={[0, -1.65, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <shaderMaterial
          ref={rippleMatRef}
          vertexShader={RIPPLE_VERTEX}
          fragmentShader={RIPPLE_FRAGMENT}
          uniforms={rippleUniforms}
          transparent
          depthWrite={false}
        />
      </mesh>

      <Sparkles count={36} scale={[6, 4, 4]} size={1.8} speed={0.25} color={activeAccent} />
    </group>
  );
};

export default CoffeeHeroScene;
