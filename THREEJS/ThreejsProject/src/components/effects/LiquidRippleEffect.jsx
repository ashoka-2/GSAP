import gsap from "gsap";
import { useControls } from "leva";
import React, { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { images as defaultImages } from "../../Data/Images.js";
import { useInteractive3D } from "../../hooks/useInteractive3D.js";
import ShaderImagePlane from "../shared/ShaderImagePlane.jsx";

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uHover;
  uniform float uRippleStrength;
  uniform float uRippleFrequency;
  uniform float uRippleSpeed;
  uniform float uAmbientRipple;
  uniform float uSplash;

  varying vec2 vUv;
  varying float vWave;

  void main() {
    vUv = uv;
    vec3 pos = position;

    float pointerDist = distance(uv, uPointer);
    float pointerRipple = sin(pointerDist * uRippleFrequency - uTime * uRippleSpeed)
      * exp(-pointerDist * 4.5) * (uHover + uSplash * 1.8);

    float ambientDist = distance(uv, vec2(0.5 + sin(uTime * 0.6) * 0.15, 0.5 + cos(uTime * 0.5) * 0.15));
    float ambientWave = sin(ambientDist * (uRippleFrequency * 0.75) - uTime * (uRippleSpeed * 0.8))
      * exp(-ambientDist * 2.5) * uAmbientRipple;

    float wave = (pointerRipple + ambientWave) * uRippleStrength;
    pos.z += wave;
    vWave = wave;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uHover;
  uniform float uDistortion;
  uniform float uRippleFrequency;
  uniform float uRippleSpeed;
  uniform float uAmbientRipple;
  uniform float uSplash;

  varying vec2 vUv;
  varying float vWave;

  void main() {
    vec2 dirPointer = vUv - uPointer;
    float dPointer = length(dirPointer) + 0.0001;
    float ripple1 = sin(dPointer * uRippleFrequency - uTime * uRippleSpeed)
      * exp(-dPointer * 4.5) * (uHover + uSplash * 1.8);

    vec2 ambientCenter = vec2(0.5 + sin(uTime * 0.6) * 0.15, 0.5 + cos(uTime * 0.5) * 0.15);
    vec2 dirAmbient = vUv - ambientCenter;
    float dAmbient = length(dirAmbient) + 0.0001;
    float ripple2 = sin(dAmbient * (uRippleFrequency * 0.75) - uTime * (uRippleSpeed * 0.8))
      * exp(-dAmbient * 2.5) * uAmbientRipple;

    vec2 offset = (normalize(dirPointer) * ripple1 + normalize(dirAmbient) * ripple2) * uDistortion;

    float r = texture2D(uTexture, clamp(vUv + offset * 1.15, 0.001, 0.999)).r;
    float g = texture2D(uTexture, clamp(vUv + offset, 0.001, 0.999)).g;
    float b = texture2D(uTexture, clamp(vUv + offset * 0.85, 0.001, 0.999)).b;

    vec3 color = vec3(r, g, b);
    color += vec3(0.08, 0.12, 0.18) * max(vWave, 0.0) * 1.4;

    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/**
 * Reusable interactive liquid ripple shader with click splash, cycle, and double-click spin.
 */
const LiquidRippleEffect = ({ images = defaultImages }) => {
  const [clickOffset, setClickOffset] = useState(0);

  const {
    imageIndex,
    rippleStrength,
    rippleFrequency,
    rippleSpeed,
    distortion,
    ambientRipple,
    cycleOnClick,
    hoverTilt,
    planeWidth,
    planeHeight,
  } = useControls("Liquid Ripple Controls", {
    imageIndex: {
      value: 0,
      min: 0,
      max: Math.max(0, images.length - 1),
      step: 1,
      label: "Image Index",
    },
    rippleStrength: { value: 0.35, min: 0, max: 1.2, step: 0.02, label: "Wave Height" },
    rippleFrequency: { value: 26, min: 6, max: 50, step: 1, label: "Frequency" },
    rippleSpeed: { value: 6, min: 0.5, max: 14, step: 0.2, label: "Speed" },
    distortion: { value: 0.035, min: 0, max: 0.12, step: 0.002, label: "Refraction" },
    ambientRipple: { value: 0.45, min: 0, max: 1.5, step: 0.05, label: "Ambient Drop" },
    cycleOnClick: { value: true, label: "Cycle on Click" },
    hoverTilt: { value: 0.18, min: 0, max: 0.6, step: 0.02, label: "Hover Tilt" },
    planeWidth: { value: 4.5, min: 1.5, max: 7, step: 0.1, label: "Width" },
    planeHeight: { value: 5.5, min: 1.5, max: 7, step: 0.1, label: "Height" },
  });

  const pointerUvRef = useRef(new THREE.Vector2(0.5, 0.5));
  const splashRef = useRef({ value: 0 });
  const initialPointer = useMemo(() => new THREE.Vector2(0.5, 0.5), []);

  const { animRef, bindInteractions } = useInteractive3D({
    clickSpin: 0,
    onClickAction: () => {
      gsap.fromTo(
        splashRef.current,
        { value: 1.2 },
        { value: 0, duration: 1.0, ease: "power3.out" }
      );
      if (cycleOnClick) {
        setClickOffset((prev) => prev + 1);
      }
    },
  });

  const url = images[(imageIndex + clickOffset) % images.length];

  return (
    <ShaderImagePlane
      url={url}
      vertexShader={VERTEX_SHADER}
      fragmentShader={FRAGMENT_SHADER}
      width={planeWidth}
      height={planeHeight}
      widthSegments={64}
      heightSegments={64}
      uniforms={{
        uPointer: initialPointer,
        uHover: 0,
        uSplash: 0,
        uRippleStrength: rippleStrength,
        uRippleFrequency: rippleFrequency,
        uRippleSpeed: rippleSpeed,
        uDistortion: distortion,
        uAmbientRipple: ambientRipple,
      }}
      {...bindInteractions}
      onPointerMove={(event) => {
        bindInteractions.onPointerMove(event);
        if (event.uv) {
          pointerUvRef.current.copy(event.uv);
        }
      }}
      onFrame={(mat, mesh, _, delta) => {
        const inter = animRef.current;
        mat.uniforms.uPointer.value.lerp(pointerUvRef.current, 0.25);
        mat.uniforms.uHover.value = inter.hover;
        mat.uniforms.uSplash.value = splashRef.current.value + inter.doubleClickBurst * 2;
        if (mesh) {
          const alpha = 1 - Math.exp(-8 * delta);
          mesh.rotation.y = THREE.MathUtils.lerp(
            mesh.rotation.y,
            inter.pointerX * hoverTilt * inter.hover + inter.spinY,
            alpha
          );
          mesh.rotation.x = THREE.MathUtils.lerp(
            mesh.rotation.x,
            -inter.pointerY * hoverTilt * inter.hover,
            alpha
          );
        }
      }}
    />
  );
};

export default LiquidRippleEffect;
