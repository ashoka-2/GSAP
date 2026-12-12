import "./style.css";
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";

gsap.registerPlugin(CustomEase);

// const box = document.querySelector(".box");

// gsap.to(".box",{
//    y:100,
//    duration:1,
//    ease:"power1.out",
//    repeat:-1,
//    yoyo:true,
// })

// gsap.to([".box",".box2"],{
//   delay: 1,
//    y:"60vh",
//    x:100,
//    duration:1.5,
//    ease:"power1.out",
//    repeat:-1,
//    yoyo:true,
//    backgroundColor:"orange",
//    borderRadius:"50%",
//    scale:0.2
// })

// gsap.from([".box",".box2"],{
//   delay: 1,
//    y:"60vh",
//    x:100,
//    duration:1.5,
//    ease:"power1.out",
//    repeat:-1,
//    yoyo:true,
//    backgroundColor:"orange",
//    borderRadius:"50%",
//    scale:0.2
// })

// gsap.fromTo([".box"],{
//   x:10,
//   borderRadius:20

// },{
//   x:300,
//   y:300,
//   rotation:90,
//    duration:2,
//  ease:"power3.inOut",
//    repeat:-1,
//    yoyo:true,
//   borderRadius:"50%",
//   backgroundColor:"#ff0088ff",
// })

// gsap.to(".box", {
//   duration: 1,
//   ease: "power3.inOut",
//   x: 400,
//   // repeat:-1,
//   // yoyo:true,

//   onComplete: () => {
//     gsap.to(".box", {
//       y: 200,
//       duration: 1,
//       ease: "power3.inOut",
//       backgroundColor:"#ff44f4",

//     });
//   },

// });

// gsap.to(".box", {
//   delay:1,
//   x:100,
//   duration:1,
//   ease:"power3.out",
//   repeat:-1,
//   yoyo:true,
// stagger:0.1
// });

// gsap.to(".box", {
//   delay:1,
//   x:100,
//   duration:1,
//   ease:"power3.out",
//   repeat:-1,
//   yoyo:true,
// stagger:{
//   each:0.1,
//   from:"edges"
// }
// });

// gsap.from("h1 span", {
//   yPercent:100,
//   duration:1.5,
//   ease:"expo.out",
//   opacity:0,
//   stagger:{
//     each:0.1,
//     from:"end"
//   },
// });

// gsap.to(".box1", {
//   delay:1,
//   x:100,
//   duration:1,
//   ease:"power3.out",
//   delay:2

// });

// const tl = gsap.timeline();

// tl.to(".box", {
//   // delay: 1,
//   x: 100,
//   duration: 1,
//   ease: "power3.out",
// })
//   .to(
//     ".box1",
//     {
//       x: 120,
//       y: 30,
//       duration: 1,
//       ease: "power3.out",
//     },
//     "ashok",
//   )
//   .to(".box2", {
//     x: 140,
//     duration: 1,
//     ease: "power3.out",
//   })
//   .to(".box3", {
//     x: 160,
//     duration: 1,
//     ease: "power3.out",
//     rotate: 90,
//   },
// "ashok"
// );

let count = 0;
const loaderCount = document.querySelector(".loaderCount h1");

const interval = setInterval(() => {
  count++;
  loaderCount.innerHTML = `${count}%`;
  if (count === 100) {
    clearInterval(interval);
    landingAnimation();
  }
}, 20);

function landingAnimation() {
  const tl = gsap.timeline();

  tl.to(".loaderCount", {
    opacity: 0,
    duration: 1.6,
    ease: "power3.out",
  })
    .to(".loader", {
      yPercent: -100,
      duration: 1.2,
      ease: "expo.out",
    },"-=1.1")
    .from(".background img", {
      scale: 1.2,
      duration: 1.3,
      ease: "expo.out",
    },"-=0.97")
    .from(".heading h1", {
      yPercent: 100,
      duration: 1.2,
      ease: "expo.out",
    },"-=0.8")
    .from(".subheading h2", {
      yPercent: 100,
      duration: 1.2,
      ease: "expo.out",
    },"-=0.77");
}
