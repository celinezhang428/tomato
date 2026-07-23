import { CHUNK_SIZE } from './constants.js';

export function worldToChunk(x, y, z) {
  return {
    cx: Math.floor(x / CHUNK_SIZE),
    cy: Math.floor(y / CHUNK_SIZE),
    cz: Math.floor(z / CHUNK_SIZE),
  };
}

export function worldToLocal(x, y, z) {
  return {
    lx: ((x % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE,
    ly: ((y % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE,
    lz: ((z % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE,
  };
}

export function chunkKey(cx, cy, cz) {
  return `${cx},${cy},${cz}`;
}

export function localIndex(lx, ly, lz) {
  return ly * CHUNK_SIZE * CHUNK_SIZE + lz * CHUNK_SIZE + lx;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export function distanceSq(x1, y1, z1, x2, y2, z2) {
  const dx = x1 - x2;
  const dy = y1 - y2;
  const dz = z1 - z2;
  return dx * dx + dy * dy + dz * dz;
}
