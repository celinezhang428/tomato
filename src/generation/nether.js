import { createNoise2D, createNoise3D } from 'simplex-noise';
import { CHUNK_SIZE, BLOCK } from '../utils/constants.js';

let noise2D = null;
let noise3D = null;
let noise3D_b = null;

function mulberry32(a) {
  return function() {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

export function initNether(seed) {
  noise2D = createNoise2D(mulberry32(seed + 200));
  noise3D = createNoise3D(mulberry32(seed + 201));
  noise3D_b = createNoise3D(mulberry32(seed + 203));
}

function fbm3D(x, y, z, octaves, persistence, lacunarity, noiseFn) {
  let value = 0, amplitude = 1, frequency = 1, maxVal = 0;
  for (let i = 0; i < octaves; i++) {
    value += noiseFn(x * frequency, y * frequency, z * frequency) * amplitude;
    maxVal += amplitude;
    amplitude *= persistence;
    frequency *= lacunarity;
  }
  return value / maxVal;
}

export function generateNetherChunk(chunk) {
  const worldX = chunk.cx * CHUNK_SIZE;
  const worldY = chunk.cy * CHUNK_SIZE;
  const worldZ = chunk.cz * CHUNK_SIZE;

  for (let lx = 0; lx < CHUNK_SIZE; lx++) {
    for (let lz = 0; lz < CHUNK_SIZE; lz++) {
      const wx = worldX + lx;
      const wz = worldZ + lz;

      for (let ly = 0; ly < CHUNK_SIZE; ly++) {
        const wy = worldY + ly;

        if (wy <= 1 || wy >= 127) {
          chunk.setBlock(lx, ly, lz, BLOCK.BEDROCK);
          continue;
        }

        if (wy <= 3) {
          const bedrockChance = noise2D(wx * 0.5, wz * 0.5) * 0.5 + 0.5;
          if (wy <= 1 || (wy === 2 && bedrockChance > 0.4) || (wy === 3 && bedrockChance > 0.7)) {
            chunk.setBlock(lx, ly, lz, BLOCK.BEDROCK);
          } else {
            chunk.setBlock(lx, ly, lz, BLOCK.LAVA);
          }
          continue;
        }

        const cavernDensity = fbm3D(wx * 0.01, wy * 0.015, wz * 0.01, 4, 0.5, 2.0, noise3D);
        const tunnelDensity = fbm3D(wx * 0.025 + 500, wy * 0.035 + 500, wz * 0.025 + 500, 3, 0.5, 2.0, noise3D_b);

        const isOpen = cavernDensity > 0.05 && tunnelDensity > -0.1;

        if (isOpen) {
          if (wy <= 31) {
            if (wy <= 10) {
              const bedrockChance = noise2D(wx * 0.3 + 1000, wz * 0.3 + 1000) * 0.5 + 0.5;
              if (wy <= 4 && bedrockChance > 0.6) {
                chunk.setBlock(lx, ly, lz, BLOCK.BEDROCK);
              } else {
                chunk.setBlock(lx, ly, lz, BLOCK.LAVA);
              }
            } else {
              chunk.setBlock(lx, ly, lz, BLOCK.LAVA);
            }
          }
          continue;
        }

        const surfaceNoise = noise2D(wx * 0.08, wz * 0.08);
        const caveMask = fbm3D(wx * 0.005, wy * 0.007, wz * 0.005, 2, 0.5, 2.0, noise3D);

        if (wy <= 31) {
          if (caveMask < -0.1 && surfaceNoise > 0.2) {
            chunk.setBlock(lx, ly, lz, BLOCK.SOUL_SAND);
          } else if (surfaceNoise > 0.4) {
            chunk.setBlock(lx, ly, lz, BLOCK.MAGMA);
          } else {
            chunk.setBlock(lx, ly, lz, BLOCK.NETHERRACK);
          }
        } else if (wy >= 110) {
          const ceilNoise = noise2D(wx * 0.12 + 3000, wz * 0.12 + 3000);
          if (ceilNoise > 0.55) {
            chunk.setBlock(lx, ly, lz, BLOCK.GLOWSTONE);
          } else {
            chunk.setBlock(lx, ly, lz, BLOCK.NETHERRACK);
          }
        } else {
          const fill = noise2D(wx * 0.02 + 4000, wz * 0.02 + 4000);
          if (fill > 0.35 && caveMask > 0.1) {
            chunk.setBlock(lx, ly, lz, BLOCK.BLACKSTONE);
          } else if (fill > 0.15 && caveMask > 0.2) {
            chunk.setBlock(lx, ly, lz, BLOCK.NETHER_BRICK);
          } else {
            chunk.setBlock(lx, ly, lz, BLOCK.NETHERRACK);
          }
        }
      }
    }
  }

  for (let lx = 2; lx < CHUNK_SIZE - 2; lx++) {
    for (let lz = 2; lz < CHUNK_SIZE - 2; lz++) {
      const wx = worldX + lx;
      const wz = worldZ + lz;
      for (let ly = 4; ly < CHUNK_SIZE - 4; ly++) {
        const wartNoise = noise2D(wx * 0.25 + 5000, wz * 0.25 + 5000);
        if (wartNoise > 0.65) {
          const below = chunk.getBlock(lx, ly - 1, lz);
          const above = chunk.getBlock(lx, ly + 1, lz);
          if (below === BLOCK.SOUL_SAND && above === BLOCK.AIR) {
            chunk.setBlock(lx, ly, lz, BLOCK.NETHER_WART);
          }
        }
      }
    }
  }
}
