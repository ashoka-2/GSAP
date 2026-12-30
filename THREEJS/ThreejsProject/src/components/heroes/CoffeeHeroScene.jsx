import { Float, Sparkles, useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import { useControls } from "leva";
import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useInteractive3D } from "../../hooks/useInteractive3D.js";

/**
 * Reusable Coffee & Tea Roastery 3D Hero scene with floating beans, steam rings, and GSAP controls.
 */
const CoffeeHeroScene = () => {
  const {
    beanCount,
    orbitSpeed,
    steamSpeed,
    warmLight,
    accentColor,
    cardScale,
  } = useControls("Coffee & Tea Hero", {
    beanCount: { value: 14, min: 4, max: 28, step: 1, label: "Coffee Beans" },
    orbitSpeed: { value: 0.32, min: -1.5, max: 1.5, step: 0.02, label: "Orbit Speed" },
    steamSpeed: { value: 1.2, min: 0.2, max: 3, step: 0.1, label: "Steam Flow" },
    warmLight: { value: 18, min: 2, max: 45, step: 1, label: "Amber Glow" },
    accentColor: { value: "#d98236", label: "Roast Accent" },
    cardScale: { value: 1, min: 0.6, max: 1.5, step: 0.02, label: "Hero Scale" },
  });

  const texture = useTexture("/generated/hero-coffee.jpg");
  const rootRef = useRef();
  const beansRef = useRef();
  const steamRef = useRef();
  const heroCardRef = useRef();

  const { animRef, bindInteractions, triggerClick } = useInteractive3D({
    clickSpin: Math.PI * 0.25,
  });

  useEffect(() => {
    const onUiAction = () => {
      triggerClick();
    };
    window.addEventListener("hero-ui-action", onUiAction);
    return () => window.removeEventListener("hero-ui-action", onUiAction);
  }, [triggerClick]);

  const cardGeo = useMemo(() => new THREE.PlaneGeometry(3.4, 4.5, 24, 24), []);
  const frameGeo = useMemo(() => new THREE.BoxGeometry(3.58, 4.68, 0.12), []);
  const beanGeo = useMemo(() => new THREE.SphereGeometry(0.16, 18, 18), []);
  const steamGeo = useMemo(() => new THREE.TorusGeometry(1.1, 0.02, 12, 48), []);

  useEffect(() => {
    return () => {
      cardGeo.dispose();
      frameGeo.dispose();
      beanGeo.dispose();
      steamGeo.dispose();
    };
  }, [cardGeo, frameGeo, beanGeo, steamGeo]);

  const beans = useMemo(
    () =>
      Array.from({ length: beanCount }, (_, i) => {
        const angle = (i / beanCount) * Math.PI * 2;
        const r = 2.6 + (i % 3) * 0.55;
        return {
          key: i,
          position: [
            Math.cos(angle) * r,
            ((i % 5) - 2) * 0.75,
            Math.sin(angle) * r,
          ],
          rotation: [i * 0.5, i * 0.9, i * 0.3],
        };
      }),
    [beanCount]
  );

  useFrame((state, delta) => {
    const inter = animRef.current;
    const t = state.clock.elapsedTime;
    const alpha = 1 - Math.exp(-7 * delta);

    if (beansRef.current) {
      beansRef.current.rotation.y += delta * (orbitSpeed + inter.clickPulse * 1.6);
    }

    if (steamRef.current) {
      steamRef.current.children.forEach((ring, idx) => {
        const cycle = (t * steamSpeed * 0.35 + idx * 0.33) % 1;
        ring.position.y = -0.8 + cycle * 3.8;
        ring.scale.setScalar(0.75 + cycle * 1.1);
        ring.rotation.x = Math.PI / 2 + Math.sin(t + idx) * 0.15;
      });
    }

    if (heroCardRef.current) {
      const targetScale =
        cardScale * (1 + inter.hover * 0.06 + inter.clickPulse * 0.12 + inter.doubleClickBurst * 0.25);
      const nextScale = THREE.MathUtils.lerp(
        heroCardRef.current.scale.x,
        targetScale,
        alpha
      );
      heroCardRef.current.scale.setScalar(nextScale);
      heroCardRef.current.rotation.y = THREE.MathUtils.lerp(
        heroCardRef.current.rotation.y,
        -0.2 + inter.pointerX * 0.22 * inter.hover + inter.spinY,
        alpha
      );
      heroCardRef.current.rotation.x = THREE.MathUtils.lerp(
        heroCardRef.current.rotation.x,
        -inter.pointerY * 0.14 * inter.hover,
        alpha
      );
    }
  });

  const handleHeroAction = () => {
    if (!heroCardRef.current) return;
    gsap.fromTo(
      heroCardRef.current.position,
      { z: 0.45 },
      { z: 0, duration: 0.75, ease: "elastic.out(1, 0.5)" }
    );
  };

  return (
    <group ref={rootRef} position={[1.85, 0, 0]}>
      <pointLight position={[1.5, 2.5, 3]} intensity={warmLight} color={accentColor} />
      <pointLight position={[-2, -1.5, 2]} intensity={8} color="#f5d0a9" />

      <Float speed={1.8} rotationIntensity={0.08} floatIntensity={0.3}>
        <group
          ref={heroCardRef}
          rotation={[0, -0.2, 0]}
          {...bindInteractions}
          onClick={(e) => {
            bindInteractions.onClick(e);
            handleHeroAction();
          }}
        >
          <mesh geometry={frameGeo} position={[0, 0, -0.08]}>
            <meshStandardMaterial color="#21150e" metalness={0.55} roughness={0.35} />
          </mesh>
          <mesh geometry={cardGeo}>
            <meshStandardMaterial map={texture} side={THREE.DoubleSide} />
          </mesh>
        </group>
      </Float>

      <group ref={beansRef}>
        {beans.map((bean) => (
          <mesh
            key={bean.key}
            geometry={beanGeo}
            position={bean.position}
            rotation={bean.rotation}
            scale={[1.25, 0.85, 0.9]}
          >
            <meshStandardMaterial color="#3b2314" roughness={0.35} metalness={0.2} />
          </mesh>
        ))}
      </group>

      <group ref={steamRef} position={[0, 0, -0.6]}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} geometry={steamGeo}>
            <meshBasicMaterial color={accentColor} transparent opacity={0.22} />
          </mesh>
        ))}
      </group>

      <Sparkles
        count={48}
        scale={[6, 6, 4]}
        size={2.2}
        speed={0.35}
        color={accentColor}
      />
    </group>
  );
};

export default CoffeeHeroScene;
