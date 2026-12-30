import { Float, Sparkles } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useControls } from "leva";
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useInteractive3D } from "../../hooks/useInteractive3D.js";
import NormalizedModel from "../shared/NormalizedModel.jsx";
import StudioEnvironment from "../shared/StudioEnvironment.jsx";

const HUD_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const HUD_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uHover;
  varying vec2 vUv;

  void main() {
    vec2 p = vUv - vec2(0.5);
    float r = length(p) * 2.0;
    float a = atan(p.y, p.x);

    float ring1 = smoothstep(0.014, 0.0, abs(r - 0.86));
    float ticks = step(0.92, sin(a * 60.0)) * smoothstep(0.04, 0.0, abs(r - 0.82));
    float sweep = smoothstep(0.025, 0.0, abs(r - 0.68)) * (0.4 + 0.6 * sin(a * 2.0 - uTime * 2.0));

    float alpha = (ring1 * 0.45 + ticks * 0.7 + sweep * 0.4) * (0.6 + uHover * 0.4);
    gl_FragColor = vec4(uColor, clamp(alpha, 0.0, 0.9));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const ACCENTS = ["#3566ef", "#93a5be", "#38bdf8"];

/**
 * CHRONO // AETHER — Real Khronos ChronographWatch GLB + GLSL Holographic Telemetry Dial.
 */
const MobileHeroScene = ({ scrollProgressRef, siteVariant = 0 }) => {
  const { modelScale, wireframe, showDial } = useControls("Chrono Watch GLB", {
    modelScale: { value: 3.9, min: 1.5, max: 6, step: 0.1, label: "Model Size" },
    showDial: { value: true, label: "Telemetry Dial" },
    wireframe: { value: false, label: "Wireframe" },
  });

  const accent = ACCENTS[siteVariant % ACCENTS.length];
  const watchRef = useRef();
  const dialMatRef = useRef();

  const { animRef, bindInteractions, triggerClick } = useInteractive3D({
    clickSpin: Math.PI * 0.5,
  });

  useEffect(() => {
    const onUiAction = () => triggerClick();
    window.addEventListener("hero-ui-action", onUiAction);
    return () => window.removeEventListener("hero-ui-action", onUiAction);
  }, [triggerClick]);

  const dialGeo = useMemo(() => new THREE.PlaneGeometry(5.8, 5.8), []);
  useEffect(() => () => dialGeo.dispose(), [dialGeo]);

  const [dialUniforms] = useState(() => ({
    uTime: { value: 0 },
    uHover: { value: 0 },
    uColor: { value: new THREE.Color(accent) },
  }));

  useFrame((state, delta) => {
    const inter = animRef.current;
    const t = state.clock.elapsedTime;
    const scrollP = scrollProgressRef ? scrollProgressRef.current : 0;
    const alpha = 1 - Math.exp(-6 * delta);

    if (dialMatRef.current) {
      dialMatRef.current.uniforms.uTime.value = t;
      dialMatRef.current.uniforms.uHover.value = inter.hover;
      dialMatRef.current.uniforms.uColor.value.set(accent);
    }

    if (watchRef.current) {
      watchRef.current.rotation.y = THREE.MathUtils.lerp(
        watchRef.current.rotation.y,
        -0.35 + scrollP * Math.PI * 2.0 + inter.pointerX * 0.4 * inter.hover + inter.spinY,
        alpha
      );
      watchRef.current.rotation.x = THREE.MathUtils.lerp(
        watchRef.current.rotation.x,
        0.24 + scrollP * 0.4 - inter.pointerY * 0.25 * inter.hover,
        alpha
      );
      const targetScale =
        1 + inter.hover * 0.08 + inter.clickPulse * 0.12 + inter.doubleClickBurst * 0.25;
      const next = THREE.MathUtils.lerp(watchRef.current.scale.x, targetScale, alpha);
      watchRef.current.scale.setScalar(next);
    }
  });

  return (
    <group position={[1.4, 0, 0]}>
      <StudioEnvironment accent={accent} intensity={1.45} />
      <pointLight position={[2.5, 3, 3.5]} intensity={18} color={accent} />

      {showDial && (
        <mesh geometry={dialGeo} position={[0, 0, -1.2]}>
          <shaderMaterial
            ref={dialMatRef}
            vertexShader={HUD_VERTEX}
            fragmentShader={HUD_FRAGMENT}
            uniforms={dialUniforms}
            transparent
            depthWrite={false}
          />
        </mesh>
      )}

      <Float speed={1.5} rotationIntensity={0.05} floatIntensity={0.22}>
        <group ref={watchRef} rotation={[0.24, -0.35, 0]} {...bindInteractions}>
          <NormalizedModel
            url="/models/watch.glb"
            targetSize={modelScale}
            wireframe={wireframe}
          />
        </group>
      </Float>

      <Sparkles count={36} scale={[6, 5, 4]} size={1.8} speed={0.3} color={accent} />
    </group>
  );
};

export default MobileHeroScene;
