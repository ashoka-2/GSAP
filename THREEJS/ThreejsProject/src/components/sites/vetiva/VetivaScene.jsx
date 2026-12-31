import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import VetivaBottle from "./VetivaBottle.jsx";

function SceneDirector({ scrollStateRef, pointerRef, bgRef }) {
  const colors = useMemo(
    () => ({
      oxblood: new THREE.Color("#3B0A14"),
      deepOxblood: new THREE.Color("#22050B"),
      ivory: new THREE.Color("#F3E9E4"),
      current: new THREE.Color("#3B0A14"),
      target: new THREE.Color("#3B0A14"),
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

    // Fast discrete step transitions between oxblood & ivory so foreground copy never shares midtones
    const toDeep = THREE.MathUtils.smoothstep(p, 0.16, 0.24);
    const toIvory = THREE.MathUtils.smoothstep(p, 0.35, 0.4);
    const backOxblood = THREE.MathUtils.smoothstep(p, 0.6, 0.65);

    colors.target
      .copy(colors.oxblood)
      .lerp(colors.deepOxblood, toDeep)
      .lerp(colors.ivory, toIvory)
      .lerp(colors.oxblood, backOxblood);

    colors.current.lerp(colors.target, 1 - Math.exp(-12 * dt));
    if (bgRef?.current) {
      bgRef.current.copy(colors.current);
    }

    const vFovRad = THREE.MathUtils.degToRad(34);
    const aspect = size.width / Math.max(size.height, 1);
    const zHeight = 4.95 / (2 * Math.tan(vFovRad / 2) * (isMobile ? 0.54 : 0.7));
    const zWidth = 2.65 / (2 * Math.tan(vFovRad / 2) * aspect * (isMobile ? 0.68 : 0.52));
    const baseZ = Math.max(zHeight, zWidth);

    const openPull =
      THREE.MathUtils.smoothstep(p, 0.30, 0.45) * (1 - THREE.MathUtils.smoothstep(p, 0.56, 0.69));
    const uncorkPull = THREE.MathUtils.smoothstep(p, 0.08, 0.24) * (1 - THREE.MathUtils.smoothstep(p, 0.72, 0.92));

    const camX = (isMobile ? 0 : -0.38 * (1 - openPull)) + Math.sin(p * Math.PI * 1.5) * 0.24 + ptrX * 0.28;
    const camY = (isMobile ? 0.22 : 0.42) + uncorkPull * 0.14 + openPull * 0.16 + ptrY * 0.16;
    const camZ = baseZ + uncorkPull * 1.05 + openPull * (isMobile ? 4.4 : 2.35);

    camera.position.x = THREE.MathUtils.damp(camera.position.x, camX, 7, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, camY, 7, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, camZ, 7, dt);
    camera.lookAt(isMobile ? 0 : 0.18, isMobile ? -0.18 : 0.16, 0);
  });

  return null;
}

/**
 * VETIVA Stage 2 WebGL Scene: synchronized camera arc, color-ground transitions,
 * studio lightformers, and disassembling flacon.
 */
const VetivaScene = ({ scrollStateRef, pointerRef, isMobile }) => {
  const bgRef = useRef(null);

  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 0.42, 9.8], fov: 34, near: 0.1, far: 45 }}
      gl={{
        antialias: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.06,
      }}
    >
      <color ref={bgRef} attach="background" args={["#3B0A14"]} />
      <SceneDirector scrollStateRef={scrollStateRef} pointerRef={pointerRef} bgRef={bgRef} />

      <Environment resolution={256} frames={1}>
        <Lightformer
          form="rect"
          intensity={3.0}
          position={[-5.2, 2.4, 2.8]}
          rotation={[0, Math.PI / 3, 0]}
          scale={[1.5, 8.5, 1]}
          color="#F3E9E4"
        />
        <Lightformer
          form="rect"
          intensity={2.6}
          position={[5.2, 1.8, 2.6]}
          rotation={[0, -Math.PI / 3, 0]}
          scale={[1.8, 7.5, 1]}
          color="#D99A9F"
        />
        <Lightformer
          form="ring"
          intensity={2.4}
          position={[0, 5.8, 0.6]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[5.5, 5.5, 1]}
          color="#F3E9E4"
        />
        <Lightformer
          form="rect"
          intensity={2.9}
          position={[0, -1.0, -5.0]}
          scale={[5.5, 4.5, 1]}
          color="#C97B2D"
        />
        <Lightformer
          form="circle"
          intensity={1.5}
          position={[0, -4.0, 1.8]}
          rotation={[-Math.PI / 2.6, 0, 0]}
          scale={[4.5, 4.5, 1]}
          color="#C97B2D"
        />
      </Environment>

      <ambientLight intensity={0.44} color="#F3E9E4" />
      <directionalLight position={[4.5, 6.5, 5.5]} intensity={2.0} color="#F3E9E4" />
      <spotLight
        position={[-4.5, 4.2, 3.6]}
        angle={0.48}
        penumbra={0.85}
        intensity={18}
        color="#D99A9F"
      />
      <pointLight position={[0, -0.4, -2.6]} intensity={14} color="#C97B2D" />

      <VetivaBottle
        scrollStateRef={scrollStateRef}
        pointerRef={pointerRef}
        isMobile={isMobile}
      />

      <ContactShadows
        position={[0, isMobile ? -1.25 : -1.92, 0]}
        opacity={0.7}
        scale={12}
        resolution={512}
        blur={2.4}
        far={4.5}
        color="#140206"
      />
    </Canvas>
  );
};

export default VetivaScene;
