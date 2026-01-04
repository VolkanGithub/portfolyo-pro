export const generateTextPositions = (text: string, count: number) => {
  const canvas = document.createElement('canvas');
  canvas.width = 1024; canvas.height = 256;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const positions = new Float32Array(count * 3);
  if (!ctx) return positions;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = 'white';
  ctx.font = 'bold 90px sans-serif'; // Font boyutu optimize edildi [cite: 2026-01-03]
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, canvas.width / 2, canvas.height / 2);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const pixels = [];
  const scaleFactor = 0.022; // Boyutu küçültmek için düşürüldü [cite: 2026-01-03]

  for (let y = 0; y < canvas.height; y += 3) {
    for (let x = 0; x < canvas.width; x += 3) {
      if (imageData.data[(y * canvas.width + x) * 4 + 3] > 128) {
        pixels.push({ 
          x: (x - canvas.width / 2) * scaleFactor + 2, // Sağa hafif ofset [cite: 2026-01-03]
          y: -(y - canvas.height / 2) * scaleFactor 
        });
      }
    }
  }

  for (let i = 0; i < count; i++) {
    const p = pixels[i % pixels.length] || { x: 0, y: 0 };
    positions[i * 3] = p.x;
    positions[i * 3 + 1] = p.y;
    positions[i * 3 + 2] = 0;
  }
  return positions;
};

export const generateArchitectIcon = (count: number) => {
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 512;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const positions = new Float32Array(count * 3);
  if (!ctx) return positions;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = 'white';
  const cx = 256; const cy = 256;

  // Mimar Kaskı Çizimi (Okunabilirliği artırıldı) [cite: 2026-01-03]
  ctx.beginPath();
  ctx.arc(cx, cy - 20, 100, Math.PI, 0); // Üst
  ctx.lineTo(cx + 100, cy + 60);
  ctx.lineTo(cx - 100, cy + 60);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(cx - 115, cy + 60, 230, 25); // Alt siperlik

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const pixels = [];
  const scaleFactor = 0.025; 

  for (let y = 0; y < canvas.height; y += 4) {
    for (let x = 0; x < canvas.width; x += 4) {
      if (imageData.data[(y * canvas.width + x) * 4 + 3] > 128) {
        pixels.push({ x: (x - cx) * scaleFactor, y: -(y - cy) * scaleFactor });
      }
    }
  }

  for (let i = 0; i < count; i++) {
    const p = pixels[i % pixels.length] || { x: 0, y: 0 };
    positions[i * 3] = p.x;
    positions[i * 3 + 1] = p.y;
    positions[i * 3 + 2] = 0;
  }
  return positions;
};