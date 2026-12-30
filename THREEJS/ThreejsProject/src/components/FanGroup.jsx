import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import { useControls } from "leva";
import React, { useMemo, useRef } from "react";
import { images as defaultImages } from "../Data/Images.js";
import { useInteractive3D } from "../hooks/useInteractive3D.js";
import ImagePlane from "./ImagePlane.jsx";

/**
 * Reusable rotating 3D radial fan of image planes with hover, click, and double-click controls.
 */
const FanGroup = ({ images = defaultImages }) => {
  const {
    numPlanes,
    spreadAngle,
    planeWidth,
    planeHeight,
    positionY,
    rotationYSpeed,
    tiltX,
    pauseOnHover,
    hoverScale,
  } = useControls("Book Fan Controls", {
    numPlanes: { value: 10, min: 2, max: 40, step: 1, label: "No. of planes" },
    spreadAngle: { value: 360, min: 20, max: 360, step: 1, label: "Spread Angle" },
    planeWidth: { value: 3, min: 0.4, max: 6, step: 0.05, label: "Plane Width" },
    planeHeight: { value: 4, min: 0.4, max: 6, step: 0.05, label: "Plane Height" },
    positionY: { value: -2, min: -6, max: 6, step: 0.05, label: "Y position" },
    rotationYSpeed: { value: 0.5, min: -2.5, max: 2.5, step: 0.05, label: "Spin Speed" },
    tiltX: { value: 0.08, min: -0.6, max: 0.6, step: 0.02, label: "Tilt X" },
    pauseOnHover: { value: false, label: "Pause on Hover" },
    hoverScale: { value: 1.08, min: 1, max: 1.4, step: 0.02, label: "Hover Scale" },
  });

  const groupRef = useRef();
  const spinBurstRef = useRef({ speed: 0, dir: 1 });

  const { animRef, bindInteractions } = useInteractive3D({
    clickSpin: 0,
    onClickAction: () => {
      gsap.fromTo(
        spinBurstRef.current,
        { speed: 3.5 * spinBurstRef.current.dir },
        { speed: 0, duration: 1.0, ease: "power3.out" }
      );
    },
    onDoubleClickAction: () => {
      spinBurstRef.current.dir *= -1;
      gsap.fromTo(
        spinBurstRef.current,
        { speed: 6.0 * spinBurstRef.current.dir },
        { speed: 0, duration: 1.2, ease: "power3.out" }
      );
    },
  });

  const planes = useMemo(() => {
    const count = numPlanes;
    const totalArcRad = (spreadAngle * Math.PI) / 180;
    const step = count > 1 ? totalArcRad / (count - 1) : 0;
    const startingAngle = -totalArcRad / 2;

    return Array.from({ length: count }, (_, i) => {
      const angle = startingAngle + i * step;
      return {
        key: i,
        url: images[i % images.length],
        position: [0, 0, 0],
        rotation: [0, angle, 0],
      };
    });
  }, [images, numPlanes, spreadAngle]);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;
    const inter = animRef.current;
    const activeSpeed =
      pauseOnHover && inter.hover > 0.5
        ? 0
        : rotationYSpeed * spinBurstRef.current.dir;
    group.rotation.y += (activeSpeed + spinBurstRef.current.speed) * delta;
    group.rotation.x = tiltX + inter.hover * 0.05;
    const targetScale = 1 + inter.hover * (hoverScale - 1) + inter.clickPulse * 0.08 + inter.doubleClickBurst * 0.2;
    group.scale.setScalar(targetScale);
  });

  return (
    <group ref={groupRef} position={[0, positionY, -1.5]} {...bindInteractions}>
      {planes.map((plane) => (
        <ImagePlane
          key={plane.key}
          url={plane.url}
          position={plane.position}
          rotation={plane.rotation}
          planeHeight={planeHeight}
          planeWidth={planeWidth}
        />
      ))}
    </group>
  );
};

export default FanGroup;
