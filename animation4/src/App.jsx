import React, { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
const App = () => {
  const boxRef = useRef(null);
  const containerRef = useRef(null);

  const {contextSafe} = useGSAP(
    () => {
      gsap.to(boxRef.current, {
        x: 200,
        duration: 1,
        delay: 0.5,
        ease: "power3.inOut",
      });
    },
    { scope: containerRef.current,
      dependencies:[],
      revertOnUpdate:true,
     },
  );

  return (
    <div ref={containerRef}>
      <div ref={boxRef} className="box"></div>
      <button onClick={contextSafe(()=>{
        gsap.to(boxRef.current,{
          x:400,
          duration:1
        })
      })}>Click Me</button>
    </div>
  );
};

export default App;
