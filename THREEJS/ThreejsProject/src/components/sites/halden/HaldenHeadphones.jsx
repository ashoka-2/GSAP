import { useFrame } from "@react-three/fiber";
import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

/**
 * Generates seamless radial micro-perforation CNC speaker grille texture + normal-like bump contrast.
 */
function createAcousticGrilleTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#2A2E35";
  ctx.fillRect(0, 0, 512, 512);

  // Subtle radial brushed grain
  for (let r = 20; r < 250; r += 3) {
    ctx.strokeStyle = r % 6 === 0 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.06)";
    ctx.beginPath();
    ctx.arc(256, 256, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Precision concentric CNC micro-holes
  ctx.fillStyle = "#0B0D10";
  const rings = 9;
  for (let ring = 1; ring <= rings; ring++) {
    const radius = ring * 21;
    const count = Math.max(8, Math.floor((Math.PI * 2 * radius) / 15));
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + (ring % 2) * 0.1;
      const x = 256 + Math.cos(a) * radius;
      const y = 256 + Math.sin(a) * radius;
      ctx.beginPath();
      ctx.arc(x, y, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Generates a high-contrast copper-on-cobalt acoustic damping PCB texture.
 */
function createPcbTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#111C4E";
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = "#D49553";
  ctx.lineWidth = 2.5;
  for (let r = 56; r <= 216; r += 26) {
    ctx.beginPath();
    ctx.arc(256, 256, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Precision radial solder pads & trace spokes
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(256 + Math.cos(a) * 56, 256 + Math.sin(a) * 56);
    ctx.lineTo(256 + Math.cos(a) * 216, 256 + Math.sin(a) * 216);
    ctx.stroke();

    ctx.fillStyle = "#E8BA7A";
    ctx.beginPath();
    ctx.arc(256 + Math.cos(a) * 185, 256 + Math.sin(a) * 185, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Generates coiled copper wire horizontal striations for voice-coil winding realism.
 */
function createCoilBumpTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  for (let y = 0; y < 256; y++) {
    const v = Math.floor(128 + Math.sin(y * 1.15) * 95);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, 256, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 2);
  return tex;
}

/**
 * Generates subtle pebbled lambskin leather micro-bump map for ear cushions & crown pad.
 */
function createLeatherBumpTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4200; i++) {
    const x = (i * 7919) % 256;
    const y = (i * 6271) % 256;
    const tone = i % 2 === 0 ? 175 : 75;
    ctx.fillStyle = `rgba(${tone},${tone},${tone},0.38)`;
    ctx.beginPath();
    ctx.arc(x, y, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 5);
  return tex;
}

function createDiaphragmGeometry() {
  const pts = [
    new THREE.Vector2(0.001, 0.08),
    new THREE.Vector2(0.14, 0.065),
    new THREE.Vector2(0.28, 0.015),
    new THREE.Vector2(0.39, -0.045),
    new THREE.Vector2(0.45, -0.015),
    new THREE.Vector2(0.51, -0.048),
  ];
  return new THREE.LatheGeometry(pts, 64);
}

function createOuterCupGeometry() {
  const pts = [
    new THREE.Vector2(0.001, 0.18),
    new THREE.Vector2(0.47, 0.18),
    new THREE.Vector2(0.555, 0.135),
    new THREE.Vector2(0.59, 0.05),
    new THREE.Vector2(0.59, -0.14),
    new THREE.Vector2(0.57, -0.165),
    new THREE.Vector2(0.52, -0.155),
    new THREE.Vector2(0.52, 0.08),
  ];
  return new THREE.LatheGeometry(pts, 72);
}

/**
 * Multi-layer HALDEN studio monitor headphones.
 * Every left & right earcup opens along its true normal outward axis across 6 CNC/acoustic layers.
 */
const HaldenHeadphones = ({ scrollStateRef, pointerRef, isMobile = false }) => {
  const rootRef = useRef(null);
  const leftLayersRef = useRef([]);
  const rightLayersRef = useRef([]);
  const smoothP = useRef(0);

  const grilleTex = useMemo(() => createAcousticGrilleTexture(), []);
  const pcbTex = useMemo(() => createPcbTexture(), []);
  const coilBump = useMemo(() => createCoilBumpTexture(), []);
  const leatherBump = useMemo(() => createLeatherBumpTexture(), []);

  const bandGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.98, 0.16, 0),
      new THREE.Vector3(-0.92, 0.88, 0),
      new THREE.Vector3(-0.48, 1.32, 0),
      new THREE.Vector3(0, 1.44, 0),
      new THREE.Vector3(0.48, 1.32, 0),
      new THREE.Vector3(0.92, 0.88, 0),
      new THREE.Vector3(0.98, 0.16, 0),
    ]);
    return new THREE.TubeGeometry(curve, 80, 0.072, 16, false);
  }, []);

  const crownPadGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.62, 1.18, 0),
      new THREE.Vector3(-0.34, 1.32, 0),
      new THREE.Vector3(0, 1.37, 0),
      new THREE.Vector3(0.34, 1.32, 0),
      new THREE.Vector3(0.62, 1.18, 0),
    ]);
    return new THREE.TubeGeometry(curve, 48, 0.082, 16, false);
  }, []);

  const yokeGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.04, 0.50, 0),
      new THREE.Vector3(0.06, 0.42, -0.34),
      new THREE.Vector3(0.03, 0.18, -0.58),
      new THREE.Vector3(0.01, 0.0, -0.59),
    ]);
    return new THREE.TubeGeometry(curve, 36, 0.034, 14, false);
  }, []);

  const collarGeo = useMemo(() => new THREE.CylinderGeometry(0.086, 0.086, 0.16, 24), []);
  const pivotGeo = useMemo(() => new THREE.CylinderGeometry(0.062, 0.062, 0.11, 24), []);
  const earpadGeo = useMemo(() => new THREE.TorusGeometry(0.48, 0.145, 32, 72), []);
  const baffleGeo = useMemo(() => new THREE.CylinderGeometry(0.582, 0.582, 0.115, 64), []);
  const diaphragmGeo = useMemo(() => createDiaphragmGeometry(), []);
  const coilGeo = useMemo(() => new THREE.CylinderGeometry(0.22, 0.22, 0.11, 48, 1, true), []);
  const magnetGeo = useMemo(() => new THREE.CylinderGeometry(0.29, 0.29, 0.095, 48), []);
  const pcbGeo = useMemo(() => new THREE.CylinderGeometry(0.49, 0.49, 0.024, 56), []);
  const cupGeo = useMemo(() => createOuterCupGeometry(), []);
  const cobaltRingGeo = useMemo(() => new THREE.TorusGeometry(0.568, 0.013, 20, 72), []);
  const grilleDiscGeo = useMemo(() => new THREE.CylinderGeometry(0.475, 0.475, 0.022, 56), []);

  useEffect(() => {
    return () => {
      grilleTex.dispose();
      pcbTex.dispose();
      coilBump.dispose();
      leatherBump.dispose();
      bandGeo.dispose();
      crownPadGeo.dispose();
      yokeGeo.dispose();
      collarGeo.dispose();
      pivotGeo.dispose();
      earpadGeo.dispose();
      baffleGeo.dispose();
      diaphragmGeo.dispose();
      coilGeo.dispose();
      magnetGeo.dispose();
      pcbGeo.dispose();
      cupGeo.dispose();
      cobaltRingGeo.dispose();
      grilleDiscGeo.dispose();
    };
  }, [
    grilleTex,
    pcbTex,
    coilBump,
    leatherBump,
    bandGeo,
    crownPadGeo,
    yokeGeo,
    collarGeo,
    pivotGeo,
    earpadGeo,
    baffleGeo,
    diaphragmGeo,
    coilGeo,
    magnetGeo,
    pcbGeo,
    cupGeo,
    cobaltRingGeo,
    grilleDiscGeo,
  ]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const targetP = scrollStateRef ? scrollStateRef.current.progress : 0;
    smoothP.current = THREE.MathUtils.damp(smoothP.current, targetP, 8.5, dt);
    const p = smoothP.current;

    const ptrX = pointerRef ? pointerRef.current.x : 0;
    const ptrY = pointerRef ? pointerRef.current.y : 0;

    // Asymmetric explosion envelope peaking cleanly at p ~ 0.48..0.54
    const explode =
      THREE.MathUtils.smoothstep(p, 0.14, 0.46) * (1 - THREE.MathUtils.smoothstep(p, 0.58, 0.86));
    const rightPhase =
      THREE.MathUtils.smoothstep(p, 0.62, 0.72) * (1 - THREE.MathUtils.smoothstep(p, 0.84, 0.94));
    const microVibe = Math.sin(state.clock.elapsedTime * 16) * (0.004 + Math.abs(ptrX) * 0.008);

    if (rootRef.current) {
      const targetX = isMobile ? 0 : 0.72 * (1 - explode) - 0.96 * rightPhase;
      const baseY = isMobile ? 0.4 : -0.08 + explode * 0.2;
      rootRef.current.position.x = THREE.MathUtils.damp(
        rootRef.current.position.x,
        targetX,
        7,
        dt
      );
      rootRef.current.position.y = THREE.MathUtils.damp(rootRef.current.position.y, baseY, 7, dt);

      const rotY = -0.35 + THREE.MathUtils.smoothstep(p, 0.1, 0.52) * 0.88 - THREE.MathUtils.smoothstep(p, 0.58, 1.0) * 0.65;
      const rotX = 0.08 + explode * 0.12 - ptrY * 0.14;
      rootRef.current.rotation.y = THREE.MathUtils.damp(rootRef.current.rotation.y, rotY + ptrX * 0.28, 6, dt);
      rootRef.current.rotation.x = THREE.MathUtils.damp(rootRef.current.rotation.x, rotX, 6, dt);
    }

    // Layer distances from inner earpad -> outer CNC cap (along outward earcup X)
    const offsets = [-0.04, 0.22, 0.54, 0.84, 1.12, 1.48];
    const applyOffsets = (refs, dir) => {
      offsets.forEach((o, i) => {
        const g = refs.current[i];
        if (!g) return;
        const v = i === 2 ? microVibe * dir : 0;
        g.position.x = dir * (o * explode) + v;
      });
    };

    applyOffsets(leftLayersRef, -1);
    applyOffsets(rightLayersRef, 1);
  });

  const renderEarcup = (side) => {
    const dir = side === "left" ? -1 : 1;
    const refs = side === "left" ? leftLayersRef : rightLayersRef;

    return (
      <group position={[dir * 0.94, -0.34, 0]} rotation={[0, 0, dir * -0.04]}>
        {/* Machined steel headband slider collar + curved CNC gimbal yoke */}
        <mesh
          geometry={collarGeo}
          position={[dir * 0.04, 0.51, 0]}
          scale={[1, 1, 1.4]}
        >
          <meshStandardMaterial color="#8E949E" metalness={0.9} roughness={0.26} />
        </mesh>
        <mesh
          geometry={yokeGeo}
          position={[dir * 0.02, 0, 0]}
          scale={[dir, 1, 1]}
        >
          <meshStandardMaterial color="#9BA2AC" metalness={0.92} roughness={0.22} />
        </mesh>
        {/* Rotary gimbal pivot boss */}
        <mesh
          geometry={pivotGeo}
          position={[dir * 0.01, 0, -0.58]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <meshStandardMaterial color="#7C838E" metalness={0.9} roughness={0.24} />
        </mesh>

        {/* Layer 0: Perforated Lambskin Ear Cushion */}
        <group
          ref={(el) => {
            refs.current[0] = el;
          }}
        >
          <mesh
            geometry={earpadGeo}
            position={[-dir * 0.10, 0, 0]}
            rotation={[0, Math.PI / 2, 0]}
            scale={[0.88, 1.16, 0.92]}
          >
            <meshStandardMaterial
              color="#1A1D22"
              roughness={0.78}
              metalness={0.04}
              bumpMap={leatherBump}
              bumpScale={0.015}
            />
          </mesh>
          <mesh
            geometry={grilleDiscGeo}
            position={[-dir * 0.13, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
            scale={[0.82, 1, 1.05]}
          >
            <meshStandardMaterial color="#121417" roughness={0.92} metalness={0.04} />
          </mesh>
        </group>

        {/* Layer 1: Graphite Baffle Chassis (nested flush with outer cup) */}
        <group
          ref={(el) => {
            refs.current[1] = el;
          }}
        >
          <mesh
            geometry={baffleGeo}
            position={[dir * 0.02, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
            scale={[1.08, 1, 0.94]}
          >
            <meshStandardMaterial color="#2C3037" metalness={0.76} roughness={0.34} />
          </mesh>
        </group>

        {/* Layer 2: Beryllium Transducer Diaphragm */}
        <group
          ref={(el) => {
            refs.current[2] = el;
          }}
        >
          <mesh
            geometry={diaphragmGeo}
            position={[dir * 0.055, 0, 0]}
            rotation={[0, 0, -dir * (Math.PI / 2)]}
          >
            <meshPhysicalMaterial
              color="#D9DFE7"
              metalness={0.94}
              roughness={0.16}
              clearcoat={0.5}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>

        {/* Layer 3: Copper Voice Coil & Neodymium Motor */}
        <group
          ref={(el) => {
            refs.current[3] = el;
          }}
        >
          <mesh
            geometry={coilGeo}
            position={[dir * 0.075, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <meshStandardMaterial
              color="#C8783A"
              metalness={0.9}
              roughness={0.24}
              bumpMap={coilBump}
              bumpScale={0.018}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh
            geometry={magnetGeo}
            position={[dir * 0.115, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <meshStandardMaterial color="#9BA1AA" metalness={0.94} roughness={0.18} />
          </mesh>
        </group>

        {/* Layer 4: Cobalt Acoustic Damping PCB */}
        <group
          ref={(el) => {
            refs.current[4] = el;
          }}
        >
          <mesh
            geometry={pcbGeo}
            position={[dir * 0.14, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <meshStandardMaterial map={pcbTex} roughness={0.44} metalness={0.22} />
          </mesh>
        </group>

        {/* Layer 5: Outer CNC Aluminum Housing, Grille & Precision Cobalt Chamfer Ring */}
        <group
          ref={(el) => {
            refs.current[5] = el;
          }}
        >
          <mesh
            geometry={cupGeo}
            position={[dir * 0.185, 0, 0]}
            rotation={[0, 0, -dir * (Math.PI / 2)]}
          >
            <meshStandardMaterial color="#252930" metalness={0.82} roughness={0.3} />
          </mesh>
          <mesh
            geometry={grilleDiscGeo}
            position={[dir * 0.36, 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <meshStandardMaterial map={grilleTex} metalness={0.78} roughness={0.38} />
          </mesh>
          <mesh
            geometry={cobaltRingGeo}
            position={[dir * 0.255, 0, 0]}
            rotation={[0, Math.PI / 2, 0]}
          >
            <meshStandardMaterial
              color="#2743FF"
              emissive="#10209E"
              emissiveIntensity={0.22}
              metalness={0.62}
              roughness={0.24}
            />
          </mesh>
        </group>
      </group>
    );
  };

  return (
    <group ref={rootRef} position={[isMobile ? 0 : 0.72, isMobile ? 0.36 : -0.1, 0]}>
      {/* Spring-steel headband arch */}
      <mesh geometry={bandGeo} scale={[1, 1, 1.45]}>
        <meshStandardMaterial color="#C9CED6" metalness={0.92} roughness={0.22} />
      </mesh>
      {/* Inner lambskin crown cushion */}
      <mesh geometry={crownPadGeo} scale={[1, 1, 1.55]}>
        <meshStandardMaterial
          color="#1E2025"
          roughness={0.75}
          metalness={0.05}
          bumpMap={leatherBump}
          bumpScale={0.015}
        />
      </mesh>

      {renderEarcup("left")}
      {renderEarcup("right")}
    </group>
  );
};

export default HaldenHeadphones;
