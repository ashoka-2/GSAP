import React from 'react'
import {useControls} from "leva";
const Experience = () => {
    const  {x,y,z}= useControls("Box position",{
        x:{value:0, min:0,max:4,step:0.01,label:'X-Position'},
        y:{value:0, min:0,max:4,step:0.01,label:'Y-Position'},
        z:{value:0, min:0,max:4,step:0.01,label:'Z-Position'},
        
    })
  return (
    <>
       <mesh position={[x,y,z]}>
        <boxGeometry/>
        <meshBasicMaterial color="#ff0000"/>     
       </mesh>
    </>
  )
}

export default Experience;