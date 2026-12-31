import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import MalaBeansAndBag from "./MalaBeansAndBag.jsx";

function MalaDirector({ scrollStateRef, pointerRef, bgRef }) {
  const colors = useMemo(
    () => ({
      roast: new THREE.Color("#2A1810"),
      parchment: new THREE.Color("#E9DFC8"),
      leaf: new THREE.Color("#1F4D36"),
      current: new THREE.Color("#2A1810"),
      target: new THREE.Color("#2A1810"),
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

    // 0..34% Roast (#2A1810) -> 41..59% Parchment (#E9DFC8) -> 66..83% Leaf (#1F4D36) -> 88..100% Roast (#2A1810)
    const toParchment = THREE.MathUtils.smoothstep(p, 0.35, 0.4);
    const toLeaf = THREE.MathUtils.smoothstep(p, 0.6, 0.65);
    const backRoast = THREE.MathUtils.smoothstep(p, 0.83, 0.88);

    colors.target
      .copy(colors.roast)
      .lerp(colors.parchment, toParchment)
      .lerp(colors.leaf, toLeaf)
      .lerp(colors.roast, backRoast);

    colors.current.lerp(colors.target, 1 - Math.exp(-12 * dt));
    if (bgRef?.current) {
      bgRef.current.copy(colors.current);
    }

    const vFovRad = THREE.MathUtils.degToRad(34);
    const aspect = size.width / Math.max(size.height, 1);
    const zH = 2.8 / (2 * Math.tan(vFovRad / 2) * (isMobile ? 0.56 : 0.72));
    const zW = 2.3 / (2 * Math.tan(vFovRad / 2) * aspect * (isMobile ? 0.72 : 0.58));
    const baseZ = Math.max(zH, zW);

    const pouchPhase = THREE.MathUtils.smoothstep(p, 0.56, 0.72);
    const camX = (isMobile ? 0 : -0.24 - pouchPhase * 0.34) + ptrX * 0.28;
    const camY = (isMobile ? 0.14 : 0.3) + ptrY * 0.16;
    const camZ = baseZ + (1 - THREE.MathUtils.smoothstep(p, 0.35, 0.75)) * 0.7;

    camera.position.x = THREE.MathUtils.damp(camera.position.x, camX, 7, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, camY, 7, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, camZ, 7, dt);
    camera.lookAt(isMobile ? 0 : 0.18 + pouchPhase * 0.2, isMobile ? -0.18 : 0.05, 0);
  });

  return null;
}

/**
 * MALA 3D Canvas: pouring roasted coffee beans coalescing into an embossed single-origin bag.
 */
const MalaScene = ({ scrollStateRef, pointerRef, isMobile }) => {
  const bgRef = useRef(null);

  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 0.3, 6.8], fov: 34, near: 0.1, far: 45 }}
      gl={{
        antialias: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05,
      }}
    >
      <color ref={bgRef} attach="background" args={["#2A1810"]} />
      <MalaDirector scrollStateRef={scrollStateRef} pointerRef={pointerRef} bgRef={bgRef} />

      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={3.0}
          position={[-4.5, 3, 3]}
          rotation={[0, Math.PI / 3, 0]}
          scale={[2, 7, 1]}
          color="#E9DFC8"
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          position={[4.5, 2, 2.5]}
          rotation={[0, -Math.PI / 3, 0]}
          scale={[2, 6, 1]}
          color="#B3202A"
        />
        <Lightformer
          form="ring"
          intensity={2.1}
          position={[0, 5.2, 0.5]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[5, 5, 1]}
          color="#E9DFC8"
        />
      </Environment>

      <ambientLight intensity={0.48} color="#E9DFC8" />
      <directionalLight position={[4, 6, 5]} intensity={2.1} color="#FFF4E3" />
      <spotLight position={[-4, 4, 3]} angle={0.5} penumbra={0.8} intensity={15} color="#D48B56" />

      <MalaBeansAndBag
        scrollStateRef={scrollStateRef}
        pointerRef={pointerRef}
        isMobile={isMobile}
      />

      <ContactShadows
        position={[0, isMobile ? -0.92 : -1.32, 0]}
        opacity={0.72}
        scale={11}
        resolution={512}
        blur={2.2}
        far={4}
        color="#120905"
      />
    </Canvas>
  );
};

export default MalaScene;
