import { Float, Sparkles } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import { useControls } from "leva";
import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useInteractive3D } from "../../hooks/useInteractive3D.js";

const CREMA_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uSwirl;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float r = length(uv - vec2(0.5));
    pos.z += sin(r * 18.0 - uTime * (2.2 + uSwirl * 3.0)) * 0.025 * (1.0 + uSwirl);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const CREMA_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uSwirl;
  uniform vec3 uCremaColor;
  uniform vec3 uRoastColor;
  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - vec2(0.5)) * 2.0;
    float r = length(p);
    float theta = atan(p.y, p.x) + r * (3.5 + uSwirl * 3.0) - uTime * (0.7 + uSwirl * 1.4);

    float rosette = sin(theta * 5.0) * 0.5 + 0.5;
    float foam = smoothstep(0.15, 0.85, rosette * (1.0 - r * 0.35));
    float heart = smoothstep(0.38, 0.12, abs(r - 0.32 + sin(theta * 2.0) * 0.06));

    vec3 col = mix(uRoastColor, uCremaColor, clamp(foam * 0.72 + heart * 0.55, 0.0, 1.0));
    col *= 1.0 - smoothstep(0.85, 1.0, r) * 0.35;

    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/**
 * Real 3D Procedural Espresso Cup (LatheGeometry) + GLSL Crema Swirl + Sculpted Coffee Beans.
 */
