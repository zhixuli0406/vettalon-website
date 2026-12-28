const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

const clamp = (value) => Math.max(0, Math.min(1, value));

function documentField(x, y, left, top, width, height, tilt) {
  const u = x - left - (y - top) * tilt;
  const v = y - top;
  if (u < 0 || u > width || v < 0 || v > height || u - v > width - 26) return 0;

  const edge = Math.min(u, width - u, v, height - v, width - 26 - u + v);
  if (edge < 2) return 0.9;

  const row = Math.floor((v - 28) / 12);
  const indent = 14 + (row % 4) * 6;
  const lineLength = width * (0.48 + 0.48 * Math.sin(row * 13.1) ** 2);
  const code = v > 28 && (v - 28) % 12 < 2 && u > indent && u < lineLength;
  return code ? 0.82 : 0.12 + Math.sin(u * 0.033 - v * 0.07) ** 2 * 0.34;
}

export function createOpticalRadar(canvas) {
  const ctx = canvas.getContext('2d');
  const plate = document.createElement('canvas');
  const dots = plate.getContext('2d');
  if (!ctx || !dots) return null;

  let width = 0;
  let height = 0;
  let scale = 1;

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = plate.width = Math.round(width * scale);
    canvas.height = plate.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    dots.setTransform(scale, 0, 0, scale, 0, 0);

    const step = width < 640 ? 3 : 4;
    const cx = width * 0.58;
    const cy = height * 0.57;
    const radius = Math.min(width * 0.47, height * 0.55);
    const docWidth = Math.min(width * 0.36, 460);
    const docHeight = height * 0.48;

    for (let y = 0, row = 0; y < height; y += step, row += 1) {
      for (let x = 0, col = 0; x < width; x += step, col += 1) {
        const distance = Math.hypot(x - cx, y - cy);
        const ring = distance < radius && (distance % (radius / 5) < 2 || Math.abs(x - cx) < 2 || Math.abs(y - cy) < 2);
        const rear = documentField(x, y, width * 0.56, height * 0.27, docWidth * 0.83, docHeight, -0.16);
        const front = documentField(x, y, width * 0.30, height * 0.33, docWidth, docHeight, -0.16);
        const signal = Math.max(front, rear * 0.70, ring ? 0.44 : 0);
        const light = clamp(signal * (0.62 + 0.38 * Math.sin((x + y) * 0.017) ** 2));
        if (light <= (BAYER[row % 4][col % 4] + 0.5) / 16) continue;
        dots.fillStyle = signal > 0.7 ? '#6c7179' : '#454950';
        dots.fillRect(x, y, 1, 1);
      }
    }
  }

  function draw(progress) {
    if (!width || !height) return;
    const y = Math.round(height * progress);
    ctx.clearRect(0, 0, width, height);
    ctx.globalAlpha = 0.19;
    ctx.drawImage(plate, 0, 0, width, height);
    ctx.globalAlpha = 1;
    if (y > 0) {
      ctx.drawImage(plate, 0, 0, plate.width, y * scale, 0, 0, width, y);
    }

    if (progress < 1) {
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(0, y, width, 1);
    }
  }

  return { resize, draw };
}
