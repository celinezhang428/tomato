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

export function initDiamondWorld(seed) {
  noise2D = createNoise2D(mulberry32(seed + 300));
  noise3D = createNoise3D(mulberry32(seed + 301));
  noise3D_b = createNoise3D(mulberry32(seed + 303));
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

export function generateDiamondWorldChunk(chunk) {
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
          }
          continue;
        }

        const islandDensity = fbm3D(wx * 0.008, wy * 0.012, wz * 0.008, 4, 0.5, 2.0, noise3D);
        const islandShape = fbm3D(wx * 0.02 + 2000, wy * 0.025 + 2000, wz * 0.02 + 2000, 3, 0.5, 2.0, noise3D_b);
        const threshold = 0.15 - Math.abs(wy - 64) * 0.003;
        const isIsland = islandDensity > threshold && islandShape > -0.1;

        if (!isIsland) continue;

        const surfaceNoise = noise2D(wx * 0.1 + 5000, wz * 0.1 + 5000);
        const depthNoise = noise2D(wx * 0.05 + 6000, wz * 0.05 + 6000);
        const localDensity = islandDensity - threshold;

        if (localDensity > 0.2) {
          if (surfaceNoise > 0.3) {
            chunk.setBlock(lx, ly, lz, BLOCK.DIAMOND_ORE);
          } else {
            chunk.setBlock(lx, ly, lz, BLOCK.DIAMOND_BLOCK);
          }
        } else if (localDensity > 0.08) {
          if (depthNoise > 0.2) {
            chunk.setBlock(lx, ly, lz, BLOCK.GLASS);
          } else {
            chunk.setBlock(lx, ly, lz, BLOCK.DIAMOND_BLOCK);
          }
        } else {
          const edgeNoise = noise2D(wx * 0.3 + 7000, wz * 0.3 + 7000);
          if (edgeNoise > 0.1) {
            chunk.setBlock(lx, ly, lz, BLOCK.ICE);
          } else {
            chunk.setBlock(lx, ly, lz, BLOCK.DIAMOND_BLOCK);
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
        const wy = worldY + ly;
        const block = chunk.getBlock(lx, ly, lz);
        if (block !== BLOCK.DIAMOND_BLOCK) continue;

        const below = chunk.getBlock(lx, ly - 1, lz);
        const above = chunk.getBlock(lx, ly + 1, lz);
        if (below !== BLOCK.AIR && above === BLOCK.AIR) {
          const glowNoise = noise2D(wx * 0.2 + 8000, wz * 0.2 + 8000);
          if (glowNoise > 0.6) {
            chunk.setBlock(lx, ly + 1, lz, BLOCK.GLOWSTONE);
          }
        }
        if (above !== BLOCK.AIR && below === BLOCK.AIR) {
          const crystalNoise = noise2D(wx * 0.15 + 9000, wz * 0.15 + 9000);
          if (crystalNoise > 0.5) {
            chunk.setBlock(lx, ly - 1, lz, BLOCK.GLOWSTONE);
          }
        }
      }
    }
  }
}
