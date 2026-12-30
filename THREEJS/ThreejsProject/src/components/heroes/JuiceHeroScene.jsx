import { Float, Sparkles } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useControls } from "leva";
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useInteractive3D } from "../../hooks/useInteractive3D.js";
import ShaderImagePlane from "../shared/ShaderImagePlane.jsx";

const LIQUID_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uWave;
  uniform float uHover;
  uniform float uPulse;

  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float ripple = sin(uv.x * 7.0 + uTime * 2.4) * cos(uv.y * 6.0 - uTime * 2.0);
    pos.z += ripple * (uWave + uHover * 0.14 + uPulse * 0.22);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const LIQUID_FRAGMENT = /* glsl */ `
  uniform sampler2D uTexture;
  uniform vec3 uTint;
  uniform float uTime;
  uniform float uHover;

  varying vec2 vUv;

  void main() {
    vec2 uv = vUv + vec2(sin(vUv.y * 10.0 + uTime * 2.5), cos(vUv.x * 10.0 - uTime * 2.0)) * 0.008 * uHover;
    vec4 tex = texture2D(uTexture, clamp(uv, 0.001, 0.999));
    vec3 col = mix(tex.rgb, tex.rgb * (0.85 + uTint * 0.4), 0.25);

    gl_FragColor = vec4(col, tex.a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const FLAVOR_COLORS = ["#ff6b2b", "#d6e239", "#e83e68"];

/**
 * Reusable Cold-Pressed Juice Hero 3D scene with liquid shader, floating droplets, and GSAP controls.
 */
const JuiceHeroScene = () => {
  const [flavorIdx, setFlavorIdx] = useState(0);

  const {
    dropletCount,
    orbitSpeed,
    waveStrength,
    glossiness,
    cardScale,
  } = useControls("Juice Elixir Hero", {
    dropletCount: { value: 18, min: 6, max: 32, step: 1, label: "Droplets" },
    orbitSpeed: { value: 0.45, min: -2, max: 2, step: 0.05, label: "Swirl Speed" },
    waveStrength: { value: 0.12, min: 0, max: 0.5, step: 0.02, label: "Liquid Wave" },
    glossiness: { value: 0.1, min: 0, max: 0.8, step: 0.02, label: "Droplet Rough" },
    cardScale: { value: 1, min: 0.6, max: 1.5, step: 0.02, label: "Hero Scale" },
  });

  const activeColor = FLAVOR_COLORS[flavorIdx % FLAVOR_COLORS.length];
  const dropletsRef = useRef();
  const cardGroupRef = useRef();

  const { animRef, bindInteractions, triggerClick } = useInteractive3D({
    clickSpin: Math.PI * 0.35,
  });

  useEffect(() => {
    const onUiAction = (event) => {
      const action = event.detail?.actionType || "";
      if (action.startsWith("variant:")) {
        const idx = Number(action.split(":")[1]);
        if (!Number.isNaN(idx)) setFlavorIdx(idx);
      }
      triggerClick();
    };
    window.addEventListener("hero-ui-action", onUiAction);
    return () => window.removeEventListener("hero-ui-action", onUiAction);
  }, [triggerClick]);

  const dropGeo = useMemo(() => new THREE.SphereGeometry(0.18, 24, 24), []);
  const sliceGeo = useMemo(() => new THREE.TorusGeometry(0.45, 0.06, 16, 32), []);

  useEffect(() => {
    return () => {
      dropGeo.dispose();
      sliceGeo.dispose();
    };
  }, [dropGeo, sliceGeo]);

  const droplets = useMemo(
    () =>
      Array.from({ length: dropletCount }, (_, i) => {
        const angle = (i / dropletCount) * Math.PI * 2;
        const r = 2.4 + (i % 3) * 0.55;
        return {
          key: i,
          position: [
            Math.cos(angle) * r,
            ((i % 5) - 2) * 0.85,
            Math.sin(angle) * r,
          ],
          scale: 0.55 + (i % 4) * 0.25,
          isSlice: i % 5 === 0,
        };
      }),
    [dropletCount]
  );

  useFrame((state, delta) => {
    const inter = animRef.current;
    const alpha = 1 - Math.exp(-7 * delta);

    if (dropletsRef.current) {
      dropletsRef.current.rotation.y += delta * (orbitSpeed + inter.clickPulse * 2.0);
      dropletsRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.6) * 0.12;
    }

    if (cardGroupRef.current) {
      const targetScale =
        cardScale * (1 + inter.hover * 0.06 + inter.clickPulse * 0.14 + inter.doubleClickBurst * 0.25);
      const next = THREE.MathUtils.lerp(cardGroupRef.current.scale.x, targetScale, alpha);
      cardGroupRef.current.scale.setScalar(next);
      cardGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        cardGroupRef.current.rotation.y,
        -0.18 + inter.pointerX * 0.22 * inter.hover + inter.spinY,
        alpha
      );
      cardGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        cardGroupRef.current.rotation.x,
        -inter.pointerY * 0.14 * inter.hover,
        alpha
      );
    }
  });

  const tintColor = useMemo(() => new THREE.Color(activeColor), [activeColor]);

  return (
    <group position={[1.85, 0, 0]}>
      <pointLight position={[2, 2.5, 3]} intensity={24} color={activeColor} />
      <pointLight position={[-2, -2, 2]} intensity={10} color="#58f29e" />

      <Float speed={2.1} rotationIntensity={0.08} floatIntensity={0.35}>
        <group ref={cardGroupRef} rotation={[0, -0.18, 0]}>
          <ShaderImagePlane
            url="/generated/hero-juice.jpg"
            vertexShader={LIQUID_VERTEX}
            fragmentShader={LIQUID_FRAGMENT}
            width={3.4}
            height={4.5}
            widthSegments={40}
            heightSegments={40}
            uniforms={{
              uWave: waveStrength,
              uHover: 0,
              uPulse: 0,
              uTint: tintColor,
            }}
            {...bindInteractions}
            onFrame={(mat) => {
              mat.uniforms.uHover.value = animRef.current.hover;
              mat.uniforms.uPulse.value = animRef.current.clickPulse;
              mat.uniforms.uTint.value.copy(tintColor);
            }}
          />
        </group>
      </Float>

      <group ref={dropletsRef}>
        {droplets.map((drop) => (
          <mesh
            key={drop.key}
            geometry={drop.isSlice ? sliceGeo : dropGeo}
            position={drop.position}
            scale={drop.scale}
          >
            <meshPhysicalMaterial
              color={activeColor}
              roughness={glossiness}
              metalness={0.05}
              clearcoat={1}
              clearcoatRoughness={0.08}
            />
          </mesh>
        ))}
      </group>

      <Sparkles
        count={52}
        scale={[6, 6, 4]}
        size={2.5}
        speed={0.45}
        color={activeColor}
      />
    </group>
  );
};

export default JuiceHeroScene;
