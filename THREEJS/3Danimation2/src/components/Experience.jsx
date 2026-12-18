import { useGLTF, useTexture } from '@react-three/drei';
import { useFrame, useLoader } from '@react-three/fiber';
import React, { useRef } from 'react'
import * as THREE from "three";


const Experience = () => {

  const cubeRef = useRef(null);
  useFrame((state,delta)=>{
    
    cubeRef.current.rotation.y += delta;

  })

  const {texture,texture2} = useTexture({
    texture:"https://images.unsplash.com/photo-1788253291899-d52951dd52d4?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    texture2:"https://plus.unsplash.com/premium_photo-1795645034991-431112a183c0?q=80&w=1042&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    
  })


  const {scene} = useGLTF("./robot.glb") 

  return (
    <>
    {/* <mesh ref={cubeRef}>
        <boxGeometry />
        <meshBasicMaterial map={texture}/>
    </mesh> */}
      <ambientLight intensity={3} color={"#ffffff"}/>
      <primitive ref={cubeRef} object={scene} position={[0,-2,0]}/>

    </>
  );
  
}

export default Experience