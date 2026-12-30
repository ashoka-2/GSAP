import { Float, RoundedBox, Sparkles } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import { useControls } from "leva";
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useInteractive3D } from "../../hooks/useInteractive3D.js";

const OLED_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const OLED_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uHover;
  uniform vec3 uAccent;
  varying vec2 vUv;

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float w1 = sin(p.x * 3.5 + uTime * 1.4 + cos(p.y * 2.5 - uTime));
    float w2 = cos(p.y * 4.2 - uTime * 1.1 + sin(p.x * 3.0 + uTime * 0.7));
    float ribbon = smoothstep(0.15, 0.95, (w1 + w2) * 0.25 + 0.5);

    vec3 deep = vec3(0.03, 0.05, 0.11);
    vec3 highlight = mix(uAccent, vec3(0.68, 0.84, 1.0), 0.35 + uHover * 0.25);
    vec3 col = mix(deep, highlight, ribbon * 0.85);

    float ring = smoothstep(0.03, 0.0, abs(length(p * vec2(0.7, 1.0)) - 0.38 - sin(uTime) * 0.03));
    col += highlight * ring * 0.65;

    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const CHASSIS_FINISHES = ["#a3abb9", "#2e5be3", "#1e2129"];

/**
 * Real 3D Explodable Titanium Smartphone with GLSL OLED Shader, Neural Silicon Core & Camera Array.
 */
