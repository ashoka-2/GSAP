import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import React, { useEffect } from "react";
import * as THREE from "three";
import VetivaBottle from "./VetivaBottle.jsx";

function ResponsiveCamera() {
  const { camera, size } = useThree();

  useEffect(() => {
    const isMobile = size.width < 640;
    const vFovRad = THREE.MathUtils.degToRad(34);
    const aspect = size.width / Math.max(size.height, 1);

    // Bottle spans ~4.15 vertical units and ~2.15 width units centered near y = 0.18
    const bottleHeight = 4.2;
    const bottleWidth = 2.2;
    const targetHeightRatio = isMobile ? 0.62 : 0.7;
    const targetWidthRatio = isMobile ? 0.68 : 0.52;

    const zForHeight =
      bottleHeight / (2 * Math.tan(vFovRad / 2) * targetHeightRatio);
    const zForWidth =
      bottleWidth / (2 * Math.tan(vFovRad / 2) * aspect * targetWidthRatio);
    const z = Math.max(zForHeight, zForWidth);

    camera.position.set(0, isMobile ? 0.36 : 0.42, z);
    camera.lookAt(0, 0.16, 0);
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);

  return null;
}

/**
 * VETIVA Stage 1 Canvas: Centered refractive bottle, opaque amber liquid,
 * studio HDRI lightformers, contact shadows, ACES tone mapping, no scroll/mist.
 */
const VetivaStage1Scene = () => {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 0.42, 9.6], fov: 34, near: 0.1, far: 45 }}
      gl={{
        antialias: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.06,
      }}
    >
      <color attach="background" args={["#3B0A14"]} />

      <ResponsiveCamera />

      {/* Studio HDRI reflections tailored for fluted glass, faceted stopper & brushed brass */}
      <Environment resolution={256} frames={1}>
        {/* Left ivory key strip */}
        <Lightformer
          form="rect"
          intensity={3.0}
          position={[-5.2, 2.4, 2.8]}
          rotation={[0, Math.PI / 3, 0]}
          scale={[1.5, 8.5, 1]}
          color="#F3E9E4"
        />
        {/* Right rose rim strip */}
        <Lightformer
          form="rect"
          intensity={2.6}
          position={[5.2, 1.8, 2.6]}
          rotation={[0, -Math.PI / 3, 0]}
          scale={[1.8, 7.5, 1]}
          color="#D99A9F"
        />
        {/* Overhead crown halo for faceted stopper */}
        <Lightformer
          form="ring"
          intensity={2.4}
          position={[0, 5.8, 0.6]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[5.5, 5.5, 1]}
          color="#F3E9E4"
        />
        {/* Warm amber backlight for liquid core & crystal heel */}
        <Lightformer
          form="rect"
          intensity={2.9}
          position={[0, -1.0, -5.0]}
          scale={[5.5, 4.5, 1]}
          color="#C97B2D"
        />
        {/* Soft up-bounce to illuminate the solid crystal base punt */}
        <Lightformer
          form="circle"
          intensity={1.5}
          position={[0, -4.0, 1.8]}
          rotation={[-Math.PI / 2.6, 0, 0]}
          scale={[4.5, 4.5, 1]}
          color="#C97B2D"
        />
      </Environment>

      <ambientLight intensity={0.42} color="#F3E9E4" />
      <directionalLight position={[4.5, 6.5, 5.5]} intensity={2.0} color="#F3E9E4" />
      <spotLight
        position={[-4.5, 4.2, 3.6]}
        angle={0.48}
        penumbra={0.85}
        intensity={18}
        color="#D99A9F"
      />
      <pointLight position={[0, -0.4, -2.6]} intensity={14} color="#C97B2D" />

      <VetivaBottle />

      <ContactShadows
        position={[0, -1.89, 0]}
        opacity={0.76}
        scale={5.4}
        blur={2.2}
        far={3.2}
        color="#140206"
      />

      {/* Restrained inspection orbit only; centered composition */}
      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.05}
        enablePan={false}
        enableZoom={false}
        target={[0, 0.16, 0]}
        minPolarAngle={Math.PI * 0.36}
        maxPolarAngle={Math.PI * 0.58}
        minAzimuthAngle={-0.65}
        maxAzimuthAngle={0.65}
      />
    </Canvas>
  );
};

export default VetivaStage1Scene;
