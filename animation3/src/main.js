import './style.css'
import 'lenis/dist/lenis.css'
import Lenis from 'lenis';
import { gsap } from "gsap";
import { SplitText } from 'gsap/SplitText';

import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger,SplitText);

// const lenis = new Lenis();

// lenis.on('scroll', ScrollTrigger.update);

// gsap.ticker.add((time) => {
//   lenis.raf(time * 1000);
// });

// gsap.ticker.lagSmoothing(0);


const split = new SplitText(".title h1",{
  type:"chars,words,lines",
  wordsClass:"titleWord"
});

gsap.from(split.chars,{
  yPercent:100,
  duration:1.2,
  opacity:0,
  ease:"expo.out",
  stagger:{
    each:0.1,
    from:"start"
  },
  
})