const CoffeeHeroScene = ({ scrollProgressRef, siteVariant = 0 }) => {
  const {
    beanCount,
    swirlSpeed,
    ceramicColor,
    cremaTint,
    steamIntensity,
  } = useControls("Coffee 3D Vessel", {
    beanCount: { value: 16, min: 4, max: 30, step: 1, label: "Coffee Beans" },
    swirlSpeed: { value: 0.45, min: 0, max: 2, step: 0.05, label: "Crema Swirl" },
    ceramicColor: { value: "#ebe3d5", label: "Porcelain" },
    cremaTint: { value: "#d89a5b", label: "Crema Foam" },
    steamIntensity: { value: 0.28, min: 0, max: 0.8, step: 0.02, label: "Vapor Opacity" },
  });

  const vesselRef = useRef();
  const beansRef = useRef();
  const steamRef = useRef();
  const cremaMatRef = useRef();

  const { animRef, bindInteractions, triggerClick } = useInteractive3D({
    clickSpin: Math.PI * 0.6,
  });

  useEffect(() => {
    const onUiAction = () => {
      triggerClick();
      if (vesselRef.current) {
        gsap.fromTo(
          vesselRef.current.position,
          { y: 0.35 },
          { y: 0, duration: 0.75, ease: "elastic.out(1, 0.5)" }
        );
      }
    };
    window.addEventListener("hero-ui-action", onUiAction);
    return () => window.removeEventListener("hero-ui-action", onUiAction);
  }, [triggerClick]);

  const cupGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.75, 0.0),
      new THREE.Vector2(1.05, 0.4),
      new THREE.Vector2(1.22, 1.35),
      new THREE.Vector2(1.28, 1.55),
      new THREE.Vector2(1.18, 1.55),
      new THREE.Vector2(1.1, 1.3),
      new THREE.Vector2(0.88, 0.35),
      new THREE.Vector2(0.0, 0.22),
    ];
    return new THREE.LatheGeometry(pts, 48);
  }, []);

  const saucerGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, -0.08),
      new THREE.Vector2(1.0, -0.06),
      new THREE.Vector2(1.65, 0.08),
      new THREE.Vector2(1.75, 0.14),
      new THREE.Vector2(1.68, 0.16),
      new THREE.Vector2(0.95, 0.0),
      new THREE.Vector2(0.0, 0.0),
    ];
    return new THREE.LatheGeometry(pts, 48);
  }, []);

  const handleGeo = useMemo(
    () => new THREE.TorusGeometry(0.42, 0.09, 16, 32, Math.PI * 1.15),
    []
  );
  const cremaGeo = useMemo(() => new THREE.CircleGeometry(1.13, 48), []);
  const beanGeo = useMemo(() => new THREE.SphereGeometry(0.16, 18, 16), []);
  const steamGeo = useMemo(() => new THREE.TorusGeometry(0.85, 0.018, 12, 48), []);

  useEffect(() => {
    return () => {
      cupGeo.dispose();
      saucerGeo.dispose();
      handleGeo.dispose();
      cremaGeo.dispose();
      beanGeo.dispose();
      steamGeo.dispose();
    };
  }, [cupGeo, saucerGeo, handleGeo, cremaGeo, beanGeo, steamGeo]);

  const beans = useMemo(
    () =>
      Array.from({ length: beanCount }, (_, i) => {
        const angle = (i / beanCount) * Math.PI * 2;
        const r = 2.3 + (i % 3) * 0.5;
        return {
          key: i,
          pos: [Math.cos(angle) * r, ((i % 5) - 2) * 0.55, Math.sin(angle) * r],
          rot: [i * 0.6, i * 0.9, i * 0.4],
        };
      }),
    [beanCount]
  );

  const variantRoasts = useMemo(
    () => ["#361d0f", "#4b6b3c", "#24130b"],
    []
  );

  const cremaUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSwirl: { value: swirlSpeed },
      uCremaColor: { value: new THREE.Color(cremaTint) },
      uRoastColor: { value: new THREE.Color(variantRoasts[0]) },
    }),
    []
  );

  useFrame((state, delta) => {
    const inter = animRef.current;
    const t = state.clock.elapsedTime;
    const scrollP = scrollProgressRef ? scrollProgressRef.current : 0;
    const alpha = 1 - Math.exp(-7 * delta);

    if (cremaMatRef.current) {
      cremaMatRef.current.uniforms.uTime.value = t;
      cremaMatRef.current.uniforms.uSwirl.value =
        swirlSpeed + inter.hover * 0.9 + inter.clickPulse * 2.0;
      cremaMatRef.current.uniforms.uCremaColor.value.set(
        siteVariant === 1 ? "#a7c979" : cremaTint
      );
      cremaMatRef.current.uniforms.uRoastColor.value.set(
        variantRoasts[siteVariant % variantRoasts.length]
      );
    }

    if (vesselRef.current) {
      const targetRotX = 0.52 + scrollP * 0.55 - inter.pointerY * 0.2 * inter.hover;
      const targetRotY =
        -0.45 + scrollP * 2.2 + inter.pointerX * 0.35 * inter.hover + inter.spinY;
      vesselRef.current.rotation.x = THREE.MathUtils.lerp(
        vesselRef.current.rotation.x,
        targetRotX,
        alpha
      );
      vesselRef.current.rotation.y = THREE.MathUtils.lerp(
        vesselRef.current.rotation.y,
        targetRotY,
        alpha
      );
      const targetScale =
        1.15 * (1 + inter.hover * 0.08 + inter.clickPulse * 0.1 + inter.doubleClickBurst * 0.25);
      const next = THREE.MathUtils.lerp(vesselRef.current.scale.x, targetScale, alpha);
      vesselRef.current.scale.setScalar(next);
    }

    if (beansRef.current) {
      beansRef.current.rotation.y +=
        delta * (0.35 + inter.hover * 0.4 + inter.clickPulse * 2.2);
      beansRef.current.scale.setScalar(1 + inter.doubleClickBurst * 0.7);
    }

    if (steamRef.current) {
      steamRef.current.children.forEach((ring, idx) => {
        const cycle = (t * 0.28 + idx * 0.33) % 1;
        ring.position.y = 0.7 + cycle * 2.6;
        ring.scale.setScalar(0.65 + cycle * 0.9);
      });
    }
  });

  return (
    <group position={[1.95, -0.3, 0]}>
      <pointLight position={[2.5, 4, 3]} intensity={26} color="#f5b873" />
      <pointLight position={[-3, 1, 2]} intensity={10} color="#ffffff" />

      <Float speed={1.6} rotationIntensity={0.06} floatIntensity={0.22}>
        <group
          ref={vesselRef}
          rotation={[0.52, -0.45, 0]}
          scale={1.15}
          {...bindInteractions}
        >
          <mesh geometry={saucerGeo} position={[0, -0.02, 0]}>
            <meshStandardMaterial
              color={ceramicColor}
              roughness={0.22}
              metalness={0.08}
            />
          </mesh>

          <mesh geometry={cupGeo}>
            <meshStandardMaterial
              color={ceramicColor}
              roughness={0.18}
              metalness={0.08}
            />
          </mesh>

          <mesh
            geometry={handleGeo}
            position={[1.18, 0.85, 0]}
            rotation={[0, 0, -Math.PI * 0.56]}
          >
            <meshStandardMaterial color={ceramicColor} roughness={0.2} />
          </mesh>

          {/* Animated GLSL Latte Crema Swirl */}
          <mesh
            geometry={cremaGeo}
            position={[0, 1.32, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <shaderMaterial
              ref={cremaMatRef}
              vertexShader={CREMA_VERTEX}
              fragmentShader={CREMA_FRAGMENT}
              uniforms={cremaUniforms}
            />
          </mesh>
        </group>
      </Float>

      <group ref={beansRef} position={[0, 0.5, 0]}>
        {beans.map((b) => (
          <mesh
            key={b.key}
            geometry={beanGeo}
            position={b.pos}
            rotation={b.rot}
            scale={[1.35, 0.82, 0.92]}
          >
            <meshStandardMaterial color="#361e11" roughness={0.35} metalness={0.15} />
          </mesh>
        ))}
      </group>

      <group ref={steamRef}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} geometry={steamGeo} rotation={[Math.PI / 2, 0, 0]}>
            <meshBasicMaterial
              color="#f3dcc2"
              transparent
              opacity={steamIntensity}
            />
          </mesh>
        ))}
      </group>

      <Sparkles count={42} scale={[6, 5, 4]} size={2} speed={0.3} color="#e5a96d" />
    </group>
  );
};

export default CoffeeHeroScene;
