import { createNoise2D } from 'simplex-noise';
import { CHUNK_SIZE, BLOCK } from '../utils/constants.js';

let noise2D = null;

function mulberry32(a) {
  return function() {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

export function initIronWorld(seed) {
  noise2D = createNoise2D(mulberry32(seed + 400));
}

export function generateIronWorldChunk(chunk) {
  const worldX = chunk.cx * CHUNK_SIZE;
  const worldY = chunk.cy * CHUNK_SIZE;
  const worldZ = chunk.cz * CHUNK_SIZE;

  const SURFACE_Y = 4;

  for (let lx = 0; lx < CHUNK_SIZE; lx++) {
    for (let lz = 0; lz < CHUNK_SIZE; lz++) {
      const wx = worldX + lx;
      const wz = worldZ + lz;

      for (let ly = 0; ly < CHUNK_SIZE; ly++) {
        const wy = worldY + ly;

        if (wy <= 1) {
          chunk.setBlock(lx, ly, lz, BLOCK.BEDROCK);
        } else if (wy <= 3) {
          chunk.setBlock(lx, ly, lz, BLOCK.IRON_BLOCK);
        } else if (wy === SURFACE_Y) {
          chunk.setBlock(lx, ly, lz, BLOCK.IRON_GRASS);
        } else if (wy > SURFACE_Y && wy <= SURFACE_Y + 4) {
          chunk.setBlock(lx, ly, lz, BLOCK.IRON_BLOCK);
        } else if (wy > 126) {
          chunk.setBlock(lx, ly, lz, BLOCK.BEDROCK);
        }
      }
    }
  }

  const treeNoise = createNoise2D(mulberry32(worldX * 7919 + worldZ * 104729 + 50000));

  for (let lx = 3; lx < CHUNK_SIZE - 3; lx++) {
    for (let lz = 3; lz < CHUNK_SIZE - 3; lz++) {
      const wx = worldX + lx;
      const wz = worldZ + lz;

      const treeVal = treeNoise(wx * 0.15, wz * 0.15);
      if (treeVal < 0.6) continue;

      const spacing = createNoise2D(mulberry32(wx * 31 + wz * 97));
      if (spacing(wx * 0.5, wz * 0.5) < 0.3) continue;

      const trunkHeight = 5 + Math.floor(Math.abs(treeNoise(wx * 0.3 + 1000, wz * 0.3 + 1000)) * 4);

      for (let dy = 1; dy <= trunkHeight; dy++) {
        const sy = SURFACE_Y + dy;
        if (sy >= 0 && sy < CHUNK_SIZE) {
          chunk.setBlock(lx, sy, lz, BLOCK.IRON_LOG);
        }
      }

      const leafRadius = 2;
      const leafStart = trunkHeight - 1;
      const leafEnd = trunkHeight + 2;
      for (let dy = leafStart; dy <= leafEnd; dy++) {
        const sy = SURFACE_Y + dy;
        if (sy < 0 || sy >= CHUNK_SIZE) continue;
        const r = dy === leafEnd ? 1 : leafRadius;
        for (let dx = -r; dx <= r; dx++) {
          for (let dz = -r; dz <= r; dz++) {
            if (dx === 0 && dz === 0 && dy < trunkHeight) continue;
            if (Math.abs(dx) === r && Math.abs(dz) === r && Math.random() < 0.3) continue;
            const tlx = lx + dx;
            const tlz = lz + dz;
            if (tlx < 0 || tlx >= CHUNK_SIZE || tlz < 0 || tlz >= CHUNK_SIZE) continue;
            if (chunk.getBlock(tlx, sy, tlz) === BLOCK.AIR) {
              chunk.setBlock(tlx, sy, tlz, BLOCK.IRON_LEAVES);
            }
          }
        }
      }
    }
  }
}
