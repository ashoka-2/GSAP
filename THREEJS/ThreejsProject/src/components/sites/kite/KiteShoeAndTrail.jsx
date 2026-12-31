import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import React, { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

const TRAIL_COUNT = 220;

function deterministicSeed(i) {
  const x = Math.sin(i * 19.31 + 4.17) * 43758.5453;
  return x - Math.floor(x);
}

function syncShoeShaderUniforms(mats, flex, twist) {
  for (let i = 0; i < mats.length; i++) {
    const sh = mats[i].userData?.kShader;
    if (sh) {
      sh.uniforms.uFlex.value = flex;
      sh.uniforms.uTwist.value = twist;
    }
  }
}

/**
 * KITE 3D Shoe & Scroll-Velocity Aerodynamic Trail:
 * Uses official Khronos MaterialsVariantsShoe GLB augmented with custom GPU twist/flex vertex shader
 * and an instanced streamline particle wake driven by real scroll velocity.
 */
const KiteShoeAndTrail = ({ scrollStateRef, pointerRef, isMobile = false }) => {
  const gltf = useGLTF("/models/sneaker.glb");
  const rootRef = useRef(null);
  const trailRef = useRef(null);
  const smoothP = useRef(0);
  const prevP = useRef(0);
  const smoothVel = useRef(0);

  const shaderMatsRef = useRef([]);
  const flexValRef = useRef(0);
  const twistValRef = useRef(0);

  const { clonedScene, normScale, centerOffset } = useMemo(() => {
    const copy = gltf.scene.clone(true);

    copy.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return;
      const mat = obj.material.clone();
      mat.customProgramCacheKey = () => "kite-shoe-flex-v1";
      mat.onBeforeCompile = (shader) => {
        shader.uniforms.uFlex = { value: 0 };
        shader.uniforms.uTwist = { value: 0 };
        mat.userData.kShader = shader;
        shader.vertexShader =
          `
          uniform float uFlex;
          uniform float uTwist;
          ` + shader.vertexShader;
        shader.vertexShader = shader.vertexShader.replace(
          "#include <begin_vertex>",
          `
          #include <begin_vertex>
          float normAlong = clamp((transformed.x + 0.14) / 0.28, 0.0, 1.0);
          float forefootLift = pow(normAlong, 1.85) * uFlex * 0.058;
          float twistAngle = (normAlong - 0.32) * uTwist * 0.38;
          float cs = cos(twistAngle);
          float sn = sin(twistAngle);
          float ry = transformed.y * cs - transformed.z * sn;
          float rz = transformed.y * sn + transformed.z * cs;
          transformed.z = rz;
          transformed.y = ry + forefootLift;
          `
        );
      };
      obj.material = mat;
    });

    const box = new THREE.Box3().setFromObject(copy);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z, 0.0001);
    const s = 3.55 / maxDim;

    return {
      clonedScene: copy,
      normScale: s,
      centerOffset: [-center.x * s, -center.y * s, -center.z * s],
    };
  }, [gltf.scene]);

  useEffect(() => {
    const mats = [];
    clonedScene.traverse((obj) => {
      if (obj.isMesh && obj.material) {
        mats.push(obj.material);
      }
    });
    shaderMatsRef.current = mats;
    return () => {
      shaderMatsRef.current = [];
      clonedScene.traverse((obj) => {
        if (obj.isMesh && obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
    };
  }, [clonedScene]);

  const trailGeo = useMemo(() => new THREE.CapsuleGeometry(0.014, 0.22, 4, 8), []);

  const trails = useMemo(() => {
    const items = [];
    const cCoral = new THREE.Color("#FF6B57");
    const cMint = new THREE.Color("#B8F2D8");
    const cViolet = new THREE.Color("#7B57FF");
    const palette = [cCoral, cMint, cViolet];

    for (let i = 0; i < TRAIL_COUNT; i++) {
      const r1 = deterministicSeed(i * 5 + 1);
      const r2 = deterministicSeed(i * 5 + 2);
      const r3 = deterministicSeed(i * 5 + 3);
      const r4 = deterministicSeed(i * 5 + 4);
      items.push({
        phase: r1,
        laneY: (r2 - 0.5) * 1.15,
        laneZ: (r3 - 0.5) * 1.1,
        speed: 0.5 + r4 * 0.9,
        baseLen: 0.55 + r2 * 0.9,
        color: palette[i % palette.length],
      });
    }
    return items;
  }, []);

  useEffect(() => {
    const mesh = trailRef.current;
    if (!mesh) return;
    for (let i = 0; i < TRAIL_COUNT; i++) {
      mesh.setColorAt(i, trails[i].color);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [trails]);

  useEffect(() => {
    return () => {
      trailGeo.dispose();
    };
  }, [trailGeo]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const targetP = scrollStateRef ? scrollStateRef.current.progress : 0;
    smoothP.current = THREE.MathUtils.damp(smoothP.current, targetP, 8.5, dt);
    const p = smoothP.current;

    const rawVel = Math.abs(targetP - prevP.current) / Math.max(dt, 0.008);
    prevP.current = targetP;
    smoothVel.current = THREE.MathUtils.damp(
      smoothVel.current,
      Math.min(rawVel * 1.1, 2.4),
      5.5,
      dt
    );
    const speedFactor = THREE.MathUtils.clamp(0.18 + smoothVel.current * 0.85, 0.18, 1.35);

    const ptrX = pointerRef ? pointerRef.current.x : 0;
    const ptrY = pointerRef ? pointerRef.current.y : 0;

    // GPU shader flex & midfoot twist synced to stride scroll curve
    const strideWave = Math.sin(p * Math.PI * 3.0);
    flexValRef.current = THREE.MathUtils.damp(
      flexValRef.current,
      Math.sin(p * Math.PI * 2.0) * 0.85 + smoothVel.current * 0.45,
      7,
      dt
    );
    twistValRef.current = THREE.MathUtils.damp(
      twistValRef.current,
      strideWave * 0.65 + ptrX * 0.35,
      7,
      dt
    );
    syncShoeShaderUniforms(shaderMatsRef.current, flexValRef.current, twistValRef.current);

    if (rootRef.current) {
      const hoverBank = ptrY * 0.14;
      // Rotate from right-side 3/4 (-0.42) -> heel-angle (~1.42 at 50%) -> crisp left-side 3/4 (2.78 at 100%)
      const targetYaw = -0.42 + p * Math.PI * 1.02 + ptrX * 0.28;
      const targetPitch = 0.12 + Math.sin(p * Math.PI * 2.0) * 0.18 - hoverBank;
      const targetRoll = Math.sin(p * Math.PI * 2.2) * 0.14;

      rootRef.current.rotation.y = THREE.MathUtils.damp(rootRef.current.rotation.y, targetYaw, 6.5, dt);
      rootRef.current.rotation.x = THREE.MathUtils.damp(rootRef.current.rotation.x, targetPitch, 6.5, dt);
      rootRef.current.rotation.z = THREE.MathUtils.damp(rootRef.current.rotation.z, targetRoll, 6.5, dt);

      const yPos = (isMobile ? 0.28 : 0.24) + Math.sin(p * Math.PI * 2.0) * 0.14;
      rootRef.current.position.y = THREE.MathUtils.damp(rootRef.current.position.y, yPos, 7, dt);
    }

    // Streamline aerodynamic particle trail emitting cleanly BEHIND the heel (-X <= -1.2)
    const mesh = trailRef.current;
    if (mesh) {
      for (let i = 0; i < TRAIL_COUNT; i++) {
        const tr = trails[i];
        const age = (t * tr.speed * (0.42 + speedFactor * 0.9) + tr.phase) % 1;
        const x = THREE.MathUtils.lerp(-1.22, -3.9, age);
        const y = 0.18 + tr.laneY * (0.38 + age * 0.52) + Math.sin(age * 4 + t * 2) * 0.04;
        const z = tr.laneZ * (0.35 + age * 0.5);

        const stretch = tr.baseLen * (0.35 + speedFactor * 1.6) * Math.sin(age * Math.PI);
        dummy.position.set(x, y, z);
        dummy.rotation.set(0, 0, Math.PI / 2 + 0.05);
        dummy.scale.set(0.6 + speedFactor * 0.3, Math.max(stretch, 0.01), 0.6 + speedFactor * 0.3);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={rootRef} position={[0, isMobile ? 0.28 : 0.22, 0]}>
      <group scale={normScale} position={centerOffset}>
        <primitive object={clonedScene} />
      </group>

      <instancedMesh ref={trailRef} args={[trailGeo, undefined, TRAIL_COUNT]} frustumCulled={false}>
        <meshBasicMaterial transparent opacity={0.85} depthWrite={false} />
      </instancedMesh>
    </group>
  );
};

export default KiteShoeAndTrail;
