import * as THREE from 'three';

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

/**
 * Generates color, bump, and roughness textures representing tightly wound
 * enameled copper wire strands around a tattoo machine coil bobbin.
 */
export function createCopperCoilTextures() {
  const w = 512;
  const h = 512;

  const colorCanvas = makeCanvas(w, h);
  const bumpCanvas = makeCanvas(w, h);
  const roughCanvas = makeCanvas(w, h);

  const cCtx = colorCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');
  const rCtx = roughCanvas.getContext('2d');

  const strandCount = 46;
  const strandH = h / strandCount;

  for (let i = 0; i < strandCount; i++) {
    const y = i * strandH;
    const jitter = ((Math.sin(i * 12.7) + 1) * 0.5) * 14;

    // Color gradient across each copper wire cross-section
    const cGrad = cCtx.createLinearGradient(0, y, 0, y + strandH);
    cGrad.addColorStop(0.0, '#4a1f0e');
    cGrad.addColorStop(0.28, `rgb(${182 + jitter}, ${96 + jitter * 0.5}, 48)`);
    cGrad.addColorStop(0.5, `rgb(${232 + jitter * 0.6}, ${142 + jitter * 0.5}, 78)`);
    cGrad.addColorStop(0.75, `rgb(${168 + jitter}, 86, 42)`);
    cGrad.addColorStop(1.0, '#361408');
    cCtx.fillStyle = cGrad;
    cCtx.fillRect(0, y, w, strandH + 0.5);

    // Cylindrical wire profile bump map
    const bGrad = bCtx.createLinearGradient(0, y, 0, y + strandH);
    bGrad.addColorStop(0.0, '#101010');
    bGrad.addColorStop(0.5, '#ffffff');
    bGrad.addColorStop(1.0, '#101010');
    bCtx.fillStyle = bGrad;
    bCtx.fillRect(0, y, w, strandH + 0.5);

    // Glossy enamel at crest, matte in crevices
    const rGrad = rCtx.createLinearGradient(0, y, 0, y + strandH);
    rGrad.addColorStop(0.0, '#d8d8d8');
    rGrad.addColorStop(0.5, '#343434');
    rGrad.addColorStop(1.0, '#d8d8d8');
    rCtx.fillStyle = rGrad;
    rCtx.fillRect(0, y, w, strandH + 0.5);
  }

  // Subtle vertical specular brush noise
  cCtx.globalAlpha = 0.06;
  for (let x = 0; x < w; x += 3) {
    cCtx.fillStyle = x % 6 === 0 ? '#ffd6b0' : '#1a0904';
    cCtx.fillRect(x, 0, 1, h);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);

  map.colorSpace = THREE.SRGBColorSpace;
  [map, bumpMap, roughnessMap].forEach((t) => {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
  });

  return { map, bumpMap, roughnessMap };
}

/**
 * Generates an industrial matte-black & aged-brass coil wrap band texture.
 */
