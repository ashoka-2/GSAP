import { Float, Sparkles, useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import { useControls } from "leva";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { images as defaultImages } from "../../Data/Images.js";
import { useInteractive3D } from "../../hooks/useInteractive3D.js";

const PedestalArtwork = ({
  url,
  index,
  angle,
  radius,
  isSelected,
  accentColor,
  onSelect,
  settingsRef,
  cardGeo,
  frameGeo,
  pedestalGeo,
}) => {
  const texture = useTexture(url);
  const groupRef = useRef();
  const [hovered, setHovered] = useState(false);

  const x = Math.sin(angle) * radius;
  const z = Math.cos(angle) * radius;

  useFrame((_, delta) => {
    const g = groupRef.current;
    if (!g) return;
    const s = settingsRef.current;
    const activeHover = s.enableHover && hovered;
    const targetY = activeHover || isSelected ? 0.35 * s.hoverPower : 0;
    const targetScale = activeHover
      ? 1 + 0.15 * s.hoverPower
      : isSelected
        ? 1.08
        : 1;
    const alpha = 1 - Math.exp(-8 * delta);

    g.position.y = THREE.MathUtils.lerp(g.position.y, targetY, alpha);
    const nextScale = THREE.MathUtils.lerp(g.scale.x, targetScale, alpha);
    g.scale.setScalar(nextScale);
  });

  return (
    <group
      ref={groupRef}
      position={[x, 0, z]}
      rotation={[0, angle, 0]}
      onPointerOver={(event) => {
        event.stopPropagation();
        if (!settingsRef.current.enableHover) return;
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "auto";
      }}
      onClick={(event) => {
        event.stopPropagation();
        if (!settingsRef.current.enableClick) return;
        onSelect(index);
      }}
    >
      <mesh geometry={pedestalGeo} position={[0, -1.65, 0]}>
        <meshStandardMaterial
          color={isSelected ? accentColor : "#1b1f29"}
          metalness={0.5}
          roughness={0.35}
        />
      </mesh>
      <mesh geometry={frameGeo} position={[0, 0.15, -0.04]}>
        <meshStandardMaterial color="#181b22" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh geometry={cardGeo} position={[0, 0.15, 0]}>
        <meshStandardMaterial map={texture} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

/**
 * Reusable interactive 3D museum diorama stage with Leva hover/click/double-click controls.
 */
const MuseumDioramaScene = ({ images = defaultImages }) => {
  const [selectedIndex, setSelectedIndex] = useState(0);

  const {
    satelliteCount,
    orbitRadius,
    orbitSpeed,
    spotlightIntensity,
    accentColor,
    showSparkles,
    floorRoughness,
  } = useControls("Museum Diorama Scene", {
    satelliteCount: { value: 7, min: 3, max: 12, step: 1, label: "Pedestals" },
    orbitRadius: { value: 4.6, min: 2.5, max: 7, step: 0.1, label: "Orbit Radius" },
    orbitSpeed: { value: 0.18, min: -1, max: 1, step: 0.02, label: "Orbit Speed" },
    spotlightIntensity: { value: 35, min: 5, max: 80, step: 1, label: "Spot Light" },
    accentColor: { value: "#3566ef", label: "Accent Light" },
    showSparkles: { value: true, label: "Atmosphere" },
    floorRoughness: { value: 0.25, min: 0.05, max: 0.9, step: 0.05, label: "Floor Gloss" },
  });

  const heroTexture = useTexture(images[selectedIndex % images.length]);
  const orbitRef = useRef();
  const heroRef = useRef();
  const haloRef = useRef();

  const handleSelect = useCallback((index) => {
    setSelectedIndex(index);
    if (heroRef.current) {
      gsap.fromTo(
        heroRef.current.scale,
        { x: 0.72, y: 0.72, z: 0.72 },
        { x: 1, y: 1, z: 1, duration: 0.75, ease: "elastic.out(1, 0.55)" }
      );
      gsap.to(heroRef.current.rotation, {
        y: `+=${Math.PI * 2}`,
        duration: 0.9,
        ease: "power3.out",
      });
    }
  }, []);

  const handleDoubleClickShow = useCallback(() => {
    setSelectedIndex((prev) => (prev + 1) % images.length);
    if (heroRef.current) {
      gsap.to(heroRef.current.rotation, {
        y: `+=${Math.PI * 4}`,
        duration: 1.2,
        ease: "power4.inOut",
      });
    }
    if (haloRef.current) {
      gsap.fromTo(
        haloRef.current.scale,
        { x: 1, y: 1, z: 1 },
        {
          x: 1.35,
          y: 1.35,
          z: 1.35,
          duration: 0.5,
          yoyo: true,
          repeat: 1,
          ease: "power2.out",
        }
      );
    }
  }, [images.length]);

  const { settingsRef } = useInteractive3D({
    clickSpin: 0,
    onClickAction: () => {
      handleSelect((selectedIndex + 1) % images.length);
    },
    onDoubleClickAction: handleDoubleClickShow,
  });

  const cardGeo = useMemo(() => new THREE.PlaneGeometry(1.55, 2.05), []);
  const frameGeo = useMemo(() => new THREE.BoxGeometry(1.7, 2.2, 0.06), []);
  const pedestalGeo = useMemo(() => new THREE.CylinderGeometry(0.45, 0.6, 1.3, 24), []);
  const heroGeo = useMemo(() => new THREE.PlaneGeometry(2.7, 3.5), []);
  const heroFrameGeo = useMemo(() => new THREE.BoxGeometry(2.9, 3.7, 0.1), []);

  useEffect(() => {
    return () => {
      cardGeo.dispose();
      frameGeo.dispose();
      pedestalGeo.dispose();
      heroGeo.dispose();
      heroFrameGeo.dispose();
    };
  }, [cardGeo, frameGeo, pedestalGeo, heroGeo, heroFrameGeo]);

  useFrame((_, delta) => {
    if (orbitRef.current) {
      orbitRef.current.rotation.y += delta * orbitSpeed;
    }
  });

  const satellites = useMemo(
    () =>
      Array.from({ length: satelliteCount }, (_, i) => ({
        key: i,
        index: i,
        url: images[i % images.length],
        angle: (i / satelliteCount) * Math.PI * 2,
      })),
    [satelliteCount, images]
  );

  return (
    <group
      onDoubleClick={(event) => {
        event.stopPropagation();
        if (!settingsRef.current.enableDoubleClick) return;
        handleDoubleClickShow();
      }}
    >
      <spotLight
        position={[0, 7, 3]}
        angle={0.55}
        penumbra={0.8}
        intensity={spotlightIntensity}
        color="#ffffff"
      />
      <pointLight position={[0, 1.2, 0]} intensity={8} color={accentColor} />

      <Float speed={1.6} rotationIntensity={0.08} floatIntensity={0.25}>
        <group
          ref={heroRef}
          position={[0, 0.45, 0]}
          onClick={(event) => {
            event.stopPropagation();
            if (!settingsRef.current.enableClick) return;
            handleSelect((selectedIndex + 1) % images.length);
          }}
          onPointerOver={() => {
            if (!settingsRef.current.enableHover) return;
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            document.body.style.cursor = "auto";
          }}
        >
          <mesh geometry={heroFrameGeo} position={[0, 0, -0.06]}>
            <meshStandardMaterial
              color="#191d25"
              metalness={0.75}
              roughness={0.25}
            />
          </mesh>
          <mesh geometry={heroGeo}>
            <meshStandardMaterial map={heroTexture} side={THREE.DoubleSide} />
          </mesh>
        </group>
      </Float>

      <mesh
        ref={haloRef}
        position={[0, -2.28, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[orbitRadius - 0.12, orbitRadius + 0.12, 64]} />
        <meshBasicMaterial color={accentColor} transparent opacity={0.45} />
      </mesh>

      <mesh position={[0, -2.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[14, 64]} />
        <meshStandardMaterial
          color="#101319"
          metalness={0.8}
          roughness={floorRoughness}
        />
      </mesh>

      <group ref={orbitRef}>
        {satellites.map((sat) => (
          <PedestalArtwork
            key={sat.key}
            url={sat.url}
            index={sat.index}
            angle={sat.angle}
            radius={orbitRadius}
            isSelected={sat.index === selectedIndex % satelliteCount}
            accentColor={accentColor}
            onSelect={handleSelect}
            settingsRef={settingsRef}
            cardGeo={cardGeo}
            frameGeo={frameGeo}
            pedestalGeo={pedestalGeo}
          />
        ))}
      </group>

      {showSparkles && (
        <Sparkles
          count={75}
          scale={[12, 6, 12]}
          size={2.2}
          speed={0.3}
          color={accentColor}
        />
      )}
    </group>
  );
};

export default MuseumDioramaScene;
