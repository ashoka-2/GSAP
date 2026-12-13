import React, { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
// import AnimateOnX from "./Components/AnimateOnX.jsx";
import { motion, scale } from "motion/react";
const App = () => {
  return (
    <div>
      <div className="page"></div>
      <motion.div
      initial={{opacity:0.5,scale:0.7}}
        // animate={{ x: 500, rotate: 360, y: 500, opacity:1 }}
        transition={{ duration: 1.5,ease:"easeInOut"}}
        // whileHover={{scale:1.5}}
       whileInView={{opacity:1,scale:1,x:300}}
       viewport={{once:false, amount:0.8}}
        className="box"
      ></motion.div>
      <div className="page"></div>

    </div>
  );
};

export default App;
