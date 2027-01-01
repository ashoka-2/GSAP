import "./style.css";

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

import {GLTFLoader, RGBELoader} from "three/examples/jsm/Addons.js";




const size = {
  width: window.innerWidth,
  height: window.innerHeight,
};

//Scene
const scene = new THREE.Scene();

const clock = new THREE.Clock();

//Texture loader
// const textureLoader = new THREE.TextureLoader();

// const texture = textureLoader.load('https://images.unsplash.com/photo-1797133786703-2dbe2c38f390?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',

// ()=>{
//   console.log("Texture loaded");
  
// },
// ()=>{
//   console.log("Texture is loading...");
  
// },
// ()=>{
//   console.log("Error in texture loading");
  
// }

// );

// const texture2 = textureLoader.load("https://plus.unsplash.com/premium_photo-1693966067441-71ea2b9f758f?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D")

//Rgbaloader

const envMap = new RGBELoader();
envMap.load("./envMap.hdr",
  (envMap)=>{
    envMap.mapping = THREE.EquirectangularReflectionMapping;

    // scene.background = envMap;
    scene.environment = envMap;
    
  }
)


// //gltf loader

// let mixer;

// const gltfLoader = new GLTFLoader();

// gltfLoader.load('./robot.glb',(gltf)=>{
//   const model = gltf.scene;
//   model.position.y = -3;


//   mixer = new THREE.AnimationMixer(model);
//   const action = mixer.clipAction(gltf.animations[0]);
//   action.play();


//   scene.add(model);

// });


//Camera

const camera = new THREE.PerspectiveCamera(
  75,
  size.width / size.height,
  0.01,
  100,
);

camera.position.z = 6;


// //Lights
const ambientlight = new THREE.AmbientLight(0xffffff,2);
scene.add(ambientlight);


// const directionalLight = new THREE.DirectionalLight(0xffffff,3);
// directionalLight.position.set(1.4,1.7,1.5)
// // scene.add(directionalLight)

// const directionalLightHelper = new THREE.DirectionalLightHelper(directionalLight);
// scene.add(directionalLightHelper);

// const pointLight = new THREE.PointLight(0xffffff,5,3,1);
// pointLight.position.set(0,1,1)
// scene.add(pointLight);

// const pointLightHelper = new THREE.PointLightHelper(pointLight);
// scene.add(pointLightHelper)

//Mesh

const geometry = new THREE.PlaneGeometry(1, 1,32,32);
// const geometry = new THREE.CylinderGeometry( 5, 5, 20, 32 );
// const material = new THREE.MeshStandardMaterial({
//   // map:texture
//   color:0xff0000,
//   metalness:0.9,
//   roughness:0.1
// });
const material = new THREE.ShaderMaterial({
  vertexShader:`

  uniform float uTime;
  void main(){
    
  vec3 pos = position;
  pos.z += sin(pos.x*7.0 + uTime);
  
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos,1.0); 
  }
  
  `,
  
  fragmentShader:` 
  uniform vec3 uColor;
  void main(){
    gl_FragColor = vec4(uColor,1.0);
  }
  `,
  uniforms:{
    uTime:{value:0},
    uColor:{value:new THREE.Color("red")}
    // uFrequency:{value:10},
    // uAmplitude:{value:0.2}
  },
  // wireframe:true,
  side:THREE.DoubleSide
})

const cube = new THREE.Mesh(geometry, material);

const raycaster = new THREE.Raycaster();


//Mouse
const mouse = new THREE.Vector2();

window.addEventListener('mousemove',(e)=>{
  mouse.x = (e.clientX / size.width) * 2 -1;
  mouse.y = -((e.clientY / size.height) * 2 - 1);

  console.log(mouse.x,mouse.y);
  
});



// cube.scale.set(0.5,1,2);
// cube.position.set(0.5,1,2);
// cube.rotation.x = Math.PI/3;

scene.add(cube);

window.addEventListener('click',()=>{

  raycaster.setFromCamera(mouse,camera);

  const intersect = raycaster.intersectObject(cube);
  if(intersect.length){
    fromColor.set("green");
    mixT = 0;
  }

})

//Canvas
const canvas = document.querySelector("#bg");

//Renderer

const renderer = new THREE.WebGLRenderer({
  canvas: canvas,
});

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

renderer.setSize(size.width, size.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

window.addEventListener("resize", () => {
  size.width = window.innerWidth;
  size.height = window.innerHeight;

  camera.aspect = size.width / size.height;
  camera.updateProjectionMatrix();
  renderer.setSize(size.width, size.height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});


const fromColor = new THREE.Color("red");
const toColor = new THREE.Color().setHSL(Math.random(), 0.75, 0.55);
let prevTime = 0;
let mixT = 0;
const transitionSeconds = 2.0;


const animate = () => {
  const elapsed = clock.getElapsedTime();
  const dt = Math.min(elapsed - prevTime, 0.1);
  prevTime = elapsed;

  cube.material.uniforms.uTime.value = elapsed;

  mixT += dt / transitionSeconds;
  if (mixT >= 1) {
    mixT = 0;
    fromColor.copy(toColor);
    toColor.setHSL(Math.random(), 0.75, 0.55);
  }

  cube.material.uniforms.uColor.value.lerpColors(fromColor, toColor, mixT);
  // if(mixer){
  //   mixer.update(delta);
  // }
  // cube.rotation.y = delta;
  // cube.rotation.y += 0.01;
  controls.update();
  renderer.render(scene, camera);

  requestAnimationFrame(animate);
};
animate();
