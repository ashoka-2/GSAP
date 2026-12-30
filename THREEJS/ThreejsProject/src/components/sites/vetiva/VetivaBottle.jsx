import { useFrame } from "@react-three/fiber";
import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

/**
 * Averages vertex normals across the LatheGeometry phi seam so 360-degree crystal
 * reflections never show a vertical crease.
 */
function smoothLatheSeamNormals(geo, profileCount, radialSegments) {
  geo.computeVertexNormals();
  const normals = geo.attributes.normal;
  const nA = new THREE.Vector3();
  const nB = new THREE.Vector3();
  const rowStride = profileCount;

  for (let row = 0; row < profileCount; row++) {
    const startIdx = row;
    const endIdx = radialSegments * rowStride + row;
    nA.fromBufferAttribute(normals, startIdx);
    nB.fromBufferAttribute(normals, endIdx);
    nA.add(nB).normalize();
    normals.setXYZ(startIdx, nA.x, nA.y, nA.z);
    normals.setXYZ(endIdx, nA.x, nA.y, nA.z);
  }
  normals.needsUpdate = true;
}

function createFlutedFlaconGeometry({
  radialSegments = 240,
  fluteCount = 24,
  fluteDepth = 0.017,
} = {}) {
  const shoulderCurve = new THREE.SplineCurve([
    new THREE.Vector2(1.052, 0.35),
    new THREE.Vector2(1.038, 0.6),
    new THREE.Vector2(0.93, 0.82),
    new THREE.Vector2(0.7, 0.98),
    new THREE.Vector2(0.46, 1.08),
    new THREE.Vector2(0.42, 1.17),
  ]);
  const heelCurve = new THREE.SplineCurve([
    new THREE.Vector2(0.78, -1.55),
    new THREE.Vector2(0.96, -1.51),
    new THREE.Vector2(1.042, -1.34),
    new THREE.Vector2(1.052, -1.08),
  ]);

  const profile = [new THREE.Vector2(0.001, -1.55), ...heelCurve.getPoints(16)];
  for (let y = -0.92; y <= 0.28; y += 0.12) {
    profile.push(new THREE.Vector2(1.052, y));
  }
  profile.push(...shoulderCurve.getPoints(22));
  profile.push(
    new THREE.Vector2(0.42, 1.28),
    new THREE.Vector2(0.42, 1.38),
    new THREE.Vector2(0.465, 1.41),
    new THREE.Vector2(0.465, 1.47),
    new THREE.Vector2(0.35, 1.47)
  );

  const geo = new THREE.LatheGeometry(profile, radialSegments, Math.PI, Math.PI * 2);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);

    if (r > 0.72 && y > -1.36 && y < 0.68) {
      const yFade =
        THREE.MathUtils.smoothstep(y, -1.36, -1.05) *
        (1 - THREE.MathUtils.smoothstep(y, 0.34, 0.68));
      const angleFromFront = Math.abs(Math.atan2(x, z));
      const frontCartoucheMask = THREE.MathUtils.smoothstep(angleFromFront, 0.38, 0.56);
      const theta = Math.atan2(z, x);
      const flute = Math.cos(theta * fluteCount) * fluteDepth * yFade * frontCartoucheMask;
      const scale = (r + flute) / r;
      pos.setX(i, x * scale);
      pos.setZ(i, z * scale);
    }
  }

  smoothLatheSeamNormals(geo, profile.length, radialSegments);
  return geo;
}

