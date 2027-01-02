import "./style.css";

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

import { GLTFLoader, RGBELoader } from "three/examples/jsm/Addons.js";

import { gsap } from "gsap";

const size = {
  width: window.innerWidth,
  height: window.innerHeight,
};

//Scene
const scene = new THREE.Scene();

const clock = new THREE.Clock();

//Texture loader
const textureLoader = new THREE.TextureLoader();

const texture = textureLoader.load(
  "https://images.unsplash.com/photo-1797133786703-2dbe2c38f390?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",

  () => {
    console.log("Texture loaded");
  },
  () => {
    console.log("Texture is loading...");
  },
  () => {
    console.log("Error in texture loading");
  },
);

const texture2 = textureLoader.load(
  "https://plus.unsplash.com/premium_photo-1693966067441-71ea2b9f758f?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
);

//Rgbaloader

const envMap = new RGBELoader();
envMap.load("./envMap.hdr", (envMap) => {
  envMap.mapping = THREE.EquirectangularReflectionMapping;

  // scene.background = envMap;
  scene.environment = envMap;
});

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

camera.position.z = 2;

// //Lights
const ambientlight = new THREE.AmbientLight(0xffffff, 2);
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

const geometry = new THREE.PlaneGeometry(1, 1, 32, 32);
// const geometry = new THREE.CylinderGeometry( 5, 5, 20, 32 );
// const material = new THREE.MeshStandardMaterial({
//   // map:texture
//   color:0xff0000,
//   metalness:0.9,
//   roughness:0.1
// });
const material = new THREE.ShaderMaterial({
  vertexShader: `

  uniform float uTime;
  varying vec2 vUv;

  void main(){
    
  vec3 pos = position;
  // pos.z += sin(pos.x*7.0 + uTime);
  
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos,1.0); 

  vUv = uv;
  }
  
  `,

  fragmentShader: ` 
  varying vec2 vUv;
  uniform sampler2D uTexA;
  uniform sampler2D uTexB;
  uniform float uProgress;
  

// Simplex 2D noise
//
vec3 permute(vec3 x) { return mod(((x*34.0)+1.0)*x, 289.0); }

float snoise(vec2 v){
  const vec4 C = vec4(0.211324865405187, 0.366025403784439,
           -0.577350269189626, 0.024390243902439);
  vec2 i  = floor(v + dot(v, C.yy) );
  vec2 x0 = v -   i + dot(i, C.xx);
  vec2 i1;
  i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute( permute( i.y + vec3(0.0, i1.y, 1.0 ))
  + i.x + vec3(0.0, i1.x, 1.0 ));
  vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy),
    dot(x12.zw,x12.zw)), 0.0);
  m = m*m ;
  m = m*m ;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * ( a0*a0 + h*h );
  vec3 g;
  g.x  = a0.x  * x0.x  + h.x  * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}


  void main(){
    vec2 uv = vUv;  
    vec2 dir = normalize(vec2(0.0,1.0));

    float ripple = sin(uProgress * 3.14159265) * 0.05;

    float gradient = dot(uv - 0.5, dir) + 0.5;

    float noiseAmp = 0.95;
    float n = snoise(uv * 6.0) * noiseAmp;

    float localGradient = gradient + n;

    float edge = 0.55;
    float minSweep = -noiseAmp - edge;
    float maxSweep = 1.0 + noiseAmp + edge;
    float sweep = mix(minSweep, maxSweep, uProgress);

    float mixer = smoothstep(localGradient - edge, localGradient + edge, sweep);

    vec2 uvA = uv - dir * ripple;
    vec2 uvB = uv + dir * ripple;


    vec4 colorA = texture2D(uTexA,uvA);
    vec4 colorB = texture2D(uTexB,uvB);


    vec4 finalColor = mix(colorA,colorB,mixer);
    gl_FragColor = finalColor;
  }
  `,
  uniforms: {
    uTime: { value: 0 },
    uTexA: { value: texture },
    uTexB: { value: texture2 },
    uProgress: { value: 0.0 },
  },
  // wireframe:true,
  side: THREE.DoubleSide,
});

const cube = new THREE.Mesh(geometry, material);

const raycaster = new THREE.Raycaster();

//Mouse
const mouse = new THREE.Vector2();

window.addEventListener("mousemove", (e) => {
  mouse.x = (e.clientX / size.width) * 2 - 1;
  mouse.y = -((e.clientY / size.height) * 2 - 1);

  console.log(mouse.x, mouse.y);
});

// cube.scale.set(0.5,1,2);
// cube.position.set(0.5,1,2);
// cube.rotation.x = Math.PI/3;

scene.add(cube);

window.addEventListener("click", () => {
  raycaster.setFromCamera(mouse, camera);
  const intersect = raycaster.intersectObject(cube);

  if (intersect.length > 0) {
    gsap.to(material.uniforms.uProgress, {
      value: 1.0,
      duration: 3,
      ease: "power3.out",
    });
  }
});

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

const animate = () => {
  const delta = clock.getElapsedTime();

  cube.material.uniforms.uTime.value = delta;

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
