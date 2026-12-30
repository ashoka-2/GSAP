import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import { useControls } from "leva";
import React, { useMemo, useRef, useState } from "react";
import { images as defaultImages } from "../../Data/Images.js";
import { useInteractive3D } from "../../hooks/useInteractive3D.js";
import { useVirtualScroll } from "../../hooks/useVirtualScroll.js";
import ShaderImagePlane from "../shared/ShaderImagePlane.jsx";

const VERTEX_SHADER = /* glsl */ `
  uniform float uVelocity;
  uniform float uCurveStrength;
  uniform float uSkewStrength;
  uniform float uHorizontal;
  uniform float uHover;

  varying vec2 vUv;
  varying float vBend;

  void main() {
    vUv = uv;
    vec3 pos = position;

    float v = clamp(uVelocity, -3.5, 3.5);
    float arch = mix(sin(uv.y * 3.14159265), sin(uv.x * 3.14159265), uHorizontal);
    float bend = arch * v * uCurveStrength;

    pos.z -= abs(bend) * 0.65;
    pos.z += uHover * 0.4 * sin(uv.x * 3.14159265);
    if (uHorizontal > 0.5) {
      pos.y += (uv.x - 0.5) * v * uSkewStrength;
      pos.z += bend;
    } else {
      pos.x += (uv.y - 0.5) * v * uSkewStrength;
      pos.z += bend;
    }

    vBend = v;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uRgbShift;

  varying vec2 vUv;
  varying float vBend;

  void main() {
    float shift = abs(vBend) * uRgbShift;
    float r = texture2D(uTexture, clamp(vUv + vec2(shift, 0.0), 0.001, 0.999)).r;
    float g = texture2D(uTexture, vUv).g;
    float b = texture2D(uTexture, clamp(vUv - vec2(shift, 0.0), 0.001, 0.999)).b;

    gl_FragColor = vec4(r, g, b, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/**
 * Reusable infinite scroll rail with GLSL velocity bend and Leva hover/click/double-click controls.
 */
const ScrollSkewGalleryEffect = ({ images = defaultImages }) => {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const {
    direction,
    gap,
    curveStrength,
    skewStrength,
    rgbShift,
    hoverScale,
    scrollSensitivity,
    autoScroll,
    autoSpeed,
    cardWidth,
    cardHeight,
  } = useControls("Scroll Velocity Skew", {
    direction: { value: "horizontal", options: ["horizontal", "vertical"], label: "Axis" },
    gap: { value: 0.7, min: 0.1, max: 2.5, step: 0.05, label: "Gap" },
    curveStrength: { value: 0.35, min: 0, max: 1.2, step: 0.05, label: "Curve Bend" },
    skewStrength: { value: 0.25, min: 0, max: 1, step: 0.05, label: "Skew Warp" },
    rgbShift: { value: 0.006, min: 0, max: 0.03, step: 0.001, label: "Velocity RGB" },
    hoverScale: { value: 1.12, min: 1, max: 1.4, step: 0.02, label: "Hover Scale" },
    scrollSensitivity: {
      value: 0.004,
      min: 0.001,
      max: 0.015,
      step: 0.0005,
      label: "Scroll Speed",
    },
    autoScroll: { value: false, label: "Auto Scroll" },
    autoSpeed: { value: 1.4, min: -4, max: 4, step: 0.1, label: "Auto Rate" },
    cardWidth: { value: 2.8, min: 1, max: 5, step: 0.1, label: "Width" },
    cardHeight: { value: 3.6, min: 1, max: 5, step: 0.1, label: "Height" },
  });

  const scrollRef = useVirtualScroll({
    sensitivity: scrollSensitivity,
    damping: 7,
    autoScroll,
    autoSpeed,
  });

  const railRef = useRef();
  const velocityRef = useRef(0);
  const isHorizontal = direction === "horizontal";
  const stride = (isHorizontal ? cardWidth : cardHeight) + gap;
  const totalSpan = images.length * stride;

  const { settingsRef, interactionControls } = useInteractive3D({
    clickSpin: 0,
    onClickAction: () => {
      gsap.to(scrollRef.current, {
        target: scrollRef.current.target + stride * settingsRef.current.clickPower,
        duration: 0.85,
        ease: "power3.out",
      });
    },
    onDoubleClickAction: () => {
      gsap.to(scrollRef.current, {
        target: scrollRef.current.target + stride * 3 * settingsRef.current.doubleClickPower,
        duration: 1.0,
        ease: "power4.out",
      });
    },
  });

  useFrame(() => {
    velocityRef.current = scrollRef.current.velocity;
    const group = railRef.current;
    if (!group) return;

    const offset = scrollRef.current.current;
    group.children.forEach((child, index) => {
      const raw = index * stride - offset;
      const wrapped =
        ((((raw + totalSpan / 2) % totalSpan) + totalSpan) % totalSpan) -
        totalSpan / 2;

      if (isHorizontal) {
        child.position.set(wrapped, 0, -Math.abs(wrapped) * 0.06);
      } else {
        child.position.set(0, -wrapped, -Math.abs(wrapped) * 0.06);
      }
    });
  });

  const items = useMemo(
    () => images.map((url, index) => ({ key: index, url })),
    [images]
  );

  const activeHoverScale = interactionControls.enableHover
    ? 1 + (hoverScale - 1) * interactionControls.hoverPower
    : 1;

  return (
    <group ref={railRef}>
      {items.map((item, idx) => (
        <ShaderImagePlane
          key={item.key}
          url={item.url}
          vertexShader={VERTEX_SHADER}
          fragmentShader={FRAGMENT_SHADER}
          width={cardWidth}
          height={cardHeight}
          widthSegments={32}
          heightSegments={32}
          scale={hoveredIdx === idx ? activeHoverScale : 1}
          uniforms={{
            uVelocity: 0,
            uCurveStrength: curveStrength,
            uSkewStrength: skewStrength,
            uRgbShift: rgbShift,
            uHorizontal: isHorizontal ? 1 : 0,
            uHover: hoveredIdx === idx && interactionControls.enableHover ? interactionControls.hoverPower : 0,
          }}
          onPointerOver={(event) => {
            event.stopPropagation();
            if (!interactionControls.enableHover) return;
            setHoveredIdx(idx);
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            setHoveredIdx((prev) => (prev === idx ? null : prev));
            document.body.style.cursor = "auto";
          }}
          onClick={(event) => {
            event.stopPropagation();
            if (!interactionControls.enableClick) return;
            gsap.to(scrollRef.current, {
              target: idx * stride,
              duration: 0.9,
              ease: "power3.out",
            });
          }}
          onDoubleClick={(event) => {
            event.stopPropagation();
            if (!interactionControls.enableDoubleClick) return;
            gsap.to(scrollRef.current, {
              target: scrollRef.current.target + stride * 3 * interactionControls.doubleClickPower,
              duration: 1.0,
              ease: "power4.out",
            });
          }}
          onFrame={(mat) => {
            mat.uniforms.uVelocity.value = velocityRef.current;
          }}
        />
      ))}
    </group>
  );
};

export default ScrollSkewGalleryEffect;
