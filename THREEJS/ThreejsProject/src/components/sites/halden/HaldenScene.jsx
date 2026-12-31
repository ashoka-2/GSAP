import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import HaldenHeadphones from "./HaldenHeadphones.jsx";
import HaldenSoundRings from "./HaldenSoundRings.jsx";

function HaldenDirector({ scrollStateRef, pointerRef, bgRef }) {
  const colors = useMemo(
    () => ({
      graphite: new THREE.Color("#23262B"),
      fog: new THREE.Color("#C9CED6"),
      cobaltDark: new THREE.Color("#142168"),
      current: new THREE.Color("#23262B"),
      target: new THREE.Color("#23262B"),
    }),
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const { camera, size } = state;
    const isMobile = size.width < 768;
    const p = scrollStateRef ? scrollStateRef.current.progress : 0;
    const ptrX = pointerRef ? pointerRef.current.x : 0;
    const ptrY = pointerRef ? pointerRef.current.y : 0;

    // Fast discrete step transitions:
    // 0..34% Graphite (#23262B) -> 41..59% Fog (#C9CED6) -> 66..83% Deep Cobalt (#142168) -> 88..100% Graphite
    const toFog = THREE.MathUtils.smoothstep(p, 0.35, 0.4);
    const toCobalt = THREE.MathUtils.smoothstep(p, 0.6, 0.65);
    const backGraphite = THREE.MathUtils.smoothstep(p, 0.83, 0.88);

    colors.target
      .copy(colors.graphite)
      .lerp(colors.fog, toFog)
      .lerp(colors.cobaltDark, toCobalt)
      .lerp(colors.graphite, backGraphite);

    colors.current.lerp(colors.target, 1 - Math.exp(-12 * dt));
    if (bgRef?.current) {
      bgRef.current.copy(colors.current);
    }

    const vFovRad = THREE.MathUtils.degToRad(34);
    const aspect = size.width / Math.max(size.height, 1);
    const explode =
      THREE.MathUtils.smoothstep(p, 0.14, 0.46) * (1 - THREE.MathUtils.smoothstep(p, 0.58, 0.86));
    const rightPhase =
      THREE.MathUtils.smoothstep(p, 0.62, 0.72) * (1 - THREE.MathUtils.smoothstep(p, 0.84, 0.94));

    // Span expands horizontally during 50% acoustic explosion; pull camera smoothly back to fit all 6 layers above bottom legend
    const targetSpanW = 2.6 + explode * 3.05;
    const targetSpanH = 2.85 + explode * 0.35;
    const zH = targetSpanH / (2 * Math.tan(vFovRad / 2) * (isMobile ? 0.54 : 0.72));
    const zW = targetSpanW / (2 * Math.tan(vFovRad / 2) * aspect * (isMobile ? 0.86 : 0.76));
    const camZ = Math.max(zH, zW);

    const camX = (isMobile ? 0 : -0.2 * (1 - explode) + 0.45 * rightPhase) + ptrX * 0.3;
    const camY = (isMobile ? 0.12 : 0.32 + explode * 0.08) + ptrY * 0.16;

    camera.position.x = THREE.MathUtils.damp(camera.position.x, camX, 7, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, camY, 7, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, camZ, 7, dt);
    camera.lookAt(
      isMobile ? 0 : 0.15 * (1 - explode) + 0.12 * rightPhase,
      isMobile ? -0.18 : 0.06 + explode * 0.12,
      0
    );
  });

  return null;
}

/**
 * HALDEN 3D Canvas: CNC multi-layer studio monitor + pointer sound rings.
 */
const HaldenScene = ({ scrollStateRef, pointerRef, isMobile }) => {
  const bgRef = useRef(null);

  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 0.25, 7.2], fov: 34, near: 0.1, far: 45 }}
      gl={{
        antialias: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05,
      }}
    >
      <color ref={bgRef} attach="background" args={["#23262B"]} />
      <HaldenDirector scrollStateRef={scrollStateRef} pointerRef={pointerRef} bgRef={bgRef} />

      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={3.2}
          position={[-4.5, 3, 3]}
          rotation={[0, Math.PI / 3, 0]}
          scale={[2, 7, 1]}
          color="#FFFFFF"
        />
        <Lightformer
          form="rect"
          intensity={2.4}
          position={[4.5, 2, 2.5]}
          rotation={[0, -Math.PI / 3, 0]}
          scale={[2, 6, 1]}
          color="#C9CED6"
        />
        <Lightformer
          form="rect"
          intensity={1.15}
          position={[0, -1, -4.5]}
          scale={[5, 4, 1]}
          color="#4B65FF"
        />
        <Lightformer
          form="ring"
          intensity={2.2}
          position={[0, 5, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[5, 5, 1]}
          color="#FFFFFF"
        />
      </Environment>

      <ambientLight intensity={0.62} color="#D8DDE5" />
      <directionalLight position={[4, 6, 5]} intensity={2.4} color="#FFFFFF" />
      <spotLight position={[-4, 4, 3]} angle={0.5} penumbra={0.8} intensity={4.8} color="#4B65FF" />

      <HaldenHeadphones
        scrollStateRef={scrollStateRef}
        pointerRef={pointerRef}
        isMobile={isMobile}
      />
      <HaldenSoundRings
        scrollStateRef={scrollStateRef}
        pointerRef={pointerRef}
        isMobile={isMobile}
      />

      <ContactShadows
        position={[0, isMobile ? -0.95 : -1.42, 0]}
        opacity={0.65}
        scale={11}
        resolution={512}
        blur={2.2}
        far={4}
        color="#0D0F12"
      />
    </Canvas>
  );
};

export default HaldenScene;
