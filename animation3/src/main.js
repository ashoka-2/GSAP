import './style.css'
import 'lenis/dist/lenis.css'
import Lenis from 'lenis';
import { gsap } from "gsap";
import { SplitText } from 'gsap/SplitText';
import { Draggable } from 'gsap/Draggable';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { InertiaPlugin } from 'gsap/InertiaPlugin';

import { Flip } from 'gsap/Flip';
gsap.registerPlugin(ScrollTrigger,SplitText,Draggable,InertiaPlugin,Flip);

// const lenis = new Lenis();

// lenis.on('scroll', ScrollTrigger.update);

// gsap.ticker.add((time) => {
//   lenis.raf(time * 1000);
// });

// gsap.ticker.lagSmoothing(0);


// const split = new SplitText(".title h1",{
//   type:"chars,words,lines",
//   wordsClass:"titleWord"
// });

// gsap.from(split.chars,{
//   yPercent:100,
//   duration:1.2,
//   opacity:0,
//   ease:"expo.out",
//   stagger:{
//     each:0.1,
//     from:"start"
//   },
  
// })



// Draggable.create(".box",{
//   bounds:"#app",
//   edgeResistance:0.8,
//   inertia:true,
//   dragResistance:0.2
// })

const imag = document.querySelector('.specialImage');
const imag2 = document.querySelector('.specialImage2');


imag.addEventListener('click',()=>{


  const state = Flip.getState(imag);
  const state2 = Flip.getState(imag2);

  document.querySelector('.imageShow').appendChild(imag);
  document.querySelector('.imageGallery').appendChild(imag2);
  
  Flip.from(state,{
    duration:1.3,
    ease:"power2.inOut",
    absolute:true,
    scale:true
  })

    Flip.from(state2,{
    duration:1.3,
    ease:"power2.inOut",
    absolute:true,
    scale:true
  })

})
