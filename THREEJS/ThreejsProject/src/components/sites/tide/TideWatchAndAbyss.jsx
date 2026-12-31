import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

const BUBBLE_COUNT = 110;

const CAUSTIC_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const CAUSTIC_FRAG = `
  uniform float uTime;
  uniform float uIntensity;
  uniform vec3 uColor;
  varying vec2 vUv;

  float causticPattern(vec2 p, float t) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    float minDist = 1.0;
    for (int y = -1; y <= 1; y++) {
      for (int x = -1; x <= 1; x++) {
        vec2 neighbor = vec2(float(x), float(y));
        vec2 pt = fract(sin(vec2(dot(i + neighbor, vec2(127.1, 311.7)), dot(i + neighbor, vec2(269.5, 183.3)))) * 43758.5453);
        pt = 0.5 + 0.5 * sin(t + 6.2831 * pt);
        float d = length(neighbor + pt - f);
        minDist = min(minDist, d);
      }
    }
    return pow(minDist, 3.0);
  }

  void main() {
    vec2 uv = (vUv - 0.5) * vec2(9.5, 7.2);
    float c1 = causticPattern(uv + vec2(0.0, uTime * 0.14), uTime * 0.65);
    float c2 = causticPattern(uv * 1.45 - vec2(1.2, uTime * 0.1), uTime * 0.85);
    float ridge = pow(clamp(c1 * 0.75 + c2 * 0.55, 0.0, 1.0), 1.35);
    float rays = 0.55 + 0.45 * sin(vUv.x * 16.0 + uTime * 0.45 + vUv.y * 4.0);
    float verticalFade = smoothstep(0.24, 0.78, vUv.y) * smoothstep(1.0, 0.80, vUv.y);
    float edgeX = smoothstep(0.02, 0.24, vUv.x) * smoothstep(0.98, 0.76, vUv.x);
    float alpha = (ridge * 0.78 + ridge * rays * 0.45) * verticalFade * edgeX * uIntensity;
    if (alpha < 0.008) discard;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

function createGenevaStripesTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#B08D57";
  ctx.fillRect(0, 0, 512, 512);

  for (let x = 0; x < 512; x += 24) {
    const grad = ctx.createLinearGradient(x, 0, x + 24, 0);
    grad.addColorStop(0, "rgba(255,255,255,0.18)");
    grad.addColorStop(0.5, "rgba(0,0,0,0.14)");
    grad.addColorStop(1, "rgba(255,255,255,0.12)");
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, 24, 512);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createGearGeometry(radius = 0.025, teeth = 14, thickness = 0.004) {
  const shape = new THREE.Shape();
  const innerR = radius * 0.8;
  const step = (Math.PI * 2) / (teeth * 2);

  for (let i = 0; i < teeth * 2; i++) {
    const r = i % 2 === 0 ? radius : innerR;
    const a = i * step;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, radius * 0.25, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  return new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
    curveSegments: 12,
  });
}

function seeded(i) {
  const x = Math.sin(i * 41.7 + 9.2) * 43758.5453;
  return x - Math.floor(x);
}

function applyWatchMechanics(parts, handLume, faceLume, secRot, minRot, hourRot, rearReveal) {
  for (let i = 0; i < parts.handMats.length; i++) {
    parts.handMats[i].emissiveIntensity = handLume;
  }
  for (let i = 0; i < parts.faceMats.length; i++) {
    parts.faceMats[i].emissiveIntensity = faceLume;
  }
  // Hands parent node in watch.glb is rotated -90 deg on X, so dial plane rotation uses local Y
  if (parts.handSec) parts.handSec.rotation.y = secRot;
  if (parts.handMin) parts.handMin.rotation.y = minRot;
  if (parts.handHour) parts.handHour.rotation.y = hourRot;
  if (parts.backplate) {
    parts.backplate.position.z = parts.backplateRestZ - rearReveal * 2.6;
    parts.backplate.position.y = parts.backplateRestY - rearReveal * 2.5;
    parts.backplate.position.x = parts.backplateRestX - rearReveal * 1.4;
    parts.backplate.rotation.y = rearReveal * 0.45;
    parts.backplate.visible = rearReveal < 0.75;
  }
}

/**
 * TIDE 3D Chronometer & Abyssal Environment:
 * Official Khronos ChronographWatch GLB with real-time dial luminescence,
 * submarine caustic overhead canopy, rising bubble current, and removable
 * caseback exposing an animated brass horological movement.
 */
const TideWatchAndAbyss = ({ scrollStateRef, pointerRef, isMobile = false }) => {
  const gltf = useGLTF("/models/watch.glb");
  const rootRef = useRef(null);
  const causticMatRef = useRef(null);
  const bubbleRef = useRef(null);
  const movementRef = useRef(null);
  const gearRefs = useRef([]);
  const balanceRef = useRef(null);
  const smoothP = useRef(0);

  const causticUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntensity: { value: 0.35 },
      uColor: { value: new THREE.Color("#CFF5E7") },
    }),
    []
  );

  const genevaTex = useMemo(() => createGenevaStripesTexture(), []);
  const mainGearGeo = useMemo(() => createGearGeometry(0.145, 22, 0.016), []);
  const midGearGeo = useMemo(() => createGearGeometry(0.098, 16, 0.016), []);
  const escapeGearGeo = useMemo(() => createGearGeometry(0.072, 12, 0.014), []);
  const balanceRingGeo = useMemo(() => new THREE.TorusGeometry(0.105, 0.014, 12, 36), []);
  const plateGeo = useMemo(() => new THREE.CylinderGeometry(0.42, 0.42, 0.032, 48), []);
  const backingRingGeo = useMemo(() => new THREE.CylinderGeometry(0.49, 0.49, 0.05, 48), []);
  const rubyGeo = useMemo(() => new THREE.CylinderGeometry(0.022, 0.022, 0.026, 16), []);
  const bubbleGeo = useMemo(() => new THREE.SphereGeometry(0.022, 10, 10), []);

  const bubbles = useMemo(() => {
    const arr = [];
    for (let i = 0; i < BUBBLE_COUNT; i++) {
      arr.push({
        phase: seeded(i * 4 + 1),
        x: (seeded(i * 4 + 2) - 0.5) * 4.4,
        z: (seeded(i * 4 + 3) - 0.5) * 2.6,
        speed: 0.25 + seeded(i * 4 + 4) * 0.45,
        scale: 0.45 + seeded(i * 4 + 5) * 1.15,
      });
    }
    return arr;
  }, []);

  const partsRef = useRef({
    backplate: null,
    backplateRestX: 0,
    backplateRestY: 0,
    backplateRestZ: 0,
    handSec: null,
    handMin: null,
    handHour: null,
    handMats: [],
    faceMats: [],
  });

  const { clonedScene, normScale, centerOffset, bpRootOffset } = useMemo(() => {
    const copy = gltf.scene.clone(true);
    let backplateObj = null;

    copy.traverse((obj) => {
      const cleanName = obj.name.replace(/_/g, " ");
      if (cleanName === "Backplate Khronos") {
        backplateObj = obj;
      }
      if (obj.isMesh && obj.material) {
        const mat = obj.material.clone();
        const isHand = cleanName.includes("Hand") || cleanName === "Hands";
        const isFace = cleanName === "Watch Face";
        if (isHand && "emissive" in mat) {
          mat.userData.lumeRole = "hand";
          mat.emissive = new THREE.Color("#88EAC9");
          mat.emissiveIntensity = 0.06;
        } else if (isFace && "emissive" in mat) {
          mat.userData.lumeRole = "face";
          mat.emissive = new THREE.Color("#32BA98");
          mat.emissiveIntensity = 0.04;
        }
        obj.material = mat;
      }
    });

    copy.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(copy);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z, 0.0001);
    const s = 2.68 / maxDim;
    const cOff = [-center.x * s, -center.y * s, -center.z * s];

    let bpRoot = [0, 0, 0.25];
    if (backplateObj) {
      const bpBox = new THREE.Box3().setFromObject(backplateObj);
      const bpCenter = new THREE.Vector3();
      bpBox.getCenter(bpCenter);
      bpRoot = [
        bpCenter.x * s + cOff[0],
        bpCenter.y * s + cOff[1],
        bpCenter.z * s + cOff[2] + 0.14,
      ];
    }

    return {
      clonedScene: copy,
      normScale: s,
      centerOffset: cOff,
      bpRootOffset: bpRoot,
    };
  }, [gltf.scene]);

  useEffect(() => {
    const parts = {
      backplate: null,
      backplateRestX: 0,
      backplateRestY: 0,
      backplateRestZ: 0,
      handSec: null,
      handMin: null,
      handHour: null,
      handMats: [],
      faceMats: [],
    };
    clonedScene.traverse((obj) => {
      const cleanName = obj.name.replace(/_/g, " ");
      if (cleanName === "Backplate Khronos") {
        parts.backplate = obj;
        parts.backplateRestX = obj.position.x;
        parts.backplateRestY = obj.position.y;
        parts.backplateRestZ = obj.position.z;
      } else if (cleanName === "Hand Seconds") {
        parts.handSec = obj;
      } else if (cleanName === "Hand Minutes") {
        parts.handMin = obj;
      } else if (cleanName === "Hand Hours") {
        parts.handHour = obj;
      }
      if (obj.isMesh && obj.material?.userData?.lumeRole === "hand") {
        parts.handMats.push(obj.material);
      } else if (obj.isMesh && obj.material?.userData?.lumeRole === "face") {
        parts.faceMats.push(obj.material);
      }
    });
    partsRef.current = parts;
  }, [clonedScene]);

  useEffect(() => {
    return () => {
      genevaTex.dispose();
      mainGearGeo.dispose();
      midGearGeo.dispose();
      escapeGearGeo.dispose();
      balanceRingGeo.dispose();
      plateGeo.dispose();
      backingRingGeo.dispose();
      rubyGeo.dispose();
      bubbleGeo.dispose();
      clonedScene.traverse((obj) => {
        if (obj.isMesh && obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
    };
  }, [
    genevaTex,
    mainGearGeo,
    midGearGeo,
    escapeGearGeo,
    balanceRingGeo,
    plateGeo,
    backingRingGeo,
    rubyGeo,
    bubbleGeo,
    clonedScene,
  ]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const targetP = scrollStateRef ? scrollStateRef.current.progress : 0;
    smoothP.current = THREE.MathUtils.damp(smoothP.current, targetP, 18, dt);
    const p = smoothP.current;

    const ptrX = pointerRef ? pointerRef.current.x : 0;
    const ptrY = pointerRef ? pointerRef.current.y : 0;

    // Caustics visibly illuminate upper teal & midwater zone (0..45%), fading gently into abyss
    if (causticMatRef.current) {
      causticMatRef.current.uniforms.uTime.value = t;
      causticMatRef.current.uniforms.uIntensity.value =
        THREE.MathUtils.lerp(0.65, 0.14, THREE.MathUtils.smoothstep(p, 0.25, 0.72));
    }

    const parts = partsRef.current;
    // Controlled Super-LumiNova peak around 50% trench depth without ACES whiteout
    const lumeRamp =
      THREE.MathUtils.smoothstep(p, 0.28, 0.5) *
      (1 - THREE.MathUtils.smoothstep(p, 0.86, 1.0) * 0.55);

    // Caseback unlatches & swings cleanly open between 60% and 88%
    const rearReveal =
      THREE.MathUtils.smoothstep(p, 0.58, 0.7) * (1 - THREE.MathUtils.smoothstep(p, 0.82, 0.92));

    applyWatchMechanics(
      parts,
      0.08 + lumeRamp * 0.88,
      0.04 + lumeRamp * 0.36,
      -t * ((Math.PI * 2) / 60),
      -t * 0.015 - p * 0.4,
      -0.75 - t * 0.0012,
      rearReveal
    );

    if (movementRef.current) {
      movementRef.current.visible = rearReveal > 0.05;
    }

    // Animated mechanical horology gear train inside rear caseback
    if (gearRefs.current[0]) gearRefs.current[0].rotation.z = t * 0.8;
    if (gearRefs.current[1]) gearRefs.current[1].rotation.z = -t * 1.1;
    if (gearRefs.current[2]) gearRefs.current[2].rotation.z = t * 1.46;
    if (balanceRef.current) balanceRef.current.rotation.z = Math.sin(t * 14) * 1.65;

    if (rootRef.current) {
      // Shift watch left at 50% for right-aligned Phosphorescence heading, right everywhere else
      const leftPhase50 =
        THREE.MathUtils.smoothstep(p, 0.36, 0.48) * (1 - THREE.MathUtils.smoothstep(p, 0.56, 0.68));
      const desktopX = isMobile ? 0 : 1.08 - leftPhase50 * 2.02 - rearReveal * 0.16;
      const baseY = isMobile ? 0.32 : -0.04;
      rootRef.current.position.x = THREE.MathUtils.damp(rootRef.current.position.x, desktopX, 14, dt);
      rootRef.current.position.y = THREE.MathUtils.damp(rootRef.current.position.y, baseY, 14, dt);

      // Pivot cleanly to rear 3/4 (+2.18 rad ~ 125 deg) at 75% to look right into exposed watch back, then return -0.36 hero dial at 100%
      const heroBaseYaw = THREE.MathUtils.lerp(-0.34, -0.38, p) + Math.sin(p * Math.PI) * 0.32;
      const diveYaw = heroBaseYaw + rearReveal * 2.55 + ptrX * 0.26;
      const divePitch = 0.14 + rearReveal * 0.22 - ptrY * 0.14;
      rootRef.current.rotation.y = THREE.MathUtils.damp(rootRef.current.rotation.y, diveYaw, 14, dt);
      rootRef.current.rotation.x = THREE.MathUtils.damp(rootRef.current.rotation.x, divePitch, 14, dt);
    }

    // Ascending underwater micro-bubbles
    const bMesh = bubbleRef.current;
    if (bMesh) {
      for (let i = 0; i < BUBBLE_COUNT; i++) {
        const b = bubbles[i];
        const age = (t * b.speed * 0.18 + b.phase) % 1;
        const y = THREE.MathUtils.lerp(-2.2, 2.5, age);
        const wobbleX = Math.sin(t * 1.8 + b.phase * 12) * 0.08;
        dummy.position.set(b.x + wobbleX, y, b.z);
        dummy.scale.setScalar(b.scale * Math.sin(age * Math.PI));
        dummy.updateMatrix();
        bMesh.setMatrixAt(i, dummy.matrix);
      }
      bMesh.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <>
      {/* Shimmering underwater Voronoi caustic light curtain stretched past viewport bounds */}
      <mesh position={[0, 1.8, -4.8]} rotation={[0.04, 0, 0]}>
        <planeGeometry args={[28, 24]} />
        <shaderMaterial
          ref={causticMatRef}
          vertexShader={CAUSTIC_VERT}
          fragmentShader={CAUSTIC_FRAG}
          uniforms={causticUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Sparse rising marine bubbles */}
      <instancedMesh ref={bubbleRef} args={[bubbleGeo, undefined, BUBBLE_COUNT]} frustumCulled={false}>
        <meshPhysicalMaterial
          color="#CFF5E7"
          roughness={0.08}
          metalness={0.1}
          transparent
          opacity={0.42}
          depthWrite={false}
        />
      </instancedMesh>

      <group ref={rootRef} position={[isMobile ? 0 : 1.08, isMobile ? 0.32 : -0.04, 0]}>
        <group scale={normScale} position={centerOffset}>
          <primitive object={clonedScene} />
        </group>

        {/* Warm jewelers key light inside wrist loop to illuminate open brass calibre */}
        <pointLight position={[bpRootOffset[0], bpRootOffset[1] + 0.35, bpRootOffset[2] - 0.85]} intensity={2.4} distance={3.5} color="#F7DBA8" />

        {/* Precision brass horology movement seated flush inside opened watch caseback */}
        <group ref={movementRef} position={bpRootOffset} scale={1.42} visible={false}>
          <mesh geometry={backingRingGeo} position={[0, 0, 0.036]} rotation={[Math.PI / 2, 0, 0]}>
            <meshStandardMaterial color="#0A1418" metalness={0.85} roughness={0.42} />
          </mesh>
          <mesh geometry={plateGeo} rotation={[Math.PI / 2, 0, 0]}>
            <meshStandardMaterial
              map={genevaTex}
              color="#B08D57"
              metalness={0.88}
              roughness={0.28}
            />
          </mesh>
          <mesh
            ref={(el) => {
              gearRefs.current[0] = el;
            }}
            geometry={mainGearGeo}
            position={[-0.08, 0.06, -0.024]}
          >
            <meshStandardMaterial color="#D4B074" metalness={0.94} roughness={0.2} />
          </mesh>
          <mesh
            ref={(el) => {
              gearRefs.current[1] = el;
            }}
            geometry={midGearGeo}
            position={[0.11, 0.02, -0.024]}
          >
            <meshStandardMaterial color="#9FB5C4" metalness={0.92} roughness={0.22} />
          </mesh>
          <mesh
            ref={(el) => {
              gearRefs.current[2] = el;
            }}
            geometry={escapeGearGeo}
            position={[0.02, -0.13, -0.024]}
          >
            <meshStandardMaterial color="#B08D57" metalness={0.94} roughness={0.22} />
          </mesh>
          <mesh ref={balanceRef} geometry={balanceRingGeo} position={[-0.09, -0.11, -0.032]}>
            <meshStandardMaterial color="#E0BE80" metalness={0.95} roughness={0.18} />
          </mesh>
          <mesh geometry={rubyGeo} position={[0.11, 0.02, -0.028]} rotation={[Math.PI / 2, 0, 0]}>
            <meshPhysicalMaterial
              color="#B3202A"
              emissive="#47070D"
              emissiveIntensity={0.4}
              roughness={0.08}
              metalness={0.1}
            />
          </mesh>
        </group>
      </group>
    </>
  );
};

export default TideWatchAndAbyss;
