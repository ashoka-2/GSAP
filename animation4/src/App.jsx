import React, { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
// import AnimateOnX from "./Components/AnimateOnX.jsx";
import { motion } from "motion/react";
const App = () => {
  return (
    <div>
      <motion.div
      initial={{opacity:0}}
        animate={{ x: 500, rotate: 360, y: 500, opacity:1 }}
        transition={{ duration: 1, delay: 0.1}}
        className="box"
      ></motion.div>
    </div>
  );
};

export default App;
