import React, { Suspense, useEffect } from "react";
import { useTexture } from "@react-three/drei";
import { EFFECTS } from "../Data/effects.js";
import { images as defaultImages } from "../Data/Images.js";

const Experience = ({
  activeEffectId,
  images = defaultImages,
  scrollProgressRef,
  siteVariant,
}) => {
  useEffect(() => {
    useTexture.preload(images);
  }, [images]);

  const activeEffect =
    EFFECTS.find((effect) => effect.id === activeEffectId) || EFFECTS[0];
  const ActiveComponent = activeEffect.component;

  return (
    <>
      <ambientLight intensity={2.0} color="#ffffff" />
      <directionalLight position={[5, 8, 6]} intensity={1.8} color="#ffffff" />
      <Suspense fallback={null}>
        <ActiveComponent
          key={activeEffect.id}
          images={images}
          scrollProgressRef={scrollProgressRef}
          siteVariant={siteVariant}
        />
      </Suspense>
    </>
  );
};

export default Experience;