const MobileHeroScene = ({ scrollProgressRef, siteVariant = 0 }) => {
  const {
    explodeManual,
    metalness,
    roughness,
    deviceScale,
  } = useControls("Aether X Hardware", {
    explodeManual: { value: 0, min: 0, max: 1.5, step: 0.02, label: "Explode Layers" },
    metalness: { value: 0.88, min: 0, max: 1, step: 0.02, label: "Titanium" },
    roughness: { value: 0.2, min: 0.05, max: 0.8, step: 0.02, label: "Finish Rough" },
    deviceScale: { value: 1.05, min: 0.6, max: 1.5, step: 0.02, label: "Scale" },
  });

  const chassisColor = CHASSIS_FINISHES[siteVariant % CHASSIS_FINISHES.length];
  const phoneRef = useRef();
  const frontGlassRef = useRef();
  const coreChipRef = useRef();
  const backShellRef = useRef();
  const oledMatRef = useRef();
  const explodeTweenRef = useRef({ value: 0, open: false });

  const { animRef, bindInteractions, triggerClick } = useInteractive3D({
    clickSpin: Math.PI * 0.35,
    onClickAction: () => {
      const next = !explodeTweenRef.current.open;
      explodeTweenRef.current.open = next;
      gsap.to(explodeTweenRef.current, {
        value: next ? 0.95 : 0,
        duration: 0.9,
        ease: "power3.inOut",
      });
    },
  });

  useEffect(() => {
    const onUiAction = () => {
      triggerClick();
    };
    window.addEventListener("hero-ui-action", onUiAction);
    return () => window.removeEventListener("hero-ui-action", onUiAction);
  }, [triggerClick]);

  const screenGeo = useMemo(() => new THREE.PlaneGeometry(2.26, 4.66), []);
  const lensGeo = useMemo(() => new THREE.CylinderGeometry(0.2, 0.2, 0.1, 24), []);
  const ringGeo = useMemo(() => new THREE.TorusGeometry(2.85, 0.014, 12, 72), []);

  useEffect(() => {
    return () => {
      screenGeo.dispose();
      lensGeo.dispose();
      ringGeo.dispose();
    };
  }, [screenGeo, lensGeo, ringGeo]);

  const [oledUniforms] = useState(() => ({
    uTime: { value: 0 },
    uHover: { value: 0 },
    uAccent: { value: new THREE.Color("#3566ef") },
  }));

  useFrame((state, delta) => {
    const inter = animRef.current;
    const t = state.clock.elapsedTime;
    const scrollP = scrollProgressRef ? scrollProgressRef.current : 0;
    const alpha = 1 - Math.exp(-7 * delta);

    if (oledMatRef.current) {
      oledMatRef.current.uniforms.uTime.value = t;
      oledMatRef.current.uniforms.uHover.value = inter.hover;
      oledMatRef.current.uniforms.uAccent.value.set(
        siteVariant === 0 ? "#8aabf8" : "#3566ef"
      );
    }

    const totalExplode =
      explodeManual + explodeTweenRef.current.value + scrollP * 1.15;

    if (frontGlassRef.current && coreChipRef.current && backShellRef.current) {
      frontGlassRef.current.position.z = THREE.MathUtils.lerp(
        frontGlassRef.current.position.z,
        0.13 + totalExplode * 0.75,
        alpha
      );
      coreChipRef.current.position.z = THREE.MathUtils.lerp(
        coreChipRef.current.position.z,
        0,
        alpha
      );
      backShellRef.current.position.z = THREE.MathUtils.lerp(
        backShellRef.current.position.z,
        -0.02 - totalExplode * 0.75,
        alpha
      );
    }

    if (phoneRef.current) {
      const targetScale =
        deviceScale *
        (1 + inter.hover * 0.06 + inter.clickPulse * 0.08 + inter.doubleClickBurst * 0.22);
      const next = THREE.MathUtils.lerp(phoneRef.current.scale.x, targetScale, alpha);
      phoneRef.current.scale.setScalar(next);

      phoneRef.current.rotation.y = THREE.MathUtils.lerp(
        phoneRef.current.rotation.y,
        -0.38 - scrollP * 1.4 + inter.pointerX * 0.3 * inter.hover + inter.spinY,
        alpha
      );
      phoneRef.current.rotation.x = THREE.MathUtils.lerp(
        phoneRef.current.rotation.x,
        0.08 + scrollP * 0.25 - inter.pointerY * 0.16 * inter.hover,
        alpha
      );
    }
  });

  return (
    <group position={[1.95, 0, 0]}>
      <pointLight position={[2.5, 3, 3.5]} intensity={24} color="#6d96ff" />
      <pointLight position={[-2.5, -2, 2]} intensity={10} color="#ffffff" />

      <Float speed={1.5} rotationIntensity={0.05} floatIntensity={0.22}>
        <group
          ref={phoneRef}
          rotation={[0.08, -0.38, 0]}
          scale={deviceScale}
          {...bindInteractions}
        >
          {/* Layer 1: Front OLED Glass */}
          <group ref={frontGlassRef} position={[0, 0, 0.13]}>
            <mesh geometry={screenGeo}>
              <shaderMaterial
                ref={oledMatRef}
                vertexShader={OLED_VERTEX}
                fragmentShader={OLED_FRAGMENT}
                uniforms={oledUniforms}
              />
            </mesh>
          </group>

          {/* Layer 2: Internal Neural Core Silicon */}
          <group ref={coreChipRef}>
            <RoundedBox args={[1.6, 2.2, 0.07]} radius={0.08} smoothness={4}>
              <meshStandardMaterial
                color="#17243d"
                emissive="#3566ef"
                emissiveIntensity={0.45}
                metalness={0.9}
                roughness={0.2}
              />
            </RoundedBox>
          </group>

          {/* Layer 3: Titanium Unibody + Camera Array */}
          <group ref={backShellRef}>
            <RoundedBox args={[2.46, 4.86, 0.22]} radius={0.22} smoothness={6}>
              <meshStandardMaterial
                color={chassisColor}
                metalness={metalness}
                roughness={roughness}
              />
            </RoundedBox>

            <group position={[-0.6, 1.6, -0.13]}>
              {[
                [0, 0.25],
                [0.45, 0],
                [0, -0.25],
              ].map(([cx, cy], idx) => (
                <mesh
                  key={idx}
                  geometry={lensGeo}
                  position={[cx, cy, 0]}
                  rotation={[Math.PI / 2, 0, 0]}
                >
                  <meshStandardMaterial
                    color="#0a0c12"
                    metalness={0.95}
                    roughness={0.1}
                  />
                </mesh>
              ))}
            </group>
          </group>
        </group>
      </Float>

      <mesh geometry={ringGeo} rotation={[Math.PI / 3, 0.35, 0]}>
        <meshBasicMaterial color="#3566ef" transparent opacity={0.32} />
      </mesh>

      <Sparkles count={40} scale={[6, 6, 4]} size={2} speed={0.35} color="#8aabf8" />
    </group>
  );
};

export default MobileHeroScene;
