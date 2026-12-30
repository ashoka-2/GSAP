import { Float, Sparkles } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import { useControls } from "leva";
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useInteractive3D } from "../../hooks/useInteractive3D.js";

const WAVE_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uFreq;
  uniform float uAmp;
  uniform float uShock;

  varying float vDisp;
  varying vec3 vNormal;

  void main() {
    vNormal = normalize(normalMatrix * normal);
    float harmonic = sin(position.x * uFreq + uTime * 3.0)
      * cos(position.y * uFreq - uTime * 2.5)
      * sin(position.z * uFreq + uTime * 2.0);
    float disp = harmonic * (uAmp + uShock * 0.4);
    vDisp = disp;
    vec3 displaced = position + normal * disp;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`;

const WAVE_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  varying float vDisp;
  varying vec3 vNormal;

  void main() {
    float crest = smoothstep(-0.12, 0.22, vDisp);
    vec3 col = mix(vec3(0.06, 0.1, 0.18), uColor, crest * 0.85 + 0.2);
    gl_FragColor = vec4(col, 0.82);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const EQ_PRESETS = [
  { color: "#38bdf8", freq: 3.5, speed: 1.3 },
  { color: "#3566ef", freq: 5.5, speed: 1.9 },
  { color: "#818cf8", freq: 2.4, speed: 2.6 },
];

/**
 * Real 3D Procedural Studio Headphones + GLSL Harmonic Sound-Field Sphere + Wave Rings.
 */
const AudioHeroScene = ({ scrollProgressRef, siteVariant = 0 }) => {
  const {
    waveCount,
    bassBoost,
    rigScale,
  } = useControls("Sonic Monolith 3D", {
    waveCount: { value: 4, min: 2, max: 8, step: 1, label: "Wave Rings" },
    bassBoost: { value: 0.18, min: 0.04, max: 0.5, step: 0.02, label: "Harmonic Amp" },
    rigScale: { value: 1.05, min: 0.6, max: 1.5, step: 0.02, label: "Rig Scale" },
  });

  const preset = EQ_PRESETS[siteVariant % EQ_PRESETS.length];
  const rigRef = useRef();
  const sphereMatRef = useRef();
  const wavesRef = useRef();
  const shockRef = useRef({ value: 0 });

  const { animRef, bindInteractions, triggerClick } = useInteractive3D({
    clickSpin: Math.PI * 0.45,
    onClickAction: () => {
      gsap.fromTo(
        shockRef.current,
        { value: 1.2 },
        { value: 0, duration: 0.9, ease: "elastic.out(1, 0.5)" }
      );
    },
  });

  useEffect(() => {
    const onUiAction = () => {
      triggerClick();
    };
    window.addEventListener("hero-ui-action", onUiAction);
    return () => window.removeEventListener("hero-ui-action", onUiAction);
  }, [triggerClick]);

  const headbandGeo = useMemo(
    () => new THREE.TorusGeometry(1.55, 0.13, 20, 64, Math.PI * 1.08),
    []
  );
  const cupGeo = useMemo(() => new THREE.CylinderGeometry(0.68, 0.68, 0.42, 36), []);
  const padGeo = useMemo(() => new THREE.TorusGeometry(0.56, 0.18, 16, 40), []);
  const coreGeo = useMemo(() => new THREE.IcosahedronGeometry(0.88, 16), []);
  const waveGeo = useMemo(() => new THREE.TorusGeometry(1.9, 0.018, 12, 72), []);

  useEffect(() => {
    return () => {
      headbandGeo.dispose();
      cupGeo.dispose();
      padGeo.dispose();
      coreGeo.dispose();
      waveGeo.dispose();
    };
  }, [headbandGeo, cupGeo, padGeo, coreGeo, waveGeo]);

  const [sphereUniforms] = useState(() => ({
    uTime: { value: 0 },
    uFreq: { value: preset.freq },
    uAmp: { value: bassBoost },
    uShock: { value: 0 },
    uColor: { value: new THREE.Color(preset.color) },
  }));

  useFrame((state, delta) => {
    const inter = animRef.current;
    const t = state.clock.elapsedTime;
    const scrollP = scrollProgressRef ? scrollProgressRef.current : 0;
    const alpha = 1 - Math.exp(-7 * delta);

    if (sphereMatRef.current) {
      sphereMatRef.current.uniforms.uTime.value = t;
      sphereMatRef.current.uniforms.uFreq.value = preset.freq;
      sphereMatRef.current.uniforms.uAmp.value = bassBoost + inter.hover * 0.1;
      sphereMatRef.current.uniforms.uShock.value = shockRef.current.value;
      sphereMatRef.current.uniforms.uColor.value.set(preset.color);
    }

    if (wavesRef.current) {
      const speed = preset.speed * 0.35;
      wavesRef.current.children.forEach((ring, idx) => {
        const phase = (t * speed + idx / waveCount) % 1;
        ring.scale.setScalar(0.8 + phase * (1.4 + shockRef.current.value * 0.6));
        ring.position.z = -0.3 - phase * 1.2;
        if (ring.material) {
          ring.material.opacity = (1 - phase) * (0.5 + inter.hover * 0.25);
        }
      });
    }

    if (rigRef.current) {
      const targetScale =
        rigScale *
        (1 + inter.hover * 0.07 + inter.clickPulse * 0.1 + inter.doubleClickBurst * 0.24);
      const next = THREE.MathUtils.lerp(rigRef.current.scale.x, targetScale, alpha);
      rigRef.current.scale.setScalar(next);

      rigRef.current.rotation.y = THREE.MathUtils.lerp(
        rigRef.current.rotation.y,
        -0.32 + scrollP * 2.4 + inter.pointerX * 0.35 * inter.hover + inter.spinY,
        alpha
      );
      rigRef.current.rotation.x = THREE.MathUtils.lerp(
        rigRef.current.rotation.x,
        0.1 - inter.pointerY * 0.18 * inter.hover,
        alpha
      );
    }
  });

  const waveIndices = useMemo(
    () => Array.from({ length: waveCount }, (_, i) => i),
    [waveCount]
  );

  return (
    <group position={[1.95, 0, 0]}>
      <pointLight position={[2.5, 2.5, 3]} intensity={24} color={preset.color} />
      <pointLight position={[-2.5, -2, 2]} intensity={10} color="#ffffff" />

      <Float speed={1.7} rotationIntensity={0.07} floatIntensity={0.25}>
        <group
          ref={rigRef}
          rotation={[0.1, -0.32, 0]}
          scale={rigScale}
          {...bindInteractions}
        >
          {/* Titanium Headband */}
          <mesh
            geometry={headbandGeo}
            position={[0, 0.35, 0]}
            rotation={[0, 0, -Math.PI * 0.04]}
          >
            <meshStandardMaterial color="#8c95a6" metalness={0.85} roughness={0.22} />
          </mesh>

          {/* Left Earcup & Cushion */}
          <group position={[-1.52, -0.22, 0]} rotation={[0, 0, Math.PI / 2]}>
            <mesh geometry={cupGeo}>
              <meshStandardMaterial color="#252c38" metalness={0.8} roughness={0.28} />
            </mesh>
            <mesh geometry={padGeo} position={[0, -0.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <meshStandardMaterial color="#11151d" roughness={0.65} />
            </mesh>
          </group>

          {/* Right Earcup & Cushion */}
          <group position={[1.52, -0.22, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <mesh geometry={cupGeo}>
              <meshStandardMaterial color="#252c38" metalness={0.8} roughness={0.28} />
            </mesh>
            <mesh geometry={padGeo} position={[0, -0.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <meshStandardMaterial color="#11151d" roughness={0.65} />
            </mesh>
          </group>

          {/* Central Harmonic GLSL Sound-Field Sphere */}
          <mesh geometry={coreGeo} position={[0, -0.1, 0]}>
            <shaderMaterial
              ref={sphereMatRef}
              vertexShader={WAVE_VERTEX}
              fragmentShader={WAVE_FRAGMENT}
              uniforms={sphereUniforms}
              transparent
              wireframe
            />
          </mesh>
        </group>
      </Float>

      <group ref={wavesRef}>
        {waveIndices.map((idx) => (
          <mesh key={idx} geometry={waveGeo}>
            <meshBasicMaterial color={preset.color} transparent opacity={0.45} />
          </mesh>
        ))}
      </group>

      <Sparkles count={45} scale={[6, 6, 4]} size={2.2} speed={0.4} color={preset.color} />
    </group>
  );
};

export default AudioHeroScene;
