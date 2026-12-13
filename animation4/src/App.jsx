import React, { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
// import AnimateOnX from "./Components/AnimateOnX.jsx";
const App = () => {
  const boxRef = useRef([]);
  const containerRef = useRef(null);

  useGSAP(
    () => {
      gsap.to(boxRef.current, {
        x: 200,
        duration: 1,
        delay: 0.5,
        ease: "power3.inOut",
        stagger:0.6
      });
    },
    { scope: containerRef.current,
      dependencies:[],
      revertOnUpdate:true,
     },
  );

  return (
    <div ref={containerRef}>
      <div ref={(elem)=>boxRef.current.push(elem)} className="box"></div>
      <div ref={(elem)=>boxRef.current.push(elem)} className="box1"></div>
      <div ref={(elem)=>boxRef.current.push(elem)} className="box"></div>

    
    </div>
  );
};

export default App;
