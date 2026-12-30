import { Float, Sparkles, useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import { useControls } from "leva";
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useInteractive3D } from "../../hooks/useInteractive3D.js";
import { createTextTexture } from "../../utils/createTextTexture.js";

const COLORWAYS = ["#3566ef", "#00d4ff", "#f2f2f2"];

/**
 * Reusable Kinetic Sneaker Drop Hero with marquee text ring, runway pedestal, and GSAP controls.
 */
const SneakerHeroScene = () => {
  const [colorIdx, setColorIdx] = useState(0);

  const {
    marqueeSpeed,
    ringTilt,
    showMarquee,
    cardScale,
  } = useControls("Sneaker Drop Hero", {
    marqueeSpeed: { value: 0.55, min: -2, max: 2, step: 0.05, label: "Band Speed" },
    ringTilt: { value: 0.28, min: -0.7, max: 0.7, step: 0.02, label: "Runway Tilt" },
    showMarquee: { value: true, label: "Kinetic Band" },
    cardScale: { value: 1, min: 0.6, max: 1.5, step: 0.02, label: "Hero Scale" },
  });

  const accent = COLORWAYS[colorIdx % COLORWAYS.length];
  const texture = useTexture("/generated/hero-sneaker.jpg");
  const sneakerRef = useRef();
  const marqueeRef = useRef();
  const runwayRef = useRef();

  const { animRef, bindInteractions, triggerClick } = useInteractive3D({
    clickSpin: Math.PI * 0.5,
    onClickAction: () => {
      if (sneakerRef.current) {
        gsap.fromTo(
          sneakerRef.current.position,
          { y: 0.55 },
          { y: 0, duration: 0.8, ease: "bounce.out" }
        );
      }
    },
  });

  useEffect(() => {
    const onUiAction = (event) => {
      const action = event.detail?.actionType || "";
      if (action.startsWith("variant:")) {
        const idx = Number(action.split(":")[1]);
        if (!Number.isNaN(idx)) setColorIdx(idx);
      }
      triggerClick();
    };
    window.addEventListener("hero-ui-action", onUiAction);
    return () => window.removeEventListener("hero-ui-action", onUiAction);
  }, [triggerClick]);

  const marqueeTex = useMemo(
    () =>
      createTextTexture({
        text: "VORTEX LAB 09 • AERO CARBON • ",
        width: 2048,
        height: 256,
        fontSize: 108,
        textColor: "#f2f2f2",
        accentColor: accent,
        repeatX: 2,
      }),
    [accent]
  );

  useEffect(() => {
    return () => {
      marqueeTex.dispose();
    };
  }, [marqueeTex]);

  const cardGeo = useMemo(() => new THREE.PlaneGeometry(3.4, 4.5), []);
  const frameGeo = useMemo(() => new THREE.BoxGeometry(3.56, 4.66, 0.1), []);
  const bandGeo = useMemo(
    () => new THREE.CylinderGeometry(2.85, 2.85, 0.65, 64, 1, true),
    []
  );
  const runwayGeo = useMemo(() => new THREE.TorusGeometry(2.5, 0.04, 16, 72), []);

  useEffect(() => {
    return () => {
      cardGeo.dispose();
      frameGeo.dispose();
      bandGeo.dispose();
      runwayGeo.dispose();
    };
  }, [cardGeo, frameGeo, bandGeo, runwayGeo]);

  useFrame((_, delta) => {
    const inter = animRef.current;
    const alpha = 1 - Math.exp(-7 * delta);

    if (marqueeRef.current) {
      marqueeRef.current.rotation.y += delta * (marqueeSpeed + inter.clickPulse * 2.0);
    }

    if (runwayRef.current) {
      runwayRef.current.rotation.z -= delta * 0.4;
    }

    if (sneakerRef.current) {
      const targetScale =
        cardScale * (1 + inter.hover * 0.07 + inter.clickPulse * 0.12 + inter.doubleClickBurst * 0.25);
      const next = THREE.MathUtils.lerp(sneakerRef.current.scale.x, targetScale, alpha);
      sneakerRef.current.scale.setScalar(next);

      sneakerRef.current.rotation.y = THREE.MathUtils.lerp(
        sneakerRef.current.rotation.y,
        -0.22 + inter.pointerX * 0.25 * inter.hover + inter.spinY,
        alpha
      );
      sneakerRef.current.rotation.x = THREE.MathUtils.lerp(
        sneakerRef.current.rotation.x,
        -inter.pointerY * 0.14 * inter.hover,
        alpha
      );
    }
  });

  return (
    <group position={[1.85, 0, 0]}>
      <pointLight position={[2, 2.5, 3]} intensity={24} color={accent} />
      <pointLight position={[-2, -2, 2]} intensity={10} color="#ffffff" />

      <Float speed={2.0} rotationIntensity={0.08} floatIntensity={0.3}>
        <group ref={sneakerRef} rotation={[0, -0.22, 0]} {...bindInteractions}>
          <mesh geometry={frameGeo} position={[0, 0, -0.07]}>
            <meshStandardMaterial color="#11141c" metalness={0.8} roughness={0.25} />
          </mesh>
          <mesh geometry={cardGeo}>
            <meshStandardMaterial map={texture} side={THREE.DoubleSide} />
          </mesh>
        </group>
      </Float>

      {showMarquee && (
        <mesh
          ref={marqueeRef}
          geometry={bandGeo}
          position={[0, -1.35, 0]}
          rotation={[ringTilt, 0, 0.1]}
        >
          <meshBasicMaterial map={marqueeTex} transparent side={THREE.DoubleSide} />
        </mesh>
      )}

      <mesh
        ref={runwayRef}
        geometry={runwayGeo}
        position={[0, -2.35, 0]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <meshBasicMaterial color={accent} transparent opacity={0.55} />
      </mesh>

      <Sparkles count={48} scale={[6, 6, 4]} size={2.3} speed={0.4} color={accent} />
    </group>
  );
};

export default SneakerHeroScene;
