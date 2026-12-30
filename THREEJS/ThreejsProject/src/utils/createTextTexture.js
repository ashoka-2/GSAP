import * as THREE from "three";

/**
 * Generates a high-DPI Three.js CanvasTexture for editorial 3D typography.
 */
export function createTextTexture({
  text = "SPATIAL MOTION",
  width = 2048,
  height = 512,
  fontSize = 180,
  fontFamily = "Inter, ui-sans-serif, system-ui, sans-serif",
  fontWeight = "800",
  textColor = "#f2f2f2",
  accentColor = "#3566ef",
  backgroundColor = "transparent",
  outlined = false,
  repeatX = 1,
} = {}) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  ctx.clearRect(0, 0, width, height);
  if (backgroundColor !== "transparent") {
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, width, height);
  }

  ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const cy = height / 2;
  if (outlined) {
    ctx.lineWidth = Math.max(4, fontSize * 0.035);
    ctx.strokeStyle = accentColor;
    ctx.strokeText(text, width / 2, cy);
    ctx.fillStyle = textColor;
    ctx.globalAlpha = 0.16;
    ctx.fillText(text, width / 2, cy);
    ctx.globalAlpha = 1;
  } else {
    const grad = ctx.createLinearGradient(0, 0, width, 0);
    grad.addColorStop(0, textColor);
    grad.addColorStop(0.5, accentColor);
    grad.addColorStop(1, textColor);
    ctx.fillStyle = grad;
    ctx.fillText(text, width / 2, cy);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.repeat.set(repeatX, 1);
  texture.needsUpdate = true;
  return texture;
}
