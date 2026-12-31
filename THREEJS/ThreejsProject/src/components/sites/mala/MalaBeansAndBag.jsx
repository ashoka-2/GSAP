import { useFrame } from "@react-three/fiber";
import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

const BEAN_COUNT = 2400;

/**
 * Creates a creased whole roasted coffee bean geometry with flat grooved underside.
 */
function createCoffeeBeanGeometry() {
  const geo = new THREE.SphereGeometry(0.056, 14, 12);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i) * 0.78;
    const y = pos.getY(i) * 1.15;
    let z = pos.getZ(i) * 0.56;

    // Flatten belly and carve characteristic S-shaped center crease
    if (z < 0.005) {
      z *= 0.42;
      const creaseCenter = Math.sin(y * 28) * 0.007;
      const dist = Math.abs(x - creaseCenter);
      if (dist < 0.015) {
        const depth = (1 - dist / 0.015) * 0.018;
        z += depth;
      }
    }

    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a sculpted gusseted stand-up coffee pouch geometry (wider base, pleated sides,
 * tapered pinched top crimp seam).
 */
function createCoffeeBagGeometry() {
  const wSegs = 28;
  const hSegs = 36;
  const dSegs = 12;
  const geo = new THREE.BoxGeometry(1.48, 2.35, 0.78, wSegs, hSegs, dSegs);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i);

    const tY = THREE.MathUtils.clamp((y + 1.175) / 2.35, 0, 1);

    // Taper depth sharply above shoulder toward flat heat-sealed top crimp
    const depthScale = tY < 0.78 ? 1.0 - tY * 0.14 : THREE.MathUtils.lerp(0.89, 0.055, THREE.MathUtils.smoothstep(tY, 0.78, 1.0));
    z *= depthScale;

    // Subtle organic bulge in belly (tY = 0.25..0.65)
    const belly = Math.sin(Math.min(tY / 0.82, 1) * Math.PI);
    z += Math.sign(z) * belly * 0.065 * (1 - Math.pow(Math.abs(x) / 0.74, 2));

    // Side gusset inward pleat
    if (Math.abs(x) > 0.68 && tY < 0.88) {
      const zNorm = Math.abs(z) / 0.39;
      x *= 1 - (1 - zNorm) * 0.09 * (1 - tY * 0.4);
    }

    // Subtle bottom flare & top crimp wing widening
    const widthScale = tY > 0.85 ? 1 + (tY - 0.85) * 0.18 : 1 - tY * 0.04;
    x *= widthScale;

    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates high-resolution parchment, leaf-green & crimson cherry seal front pouch texture.
 */
function createBagFrontTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1536;
  const ctx = canvas.getContext("2d");

  // Estate leaf green kraft stock ground
  ctx.fillStyle = "#1F4D36";
  ctx.fillRect(0, 0, 1024, 1536);

  // Subtle paper weave lines
  ctx.fillStyle = "rgba(233, 223, 200, 0.03)";
  for (let y = 0; y < 1536; y += 6) {
    ctx.fillRect(0, y, 1024, 1);
  }

  // Heat-sealed horizontal top crimp ribs
  for (let y = 18; y < 96; y += 8) {
    ctx.fillStyle = y % 16 === 0 ? "rgba(0,0,0,0.22)" : "rgba(255,255,255,0.06)";
    ctx.fillRect(0, y, 1024, 4);
  }

  // Central parchment cotton paper wrap label
  ctx.fillStyle = "#E9DFC8";
  ctx.fillRect(116, 260, 792, 990);

  // Hairline roast-brown border
  ctx.strokeStyle = "#2A1810";
  ctx.lineWidth = 4;
  ctx.strokeRect(140, 284, 744, 942);

  // Typography in Fraunces & Work Sans
  ctx.fillStyle = "#2A1810";
  ctx.textAlign = "center";
  ctx.font = "600 132px 'Fraunces', Georgia, serif";
  ctx.fillText("Mala", 512, 520);

  ctx.strokeStyle = "#B3202A";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(410, 585);
  ctx.lineTo(614, 585);
  ctx.stroke();

  ctx.fillStyle = "#2A1810";
  ctx.font = "500 36px 'Work Sans', sans-serif";
  ctx.fillText("Bababudangiri Peaberry", 512, 665);

  ctx.fillStyle = "rgba(42, 24, 16, 0.72)";
  ctx.font = "400 28px 'Work Sans', sans-serif";
  ctx.fillText("Chikmagalur  ·  1,450 m", 512, 725);
  ctx.fillText("Shade grown under silver oak", 512, 1045);
  ctx.fillText("Whole Bean  ·  250 g", 512, 1140);

  // Tactile coffee cherry crimson stamp emblem
  ctx.fillStyle = "#B3202A";
  ctx.beginPath();
  ctx.arc(512, 880, 54, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#E9DFC8";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(512, 880, 42, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function deterministicRand(seed) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * MALA 3D Hero: 2,400 instanced sculpted coffee beans pouring, swirling, forming the estate bag,
 * and resting scattered around the finished sealed pouch.
 */
const MalaBeansAndBag = ({ scrollStateRef, pointerRef, isMobile = false }) => {
  const rootRef = useRef(null);
  const instRef = useRef(null);
  const bagRef = useRef(null);
  const smoothP = useRef(0);

  const beanGeo = useMemo(() => createCoffeeBeanGeometry(), []);
  const bagGeo = useMemo(() => createCoffeeBagGeometry(), []);
  const valveGeo = useMemo(() => new THREE.CylinderGeometry(0.065, 0.065, 0.024, 24), []);
  const bagFrontTex = useMemo(() => createBagFrontTexture(), []);

  const bagMaterials = useMemo(() => {
    const kraftMat = new THREE.MeshStandardMaterial({
      color: "#1F4D36",
      roughness: 0.72,
      metalness: 0.06,
    });
    const frontMat = new THREE.MeshStandardMaterial({
      map: bagFrontTex,
      roughness: 0.62,
      metalness: 0.04,
    });
    // BoxGeometry material order: +x, -x, +y, -y, +z (front), -z (back)
    return [kraftMat, kraftMat, kraftMat, kraftMat, frontMat, kraftMat];
  }, [bagFrontTex]);

  const beanParticles = useMemo(() => {
    const list = [];
    const palette = [
      new THREE.Color("#2D180E"),
      new THREE.Color("#3D2013"),
      new THREE.Color("#4B2818"),
      new THREE.Color("#5A321E"),
    ];

    for (let i = 0; i < BEAN_COUNT; i++) {
      const r1 = deterministicRand(i * 3 + 1);
      const r2 = deterministicRand(i * 3 + 2);
      const r3 = deterministicRand(i * 3 + 3);
      const r4 = deterministicRand(i * 3 + 4);

      // Target position across the gusseted coffee bag volume/shell
      const ty = (r1 - 0.5) * 2.18;
      const tNorm = THREE.MathUtils.clamp((ty + 1.175) / 2.35, 0, 1);
      const zSpread = tNorm < 0.78 ? 0.36 * (1 - tNorm * 0.14) : 0.08;
      // Bias slightly toward outer bag shell for sharp silhouette recognition
      const shellBiased = r2 > 0.25 ? (r3 > 0.5 ? 1 : -1) * (0.72 + r4 * 0.28) : (r3 - 0.5) * 1.4;
      const tx = (r4 - 0.5) * 1.42;
      const tz = THREE.MathUtils.clamp(shellBiased * zSpread, -0.38, 0.38);

      // Ground scatter position around finished bag base for 150 beans
      const scatterAngle = r2 * Math.PI * 2;
      const scatterDist = 0.88 + r3 * 1.05;

      list.push({
        phase: r1,
        radius: 0.4 + r2 * 2.1,
        angle: r3 * Math.PI * 2,
        speed: 0.38 + r4 * 0.42,
        rotOffsetX: r1 * Math.PI * 2,
        rotOffsetY: r2 * Math.PI * 2,
        rotOffsetZ: r3 * Math.PI * 2,
        scale: 0.8 + r4 * 0.48,
        tx,
        ty,
        tz,
        isBaseScatter: i < 150,
        sx: Math.cos(scatterAngle) * scatterDist,
        sy: -1.16 + r4 * 0.015,
        sz: Math.sin(scatterAngle) * scatterDist * 0.58 + 0.14,
        color: palette[i % palette.length],
      });
    }
    return list;
  }, []);

  useEffect(() => {
    const mesh = instRef.current;
    if (!mesh) return;
    for (let i = 0; i < BEAN_COUNT; i++) {
      mesh.setColorAt(i, beanParticles[i].color);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [beanParticles]);

  useEffect(() => {
    return () => {
      beanGeo.dispose();
      bagGeo.dispose();
      valveGeo.dispose();
      bagFrontTex.dispose();
      bagMaterials[0].dispose();
      bagMaterials[4].dispose();
    };
  }, [beanGeo, bagGeo, valveGeo, bagFrontTex, bagMaterials]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const targetP = scrollStateRef ? scrollStateRef.current.progress : 0;
    smoothP.current = THREE.MathUtils.damp(smoothP.current, targetP, 8.5, dt);
    const p = smoothP.current;

    const ptrX = pointerRef ? pointerRef.current.x : 0;
    const ptrY = pointerRef ? pointerRef.current.y : 0;

    if (rootRef.current) {
      const formCenter =
        THREE.MathUtils.smoothstep(p, 0.34, 0.5) * (1 - THREE.MathUtils.smoothstep(p, 0.56, 0.71));
      // Sweep bean monolith left (-0.68) at 50% and restore pouch cleanly right (+0.85) by 75%
      const baseX = isMobile ? 0 : 0.84 * (1 - formCenter * 1.82);
      const baseY = isMobile ? 0.32 : -0.08;
      rootRef.current.position.x = THREE.MathUtils.damp(rootRef.current.position.x, baseX, 7, dt);
      rootRef.current.position.y = THREE.MathUtils.damp(rootRef.current.position.y, baseY, 7, dt);

      const targetYaw =
        THREE.MathUtils.smoothstep(p, 0.45, 0.85) * 0.25 - 0.18 + ptrX * 0.25;
      rootRef.current.rotation.y = THREE.MathUtils.damp(rootRef.current.rotation.y, targetYaw, 6, dt);
      rootRef.current.rotation.x = THREE.MathUtils.damp(rootRef.current.rotation.x, 0.06 - ptrY * 0.1, 6, dt);
    }

    // Coalesce envelope: 0..0.42 pour & swirl -> 0.46..0.60 tight bean form -> 0.64..1.00 seamless bag + scattered floor beans
    const swirl = THREE.MathUtils.smoothstep(p, 0.08, 0.32);
    const snapToBag = THREE.MathUtils.smoothstep(p, 0.2, 0.54);
    const solidBagReveal = THREE.MathUtils.smoothstep(p, 0.5, 0.7);
    const absorbInsideBag = THREE.MathUtils.smoothstep(p, 0.52, 0.67);

    if (bagRef.current) {
      const s = THREE.MathUtils.clamp(solidBagReveal, 0.001, 1);
      bagRef.current.scale.set(s, s, s);
      bagRef.current.visible = s > 0.015;
    }

    const mesh = instRef.current;
    if (mesh) {
      for (let i = 0; i < BEAN_COUNT; i++) {
        const b = beanParticles[i];

        // Pouring stream position along helical gravity cascade
        const streamProgress = (t * b.speed * 0.22 + b.phase) % 1;
        const pourY = THREE.MathUtils.lerp(2.7, -1.7, streamProgress);
        const helixAngle = b.angle + t * (0.65 + swirl * 1.95) + pourY * (0.85 + swirl * 1.3);
        const r = b.radius * (1 - swirl * 0.55);
        const px = Math.cos(helixAngle) * r + (1 - streamProgress) * 0.35 + ptrX * 0.28;
        const pz = Math.sin(helixAngle) * r * 0.78 - ptrY * 0.18;

        // Target coordinate: base-scattered beans settle flat around bag base; absorbed beans tuck inside & vanish cleanly
        let x, y, z, sc, rx, ry, rz;
        if (b.isBaseScatter && p > 0.48) {
          const scatterT = THREE.MathUtils.smoothstep(p, 0.48, 0.72);
          x = THREE.MathUtils.lerp(b.tx, b.sx, scatterT);
          y = THREE.MathUtils.lerp(b.ty, b.sy, scatterT);
          z = THREE.MathUtils.lerp(b.tz, b.sz, scatterT);
          sc = b.scale;
          rx = THREE.MathUtils.lerp(b.rotOffsetX, Math.PI / 2 + (b.phase - 0.5) * 0.25, scatterT);
          ry = THREE.MathUtils.lerp(b.rotOffsetY, 0, scatterT);
          rz = b.rotOffsetZ;
        } else {
          const inward = 1 - absorbInsideBag * 0.65;
          x = THREE.MathUtils.lerp(px, b.tx * inward, snapToBag);
          y = THREE.MathUtils.lerp(pourY, b.ty * inward, snapToBag);
          z = THREE.MathUtils.lerp(pz, b.tz * inward, snapToBag);
          sc = b.scale * (1 - absorbInsideBag);
          rx = b.rotOffsetX + t * (1 - snapToBag * 0.85) * 1.4;
          ry = b.rotOffsetY + t * (1 - snapToBag * 0.85) * 1.1;
          rz = b.rotOffsetZ;
        }

        dummy.position.set(x, y, z);
        dummy.rotation.set(rx, ry, rz);
        dummy.scale.setScalar(sc > 0.01 ? sc : 0);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={rootRef} position={[isMobile ? 0 : 0.78, isMobile ? 0.32 : -0.08, 0]}>
      <instancedMesh ref={instRef} args={[beanGeo, undefined, BEAN_COUNT]} frustumCulled={false}>
        <meshStandardMaterial roughness={0.34} metalness={0.05} />
      </instancedMesh>

      <group ref={bagRef} visible={false} scale={0.001}>
        <mesh geometry={bagGeo} material={bagMaterials} />
        {/* Brushed brass one-way degassing valve centered in upper green kraft panel */}
        <mesh
          geometry={valveGeo}
          position={[0, 0.88, 0.255]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <meshStandardMaterial
            color="#E2B272"
            emissive="#452D0C"
            emissiveIntensity={0.35}
            metalness={0.82}
            roughness={0.28}
          />
        </mesh>
      </group>
    </group>
  );
};

export default MalaBeansAndBag;
