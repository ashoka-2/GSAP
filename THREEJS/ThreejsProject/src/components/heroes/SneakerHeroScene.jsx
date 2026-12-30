import { Float, Sparkles } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useControls } from "leva";
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useInteractive3D } from "../../hooks/useInteractive3D.js";
import { createTextTexture } from "../../utils/createTextTexture.js";

const KNOT_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uPulse;
  uniform float uHover;

  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float wave = sin(uv.x * 24.0 + uTime * 3.0) * (0.04 + uPulse * 0.14 + uHover * 0.05);
    pos += normal * wave;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewPos = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const KNOT_FRAGMENT = /* glsl */ `
  uniform vec3 uAccent;
  uniform vec3 uBaseColor;
  uniform float uHover;
  uniform float uTime;

  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying vec2 vUv;

  void main() {
    vec3 viewDir = normalize(vViewPos);
    float fresnel = pow(1.0 - max(dot(vNormal, viewDir), 0.0), 2.4);

    float weave = sin(vUv.x * 90.0) * sin(vUv.y * 28.0) * 0.5 + 0.5;
    vec3 carbon = mix(uBaseColor, uBaseColor * 1.6, weave * 0.45);
    vec3 col = mix(carbon, uAccent, clamp(fresnel * (0.85 + uHover * 0.5), 0.0, 1.0));

    col += uAccent * sin(vUv.x * 16.0 - uTime * 4.0) * 0.08;

    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const COLORWAYS = [
  { accent: "#3566ef", base: "#121620" },
  { accent: "#00d4ff", base: "#101b24" },
  { accent: "#e8e8e4", base: "#242426" },
];

/**
 * Real 3D Aerodynamic GLSL Carbon Torus-Knot Sculpture + Kinetic Marquee Band.
 */
const SneakerHeroScene = ({ scrollProgressRef, siteVariant = 0 }) => {
  const [wireframeMode, setWireframeMode] = useState(false);

  const {
    marqueeSpeed,
    knotScale,
    showMarquee,
  } = useControls("Vortex Lab 09 3D", {
    marqueeSpeed: { value: 0.55, min: -2, max: 2, step: 0.05, label: "Band Speed" },
    knotScale: { value: 1.0, min: 0.6, max: 1.5, step: 0.02, label: "Sculpture Scale" },
    showMarquee: { value: true, label: "Kinetic Band" },
  });

  const colorway = COLORWAYS[siteVariant % COLORWAYS.length];
  const knotRef = useRef();
  const knotMatRef = useRef();
  const marqueeRef = useRef();

  const { animRef, bindInteractions, triggerClick } = useInteractive3D({
    clickSpin: Math.PI * 0.65,
    onDoubleClickAction: () => {
      setWireframeMode((prev) => !prev);
    },
  });

  useEffect(() => {
    const onUiAction = () => {
      triggerClick();
    };
    window.addEventListener("hero-ui-action", onUiAction);
    return () => window.removeEventListener("hero-ui-action", onUiAction);
  }, [triggerClick]);

  const marqueeTex = useMemo(
    () =>
      createTextTexture({
        text: "VORTEX LAB 09 • ZERO DRAG CARBON • ",
        width: 2048,
        height: 256,
        fontSize: 108,
        textColor: "#f2f2f2",
        accentColor: colorway.accent,
        repeatX: 2,
      }),
    [colorway.accent]
  );

  useEffect(() => {
    return () => {
      marqueeTex.dispose();
    };
  }, [marqueeTex]);

  const knotGeo = useMemo(() => new THREE.TorusKnotGeometry(1.28, 0.34, 180, 28), []);
  const bandGeo = useMemo(
    () => new THREE.CylinderGeometry(2.75, 2.75, 0.55, 64, 1, true),
    []
  );
  const ringGeo = useMemo(() => new THREE.TorusGeometry(2.45, 0.03, 16, 72), []);

  useEffect(() => {
    return () => {
      knotGeo.dispose();
      bandGeo.dispose();
      ringGeo.dispose();
    };
  }, [knotGeo, bandGeo, ringGeo]);

  const [knotUniforms] = useState(() => ({
    uTime: { value: 0 },
    uPulse: { value: 0 },
    uHover: { value: 0 },
    uAccent: { value: new THREE.Color(colorway.accent) },
    uBaseColor: { value: new THREE.Color(colorway.base) },
  }));

  useFrame((state, delta) => {
    const inter = animRef.current;
    const t = state.clock.elapsedTime;
    const scrollP = scrollProgressRef ? scrollProgressRef.current : 0;
    const alpha = 1 - Math.exp(-7 * delta);

    if (knotMatRef.current) {
      knotMatRef.current.uniforms.uTime.value = t;
      knotMatRef.current.uniforms.uPulse.value = inter.clickPulse;
      knotMatRef.current.uniforms.uHover.value = inter.hover;
      knotMatRef.current.uniforms.uAccent.value.set(colorway.accent);
      knotMatRef.current.uniforms.uBaseColor.value.set(colorway.base);
    }

    if (marqueeRef.current) {
      marqueeRef.current.rotation.y +=
        delta * (marqueeSpeed + inter.hover * 0.4 + inter.clickPulse * 2.2);
    }

    if (knotRef.current) {
      knotRef.current.rotation.y = THREE.MathUtils.lerp(
        knotRef.current.rotation.y,
        t * 0.25 + scrollP * 3.0 + inter.pointerX * 0.35 * inter.hover + inter.spinY,
        alpha
      );
      knotRef.current.rotation.x = THREE.MathUtils.lerp(
        knotRef.current.rotation.x,
        t * 0.14 + scrollP * 1.2 - inter.pointerY * 0.2 * inter.hover,
        alpha
      );
      const targetScale =
        knotScale *
        (1 + inter.hover * 0.08 + inter.clickPulse * 0.14 + inter.doubleClickBurst * 0.25);
      const next = THREE.MathUtils.lerp(knotRef.current.scale.x, targetScale, alpha);
      knotRef.current.scale.setScalar(next);
    }
  });

  return (
    <group position={[1.95, 0, 0]}>
      <pointLight position={[2, 2.5, 3]} intensity={24} color={colorway.accent} />

      <Float speed={1.8} rotationIntensity={0.08} floatIntensity={0.25}>
        <mesh ref={knotRef} geometry={knotGeo} {...bindInteractions}>
          <shaderMaterial
            ref={knotMatRef}
            vertexShader={KNOT_VERTEX}
            fragmentShader={KNOT_FRAGMENT}
            uniforms={knotUniforms}
            wireframe={wireframeMode}
          />
        </mesh>
      </Float>

      {showMarquee && (
        <mesh
          ref={marqueeRef}
          geometry={bandGeo}
          position={[0, -1.5, 0]}
          rotation={[0.25, 0, 0.08]}
        >
          <meshBasicMaterial map={marqueeTex} transparent side={THREE.DoubleSide} />
        </mesh>
      )}

      <mesh geometry={ringGeo} position={[0, -2.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <meshBasicMaterial color={colorway.accent} transparent opacity={0.5} />
      </mesh>

      <Sparkles count={45} scale={[6, 6, 4]} size={2.2} speed={0.4} color={colorway.accent} />
    </group>
  );
};

export default SneakerHeroScene;
