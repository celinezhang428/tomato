import { createNoise2D, createNoise3D } from 'simplex-noise';
import { CHUNK_SIZE, SEA_LEVEL, BLOCK } from '../utils/constants.js';

let noise2D = null;
let noise2D_2 = null;
let noise2D_3 = null;
let noise3D = null;
let caveNoise = null;
let riverNoise = null;
let seed = 0;

function mulberry32(a) {
  return function() {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

export function initTerrain(seedVal) {
  seed = seedVal;
  const rng = mulberry32(seed);
  noise2D = createNoise2D(rng);
  const rng2 = mulberry32(seed + 1);
  noise2D_2 = createNoise2D(rng2);
  const rng3 = mulberry32(seed + 2);
  noise3D = createNoise3D(rng3);
  const rng4 = mulberry32(seed + 3);
  caveNoise = createNoise3D(rng4);
  const rng5 = mulberry32(seed + 4);
  noise2D_3 = createNoise2D(rng5);
  const rng6 = mulberry32(seed + 5);
  riverNoise = createNoise2D(rng6);
}

function octaveNoise2D(x, z, octaves, persistence, lacunarity, scale, noiseFn) {
  const fn = noiseFn || noise2D;
  let value = 0;
  let amplitude = 1;
  let frequency = scale;
  let maxVal = 0;

  for (let i = 0; i < octaves; i++) {
    value += fn(x * frequency, z * frequency) * amplitude;
    maxVal += amplitude;
    amplitude *= persistence;
    frequency *= lacunarity;
  }
  return value / maxVal;
}

export function getBiome(wx, wz) {
  const temp = noise2D_2(wx * 0.002, wz * 0.002);
  const moisture = noise2D_2(wx * 0.003 + 1000, wz * 0.003 + 1000);
  const continentalness = noise2D_3(wx * 0.0008, wz * 0.0008);
  const erosion = noise2D_3(wx * 0.001 + 5000, wz * 0.001 + 5000);

  if (continentalness < -0.4) return 'ocean';
  if (continentalness < -0.3 && temp < 0) return 'frozen_ocean';
  if (continentalness < -0.25) return 'beach';

  if (erosion > 0.7 && temp < -0.2) return 'snowy_mountains';
  if (erosion > 0.7 && temp > 0.2) return 'mountains';
  if (erosion > 0.6) return 'hills';

  if (temp < -0.4) return 'snow';
  if (temp < -0.15 && moisture > 0.15) return 'taiga';
  if (temp > 0.35 && moisture < -0.25) return 'desert';
  if (temp > 0.25 && moisture < -0.05) return 'savanna';
  if (moisture > 0.4 && temp > 0.05) return 'jungle';
  if (moisture > 0.15) return 'forest';
  if (moisture < -0.35 && temp > 0.1) return 'badlands';
  if (temp < 0 && moisture > 0.05) return 'swamp';

  return 'plains';
}

function getRiverMask(wx, wz) {
  const v = riverNoise(wx * 0.003, wz * 0.003);
  const v2 = riverNoise(wx * 0.006 + 3000, wz * 0.006 + 3000);
  const combined = v * 0.7 + v2 * 0.3;
  const absVal = Math.abs(combined);
  return absVal < 0.04 ? 1.0 - absVal / 0.04 : 0;
}

function getBiomeHeight(wx, wz, biome) {
  const baseHeight = octaveNoise2D(wx, wz, 5, 0.5, 2.0, 0.005) * 30 + SEA_LEVEL;

  switch (biome) {
    case 'ocean':
      return SEA_LEVEL - 15 + octaveNoise2D(wx, wz, 3, 0.5, 2.0, 0.008) * 10;
    case 'frozen_ocean':
      return SEA_LEVEL - 10 + octaveNoise2D(wx, wz, 3, 0.5, 2.0, 0.006) * 8;
    case 'beach':
      return SEA_LEVEL - 1 + octaveNoise2D(wx, wz, 2, 0.5, 2.0, 0.015) * 3;
    case 'plains':
      return baseHeight + octaveNoise2D(wx + 5000, wz + 5000, 2, 0.5, 2.0, 0.02) * 4;
    case 'forest':
      return baseHeight + octaveNoise2D(wx + 10000, wz + 10000, 3, 0.5, 2.0, 0.015) * 12;
    case 'desert':
      return baseHeight - 3 + octaveNoise2D(wx + 15000, wz + 15000, 2, 0.4, 2.0, 0.01) * 8;
    case 'snow':
      return baseHeight + 5 + octaveNoise2D(wx + 20000, wz + 20000, 3, 0.5, 2.0, 0.012) * 15;
    case 'taiga':
      return baseHeight + 3 + octaveNoise2D(wx + 25000, wz + 25000, 3, 0.5, 2.0, 0.013) * 10;
    case 'hills':
      return baseHeight + 8 + octaveNoise2D(wx + 30000, wz + 30000, 4, 0.5, 2.0, 0.015) * 20;
    case 'mountains':
      return baseHeight + 25 + octaveNoise2D(wx + 35000, wz + 35000, 5, 0.55, 2.0, 0.01) * 50;
    case 'snowy_mountains':
      return baseHeight + 20 + octaveNoise2D(wx + 40000, wz + 40000, 5, 0.55, 2.0, 0.01) * 55;
    case 'swamp':
      return SEA_LEVEL - 2 + octaveNoise2D(wx + 45000, wz + 45000, 2, 0.4, 2.0, 0.025) * 3;
    case 'savanna':
      return baseHeight + 2 + octaveNoise2D(wx + 50000, wz + 50000, 2, 0.4, 2.0, 0.012) * 6;
    case 'jungle':
      return baseHeight + 5 + octaveNoise2D(wx + 55000, wz + 55000, 4, 0.5, 2.0, 0.012) * 15;
    case 'badlands':
      return baseHeight + 10 + octaveNoise2D(wx + 60000, wz + 60000, 3, 0.5, 2.0, 0.01) * 18;
    default:
      return baseHeight;
  }
}

function getTerrainHeight(wx, wz) {
  const radius = 6;
  const samples = [
    [wx, wz],
    [wx + radius, wz], [wx - radius, wz],
    [wx, wz + radius], [wx, wz - radius],
    [wx + radius, wz + radius], [wx - radius, wz - radius],
    [wx + radius, wz - radius], [wx - radius, wz + radius],
  ];

  const biomeCounts = {};
  for (const [sx, sz] of samples) {
    const b = getBiome(sx, sz);
    biomeCounts[b] = (biomeCounts[b] || 0) + 1;
  }

  let totalWeight = 0;
  let blendedHeight = 0;
  for (const [b, count] of Object.entries(biomeCounts)) {
    const weight = count / samples.length;
    const h = getBiomeHeight(wx, wz, b);
    blendedHeight += h * weight;
    totalWeight += weight;
  }
  let height = blendedHeight / totalWeight;

  const riverMask = getRiverMask(wx, wz);
  if (riverMask > 0) {
    const riverDepth = riverMask * 6;
    const riverFloor = SEA_LEVEL - riverDepth;
    if (height > riverFloor) {
      const distAbove = height - riverFloor;
      const blend = Math.min(1, distAbove / 20);
      height = riverFloor + distAbove * (1 - riverMask * (1 - blend * 0.7));
    } else {
      height = riverFloor;
    }
  }

  return Math.floor(Math.max(1, Math.min(127, height)));
}

function getSurfaceBlock(biome, wy, height) {
  if (wy > height) return BLOCK.AIR;

  if (wy < height - 4) return BLOCK.STONE;

  if (wy < height) {
    switch (biome) {
      case 'desert': case 'badlands': return BLOCK.SAND;
      case 'ocean': case 'frozen_ocean': return BLOCK.SAND;
      case 'beach': return BLOCK.SAND;
      case 'swamp': return BLOCK.DIRT;
      default: return BLOCK.DIRT;
    }
  }

  if (wy === height) {
    if (wy <= SEA_LEVEL && biome !== 'swamp') return BLOCK.SAND;
    switch (biome) {
      case 'desert': case 'beach': return BLOCK.SAND;
      case 'badlands': return BLOCK.SAND;
      case 'ocean': case 'frozen_ocean': return BLOCK.SAND;
      case 'snow': case 'snowy_mountains': return BLOCK.SNOW_BLOCK;
      case 'taiga': return BLOCK.GRASS;
      case 'swamp': return wy <= SEA_LEVEL + 1 ? BLOCK.GRASS : BLOCK.DIRT;
      case 'mountains': return wy > 95 ? BLOCK.STONE : BLOCK.GRASS;
      case 'hills': return BLOCK.GRASS;
      default: return BLOCK.GRASS;
    }
  }

  return BLOCK.AIR;
}

function placeSurfaceDecorations(chunk, chunkManager, biomeMap) {
  const worldX = chunk.cx * CHUNK_SIZE;
  const worldZ = chunk.cz * CHUNK_SIZE;

  for (let lx = 0; lx < CHUNK_SIZE; lx++) {
    for (let lz = 0; lz < CHUNK_SIZE; lz++) {
      const wx = worldX + lx;
      const wz = worldZ + lz;
      const biome = biomeMap[lz * CHUNK_SIZE + lx];

      let surfaceY = -1;
      let surfaceBlock = BLOCK.AIR;
      for (let y = CHUNK_SIZE - 1; y >= 0; y--) {
        const b = chunk.getBlock(lx, y, lz);
        if (b !== BLOCK.AIR && b !== BLOCK.WATER && b !== BLOCK.LAVA) {
          surfaceY = chunk.cy * CHUNK_SIZE + y;
          surfaceBlock = b;
          break;
        }
      }
      if (surfaceY < SEA_LEVEL || surfaceY === -1) continue;
      if (surfaceBlock !== BLOCK.GRASS && surfaceBlock !== BLOCK.SNOW_BLOCK && surfaceBlock !== BLOCK.DIRT) continue;

      const localSY = surfaceY - chunk.cy * CHUNK_SIZE;
      if (localSY >= CHUNK_SIZE - 1) continue;
      if (chunk.getBlock(lx, localSY + 1, lz) !== BLOCK.AIR) continue;

      const dHash = mulberry32(wx * 137 + wz * 251 + surfaceY * 37);
      const dRand = dHash();

      switch (biome) {
        case 'plains':
          if (dRand < 0.3) chunk.setBlock(lx, localSY + 1, lz, BLOCK.TALL_GRASS);
          else if (dRand < 0.33) chunk.setBlock(lx, localSY + 1, lz, BLOCK.RED_FLOWER);
          else if (dRand < 0.36) chunk.setBlock(lx, localSY + 1, lz, BLOCK.YELLOW_FLOWER);
          break;
        case 'forest':
          if (dRand < 0.25) chunk.setBlock(lx, localSY + 1, lz, BLOCK.TALL_GRASS);
          else if (dRand < 0.27) chunk.setBlock(lx, localSY + 1, lz, BLOCK.RED_FLOWER);
          else if (dRand < 0.28) chunk.setBlock(lx, localSY + 1, lz, BLOCK.MUSHROOM_RED);
          else if (dRand < 0.29) chunk.setBlock(lx, localSY + 1, lz, BLOCK.MUSHROOM_BROWN);
          break;
        case 'jungle':
          if (dRand < 0.35) chunk.setBlock(lx, localSY + 1, lz, BLOCK.TALL_GRASS);
          else if (dRand < 0.38) chunk.setBlock(lx, localSY + 1, lz, BLOCK.TALL_GRASS);
          break;
        case 'desert':
          if (dRand < 0.02) chunk.setBlock(lx, localSY + 1, lz, BLOCK.CACTUS);
          else if (dRand < 0.04) chunk.setBlock(lx, localSY + 1, lz, BLOCK.DEAD_BUSH);
          break;
        case 'badlands':
          if (dRand < 0.03) chunk.setBlock(lx, localSY + 1, lz, BLOCK.DEAD_BUSH);
          else if (dRand < 0.05) chunk.setBlock(lx, localSY + 1, lz, BLOCK.TALL_GRASS);
          break;
        case 'savanna':
          if (dRand < 0.15) chunk.setBlock(lx, localSY + 1, lz, BLOCK.TALL_GRASS);
          else if (dRand < 0.16) chunk.setBlock(lx, localSY + 1, lz, BLOCK.DEAD_BUSH);
          break;
        case 'snow': case 'snowy_mountains': case 'taiga':
          if (dRand < 0.1) chunk.setBlock(lx, localSY + 1, lz, BLOCK.SNOW);
          break;
        case 'swamp':
          if (dRand < 0.2) chunk.setBlock(lx, localSY + 1, lz, BLOCK.TALL_GRASS);
          else if (dRand < 0.22) chunk.setBlock(lx, localSY + 1, lz, BLOCK.MUSHROOM_RED);
          else if (dRand < 0.24) chunk.setBlock(lx, localSY + 1, lz, BLOCK.MUSHROOM_BROWN);
          break;
        case 'hills':
          if (dRand < 0.15) chunk.setBlock(lx, localSY + 1, lz, BLOCK.TALL_GRASS);
          else if (dRand < 0.16) chunk.setBlock(lx, localSY + 1, lz, BLOCK.RED_FLOWER);
          break;
      }
    }
  }
}

export function generateChunkTerrain(chunk) {
  const worldX = chunk.cx * CHUNK_SIZE;
  const worldY = chunk.cy * CHUNK_SIZE;
  const worldZ = chunk.cz * CHUNK_SIZE;

  const biomeMap = new Array(CHUNK_SIZE * CHUNK_SIZE);

  for (let lx = 0; lx < CHUNK_SIZE; lx++) {
    for (let lz = 0; lz < CHUNK_SIZE; lz++) {
      const wx = worldX + lx;
      const wz = worldZ + lz;
      const height = getTerrainHeight(wx, wz);
      const biome = getBiome(wx, wz);
      biomeMap[lz * CHUNK_SIZE + lx] = biome;

      for (let ly = 0; ly < CHUNK_SIZE; ly++) {
        const wy = worldY + ly;
        let block = BLOCK.AIR;

        if (wy === 0) {
          block = BLOCK.BEDROCK;
        } else if (wy < height) {
          block = getSurfaceBlock(biome, wy, height);

          if (block === BLOCK.STONE && wy > 3 && wy < height - 2) {
            const c1 = caveNoise(wx * 0.02, wy * 0.035, wz * 0.02);
            const c2 = caveNoise(wx * 0.05 + 500, wy * 0.05, wz * 0.05 + 500);
            if (c1 > 0.35 && c2 > 0.1) {
              block = BLOCK.AIR;
            }
          }

          if (block === BLOCK.STONE && wy >= 5 && wy < height - 8) {
            const rn = caveNoise(wx * 0.01 + 1000, wy * 0.008, wz * 0.01 + 1000);
            if (rn > 0.7 && Math.abs(caveNoise(wx * 0.03 + 2000, wy * 0.005, wz * 0.03 + 2000)) < 0.15) {
              block = BLOCK.AIR;
            }
          }

          if (biome === 'swamp' && block === BLOCK.STONE && wy >= height - 3 && wy < height) {
            if (wy <= SEA_LEVEL + 1) {
              block = BLOCK.CLAY;
            }
          }
        } else if (wy === height) {
          block = getSurfaceBlock(biome, wy, height);
        } else if (wy <= SEA_LEVEL && wy > height) {
          if (biome === 'frozen_ocean' && wy === SEA_LEVEL) {
            block = BLOCK.ICE;
          } else {
            block = BLOCK.WATER;
          }
        }

        if (block !== BLOCK.AIR) {
          chunk.setBlock(lx, ly, lz, block);
        }
      }
    }
  }

  for (let lx = 0; lx < CHUNK_SIZE; lx++) {
    for (let lz = 0; lz < CHUNK_SIZE; lz++) {
      const wx = worldX + lx;
      const wz = worldZ + lz;
      const height = getTerrainHeight(wx, wz);

      for (let ly = 0; ly < CHUNK_SIZE; ly++) {
        const wy = worldY + ly;
        if (wy < 1 || wy >= height - 4) continue;

        const block = chunk.getBlock(lx, ly, lz);
        if (block !== BLOCK.STONE) continue;

        const vHash = mulberry32(wx * 73856093 ^ wy * 19349669 ^ wz * 83492791);
        const vRand = vHash();

        if (wy < 12 && vRand < 0.008) {
          placeOreVein(chunk, lx, ly, lz, wx, wy, wz, BLOCK.DIAMOND_ORE, 4);
        } else if (wy < 32 && vRand < 0.015) {
          placeOreVein(chunk, lx, ly, lz, wx, wy, wz, BLOCK.GOLD_ORE, 5);
        } else if (wy < 60 && vRand < 0.04) {
          placeOreVein(chunk, lx, ly, lz, wx, wy, wz, BLOCK.IRON_ORE, 7);
        } else if (vRand < 0.06) {
          placeOreVein(chunk, lx, ly, lz, wx, wy, wz, BLOCK.COAL_ORE, 8);
        } else if (wy < 20 && vRand < 0.003) {
          placeOreVein(chunk, lx, ly, lz, wx, wy, wz, BLOCK.REDSTONE_ORE, 5);
        } else if (wy < 32 && vRand < 0.002) {
          placeOreVein(chunk, lx, ly, lz, wx, wy, wz, BLOCK.LAPIS_ORE, 5);
        } else if (wy < 16 && vRand < 0.001) {
          placeOreVein(chunk, lx, ly, lz, wx, wy, wz, BLOCK.EMERALD_ORE, 3);
        }
      }
    }
  }

  placeSurfaceDecorations(chunk, null, biomeMap);

  return biomeMap;
}

function placeOreVein(chunk, lx, ly, lz, wx, wy, wz, oreBlock, maxRadius) {
  if (chunk.getBlock(lx, ly, lz) !== BLOCK.STONE) return;

  chunk.setBlock(lx, ly, lz, oreBlock);
  const rng = mulberry32(wx * 31 + wy * 37 + wz * 41);
  const count = 4 + Math.floor(rng() * 6);

  for (let i = 0; i < count; i++) {
    const dx = Math.floor(rng() * (maxRadius * 2 + 1)) - maxRadius;
    const dy = Math.floor(rng() * (maxRadius + 1)) - Math.floor(rng() * 2);
    const dz = Math.floor(rng() * (maxRadius * 2 + 1)) - maxRadius;
    if (dx * dx + dy * dy + dz * dz > maxRadius * maxRadius) continue;

    const nlx = lx + dx;
    const nly = ly + dy;
    const nlz = lz + dz;
    if (nlx < 0 || nlx >= CHUNK_SIZE || nly < 0 || nly >= CHUNK_SIZE || nlz < 0 || nlz >= CHUNK_SIZE) continue;
    if (chunk.getBlock(nlx, nly, nlz) === BLOCK.STONE) {
      chunk.setBlock(nlx, nly, nlz, oreBlock);
    }
  }
}
