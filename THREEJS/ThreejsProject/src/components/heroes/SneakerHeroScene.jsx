import { Float, Sparkles } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import { useControls } from "leva";
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useInteractive3D } from "../../hooks/useInteractive3D.js";
import NormalizedModel from "../shared/NormalizedModel.jsx";
import StudioEnvironment from "../shared/StudioEnvironment.jsx";

const WIND_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uHover;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    pos.z += sin(uv.x * 14.0 - uTime * 3.5) * (0.06 + uHover * 0.12);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const WIND_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  varying vec2 vUv;

  void main() {
    float line = smoothstep(0.06, 0.0, abs(fract(vUv.y * 8.0 + sin(vUv.x * 6.0 - uTime * 2.5) * 0.25) - 0.5));
    float fade = smoothstep(0.0, 0.3, vUv.x) * smoothstep(1.0, 0.7, vUv.x)
      * smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.75, vUv.y);
    gl_FragColor = vec4(uColor, line * fade * 0.48);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const COLORWAYS = ["#3566ef", "#00d4ff", "#e8e8e4"];

/**
 * VORTEX 09 3D Scene — Real Khronos MaterialsVariantsShoe GLB + GLSL Wind Tunnel Shader.
 */
const SneakerHeroScene = ({ scrollProgressRef, siteVariant = 0 }) => {
  const [wireframeMode, setWireframeMode] = useState(false);

  const { modelScale, showWind } = useControls("VORTEX Shoe GLB", {
    modelScale: { value: 4.1, min: 1.5, max: 6, step: 0.1, label: "Shoe Size" },
    showWind: { value: true, label: "Aero Tunnel" },
  });

  const accent = COLORWAYS[siteVariant % COLORWAYS.length];
  const shoeRef = useRef();
  const windMatRef = useRef();

  const { animRef, bindInteractions, triggerClick } = useInteractive3D({
    clickSpin: Math.PI * 0.65,
    onClickAction: () => {
      if (shoeRef.current) {
        gsap.fromTo(
          shoeRef.current.position,
          { y: 0.45 },
          { y: 0, duration: 0.75, ease: "bounce.out" }
        );
      }
    },
    onDoubleClickAction: () => {
      setWireframeMode((prev) => !prev);
    },
  });

  useEffect(() => {
    const onUiAction = () => triggerClick();
    window.addEventListener("hero-ui-action", onUiAction);
    return () => window.removeEventListener("hero-ui-action", onUiAction);
  }, [triggerClick]);

  const windGeo = useMemo(() => new THREE.PlaneGeometry(7, 4.5, 48, 24), []);
  useEffect(() => () => windGeo.dispose(), [windGeo]);

  const [windUniforms] = useState(() => ({
    uTime: { value: 0 },
    uHover: { value: 0 },
    uColor: { value: new THREE.Color(accent) },
  }));

  useFrame((state, delta) => {
    const inter = animRef.current;
    const t = state.clock.elapsedTime;
    const scrollP = scrollProgressRef ? scrollProgressRef.current : 0;
    const alpha = 1 - Math.exp(-6 * delta);

    if (windMatRef.current) {
      windMatRef.current.uniforms.uTime.value = t;
      windMatRef.current.uniforms.uHover.value = inter.hover;
      windMatRef.current.uniforms.uColor.value.set(accent);
    }

    if (shoeRef.current) {
      shoeRef.current.rotation.y = THREE.MathUtils.lerp(
        shoeRef.current.rotation.y,
        -0.55 + scrollP * Math.PI * 2.2 + inter.pointerX * 0.4 * inter.hover + inter.spinY,
        alpha
      );
      shoeRef.current.rotation.x = THREE.MathUtils.lerp(
        shoeRef.current.rotation.x,
        0.15 + scrollP * 0.3 - inter.pointerY * 0.2 * inter.hover,
        alpha
      );
      const targetScale =
        1 + inter.hover * 0.08 + inter.clickPulse * 0.14 + inter.doubleClickBurst * 0.24;
      const next = THREE.MathUtils.lerp(shoeRef.current.scale.x, targetScale, alpha);
      shoeRef.current.scale.setScalar(next);
    }
  });

  return (
    <group position={[1.35, -0.1, 0]}>
      <StudioEnvironment accent={accent} intensity={1.4} />
      <pointLight position={[2, 2.5, 3]} intensity={18} color={accent} />

      {showWind && (
        <mesh geometry={windGeo} position={[0, 0, -1.5]}>
          <shaderMaterial
            ref={windMatRef}
            vertexShader={WIND_VERTEX}
            fragmentShader={WIND_FRAGMENT}
            uniforms={windUniforms}
            transparent
            depthWrite={false}
          />
        </mesh>
      )}

      <Float speed={1.8} rotationIntensity={0.07} floatIntensity={0.25}>
        <group ref={shoeRef} rotation={[0.15, -0.55, 0]} {...bindInteractions}>
          <NormalizedModel
            url="/models/sneaker.glb"
            targetSize={modelScale}
            wireframe={wireframeMode}
          />
        </group>
      </Float>

      <Sparkles count={36} scale={[6, 5, 4]} size={2} speed={0.35} color={accent} />
    </group>
  );
};

export default SneakerHeroScene;
