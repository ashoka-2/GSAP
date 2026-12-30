import React, { useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Leva } from "leva";
import Experience from "./components/Experience";

const isDev = import.meta.env.DEV;

const App = () => {
  const [showDebug, setShowDebug] = useState(false);

  return (
    <div className="parent">
      {/* Keep Leva mounted so default values in FanGroup still work,
          but hide the panel in production or when toggled off */}
      <Leva hidden={!isDev || !showDebug} />

      {/* Show the Debug button only in development */}
      {isDev && (
        <button
          onClick={() => setShowDebug((prev) => !prev)}
          style={{
            position: "fixed",
            bottom: "16px",
            left: "16px",
            zIndex: 1000,
            padding: "8px 12px",
            background: "#181c20",
            color: "#fff",
            border: "1px solid #3c424a",
            borderRadius: "6px",
            cursor: "pointer",
          }}
        >
          {showDebug ? "Hide Debug" : "Debug"}
        </button>
      )}

      <Canvas>
        <OrbitControls />
        <Experience />
      </Canvas>
    </div>
  );
};

export default App;