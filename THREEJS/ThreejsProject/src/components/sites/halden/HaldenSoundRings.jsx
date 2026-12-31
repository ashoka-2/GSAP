import { useFrame } from "@react-three/fiber";
import React, { useMemo, useRef } from "react";
import * as THREE from "three";

const RING_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const RING_FRAG = `
  uniform float uTime;
  uniform float uEnergy;
  uniform vec2 uPointer;
  uniform vec3 uColor;
  varying vec2 vUv;

  void main() {
    vec2 centered = (vUv - 0.5) * 2.0;
    centered += uPointer * 0.08 * (1.0 - length(centered));
    float dist = length(centered);

    if (dist > 1.0 || dist < 0.22) discard;

    float phase = dist * 24.0 - uTime * (2.6 + uEnergy * 2.4);
    float ringLine = smoothstep(0.86, 0.99, sin(phase));
    float envelope = smoothstep(0.22, 0.35, dist) * (1.0 - smoothstep(0.65, 1.0, dist));

    float alpha = ringLine * envelope * (0.28 + uEnergy * 0.62);
    if (alpha < 0.01) discard;

    gl_FragColor = vec4(uColor, alpha);
  }
`;

/**
 * Vector-sharp GLSL acoustic wavefront rings flanking both transducers, reacting to cursor tilt & speed.
 */
const HaldenSoundRings = ({ scrollStateRef, pointerRef, isMobile = false }) => {
  const groupRef = useRef(null);
  const leftMatRef = useRef(null);
  const rightMatRef = useRef(null);
  const smoothPtr = useRef({ x: 0, y: 0, prevX: 0, energy: 0.25 });

  const makeUniforms = () => ({
    uTime: { value: 0 },
    uEnergy: { value: 0.25 },
    uPointer: { value: new THREE.Vector2(0, 0) },
    uColor: { value: new THREE.Color("#2743FF") },
  });

  const leftUniforms = useMemo(() => makeUniforms(), []);
  const rightUniforms = useMemo(() => makeUniforms(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = scrollStateRef ? scrollStateRef.current.progress : 0;
    const ptrX = pointerRef ? pointerRef.current.x : 0;
    const ptrY = pointerRef ? pointerRef.current.y : 0;

    const vel = Math.abs(ptrX - smoothPtr.current.prevX) / Math.max(dt, 0.008);
    smoothPtr.current.prevX = ptrX;
    smoothPtr.current.x = THREE.MathUtils.damp(smoothPtr.current.x, ptrX, 7, dt);
    smoothPtr.current.y = THREE.MathUtils.damp(smoothPtr.current.y, ptrY, 7, dt);

    const scrollBoost =
      THREE.MathUtils.smoothstep(p, 0.14, 0.5) * (1 - THREE.MathUtils.smoothstep(p, 0.8, 1.0));
    const targetEnergy = THREE.MathUtils.clamp(
      0.28 + scrollBoost * 0.55 + Math.min(vel * 0.06, 0.35),
      0.2,
      1.0
    );
    smoothPtr.current.energy = THREE.MathUtils.damp(smoothPtr.current.energy, targetEnergy, 5, dt);

    for (const ref of [leftMatRef, rightMatRef]) {
      if (!ref.current) continue;
      ref.current.uniforms.uTime.value = state.clock.elapsedTime;
      ref.current.uniforms.uEnergy.value = smoothPtr.current.energy;
      ref.current.uniforms.uPointer.value.set(smoothPtr.current.x, smoothPtr.current.y);
    }

    if (groupRef.current) {
      const explode =
        THREE.MathUtils.smoothstep(p, 0.14, 0.46) * (1 - THREE.MathUtils.smoothstep(p, 0.58, 0.86));
      groupRef.current.position.x = THREE.MathUtils.damp(
        groupRef.current.position.x,
        isMobile ? 0 : 0.72 * (1 - explode * 0.72),
        7,
        dt
      );
      groupRef.current.position.y = THREE.MathUtils.damp(
        groupRef.current.position.y,
        isMobile ? 0.36 : -0.1,
        7,
        dt
      );
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        -0.35 +
          THREE.MathUtils.smoothstep(p, 0.1, 0.52) * 0.88 -
          THREE.MathUtils.smoothstep(p, 0.58, 1.0) * 0.65 +
          ptrX * 0.28,
        6,
        dt
      );
      groupRef.current.rotation.x = THREE.MathUtils.damp(
        groupRef.current.rotation.x,
        0.08 + explode * 0.12 - ptrY * 0.14,
        6,
        dt
      );
    }
  });

  return (
    <group ref={groupRef} position={[isMobile ? 0 : 0.72, isMobile ? 0.36 : -0.1, 0]}>
      <mesh position={[-1.48, -0.34, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[2.8, 2.8]} />
        <shaderMaterial
          ref={leftMatRef}
          vertexShader={RING_VERT}
          fragmentShader={RING_FRAG}
          uniforms={leftUniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[1.48, -0.34, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[2.8, 2.8]} />
        <shaderMaterial
          ref={rightMatRef}
          vertexShader={RING_VERT}
          fragmentShader={RING_FRAG}
          uniforms={rightUniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};

export default HaldenSoundRings;
