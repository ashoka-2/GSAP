import { Float, Sparkles } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useControls } from "leva";
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useInteractive3D } from "../../hooks/useInteractive3D.js";
import NormalizedModel from "../shared/NormalizedModel.jsx";
import StudioEnvironment from "../shared/StudioEnvironment.jsx";

const AURA_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uHover;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    pos.z += sin(uv.x * 10.0 + uTime * 2.0) * cos(uv.y * 10.0 - uTime * 1.6) * (0.08 + uHover * 0.14);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const AURA_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  varying vec2 vUv;

  void main() {
    vec2 p = vUv - vec2(0.5);
    float r = length(p) * 2.0;
    float angle = atan(p.y, p.x);
    float ring = smoothstep(0.14, 0.0, abs(r - 0.62 - sin(angle * 4.0 + uTime * 2.2) * 0.07));
    float glow = smoothstep(0.95, 0.1, r) * 0.14;
    gl_FragColor = vec4(uColor, clamp(ring * 0.65 + glow, 0.0, 0.85));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const BLENDS = ["#ff6333", "#b8e036", "#ff3d74"];

/**
 * SOLARIS 3D Scene — Real Khronos WaterBottle GLB + GLSL Fluid Aura Ring + Clearcoat Drops.
 */
const JuiceHeroScene = ({ scrollProgressRef, siteVariant = 0 }) => {
  const { modelScale, wireframe, droplets } = useControls("SOLARIS Bottle GLB", {
    modelScale: { value: 4.1, min: 1.5, max: 6, step: 0.1, label: "Model Size" },
    droplets: { value: 12, min: 0, max: 24, step: 1, label: "Droplets" },
    wireframe: { value: false, label: "Wireframe" },
  });

  const accent = BLENDS[siteVariant % BLENDS.length];
  const bottleRef = useRef();
  const dropsRef = useRef();
  const auraMatRef = useRef();

  const { animRef, bindInteractions, triggerClick } = useInteractive3D({
    clickSpin: Math.PI * 0.55,
  });

  useEffect(() => {
    const onUiAction = () => triggerClick();
    window.addEventListener("hero-ui-action", onUiAction);
    return () => window.removeEventListener("hero-ui-action", onUiAction);
  }, [triggerClick]);

  const auraGeo = useMemo(() => new THREE.PlaneGeometry(5.6, 5.6, 36, 36), []);
  const dropGeo = useMemo(() => new THREE.SphereGeometry(0.14, 20, 20), []);

  useEffect(() => {
    return () => {
      auraGeo.dispose();
      dropGeo.dispose();
    };
  }, [auraGeo, dropGeo]);

  const dropNodes = useMemo(
    () =>
      Array.from({ length: droplets }, (_, i) => {
        const a = (i / Math.max(1, droplets)) * Math.PI * 2;
        const r = 1.7 + (i % 3) * 0.45;
        return {
          key: i,
          pos: [Math.cos(a) * r, ((i % 5) - 2) * 0.7, Math.sin(a) * r],
          scale: 0.5 + (i % 3) * 0.25,
        };
      }),
    [droplets]
  );

  const [auraUniforms] = useState(() => ({
    uTime: { value: 0 },
    uHover: { value: 0 },
    uColor: { value: new THREE.Color(accent) },
  }));

  useFrame((state, delta) => {
    const inter = animRef.current;
    const t = state.clock.elapsedTime;
    const scrollP = scrollProgressRef ? scrollProgressRef.current : 0;
    const alpha = 1 - Math.exp(-6 * delta);

    if (auraMatRef.current) {
      auraMatRef.current.uniforms.uTime.value = t;
      auraMatRef.current.uniforms.uHover.value = inter.hover;
      auraMatRef.current.uniforms.uColor.value.set(accent);
    }

    if (dropsRef.current) {
      dropsRef.current.rotation.y += delta * (0.45 + inter.clickPulse * 2.0);
    }

    if (bottleRef.current) {
      bottleRef.current.rotation.y = THREE.MathUtils.lerp(
        bottleRef.current.rotation.y,
        -0.3 + scrollP * Math.PI * 2.2 + inter.pointerX * 0.35 * inter.hover + inter.spinY,
        alpha
      );
      bottleRef.current.rotation.z = THREE.MathUtils.lerp(
        bottleRef.current.rotation.z,
        0.16 + scrollP * 0.25 - inter.pointerX * 0.14 * inter.hover,
        alpha
      );
      const targetScale =
        1 + inter.hover * 0.08 + inter.clickPulse * 0.12 + inter.doubleClickBurst * 0.25;
      const next = THREE.MathUtils.lerp(bottleRef.current.scale.x, targetScale, alpha);
      bottleRef.current.scale.setScalar(next);
    }
  });

  return (
    <group position={[1.45, 0, 0]}>
      <StudioEnvironment accent={accent} intensity={1.3} />
      <pointLight position={[2, 2.5, 3]} intensity={18} color={accent} />

      <mesh geometry={auraGeo} position={[0, 0, -1.4]}>
        <shaderMaterial
          ref={auraMatRef}
          vertexShader={AURA_VERTEX}
          fragmentShader={AURA_FRAGMENT}
          uniforms={auraUniforms}
          transparent
          depthWrite={false}
        />
      </mesh>

      <Float speed={1.9} rotationIntensity={0.07} floatIntensity={0.28}>
        <group ref={bottleRef} rotation={[0, -0.3, 0.16]} {...bindInteractions}>
          <NormalizedModel
            url="/models/bottle.glb"
            targetSize={modelScale}
            wireframe={wireframe}
          />
        </group>
      </Float>

      <group ref={dropsRef}>
        {dropNodes.map((d) => (
          <mesh key={d.key} geometry={dropGeo} position={d.pos} scale={d.scale}>
            <meshPhysicalMaterial color={accent} roughness={0.08} clearcoat={1} />
          </mesh>
        ))}
      </group>

      <Sparkles count={40} scale={[6, 5, 4]} size={2} speed={0.4} color={accent} />
    </group>
  );
};

export default JuiceHeroScene;