export function createCoilBandTexture(label = 'BROCODE // 10-WRAP') {
  const w = 1024;
  const h = 256;
  const canvas = makeCanvas(w, h);
  const ctx = canvas.getContext('2d');

  // Deep matte charcoal tape base
  ctx.fillStyle = '#121216';
  ctx.fillRect(0, 0, w, h);

  // Subtle horizontal fiber weave
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  for (let y = 0; y < h; y += 4) {
    ctx.fillRect(0, y, w, 1);
  }

  // Top & bottom metallic brass pin-stripes
  ctx.fillStyle = '#c99a5b';
  ctx.fillRect(0, 14, w, 4);
  ctx.fillRect(0, h - 18, w, 4);

  // Center stamped emblem & technical typography
  ctx.fillStyle = '#e8e4dc';
  ctx.font = '700 32px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, w * 0.5, h * 0.44);

  ctx.fillStyle = '#c99a5b';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText('CUSTOM COIL · PANVEL · 8.2V DC', w * 0.5, h * 0.67);

  // Ornamental geometric diamond ticks
  ctx.strokeStyle = 'rgba(201, 154, 91, 0.55)';
  ctx.lineWidth = 2;
  [w * 0.14, w * 0.86].forEach((cx) => {
    ctx.beginPath();
    ctx.moveTo(cx, h * 0.5 - 22);
    ctx.lineTo(cx + 22, h * 0.5);
    ctx.lineTo(cx, h * 0.5 + 22);
    ctx.lineTo(cx - 22, h * 0.5);
    ctx.closePath();
    ctx.stroke();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Generates a machined diamond-knurl bump & roughness texture for the grip and thumbscrews.
 */
export function createKnurledGripTextures(repeatX = 12, repeatY = 6) {
  const size = 256;
  const bumpCanvas = makeCanvas(size, size);
  const roughCanvas = makeCanvas(size, size);
  const bCtx = bumpCanvas.getContext('2d');
  const rCtx = roughCanvas.getContext('2d');

  bCtx.fillStyle = '#202020';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#a0a0a0';
  rCtx.fillRect(0, 0, size, size);

  const step = 32;
  for (let y = -step; y < size + step; y += step) {
    for (let x = -step; x < size + step; x += step) {
      const grad = bCtx.createRadialGradient(
        x + step * 0.5,
        y + step * 0.5,
        1,
        x + step * 0.5,
        y + step * 0.5,
        step * 0.52
      );
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.55, '#999999');
      grad.addColorStop(1, '#151515');

      bCtx.fillStyle = grad;
      bCtx.beginPath();
      bCtx.moveTo(x + step * 0.5, y + 2);
      bCtx.lineTo(x + step - 2, y + step * 0.5);
      bCtx.lineTo(x + step * 0.5, y + step - 2);
      bCtx.lineTo(x + 2, y + step * 0.5);
      bCtx.closePath();
      bCtx.fill();

      // Machined peaks are shinier than recessed grooves
      rCtx.fillStyle = '#3b3b3b';
      rCtx.beginPath();
      rCtx.moveTo(x + step * 0.5, y + 6);
      rCtx.lineTo(x + step - 6, y + step * 0.5);
      rCtx.lineTo(x + step * 0.5, y + step - 6);
      rCtx.lineTo(x + 6, y + step * 0.5);
      rCtx.closePath();
      rCtx.fill();
    }
  }

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  [bumpMap, roughnessMap].forEach((t) => {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeatX, repeatY);
    t.anisotropy = 8;
  });

  return { bumpMap, roughnessMap };
}

/**
 * Fine forged/cast iron & CNC micro-grain texture for the frame chassis.
 */
export function createCastIronTextures() {
  const size = 256;
  const bumpCanvas = makeCanvas(size, size);
  const roughCanvas = makeCanvas(size, size);
  const bCtx = bumpCanvas.getContext('2d');
  const rCtx = roughCanvas.getContext('2d');

  const bImg = bCtx.createImageData(size, size);
  const rImg = rCtx.createImageData(size, size);

  let seed = 4219;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let i = 0; i < size * size; i++) {
    const n = rand();
    const bumpVal = Math.floor(110 + n * 55);
    const roughVal = Math.floor(85 + n * 65);
    const idx = i * 4;
    bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = bumpVal;
    bImg.data[idx + 3] = 255;

    rImg.data[idx] = rImg.data[idx + 1] = rImg.data[idx + 2] = roughVal;
    rImg.data[idx + 3] = 255;
  }

  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  [bumpMap, roughnessMap].forEach((t) => {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 3);
  });

  return { bumpMap, roughnessMap };
}

/**
 * Woven nylon clip-cord sleeve texture with subtle copper tracer weave.
 */
export function createBraidedCordTexture() {
  const size = 256;
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#141418';
  ctx.fillRect(0, 0, size, size);

  ctx.lineWidth = 5;
  for (let i = -size; i < size * 2; i += 24) {
    ctx.strokeStyle = i % 72 === 0 ? 'rgba(201, 154, 91, 0.55)' : 'rgba(48, 48, 56, 0.85)';
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + size, size);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(28, 28, 34, 0.8)';
    ctx.beginPath();
    ctx.moveTo(i + size, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(16, 2);
  return map;
}
