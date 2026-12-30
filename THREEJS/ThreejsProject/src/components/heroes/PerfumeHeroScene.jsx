import { Float, Sparkles } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useControls } from "leva";
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useInteractive3D } from "../../hooks/useInteractive3D.js";
import NormalizedModel from "../shared/NormalizedModel.jsx";
import StudioEnvironment from "../shared/StudioEnvironment.jsx";

const CAUSTIC_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const CAUSTIC_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uHover;
  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - vec2(0.5)) * 2.0;
    float r = length(p);
    float c1 = sin(p.x * 8.0 + uTime * 1.4 + sin(p.y * 6.0 - uTime));
    float c2 = cos(p.y * 7.0 - uTime * 1.2 + cos(p.x * 9.0 + uTime));
    float caustic = smoothstep(0.2, 0.95, (c1 * c2) * 0.5 + 0.5);
    float fade = smoothstep(0.95, 0.15, r);
    float alpha = caustic * fade * (0.22 + uHover * 0.28);

    gl_FragColor = vec4(uColor, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const ACCENTS = ["#e5a96d", "#e3a6d1", "#c8b28e"];

/**
 * MAISON LUMIÈRE 3D Scene — Real Khronos GlassVaseFlowers GLB + GLSL Caustic Light Field.
 */
const PerfumeHeroScene = ({ scrollProgressRef, siteVariant = 0 }) => {
  const { modelScale, wireframe, showCaustics } = useControls("Maison Glass GLB", {
    modelScale: { value: 4.1, min: 1.5, max: 6, step: 0.1, label: "Model Size" },
    showCaustics: { value: true, label: "Caustic Light" },
    wireframe: { value: false, label: "Wireframe" },
  });

  const accent = ACCENTS[siteVariant % ACCENTS.length];
  const modelRef = useRef();
  const causticMatRef = useRef();

  const { animRef, bindInteractions, triggerClick } = useInteractive3D({
    clickSpin: Math.PI * 0.45,
  });

  useEffect(() => {
    const onUiAction = () => triggerClick();
    window.addEventListener("hero-ui-action", onUiAction);
    return () => window.removeEventListener("hero-ui-action", onUiAction);
  }, [triggerClick]);

  const causticGeo = useMemo(() => new THREE.PlaneGeometry(6.5, 6.5), []);
  useEffect(() => () => causticGeo.dispose(), [causticGeo]);

  const [causticUniforms] = useState(() => ({
    uTime: { value: 0 },
    uHover: { value: 0 },
    uColor: { value: new THREE.Color(accent) },
  }));

  useFrame((state, delta) => {
    const inter = animRef.current;
    const t = state.clock.elapsedTime;
    const scrollP = scrollProgressRef ? scrollProgressRef.current : 0;
    const alpha = 1 - Math.exp(-6 * delta);

    if (causticMatRef.current) {
      causticMatRef.current.uniforms.uTime.value = t;
      causticMatRef.current.uniforms.uHover.value = inter.hover;
      causticMatRef.current.uniforms.uColor.value.set(accent);
    }

    if (modelRef.current) {
      modelRef.current.rotation.y = THREE.MathUtils.lerp(
        modelRef.current.rotation.y,
        0.35 + scrollP * Math.PI * 2.0 + inter.pointerX * 0.35 * inter.hover + inter.spinY,
        alpha
      );
      modelRef.current.rotation.x = THREE.MathUtils.lerp(
        modelRef.current.rotation.x,
        0.1 + scrollP * 0.3 - inter.pointerY * 0.2 * inter.hover,
        alpha
      );
      const targetScale =
        1 + inter.hover * 0.08 + inter.clickPulse * 0.12 + inter.doubleClickBurst * 0.24;
      const next = THREE.MathUtils.lerp(modelRef.current.scale.x, targetScale, alpha);
      modelRef.current.scale.setScalar(next);
    }
  });

  return (
    <group position={[1.4, -0.1, 0]}>
      <StudioEnvironment accent={accent} intensity={1.4} />
      <pointLight position={[2, 3, 3]} intensity={18} color={accent} />

      <Float speed={1.4} rotationIntensity={0.05} floatIntensity={0.22}>
        <group ref={modelRef} {...bindInteractions}>
          <NormalizedModel
            url="/models/glass_vase.glb"
            targetSize={modelScale}
            wireframe={wireframe}
          />
        </group>
      </Float>

      {showCaustics && (
        <mesh
          geometry={causticGeo}
          position={[0, -1.75, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <shaderMaterial
            ref={causticMatRef}
            vertexShader={CAUSTIC_VERTEX}
            fragmentShader={CAUSTIC_FRAGMENT}
            uniforms={causticUniforms}
            transparent
            depthWrite={false}
          />
        </mesh>
      )}

      <Sparkles count={42} scale={[6, 5, 4]} size={1.8} speed={0.25} color={accent} />
    </group>
  );
};

export default PerfumeHeroScene;
