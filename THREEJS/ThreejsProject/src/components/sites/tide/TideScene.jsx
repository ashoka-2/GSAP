import { Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import TideWatchAndAbyss from "./TideWatchAndAbyss.jsx";

function TideDirector({ scrollStateRef, pointerRef, bgRef, fogRef }) {
  const colors = useMemo(
    () => ({
      teal: new THREE.Color("#0E6E7E"),
      mid: new THREE.Color("#084350"),
      abyss: new THREE.Color("#04202C"),
      current: new THREE.Color("#0E6E7E"),
      target: new THREE.Color("#0E6E7E"),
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

    // 0% Surface Teal (#0E6E7E) -> 25% Midwater (#084350) -> 50..100% Abyss (#04202C)
    const toMid = THREE.MathUtils.smoothstep(p, 0.14, 0.32);
    const toAbyss = THREE.MathUtils.smoothstep(p, 0.38, 0.56);

    colors.target
      .copy(colors.teal)
      .lerp(colors.mid, toMid)
      .lerp(colors.abyss, toAbyss);

    colors.current.lerp(colors.target, 1 - Math.exp(-9 * dt));
    if (bgRef?.current) bgRef.current.copy(colors.current);
    if (fogRef?.current) fogRef.current.color.copy(colors.current);

    const vFovRad = THREE.MathUtils.degToRad(34);
    const aspect = size.width / Math.max(size.height, 1);
    const zH = 3.2 / (2 * Math.tan(vFovRad / 2) * (isMobile ? 0.56 : 0.72));
    const zW = 2.6 / (2 * Math.tan(vFovRad / 2) * aspect * (isMobile ? 0.74 : 0.55));
    const baseZ = Math.max(zH, zW);

    const inspectZoom =
      THREE.MathUtils.smoothstep(p, 0.58, 0.75) * (1 - THREE.MathUtils.smoothstep(p, 0.85, 0.98));

    const leftPhase50 =
      THREE.MathUtils.smoothstep(p, 0.36, 0.48) * (1 - THREE.MathUtils.smoothstep(p, 0.56, 0.68));
    const camX = (isMobile ? 0 : -0.18 + leftPhase50 * 0.36) + ptrX * 0.28;
    const camY = (isMobile ? 0.16 : 0.28) + ptrY * 0.16;
    const camZ = baseZ - inspectZoom * 0.45;

    camera.position.x = THREE.MathUtils.damp(camera.position.x, camX, 12, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, camY, 12, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, camZ, 12, dt);
    camera.lookAt(isMobile ? 0 : 0.18 - leftPhase50 * 0.36, isMobile ? -0.16 : 0, 0);
  });

  return null;
}

/**
 * TIDE 3D Canvas: thermocline depth transition, underwater caustics & lume chronometer.
 */
const TideScene = ({ scrollStateRef, pointerRef, isMobile }) => {
  const bgRef = useRef(null);
  const fogRef = useRef(null);

  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 0.28, 7.2], fov: 34, near: 0.1, far: 45 }}
      gl={{
        antialias: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.06,
      }}
    >
      <color ref={bgRef} attach="background" args={["#0E6E7E"]} />
      <fog ref={fogRef} attach="fog" args={["#0E6E7E", 7, 22]} />
      <TideDirector
        scrollStateRef={scrollStateRef}
        pointerRef={pointerRef}
        bgRef={bgRef}
        fogRef={fogRef}
      />

      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.8}
          position={[-4.5, 4, 3]}
          rotation={[0, Math.PI / 3, 0]}
          scale={[2, 8, 1]}
          color="#CFF5E7"
        />
        <Lightformer
          form="rect"
          intensity={2.0}
          position={[4.5, 2, 2]}
          rotation={[0, -Math.PI / 3, 0]}
          scale={[2, 6, 1]}
          color="#B08D57"
        />
        <Lightformer
          form="ring"
          intensity={2.2}
          position={[0, 5.5, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[5, 5, 1]}
          color="#CFF5E7"
        />
      </Environment>

      <ambientLight intensity={0.42} color="#CFF5E7" />
      <directionalLight position={[3, 7, 4]} intensity={2.0} color="#CFF5E7" />
      <spotLight position={[-4, 3, -3]} angle={0.5} penumbra={0.8} intensity={16} color="#B08D57" />

      <TideWatchAndAbyss
        scrollStateRef={scrollStateRef}
        pointerRef={pointerRef}
        isMobile={isMobile}
      />
    </Canvas>
  );
};

export default TideScene;
