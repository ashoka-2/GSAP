import { Sparkles, useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import { useControls } from "leva";
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { images as defaultImages } from "../../Data/Images.js";
import { useInteractive3D } from "../../hooks/useInteractive3D.js";
import { useVirtualScroll } from "../../hooks/useVirtualScroll.js";

const JourneyStation = ({
  url,
  position,
  rotationY,
  frameGeo,
  planeGeo,
  portalGeo,
  accentColor,
  showPortals,
  settingsRef,
}) => {
  const texture = useTexture(url);
  const groupRef = useRef();
  const cardRef = useRef();
  const [hovered, setHovered] = useState(false);

  const handleClick = (event) => {
    event.stopPropagation();
    const s = settingsRef.current;
    if (!s.enableClick || !cardRef.current) return;
    const pop = 1 + 0.24 * s.clickPower;
    gsap.fromTo(
      cardRef.current.scale,
      { x: pop, y: pop, z: pop },
      { x: 1, y: 1, z: 1, duration: 0.75, ease: "elastic.out(1, 0.5)" }
    );
    gsap.to(cardRef.current.rotation, {
      y: `+=${Math.PI * 2 * s.clickPower}`,
      duration: 0.95,
      ease: "power3.out",
    });
  };

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const s = settingsRef.current;
    const targetScale = s.enableHover && hovered ? 1 + 0.12 * s.hoverPower : 1;
    const next = THREE.MathUtils.lerp(
      groupRef.current.scale.x,
      targetScale,
      1 - Math.exp(-8 * delta)
    );
    groupRef.current.scale.setScalar(next);
  });

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={[0, rotationY, 0]}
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
      onClick={handleClick}
    >
      <group ref={cardRef}>
        <mesh geometry={frameGeo} position={[0, 0, -0.05]}>
          <meshStandardMaterial
            color="#1e222b"
            metalness={0.6}
            roughness={0.35}
          />
        </mesh>
        <mesh geometry={planeGeo}>
          <meshStandardMaterial map={texture} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {showPortals && (
        <mesh geometry={portalGeo} position={[0, 0, -0.15]}>
          <meshBasicMaterial
            color={hovered ? "#8aabf8" : accentColor}
            transparent
            opacity={hovered ? 0.85 : 0.4}
          />
        </mesh>
      )}
    </group>
  );
};

/**
 * Reusable scroll-driven 3D spline scene with Leva hover/click/double-click controls.
 */
