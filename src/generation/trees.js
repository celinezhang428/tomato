import { CHUNK_SIZE, SEA_LEVEL, BLOCK, RENDER_DISTANCE } from '../utils/constants.js';
import { createNoise2D } from 'simplex-noise';

let treeNoise = null;
let treeNoise2 = null;

function mulberry32(a) {
  return function() {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

export function initTrees(seed) {
  const rng = mulberry32(seed + 999);
  treeNoise = createNoise2D(rng);
  const rng2 = mulberry32(seed + 1000);
  treeNoise2 = createNoise2D(rng2);
}

function shouldPlaceTree(wx, wz, biome) {
  const val = treeNoise(wx * 0.8, wz * 0.8);
  switch (biome) {
    case 'jungle': return val > 0.6;
    case 'forest': return val > 0.65;
    case 'taiga': return val > 0.68;
    case 'swamp': return val > 0.78;
    case 'plains': return val > 0.88;
    case 'hills': return val > 0.82;
    case 'savanna': return val > 0.85;
    case 'snow': return val > 0.8;
    case 'snowy_mountains': return val > 0.82;
    case 'mountains': return val > 0.88;
    case 'desert': return false;
    case 'badlands': return false;
    case 'ocean': return false;
    case 'frozen_ocean': return false;
    case 'beach': return false;
    default: return val > 0.88;
  }
}

function placeTree(chunk, lx, lz, localSY, treeType) {
  const { logBlock, leafBlock, trunkHeight, canopyType } = treeType;

  for (let ty = 1; ty <= trunkHeight; ty++) {
    const ly = localSY + ty;
    if (ly < CHUNK_SIZE) {
      chunk.setBlock(lx, ly, lz, logBlock);
    }
  }

  if (canopyType === 'jungle') {
    const leafStart = localSY + trunkHeight - 2;
    const leafEnd = localSY + trunkHeight + 3;
    for (let ly = leafStart; ly <= leafEnd; ly++) {
      const radius = ly >= leafEnd - 1 ? 1 : 3;
      for (let dx = -radius; dx <= radius; dx++) {
        for (let dz = -radius; dz <= radius; dz++) {
          if (dx === 0 && dz === 0 && ly < leafEnd) continue;
          if (Math.abs(dx) === radius && Math.abs(dz) === radius) continue;
          const tlx = lx + dx;
          const tlz = lz + dz;
          if (tlx >= 0 && tlx < CHUNK_SIZE && tlz >= 0 && tlz < CHUNK_SIZE && ly >= 0 && ly < CHUNK_SIZE) {
            if (chunk.getBlock(tlx, ly, tlz) === BLOCK.AIR) {
              chunk.setBlock(tlx, ly, tlz, leafBlock);
            }
          }
        }
      }
    }
  } else if (canopyType === 'pine') {
    for (let ty = trunkHeight - 1; ty >= 1; ty -= 2) {
      const ly = localSY + ty;
      const r = Math.ceil((trunkHeight - ty) / 2) + 1;
      for (let dx = -r; dx <= r; dx++) {
        for (let dz = -r; dz <= r; dz++) {
          if (Math.abs(dx) === r && Math.abs(dz) === r) continue;
          const tlx = lx + dx;
          const tlz = lz + dz;
          if (tlx >= 0 && tlx < CHUNK_SIZE && tlz >= 0 && tlz < CHUNK_SIZE && ly >= 0 && ly < CHUNK_SIZE) {
            if (chunk.getBlock(tlx, ly, tlz) === BLOCK.AIR) {
              chunk.setBlock(tlx, ly, tlz, leafBlock);
            }
          }
        }
      }
    }
    const topY = localSY + trunkHeight;
    if (topY < CHUNK_SIZE && chunk.getBlock(lx, topY, lz) === BLOCK.AIR) {
      chunk.setBlock(lx, topY, lz, leafBlock);
    }
  } else if (canopyType === 'palm') {
    const topY = localSY + trunkHeight;
    const leafR = 2;
    for (let dx = -leafR; dx <= leafR; dx++) {
      for (let dz = -leafR; dz <= leafR; dz++) {
        if (Math.abs(dx) === leafR && Math.abs(dz) === leafR) continue;
        const tlx = lx + dx;
        const tlz = lz + dz;
        if (tlx >= 0 && tlx < CHUNK_SIZE && tlz >= 0 && tlz < CHUNK_SIZE && topY >= 0 && topY < CHUNK_SIZE) {
          if (chunk.getBlock(tlx, topY, tlz) === BLOCK.AIR) {
            chunk.setBlock(tlx, topY, tlz, leafBlock);
          }
        }
      }
    }
  } else {
    const leafStart = localSY + trunkHeight - 1;
    const leafEnd = localSY + trunkHeight + 2;
    for (let ly = leafStart; ly <= leafEnd; ly++) {
      const radius = ly === leafEnd ? 1 : (ly === leafStart ? 2 : 2);
      for (let dx = -radius; dx <= radius; dx++) {
        for (let dz = -radius; dz <= radius; dz++) {
          if (dx === 0 && dz === 0 && ly < leafEnd) continue;
          if (Math.abs(dx) === radius && Math.abs(dz) === radius) continue;
          const tlx = lx + dx;
          const tlz = lz + dz;
          if (tlx >= 0 && tlx < CHUNK_SIZE && tlz >= 0 && tlz < CHUNK_SIZE && ly >= 0 && ly < CHUNK_SIZE) {
            if (chunk.getBlock(tlx, ly, tlz) === BLOCK.AIR) {
              chunk.setBlock(tlx, ly, tlz, leafBlock);
            }
          }
        }
      }
    }
  }
}

export function placeTrees(chunk, chunkManager, biomeMap) {
  const worldX = chunk.cx * CHUNK_SIZE;
  const worldZ = chunk.cz * CHUNK_SIZE;

  for (let lx = 2; lx < CHUNK_SIZE - 2; lx++) {
    for (let lz = 2; lz < CHUNK_SIZE - 2; lz++) {
      const wx = worldX + lx;
      const wz = worldZ + lz;
      const biome = biomeMap ? biomeMap[lz * CHUNK_SIZE + lx] : 'plains';

      if (!shouldPlaceTree(wx, wz, biome)) continue;

      let surfaceY = -1;
      for (let y = CHUNK_SIZE - 1; y >= 0; y--) {
        const block = chunk.getBlock(lx, y, lz);
        if (block === BLOCK.GRASS || block === BLOCK.SNOW_BLOCK || block === BLOCK.DIRT) {
          surfaceY = chunk.cy * CHUNK_SIZE + y;
          break;
        }
      }
      if (surfaceY < SEA_LEVEL || surfaceY === -1) continue;

      const localSurfaceY = surfaceY - chunk.cy * CHUNK_SIZE;
      if (localSurfaceY < 3 || localSurfaceY > CHUNK_SIZE - 10) continue;

      const tHash = mulberry32(wx * 311 + wz * 701);
      const tRand = tHash();
      const tRand2 = treeNoise2(wx * 1.5, wz * 1.5);

      let treeType;

      switch (biome) {
        case 'jungle':
          treeType = {
            logBlock: BLOCK.OAK_LOG,
            leafBlock: BLOCK.OAK_LEAVES,
            trunkHeight: 6 + Math.floor(Math.abs(tRand2) * 5),
            canopyType: 'jungle',
          };
          break;
        case 'taiga': case 'snowy_mountains':
          treeType = {
            logBlock: BLOCK.BIRCH_LOG,
            leafBlock: BLOCK.BIRCH_LEAVES,
            trunkHeight: 5 + Math.floor(Math.abs(tRand2) * 3),
            canopyType: 'pine',
          };
          break;
        case 'swamp':
          treeType = {
            logBlock: BLOCK.OAK_LOG,
            leafBlock: BLOCK.OAK_LEAVES,
            trunkHeight: 3 + Math.floor(Math.abs(tRand2) * 3),
            canopyType: 'oak',
          };
          break;
        case 'savanna':
          treeType = {
            logBlock: BLOCK.OAK_LOG,
            leafBlock: BLOCK.OAK_LEAVES,
            trunkHeight: 4 + Math.floor(Math.abs(tRand2) * 2),
            canopyType: 'oak',
          };
          break;
        case 'forest':
          const isBirch = tRand2 > 0.3;
          treeType = {
            logBlock: isBirch ? BLOCK.BIRCH_LOG : BLOCK.OAK_LOG,
            leafBlock: isBirch ? BLOCK.BIRCH_LEAVES : BLOCK.OAK_LEAVES,
            trunkHeight: 4 + Math.floor(Math.abs(tRand2) * 3),
            canopyType: isBirch ? 'pine' : 'oak',
          };
          break;
        case 'hills':
          treeType = {
            logBlock: BLOCK.OAK_LOG,
            leafBlock: BLOCK.OAK_LEAVES,
            trunkHeight: 4 + Math.floor(Math.abs(tRand2) * 2),
            canopyType: 'oak',
          };
          break;
        case 'snow':
          treeType = {
            logBlock: BLOCK.BIRCH_LOG,
            leafBlock: BLOCK.BIRCH_LEAVES,
            trunkHeight: 5 + Math.floor(Math.abs(tRand2) * 2),
            canopyType: 'pine',
          };
          break;
        default:
          treeType = {
            logBlock: BLOCK.OAK_LOG,
            leafBlock: BLOCK.OAK_LEAVES,
            trunkHeight: 4 + Math.floor(Math.abs(tRand2) * 2),
            canopyType: 'oak',
          };
      }

      placeTree(chunk, lx, lz, localSurfaceY, treeType);
    }
  }
}
