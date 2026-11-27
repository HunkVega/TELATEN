import { FABRIC } from '../config.js';

const textures = new Map();

export function motifOpacity(red, green, blue, background) {
  const distance = Math.hypot(red - background[0], green - background[1], blue - background[2]);
  const amount = Math.max(0, Math.min(1, (distance - 24) / 76));
  return Math.round(amount * amount * (3 - 2 * amount) * 255);
}

export function loadFabricTexture(url, background = null) {
  if (!url) return Promise.resolve(null);
  if (textures.has(url)) return textures.get(url);

  const loading = new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = FABRIC.width;
        canvas.height = FABRIC.bottom - FABRIC.top;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        const scale = Math.max(canvas.width / image.naturalWidth, canvas.height / image.naturalHeight);
        const width = image.naturalWidth * scale;
        const height = image.naturalHeight * scale;
        ctx.drawImage(image, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
        if (background) {
          const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
          for (let i = 0; i < pixels.data.length; i += 4) {
            const alpha = motifOpacity(pixels.data[i], pixels.data[i + 1], pixels.data[i + 2], background);
            pixels.data[i + 3] = alpha;
          }
          ctx.putImageData(pixels, 0, 0);
        }
        resolve(canvas);
      } catch (error) {
        reject(error);
      }
    };
    image.onerror = () => reject(new Error('Gambar motif gagal dimuat. Periksa koneksi, lalu pilih pulau lagi.'));
    image.src = url;
  });

  textures.set(url, loading);
  loading.catch(() => textures.delete(url));
  return loading;
}