const ScrollSceneJourneyEffect = ({ images = defaultImages }) => {
  const {
    stations,
    pathSpread,
    pathLength,
    scrollSensitivity,
    autoFly,
    flySpeed,
    showGrid,
    showPortals,
    accentColor,
  } = useControls("Scroll Scene Journey", {
    stations: { value: 10, min: 4, max: 18, step: 1, label: "Stations" },
    pathSpread: { value: 4.5, min: 1, max: 9, step: 0.25, label: "Curve Width" },
    pathLength: { value: 52, min: 24, max: 90, step: 2, label: "Path Depth" },
    scrollSensitivity: {
      value: 0.00035,
      min: 0.0001,
      max: 0.0015,
      step: 0.00005,
      label: "Scroll Speed",
    },
    autoFly: { value: false, label: "Auto Cruise" },
    flySpeed: { value: 0.04, min: -0.2, max: 0.2, step: 0.01, label: "Cruise Rate" },
    showGrid: { value: true, label: "Floor Grid" },
    showPortals: { value: true, label: "Light Rings" },
    accentColor: { value: "#3566ef", label: "Portal Color" },
  });

  const scrollRef = useVirtualScroll({
    sensitivity: scrollSensitivity,
    damping: 5,
    autoScroll: autoFly,
    autoSpeed: flySpeed,
  });

  const worldRef = useRef();
  const surgeRef = useRef({ boost: 0 });

  const { settingsRef } = useInteractive3D({
    clickSpin: 0,
    onClickAction: () => {
      gsap.to(surgeRef.current, {
        boost: `+=${0.06 * settingsRef.current.clickPower}`,
        duration: 0.65,
        ease: "power2.out",
      });
    },
    onDoubleClickAction: () => {
      gsap.to(surgeRef.current, {
        boost: `+=${0.14 * settingsRef.current.doubleClickPower}`,
        duration: 0.9,
        ease: "power3.out",
      });
    },
  });

  const curve = useMemo(() => {
    const pts = [];
    const segments = 6;
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      pts.push(
        new THREE.Vector3(
          Math.sin(t * Math.PI * 2) * pathSpread,
          Math.cos(t * Math.PI * 2) * 0.8,
          -t * pathLength
        )
      );
    }
    return new THREE.CatmullRomCurve3(pts);
  }, [pathSpread, pathLength]);

  const stationItems = useMemo(() => {
    return Array.from({ length: stations }, (_, i) => {
      const t = (i + 0.5) / stations;
      const point = curve.getPointAt(t);
      const tangent = curve.getTangentAt(t);
      const side = i % 2 === 0 ? 1 : -1;
      const lateral = new THREE.Vector3(-tangent.z, 0, tangent.x)
        .normalize()
        .multiplyScalar(side * 2.4);

      const pos = point.clone().add(lateral);
      const rotY = Math.atan2(-tangent.x, -tangent.z) + side * 0.28;

      return {
        key: i,
        url: images[i % images.length],
        position: [pos.x, pos.y + 0.4, pos.z],
        rotationY: rotY,
      };
    });
  }, [stations, curve, images]);

  const frameGeo = useMemo(() => new THREE.BoxGeometry(2.8, 3.6, 0.08), []);
  const planeGeo = useMemo(() => new THREE.PlaneGeometry(2.55, 3.35), []);
  const portalGeo = useMemo(() => new THREE.TorusGeometry(2.6, 0.035, 16, 64), []);

  useEffect(() => {
    return () => {
      frameGeo.dispose();
      planeGeo.dispose();
      portalGeo.dispose();
    };
  }, [frameGeo, planeGeo, portalGeo]);

  useFrame((_, delta) => {
    const world = worldRef.current;
    if (!world) return;

    const rawT = scrollRef.current.current + surgeRef.current.boost;
    const t = ((rawT % 1) + 1) % 1;
    const point = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t);

    const alpha = 1 - Math.exp(-8 * delta);
    world.position.lerp(
      new THREE.Vector3(-point.x, -point.y, -point.z + 6),
      alpha
    );
    const targetYaw = Math.atan2(tangent.x, -tangent.z) * 0.35;
    world.rotation.y = THREE.MathUtils.lerp(world.rotation.y, targetYaw, alpha);
  });

  const handleWorldDoubleClick = (event) => {
    event.stopPropagation();
    if (!settingsRef.current.enableDoubleClick) return;
    gsap.to(surgeRef.current, {
      boost: `+=${0.14 * settingsRef.current.doubleClickPower}`,
      duration: 0.9,
      ease: "power3.out",
    });
  };

  return (
    <group onDoubleClick={handleWorldDoubleClick}>
      <fog attach="fog" args={["#0b0d12", 10, 42]} />
      <group ref={worldRef}>
        <Sparkles
          count={140}
          scale={[pathSpread * 3, 8, pathLength]}
          position={[0, 1, -pathLength / 2]}
          size={2.8}
          speed={0.35}
          color={accentColor}
        />

        {showGrid && (
          <gridHelper
            args={[pathLength * 1.4, 48, accentColor, "#222733"]}
            position={[0, -2.6, -pathLength / 2]}
          />
        )}

        {stationItems.map((item) => (
          <JourneyStation
            key={item.key}
            url={item.url}
            position={item.position}
            rotationY={item.rotationY}
            frameGeo={frameGeo}
            planeGeo={planeGeo}
            portalGeo={portalGeo}
            accentColor={accentColor}
            showPortals={showPortals}
            settingsRef={settingsRef}
          />
        ))}
      </group>
    </group>
  );
};

export default ScrollSceneJourneyEffect;
