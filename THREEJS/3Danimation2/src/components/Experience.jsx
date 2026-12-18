import {
  Environment,
  Instance,
  Instances,
  useGLTF,
  useTexture,
} from "@react-three/drei";
import { useFrame, useLoader } from "@react-three/fiber";
import React, { useRef } from "react";
import * as THREE from "three";

const Experience = () => {
  const cubeRef = useRef(null);
  useFrame((state, delta) => {
    // cubeRef.current.rotation.y += delta;
  });

  const { texture, texture2, matcap } = useTexture({
    matcap: "./matcap.png",
    texture:
      "https://images.unsplash.com/photo-1788253291899-d52951dd52d4?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    texture2:
      "https://plus.unsplash.com/premium_photo-1795645034991-431112a183c0?q=80&w=1042&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
  });

  const handleClick = () => {
    cubeRef.current.material.color.set("green");
  };

  return (
    <>
      <Instances>
        {/* <torusKnotGeometry  /> */}
        <boxGeometry args={[
          Math.random() * 10 - 5,
          Math.random() * 10 - 5,
          Math.random() * 10 - 5
          ]}/>
        <meshMatcapMaterial matcap={matcap} />
        {Array.from({ length: 200 }).map((_, id) => {
          return (
            <Instance
              key={id}
              position={[
                Math.random() * 50 - 25,
                Math.random() * 10 - 5,
                Math.random() * 50 - 25,
              ]}
              scale={Math.random() + 0.25}
            />
          );
        })}
      </Instances>
    </>
  );
};

export default Experience;
