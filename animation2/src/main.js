import './style.css'
import 'lenis/dist/lenis.css'
import Lenis from 'lenis';
import { gsap } from "gsap";

import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const lenis = new Lenis();

lenis.on('scroll', ScrollTrigger.update);

gsap.ticker.add((time) => {
  lenis.raf(time * 1000);
});

gsap.ticker.lagSmoothing(0);

gsap.set(".imageDiv ",{
  scale:0.3
})

gsap.set(".content",{
  gap: "35rem"
  
})  

const tl = gsap.timeline({
scrollTrigger:{
    trigger:".page2",
    start:"top top",
    end:"top -100%",
    scrub:true,
    pin:true
  } 
})

tl.to(".imageDiv",{
  scale:1,
  ease:"power2.inOut",
  duration:2,
  
}).to(".content",{
  gap:"1rem",
  ease:"power2.inOut",
  duration:1,
  color:"black"
},"<")