import { useControls } from "leva";
import React, { useMemo } from "react";
import { images as defaultImages } from "../../Data/Images.js";
import ShaderImagePlane from "../shared/ShaderImagePlane.jsx";

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uWindStrength;
  uniform float uFrequency;
  uniform float uSpeed;
  uniform float uPinTop;
  uniform float uPhaseOffset;

  varying vec2 vUv;
  varying float vElevation;

  void main() {
    vUv = uv;
    vec3 pos = position;

    float t = uTime * uSpeed + uPhaseOffset;
    float pin = mix(1.0, 1.0 - smoothstep(0.65, 1.0, uv.y), uPinTop);

    float wave1 = sin(pos.x * uFrequency + t) * cos(pos.y * (uFrequency * 0.65) + t * 0.8);
    float wave2 = sin((pos.x + pos.y) * (uFrequency * 1.4) - t * 1.35) * 0.45;
    float elevation = (wave1 + wave2) * uWindStrength * pin;

    pos.z += elevation;
    pos.x += sin(pos.y * 2.0 + t * 0.7) * uWindStrength * 0.14 * pin;

    vElevation = elevation;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uShading;

  varying vec2 vUv;
  varying float vElevation;

  void main() {
    vec4 texColor = texture2D(uTexture, vUv);
    float foldLight = 1.0 + vElevation * uShading;
    vec3 color = texColor.rgb * clamp(foldLight, 0.65, 1.35);

    gl_FragColor = vec4(color, texColor.a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/**
 * Reusable GLSL cloth/flag simulation effect for one or more image panels.
 */
const ClothWaveEffect = ({ images = defaultImages }) => {
  const {
    panelCount,
    imageOffset,
    windStrength,
    frequency,
    speed,
    pinTop,
    shading,
    planeWidth,
    planeHeight,
    gap,
    wireframe,
  } = useControls("Cloth Wave Controls", {
    panelCount: { value: 3, min: 1, max: 5, step: 1, label: "Panels" },
    imageOffset: {
      value: 0,
      min: 0,
      max: Math.max(0, images.length - 1),
      step: 1,
      label: "Start Image",
    },
    windStrength: { value: 0.35, min: 0, max: 1.2, step: 0.02, label: "Wind" },
    frequency: { value: 2.2, min: 0.5, max: 6, step: 0.1, label: "Frequency" },
    speed: { value: 2.0, min: 0, max: 6, step: 0.1, label: "Speed" },
    pinTop: { value: 0.7, min: 0, max: 1, step: 0.05, label: "Top Pinning" },
    shading: { value: 0.55, min: 0, max: 1.5, step: 0.05, label: "Fold Shade" },
    planeWidth: { value: 2.6, min: 1, max: 5, step: 0.1, label: "Width" },
    planeHeight: { value: 3.6, min: 1, max: 6, step: 0.1, label: "Height" },
    gap: { value: 0.6, min: 0, max: 2, step: 0.05, label: "Gap" },
    wireframe: { value: false, label: "Wireframe" },
  });

  const panels = useMemo(() => {
    const stride = planeWidth + gap;
    const totalWidth = (panelCount - 1) * stride;
    return Array.from({ length: panelCount }, (_, i) => ({
      key: i,
      url: images[(imageOffset + i) % images.length],
      x: i * stride - totalWidth / 2,
      phaseOffset: i * 1.15,
    }));
  }, [images, imageOffset, panelCount, planeWidth, gap]);

  return (
    <group>
      {panels.map((panel) => (
        <ShaderImagePlane
          key={panel.key}
          url={panel.url}
          vertexShader={VERTEX_SHADER}
          fragmentShader={FRAGMENT_SHADER}
          width={planeWidth}
          height={planeHeight}
          widthSegments={44}
          heightSegments={44}
          position={[panel.x, 0, 0]}
          wireframe={wireframe}
          uniforms={{
            uWindStrength: windStrength,
            uFrequency: frequency,
            uSpeed: speed,
            uPinTop: pinTop,
            uShading: shading,
            uPhaseOffset: panel.phaseOffset,
          }}
        />
      ))}
    </group>
  );
};

export default ClothWaveEffect;
