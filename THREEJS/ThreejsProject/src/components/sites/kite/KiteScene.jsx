import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import React from "react";
import * as THREE from "three";
import KiteShoeAndTrail from "./KiteShoeAndTrail.jsx";

function KiteCamera({ scrollStateRef, pointerRef }) {
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const { camera, size } = state;
    const isMobile = size.width < 768;
    const p = scrollStateRef ? scrollStateRef.current.progress : 0;
    const ptrX = pointerRef ? pointerRef.current.x : 0;
    const ptrY = pointerRef ? pointerRef.current.y : 0;

    const vFovRad = THREE.MathUtils.degToRad(34);
    const aspect = size.width / Math.max(size.height, 1);
    const zH = 2.6 / (2 * Math.tan(vFovRad / 2) * (isMobile ? 0.56 : 0.72));
    const zW = 3.85 / (2 * Math.tan(vFovRad / 2) * aspect * (isMobile ? 0.88 : 0.72));
    const camZ = Math.max(zH, zW) + Math.sin(p * Math.PI) * 0.45;

    camera.position.x = THREE.MathUtils.damp(camera.position.x, ptrX * 0.32, 7, dt);
    camera.position.y = THREE.MathUtils.damp(
      camera.position.y,
      (isMobile ? 0.28 : 0.32) + ptrY * 0.18,
      7,
      dt
    );
    camera.position.z = THREE.MathUtils.damp(camera.position.z, camZ, 7, dt);
    camera.lookAt(0, isMobile ? -0.15 : 0, 0);
  });

  return null;
}

/**
 * KITE 3D Canvas (alpha-transparent so giant Anton kinetic type passes physically behind the runner).
 */
const KiteScene = ({ scrollStateRef, pointerRef, isMobile }) => {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 0.32, 6.2], fov: 34, near: 0.1, far: 45 }}
      gl={{
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
    >
      <KiteCamera scrollStateRef={scrollStateRef} pointerRef={pointerRef} />

      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={3.0}
          position={[-4.5, 3, 3]}
          rotation={[0, Math.PI / 3, 0]}
          scale={[2, 7, 1]}
          color="#B8F2D8"
        />
        <Lightformer
          form="rect"
          intensity={2.6}
          position={[4.5, 2, 2.5]}
          rotation={[0, -Math.PI / 3, 0]}
          scale={[2, 6, 1]}
          color="#FF6B57"
        />
        <Lightformer
          form="ring"
          intensity={2.2}
          position={[0, 5.2, 0.5]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[5, 5, 1]}
          color="#FFFFFF"
        />
      </Environment>

      <ambientLight intensity={0.55} color="#FFFFFF" />
      <directionalLight position={[4, 6, 5]} intensity={2.2} color="#FFFFFF" />
      <spotLight position={[-4, 4, 3]} angle={0.5} penumbra={0.8} intensity={16} color="#FF6B57" />

      <KiteShoeAndTrail
        scrollStateRef={scrollStateRef}
        pointerRef={pointerRef}
        isMobile={isMobile}
      />

      <ContactShadows
        position={[0, isMobile ? -1.05 : -1.32, 0]}
        opacity={0.62}
        scale={10}
        resolution={512}
        blur={2.4}
        far={4}
        color="#09071A"
      />
    </Canvas>
  );
};

export default KiteScene;
