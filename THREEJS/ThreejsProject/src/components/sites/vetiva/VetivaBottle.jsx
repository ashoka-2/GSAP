import React, { useEffect, useMemo } from "react";
import * as THREE from "three";

/**
 * Averages vertex normals across the LatheGeometry phi seam (column 0 and column radialSegments)
 * so 360-degree crystal reflections never show a vertical crease.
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

/**
 * Generates a high-resolution fluted crystal perfume flacon with smooth spline shoulders,
 * thick glass punt base, seamless normals, and a quiet front cartouche where flutes ease out.
 */
function createFlutedFlaconGeometry({
  radialSegments = 240,
  fluteCount = 24,
  fluteDepth = 0.017,
} = {}) {
  const baseControlPoints = [
    new THREE.Vector2(0.001, -1.55),
    new THREE.Vector2(0.84, -1.55),
    new THREE.Vector2(0.99, -1.48),
    new THREE.Vector2(1.048, -1.3),
    new THREE.Vector2(1.052, -0.95),
    new THREE.Vector2(1.052, 0.35),
    new THREE.Vector2(1.035, 0.62),
    new THREE.Vector2(0.92, 0.84),
    new THREE.Vector2(0.68, 0.99),
    new THREE.Vector2(0.45, 1.09),
    new THREE.Vector2(0.42, 1.17),
    new THREE.Vector2(0.42, 1.38),
    new THREE.Vector2(0.465, 1.41),
    new THREE.Vector2(0.465, 1.47),
    new THREE.Vector2(0.35, 1.47),
  ];

  // Subdivide curved shoulder and base while preserving crisp cylinder wall & lip
  const profile = [];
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

  profile.push(baseControlPoints[0]);
  profile.push(...heelCurve.getPoints(16));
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

  // Place Lathe seam at back (-Z) instead of front (+Z)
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
      // Angle around Y axis where 0 = dead-center front (+Z)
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

/**
 * Generates an opaque internal amber liquid core with vertex-shaded depth gradient
 * (deep cognac bottom -> luminous amber heart -> glowing meniscus rim).
 */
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

    // Brighten outer upper meniscus ring; deepen center concave liquid surface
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

/**
 * Generates a 12-faceted architectural smoked-crystal stopper with flat polished crown.
 */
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
  // Rotate half a facet so a flat mirror facet directly faces the camera (+Z)
  return new THREE.LatheGeometry(profile, facets, Math.PI / facets, Math.PI * 2);
}

/**
 * Generates a chamfered brushed-brass neck collar geometry.
 */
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

/**
 * Creates a crisp atelier cotton-paper label texture for the curved front cartouche.
 */
function createLabelTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1280;
  const ctx = canvas.getContext("2d");

  // Warm matte ivory cotton paper stock
  const bgGrad = ctx.createLinearGradient(0, 0, 1024, 1280);
  bgGrad.addColorStop(0, "#F5EDE8");
  bgGrad.addColorStop(0.5, "#F3E9E4");
  bgGrad.addColorStop(1, "#EAE0D9");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1024, 1280);

  // Subtle fiber speckles
  ctx.fillStyle = "rgba(59, 10, 20, 0.025)";
  for (let i = 0; i < 900; i++) {
    const px = ((i * 7919) % 1024);
    const py = ((i * 6271) % 1280);
    ctx.fillRect(px, py, 2, 2);
  }

  // Hairline oxblood inner architectural frame
  ctx.strokeStyle = "#3B0A14";
  ctx.lineWidth = 4;
  ctx.strokeRect(56, 56, 912, 1168);

  ctx.strokeStyle = "rgba(201, 123, 45, 0.45)";
  ctx.lineWidth = 2;
  ctx.strokeRect(74, 74, 876, 1132);

  // Clean engraved serif wordmark
  ctx.fillStyle = "#3B0A14";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "600 162px 'Bodoni Moda', Georgia, serif";
  ctx.fillText("Vetiva", 512, 515);

  // Subtle amber rule under wordmark
  ctx.strokeStyle = "#C97B2D";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(418, 622);
  ctx.lineTo(606, 622);
  ctx.stroke();

  // Delicate Atelier detail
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
 * Stage 1 VETIVA Flacon: seamless fluted crystal bottle, gradient opaque amber liquid,
 * curved cotton-paper & brass cartouche label, brushed brass collar, and faceted smoked crystal stopper.
 */
const VetivaBottle = () => {
  const bottleGeo = useMemo(() => createFlutedFlaconGeometry(), []);
  const liquidGeo = useMemo(() => createLiquidCoreGeometry(), []);
  const collarGeo = useMemo(() => createCollarGeometry(), []);
  const stopperGeo = useMemo(() => createFacetedStopperGeometry(), []);
  const tubeGeo = useMemo(() => new THREE.CylinderGeometry(0.03, 0.03, 1.05, 24), []);
  const nozzleGeo = useMemo(() => new THREE.CylinderGeometry(0.088, 0.088, 0.075, 32), []);

  // Curved cartouche plate seated cleanly along the smooth front glass panel (+Z)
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

  return (
    <group position={[0, -0.32, 0]}>
      {/* Opaque gradient amber liquid core */}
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

      {/* Atomizer dip tube visible through clear upper glass chamber */}
      <mesh geometry={tubeGeo} position={[0, 0.96, 0]}>
        <meshStandardMaterial
          color="#F3E9E4"
          roughness={0.22}
          metalness={0.12}
          transparent
          opacity={0.44}
        />
      </mesh>

      {/* Outer seamless fluted crystal flacon */}
      <mesh geometry={bottleGeo}>
        <meshPhysicalMaterial
          color="#ffffff"
          transmission={1}
          ior={1.52}
          thickness={0.92}
          roughness={0.03}
          metalness={0}
          specularIntensity={1}
          clearcoat={1}
          clearcoatRoughness={0.025}
          attenuationColor="#F3E9E4"
          attenuationDistance={3.4}
        />
      </mesh>

      {/* Curved brass bezel backing & cotton-rag engraved label (transparent=true excludes them from glass transmission capture) */}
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

      {/* Machined brushed-brass collar & oxblood nozzle */}
      <mesh geometry={collarGeo}>
        <meshStandardMaterial
          color="#C89356"
          metalness={0.92}
          roughness={0.2}
        />
      </mesh>
      <mesh geometry={nozzleGeo} position={[0, 1.74, 0]}>
        <meshStandardMaterial
          color="#3B0A14"
          metalness={0.75}
          roughness={0.28}
        />
      </mesh>

      {/* Sculpted 12-faceted smoked rose-oxblood crystal stopper */}
      <mesh geometry={stopperGeo}>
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
