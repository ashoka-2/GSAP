import React from 'react'
import {useControls} from "leva";
import FanGroup from './FanGroup.jsx';
const Experience = () => {
    
  return (
    <>
      <ambientLight intensity={5} color={"#fff"}/>
       <FanGroup/>
    </>
  )
}

export default Experience;