function createLiquidCoreGeometry(radialSegments = 160) {
  const bottomCurve = new THREE.SplineCurve([
    new THREE.Vector2(0.72, -1.06),
    new THREE.Vector2(0.86, -1.02),
    new THREE.Vector2(0.905, -0.88),
  ]);

  const profile = [
    new THREE.Vector2(0.001, -1.06),
    ...bottomCurve.getPoints(10),
    new THREE.Vector2(0.905, -0.4),
    new THREE.Vector2(0.905, 0.15),
    new THREE.Vector2(0.902, 0.48),
    new THREE.Vector2(0.888, 0.56),
    new THREE.Vector2(0.83, 0.59),
    new THREE.Vector2(0.58, 0.55),
    new THREE.Vector2(0.24, 0.535),
    new THREE.Vector2(0.001, 0.535),
  ];

  const geo = new THREE.LatheGeometry(profile, radialSegments, Math.PI, Math.PI * 2);
  smoothLatheSeamNormals(geo, profile.length, radialSegments);

  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const deepAmber = new THREE.Color("#732D09");
  const coreAmber = new THREE.Color("#C97B2D");
  const meniscusGlow = new THREE.Color("#EAA852");
  const topDark = new THREE.Color("#8F4212");
  const c = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);

    const t = THREE.MathUtils.clamp((y + 1.06) / 1.65, 0, 1);
    c.copy(deepAmber).lerp(coreAmber, THREE.MathUtils.smoothstep(t, 0.0, 0.65));

    if (y > 0.51) {
      const rimFactor = THREE.MathUtils.smoothstep(r, 0.5, 0.89);
      c.lerp(topDark, 0.45 * (1 - rimFactor));
      c.lerp(meniscusGlow, 0.65 * rimFactor);
    }

    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return geo;
}

function createFacetedStopperGeometry() {
  const facets = 12;
  const profile = [
    new THREE.Vector2(0.001, 1.73),
    new THREE.Vector2(0.42, 1.73),
    new THREE.Vector2(0.47, 1.8),
    new THREE.Vector2(0.59, 1.9),
    new THREE.Vector2(0.63, 2.38),
    new THREE.Vector2(0.56, 2.49),
    new THREE.Vector2(0.38, 2.55),
    new THREE.Vector2(0.001, 2.55),
  ];
  return new THREE.LatheGeometry(profile, facets, Math.PI / facets, Math.PI * 2);
}

function createCollarGeometry(radialSegments = 120) {
  const profile = [
    new THREE.Vector2(0.34, 1.38),
    new THREE.Vector2(0.485, 1.38),
    new THREE.Vector2(0.508, 1.42),
    new THREE.Vector2(0.508, 1.66),
    new THREE.Vector2(0.47, 1.72),
    new THREE.Vector2(0.3, 1.72),
    new THREE.Vector2(0.3, 1.755),
    new THREE.Vector2(0.18, 1.755),
  ];
  const geo = new THREE.LatheGeometry(profile, radialSegments, Math.PI, Math.PI * 2);
  smoothLatheSeamNormals(geo, profile.length, radialSegments);
  return geo;
}

function createLabelTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1280;
  const ctx = canvas.getContext("2d");

  const bgGrad = ctx.createLinearGradient(0, 0, 1024, 1280);
  bgGrad.addColorStop(0, "#F5EDE8");
  bgGrad.addColorStop(0.5, "#F3E9E4");
  bgGrad.addColorStop(1, "#EAE0D9");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1024, 1280);

  ctx.fillStyle = "rgba(59, 10, 20, 0.025)";
  for (let i = 0; i < 900; i++) {
    ctx.fillRect((i * 7919) % 1024, (i * 6271) % 1280, 2, 2);
  }

  ctx.strokeStyle = "#3B0A14";
  ctx.lineWidth = 4;
  ctx.strokeRect(56, 56, 912, 1168);

  ctx.strokeStyle = "rgba(201, 123, 45, 0.45)";
  ctx.lineWidth = 2;
  ctx.strokeRect(74, 74, 876, 1132);

  ctx.fillStyle = "#3B0A14";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "600 162px 'Bodoni Moda', Georgia, serif";
  ctx.fillText("Vetiva", 512, 515);

  ctx.strokeStyle = "#C97B2D";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(418, 622);
  ctx.lineTo(606, 622);
  ctx.stroke();

  ctx.fillStyle = "#5B242E";
  ctx.font = "400 48px 'Jost', sans-serif";
  ctx.fillText("Extrait de Parfum", 512, 702);

  ctx.fillStyle = "rgba(59, 10, 20, 0.72)";
  ctx.font = "400 38px 'Jost', sans-serif";
  ctx.fillText("50 ml", 512, 1082);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * VETIVA Bottle assembly supporting both centered static display and scrubbed Stage 2 disassembly.
 */
