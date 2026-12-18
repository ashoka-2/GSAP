import { useTexture } from '@react-three/drei';
import { useFrame, useLoader } from '@react-three/fiber';
import React, { useRef } from 'react'
import * as THREE from "three";


const Experience = () => {

  const cubeRef = useRef(null);
  useFrame((state,delta)=>{
    
    cubeRef.current.rotation.y += delta;

  })

  const dreiTexture = useTexture("https://images.unsplash.com/photo-1797353687226-3ddffd7dfeff?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D")

  const texture =  useLoader(THREE.TextureLoader,"https://images.unsplash.com/photo-1797353687226-3ddffd7dfeff?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D")

  return (
    <>
    <mesh ref={cubeRef}>
        <boxGeometry />
        <meshBasicMaterial map={dreiTexture}/>
    </mesh>
    </>
  );
  
}

export default Experience