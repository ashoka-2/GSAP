import { useControls } from "leva";
import React, { useMemo, useRef } from "react";
import { images as defaultImages } from "../Data/Images.js";
import ImagePlane from "./ImagePlane.jsx";
import { useFrame } from "@react-three/fiber";

/**
 * Reusable rotating 3D radial fan of image planes.
 */
const FanGroup = ({ images = defaultImages }) => {
  const {
    numPlanes,
    spreadAngle,
    planeWidth,
    planeHeight,
    positionY,
    rotationYSpeed,
  } = useControls("Book Fan Controls", {
    numPlanes: {
      value: 10,
      min: 2,
      max: 40,
      step: 1,
      label: "No. of planes",
    },
    spreadAngle: {
      value: 360,
      min: 20,
      max: 360,
      step: 1,
      label: "Spread Angle",
    },
    planeWidth: {
      value: 3,
      min: 0.4,
      max: 6,
      step: 0.05,
      label: "Plane Width",
    },
    planeHeight: {
      value: 4,
      min: 0.4,
      max: 6,
      step: 0.05,
      label: "Plane Height",
    },
    positionY: {
      value: -2,
      min: -6,
      max: 6,
      step: 0.05,
      label: "Y position",
    },
    rotationYSpeed: {
      value: 0.5,
      min: -1.5,
      max: 1.5,
      step: 0.05,
      label: "Rotation Y Speed",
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

  const groupRef = useRef();
  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * rotationYSpeed;
    }
  });

  return (
    <group ref={groupRef} position={[0, positionY, -1.5]}>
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