const VetivaBottle = ({ scrollStateRef, pointerRef, isMobile = false }) => {
  const rootRef = useRef(null);
  const stopperRef = useRef(null);
  const collarRef = useRef(null);
  const nozzleRef = useRef(null);
  const tubeRef = useRef(null);
  const shellRef = useRef(null);
  const liquidRef = useRef(null);
  const smoothP = useRef(0);

  const bottleGeo = useMemo(() => createFlutedFlaconGeometry(), []);
  const liquidGeo = useMemo(() => createLiquidCoreGeometry(), []);
  const collarGeo = useMemo(() => createCollarGeometry(), []);
  const stopperGeo = useMemo(() => createFacetedStopperGeometry(), []);
  const tubeGeo = useMemo(() => new THREE.CylinderGeometry(0.03, 0.03, 1.05, 24), []);
  const nozzleGeo = useMemo(() => new THREE.CylinderGeometry(0.088, 0.088, 0.075, 32), []);
  const labelRimGeo = useMemo(
    () => new THREE.CylinderGeometry(1.056, 1.056, 1.18, 48, 1, true, -0.36, 0.72),
    []
  );
  const labelPaperGeo = useMemo(
    () => new THREE.CylinderGeometry(1.059, 1.059, 1.12, 48, 1, true, -0.335, 0.67),
    []
  );
  const labelTexture = useMemo(() => createLabelTexture(), []);

  useEffect(() => {
    return () => {
      bottleGeo.dispose();
      liquidGeo.dispose();
      collarGeo.dispose();
      stopperGeo.dispose();
      tubeGeo.dispose();
      nozzleGeo.dispose();
      labelRimGeo.dispose();
      labelPaperGeo.dispose();
      labelTexture.dispose();
    };
  }, [
    bottleGeo,
    liquidGeo,
    collarGeo,
    stopperGeo,
    tubeGeo,
    nozzleGeo,
    labelRimGeo,
    labelPaperGeo,
    labelTexture,
  ]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const targetP = scrollStateRef ? scrollStateRef.current.progress : 0;
    smoothP.current = THREE.MathUtils.damp(smoothP.current, targetP, 8.5, dt);
    const p = smoothP.current;

    const ptrX = pointerRef ? pointerRef.current.x : 0;
    const ptrY = pointerRef ? pointerRef.current.y : 0;

    // Stage A/C vertical uncork/re-seal envelope active cleanly across 8% -> 90%
    const uncork =
      THREE.MathUtils.smoothstep(p, 0.08, 0.24) * (1 - THREE.MathUtils.smoothstep(p, 0.72, 0.92));
    // Stage B lateral deconstruction strictly inside ivory botanical chapter (0.28..0.68),
    // finishing concentric BEFORE the 75% "Sealed at nightfall" beat!
    const open =
      THREE.MathUtils.smoothstep(p, 0.30, 0.45) * (1 - THREE.MathUtils.smoothstep(p, 0.56, 0.69));

    if (rootRef.current) {
      // Shift X gracefully: right editorial column on Arrival/Sealed, centered during 50% deconstruction
      const sideBias = isMobile ? 0 : 1.08 * (1 - open);
      const sealShift = isMobile ? 0 : 0.92 * THREE.MathUtils.smoothstep(p, 0.76, 1.0);
      const baseX = THREE.MathUtils.lerp(sideBias, sealShift, THREE.MathUtils.smoothstep(p, 0.65, 1.0));
      const baseY = isMobile ? 0.34 - uncork * 0.34 - open * 0.16 : -0.34 - uncork * 0.22;

      rootRef.current.position.x = THREE.MathUtils.damp(rootRef.current.position.x, baseX, 8, dt);
      rootRef.current.position.y = THREE.MathUtils.damp(rootRef.current.position.y, baseY, 8, dt);

      const scrollYaw = Math.sin(p * Math.PI * 2) * 0.36 * (1 - open * 0.75);
      rootRef.current.rotation.y = THREE.MathUtils.damp(
        rootRef.current.rotation.y,
        scrollYaw + ptrX * 0.2,
        6,
        dt
      );
      rootRef.current.rotation.x = THREE.MathUtils.damp(
        rootRef.current.rotation.x,
        0.04 + uncork * 0.05 - ptrY * 0.1,
        6,
        dt
      );
    }

    // Total |shell.x - liquid.x| = 2.24 (> sum of radii 1.052 + 0.905 = 1.957) => zero mesh intersection
    const liquidOffsetX = open * 1.1;
    const shellOffsetX = -open * 1.14;

    if (stopperRef.current) {
      stopperRef.current.position.y = uncork * 0.58 + open * 0.2;
      stopperRef.current.position.x = liquidOffsetX;
      stopperRef.current.rotation.y = uncork * 0.75 + open * 0.5;
    }

    if (collarRef.current && nozzleRef.current) {
      const collarLift = uncork * 0.26 + open * 0.1;
      collarRef.current.position.y = collarLift;
      collarRef.current.position.x = liquidOffsetX;
      nozzleRef.current.position.y = 1.74 + collarLift;
      nozzleRef.current.position.x = liquidOffsetX;
    }

    if (tubeRef.current) {
      tubeRef.current.position.y = 0.96 + open * 0.08;
      tubeRef.current.position.x = liquidOffsetX;
    }

    if (shellRef.current) {
      shellRef.current.position.x = shellOffsetX;
      shellRef.current.position.y = 0;
      shellRef.current.position.z = open * 0.08;
    }

    if (liquidRef.current) {
      liquidRef.current.position.x = liquidOffsetX;
      liquidRef.current.position.y = 0;
      liquidRef.current.position.z = 0;
    }
  });

  return (
    <group ref={rootRef} position={[isMobile ? 0 : 1.08, isMobile ? 0.34 : -0.34, 0]}>
      {/* Opaque gradient amber liquid core */}
      <group ref={liquidRef}>
        <mesh geometry={liquidGeo}>
          <meshPhysicalMaterial
            vertexColors
            emissive="#4A1F05"
            emissiveIntensity={0.34}
            roughness={0.14}
            metalness={0.04}
            clearcoat={0.95}
            clearcoatRoughness={0.08}
          />
        </mesh>
      </group>

      {/* Atomizer dip tube visible in upper chamber */}
      <mesh ref={tubeRef} geometry={tubeGeo} position={[0, 0.96, 0]}>
        <meshStandardMaterial
          color="#F3E9E4"
          roughness={0.22}
          metalness={0.12}
          transparent
          opacity={0.44}
        />
      </mesh>

      {/* Outer fluted glass flacon + curved front plaque moving together */}
      <group ref={shellRef}>
        <mesh geometry={bottleGeo}>
          <meshPhysicalMaterial
            color="#fffdfc"
            transmission={1}
            ior={1.52}
            thickness={0.92}
            roughness={0.03}
            metalness={0}
            specularIntensity={1}
            clearcoat={1}
            clearcoatRoughness={0.025}
            attenuationColor="#C98D94"
            attenuationDistance={3.1}
          />
        </mesh>

        <mesh geometry={labelRimGeo} position={[0, -0.22, 0]} renderOrder={1}>
          <meshStandardMaterial
            color="#C9965B"
            metalness={0.9}
            roughness={0.24}
            transparent
            opacity={1}
            depthWrite
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh geometry={labelPaperGeo} position={[0, -0.22, 0]} renderOrder={2}>
          <meshStandardMaterial
            map={labelTexture}
            roughness={0.82}
            metalness={0.02}
            transparent
            opacity={1}
            depthWrite
          />
        </mesh>
      </group>

      {/* Brushed brass collar & oxblood nozzle */}
      <mesh ref={collarRef} geometry={collarGeo}>
        <meshStandardMaterial color="#C89356" metalness={0.92} roughness={0.2} />
      </mesh>
      <mesh ref={nozzleRef} geometry={nozzleGeo} position={[0, 1.74, 0]}>
        <meshStandardMaterial color="#3B0A14" metalness={0.75} roughness={0.28} />
      </mesh>

      {/* 12-faceted smoked rose-oxblood crystal stopper */}
      <mesh ref={stopperRef} geometry={stopperGeo}>
        <meshPhysicalMaterial
          color="#781A2E"
          transmission={0.62}
          ior={1.58}
          thickness={1.05}
          roughness={0.06}
          metalness={0.04}
          clearcoat={1}
          clearcoatRoughness={0.03}
          attenuationColor="#A34457"
          attenuationDistance={2.2}
          flatShading
        />
      </mesh>
    </group>
  );
};

export default VetivaBottle;
