import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const OUT_DIR = resolve(process.cwd(), 'public', 'icons');
mkdirSync(OUT_DIR, { recursive: true });

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePNG(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0; // filter none
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function blendPixel(rgba, w, x, y, r, g, b, a) {
  if (x < 0 || y < 0 || x >= w) return;
  const idx = (y * w + x) * 4;
  if (idx + 3 >= rgba.length) return;
  const sa = Math.max(0, Math.min(1, a));
  const da = rgba[idx + 3] / 255;
  const outA = sa + da * (1 - sa);
  if (outA <= 0) return;
  rgba[idx] = Math.round((r * sa + rgba[idx] * da * (1 - sa)) / outA);
  rgba[idx + 1] = Math.round((g * sa + rgba[idx + 1] * da * (1 - sa)) / outA);
  rgba[idx + 2] = Math.round((b * sa + rgba[idx + 2] * da * (1 - sa)) / outA);
  rgba[idx + 3] = Math.round(outA * 255);
}

function roundedRectSDF(px, py, cx, cy, hw, hh, radius) {
  const dx = Math.abs(px - cx) - (hw - radius);
  const dy = Math.abs(py - cy) - (hh - radius);
  const ox = Math.max(dx, 0);
  const oy = Math.max(dy, 0);
  return Math.hypot(ox, oy) + Math.min(Math.max(dx, dy), 0) - radius;
}

function generateIcon(size) {
  const rgba = Buffer.alloc(size * size * 4);
  const cx = size / 2;
  const cy = size / 2;
  const pad = size * 0.04;
  const half = size / 2 - pad;
  const radius = size * 0.24;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const px = x + 0.5;
      const py = y + 0.5;

      // Background rounded square with subtle indigo-to-slate gradient
      const bgDist = roundedRectSDF(px, py, cx, cy, half, half, radius);
      const bgAlpha = Math.max(0, Math.min(1, 0.5 - bgDist));
      if (bgAlpha > 0) {
        const t = (x + y) / (2 * size);
        const r = Math.round(24 + t * 28);
        const g = Math.round(30 + t * 24);
        const b = Math.round(52 + t * 62);
        blendPixel(rgba, size, x, y, r, g, b, bgAlpha);

        // Subtle inner highlight border
        const borderDist = Math.abs(bgDist + size * 0.015);
        const borderAlpha = Math.max(0, Math.min(1, 0.5 - borderDist + 0.5)) * 0.18 * bgAlpha;
        if (borderAlpha > 0 && py < size * 0.65) {
          blendPixel(rgba, size, x, y, 199, 210, 254, borderAlpha);
        }

        // 2x2 XY Context grid tiles representing Kuliah, Kerja, Belajar, Umum
        const tileGap = size * 0.075;
        const tileSize = size * 0.215;
        const tileRadius = size * 0.055;
        const offset = tileSize / 2 + tileGap / 2;
        const tiles = [
          { dx: -offset, dy: -offset, color: [129, 140, 248] }, // Kuliah (indigo)
          { dx: offset, dy: -offset, color: [52, 211, 153] },   // Kerja (emerald)
          { dx: -offset, dy: offset, color: [251, 191, 36] },   // Belajar (amber)
          { dx: offset, dy: offset, color: [148, 163, 184] },   // Umum (slate)
        ];

        for (const tile of tiles) {
          const td = roundedRectSDF(
            px,
            py,
            cx + tile.dx,
            cy + tile.dy,
            tileSize / 2,
            tileSize / 2,
            tileRadius,
          );
          const ta = Math.max(0, Math.min(1, 0.5 - td));
          if (ta > 0) {
            blendPixel(rgba, size, x, y, tile.color[0], tile.color[1], tile.color[2], ta);
          }
        }
      }
    }
  }

  return encodePNG(size, size, rgba);
}

for (const size of [16, 32, 48, 128]) {
  const png = generateIcon(size);
  const path = resolve(OUT_DIR, `icon-${size}.png`);
  writeFileSync(path, png);
  console.log(`Generated ${path} (${png.length} bytes)`);
}
