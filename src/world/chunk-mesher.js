import * as THREE from 'three';
import { CHUNK_SIZE, BLOCK } from '../utils/constants.js';
import { isTransparent } from '../blocks/block-types.js';
import { getTileUV } from '../textures/atlas.js';

const FACES = [
  { dir: [ 1, 0, 0], corners: [[1,0,0, 0,0],[1,1,0, 0,1],[1,1,1, 1,1],[1,0,1, 1,0]], normal: [ 1,0,0], name: 'east',
    aoCorners: [[1,0,0, 0,1,0, 1,1,0], [1,1,0, 0,1,0, 0,1,1], [1,1,1, 0,1,0, 1,1,0], [1,0,1, 0,1,0, 1,0,0]] },
  { dir: [-1, 0, 0], corners: [[0,0,1, 0,0],[0,1,1, 0,1],[0,1,0, 1,1],[0,0,0, 1,0]], normal: [-1,0,0], name: 'west',
    aoCorners: [[0,0,1, 1,0,0, 0,0,0], [0,1,1, 1,1,0, 1,0,0], [0,1,0, 1,1,0, 0,1,1], [0,0,0, 1,0,0, 0,1,0]] },
  { dir: [ 0, 1, 0], corners: [[0,1,0, 0,0],[0,1,1, 0,1],[1,1,1, 1,1],[1,1,0, 1,0]], normal: [ 0,1,0], name: 'top',
    aoCorners: [[0,1,0, 0,0,1, 1,0,0], [0,1,1, 1,0,1, 0,0,0], [1,1,1, 1,0,0, 1,0,1], [1,1,0, 0,0,0, 1,0,1]] },
  { dir: [ 0,-1, 0], corners: [[0,0,1, 0,0],[0,0,0, 0,1],[1,0,0, 1,1],[1,0,1, 1,0]], normal: [ 0,-1,0], name: 'bottom',
    aoCorners: [[0,0,1, 0,1,0, 0,0,0], [0,0,0, 0,1,0, 1,0,0], [1,0,0, 0,1,0, 1,0,1], [1,0,1, 0,1,0, 0,0,1]] },
  { dir: [ 0, 0, 1], corners: [[0,0,1, 0,0],[1,0,1, 1,0],[1,1,1, 1,1],[0,1,1, 0,1]], normal: [ 0,0,1], name: 'south',
    aoCorners: [[0,0,1, 1,0,0, 0,1,0], [1,0,1, 0,0,0, 1,1,0], [1,1,1, 0,1,0, 1,0,0], [0,1,1, 0,0,0, 0,1,0]] },
  { dir: [ 0, 0,-1], corners: [[1,0,0, 0,0],[0,0,0, 1,0],[0,1,0, 1,1],[1,1,0, 0,1]], normal: [ 0,0,-1], name: 'north',
    aoCorners: [[1,0,0, 0,0,0, 1,0,1], [0,0,0, 1,0,0, 0,0,1], [0,1,0, 1,1,0, 0,0,0], [1,1,0, 0,1,0, 0,0,0]] },
];

function getBlock(blocks, x, y, z) {
  if (x < 0 || x >= CHUNK_SIZE || y < 0 || y >= CHUNK_SIZE || z < 0 || z >= CHUNK_SIZE) {
    return -1;
  }
  return blocks[y * CHUNK_SIZE * CHUNK_SIZE + z * CHUNK_SIZE + x];
}

function computeAO(blockAt, x1, y1, z1, x2, y2, z2, x3, y3, z3) {
  const s1 = blockAt(x1, y1, z1) ? 1 : 0;
  const s2 = blockAt(x2, y2, z2) ? 1 : 0;
  const s3 = blockAt(x3, y3, z3) ? 1 : 0;
  if (s1 && s2) return 0;
  return 1 - (s1 + s2 + s3) * 0.12;
}

const BIOME_COLORS = {};

function getBiomeGrassColor(biome) {
  switch (biome) {
    case 'plains':      return [0.45, 0.75, 0.30];
    case 'forest':      return [0.30, 0.65, 0.20];
    case 'jungle':      return [0.20, 0.80, 0.15];
    case 'desert':      return [0.70, 0.65, 0.30];
    case 'taiga':       return [0.30, 0.55, 0.25];
    case 'swamp':       return [0.35, 0.50, 0.25];
    case 'snow':        return [0.60, 0.70, 0.60];
    case 'snowy_mountains': return [0.55, 0.65, 0.55];
    case 'mountains':   return [0.35, 0.65, 0.25];
    case 'hills':       return [0.38, 0.68, 0.28];
    case 'savanna':     return [0.55, 0.65, 0.25];
    case 'badlands':    return [0.60, 0.55, 0.30];
    case 'ocean':       return [0.40, 0.60, 0.40];
    case 'frozen_ocean':return [0.50, 0.65, 0.55];
    case 'beach':       return [0.50, 0.70, 0.35];
    default:            return [0.40, 0.70, 0.30];
  }
}

function getBiomeWaterColor(biome) {
  switch (biome) {
    case 'swamp':       return [0.25, 0.45, 0.20];
    case 'ocean':       return [0.15, 0.35, 0.75];
    case 'frozen_ocean':return [0.40, 0.55, 0.75];
    case 'jungle':      return [0.15, 0.45, 0.55];
    default:            return [0.20, 0.40, 0.70];
  }
}

function getBiomeLeavesColor(biome) {
  switch (biome) {
    case 'plains':      return [0.50, 0.75, 0.35];
    case 'forest':      return [0.35, 0.68, 0.22];
    case 'jungle':      return [0.25, 0.80, 0.18];
    case 'taiga':       return [0.35, 0.58, 0.28];
    case 'swamp':       return [0.38, 0.52, 0.25];
    case 'snow':        return [0.60, 0.72, 0.60];
    case 'snowy_mountains': return [0.55, 0.68, 0.55];
    case 'mountains':   return [0.38, 0.68, 0.28];
    case 'hills':       return [0.40, 0.70, 0.30];
    case 'savanna':     return [0.55, 0.68, 0.28];
    case 'desert':      return [0.60, 0.60, 0.30];
    default:            return [0.42, 0.72, 0.30];
  }
}

export function buildChunkMesh(chunk, getNeighborBlock, biomeMap) {
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];
  const colors = [];
  const waterPositions = [];
  const waterNormals = [];
  const waterUvs = [];
  const waterIndices = [];
  const waterColors = [];

  let vertexCount = 0;
  let waterVertexCount = 0;

  const chunkCX = chunk.cx;
  const chunkCY = chunk.cy;
  const chunkCZ = chunk.cz;

  function localBlock(lx, ly, lz) {
    if (lx < 0 || lx >= CHUNK_SIZE || ly < 0 || ly >= CHUNK_SIZE || lz < 0 || lz >= CHUNK_SIZE) {
      const wx = chunkCX * CHUNK_SIZE + lx;
      const wy = chunkCY * CHUNK_SIZE + ly;
      const wz = chunkCZ * CHUNK_SIZE + lz;
      const b = getNeighborBlock(wx, wy, wz);
      return b !== 0 && b !== BLOCK.WATER && b !== BLOCK.LAVA;
    }
    const b = chunk.blocks[ly * CHUNK_SIZE * CHUNK_SIZE + lz * CHUNK_SIZE + lx];
    return b !== 0 && b !== BLOCK.WATER && b !== BLOCK.LAVA;
  }

  for (let y = 0; y < CHUNK_SIZE; y++) {
    for (let z = 0; z < CHUNK_SIZE; z++) {
      for (let x = 0; x < CHUNK_SIZE; x++) {
        const block = getBlock(chunk.blocks, x, y, z);
        if (block === BLOCK.AIR) continue;

        const isWater = block === BLOCK.WATER;
        const blockIsWater = isWater || block === BLOCK.LAVA;
        const blockIsTransparent = isTransparent(block);

        const wx = chunkCX * CHUNK_SIZE + x;
        const wy = chunkCY * CHUNK_SIZE + y;
        const wz = chunkCZ * CHUNK_SIZE + z;

        let biome = 'plains';
        if (biomeMap) {
          const bIdx = z * CHUNK_SIZE + x;
          if (bIdx < biomeMap.length) biome = biomeMap[bIdx];
        }

        const isGrass = block === BLOCK.GRASS;
        const isLeaves = block === BLOCK.OAK_LEAVES || block === BLOCK.BIRCH_LEAVES;
        const isTintable = isGrass || isLeaves;

        const grassColor = getBiomeGrassColor(biome);
        const leavesColor = getBiomeLeavesColor(biome);

        for (let fi = 0; fi < FACES.length; fi++) {
          const face = FACES[fi];
          const nx = x + face.dir[0];
          const ny = y + face.dir[1];
          const nz = z + face.dir[2];

          let neighborBlock;
          if (nx >= 0 && nx < CHUNK_SIZE && ny >= 0 && ny < CHUNK_SIZE && nz >= 0 && nz < CHUNK_SIZE) {
            neighborBlock = getBlock(chunk.blocks, nx, ny, nz);
          } else {
            neighborBlock = getNeighborBlock(
              chunkCX * CHUNK_SIZE + nx,
              chunkCY * CHUNK_SIZE + ny,
              chunkCZ * CHUNK_SIZE + nz
            );
          }

          let shouldDraw = false;
          if (isWater) {
            shouldDraw = face.dir[1] > 0 && neighborBlock === BLOCK.AIR;
          } else if (blockIsWater) {
            shouldDraw = neighborBlock === BLOCK.AIR || (neighborBlock !== block && isTransparent(neighborBlock));
          } else if (blockIsTransparent) {
            shouldDraw = neighborBlock === BLOCK.AIR || (neighborBlock !== block);
          } else {
            shouldDraw = neighborBlock === BLOCK.AIR || isTransparent(neighborBlock);
          }

          const isCross = block === BLOCK.TORCH || block === BLOCK.TALL_GRASS ||
            block === BLOCK.RED_FLOWER || block === BLOCK.YELLOW_FLOWER ||
            block === BLOCK.DEAD_BUSH || block === BLOCK.MUSHROOM_RED ||
            block === BLOCK.MUSHROOM_BROWN || block === BLOCK.SUGAR_CANE;
          if (isCross && (face.name === 'top' || face.name === 'bottom')) continue;

          if (!shouldDraw) continue;

          const textureName = getBlockTexture(block, face.name);
          const uv = getTileUV(textureName);

          const aoCorners = face.aoCorners;

          for (let vi = 0; vi < 4; vi++) {
            const [cx, cy, cz, u, v] = face.corners[vi];
            const aoOffsets = aoCorners[vi];

            const ao = computeAO(localBlock,
              x + aoOffsets[0], y + aoOffsets[1], z + aoOffsets[2],
              x + aoOffsets[3], y + aoOffsets[4], z + aoOffsets[5],
              x + aoOffsets[6], y + aoOffsets[7], z + aoOffsets[8]
            );

            let r = 1, g = 1, b_ = 1;

            if (isWater) {
              const wc = getBiomeWaterColor(biome);
              r = wc[0]; g = wc[1]; b_ = wc[2];
            } else if (isTintable) {
              if (isGrass && face.name === 'top') {
                r = grassColor[0]; g = grassColor[1]; b_ = grassColor[2];
              } else if (isLeaves) {
                r = leavesColor[0]; g = leavesColor[1]; b_ = leavesColor[2];
              }
            }

            r *= ao; g *= ao; b_ *= ao;

            if (blockIsWater) {
              waterPositions.push(x + cx, y + cy * 0.9, z + cz);
              waterNormals.push(face.normal[0], face.normal[1], face.normal[2]);
              waterUvs.push(uv.u + u * uv.size, uv.v + v * uv.size);
              waterColors.push(r, g, b_);
            } else {
              positions.push(x + cx, y + cy, z + cz);
              normals.push(face.normal[0], face.normal[1], face.normal[2]);
              uvs.push(uv.u + u * uv.size, uv.v + v * uv.size);
              colors.push(r, g, b_);
            }
          }

          if (blockIsWater) {
            waterIndices.push(
              waterVertexCount, waterVertexCount + 1, waterVertexCount + 2,
              waterVertexCount, waterVertexCount + 2, waterVertexCount + 3
            );
            waterVertexCount += 4;
          } else {
            indices.push(
              vertexCount, vertexCount + 1, vertexCount + 2,
              vertexCount, vertexCount + 2, vertexCount + 3
            );
            vertexCount += 4;
          }
        }
      }
    }
  }

  const result = { solid: null, water: null };

  if (positions.length > 0) {
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geom.setIndex(indices);
    geom.computeBoundingSphere();
    result.solid = geom;
  }

  if (waterPositions.length > 0) {
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(waterPositions, 3));
    geom.setAttribute('normal', new THREE.Float32BufferAttribute(waterNormals, 3));
    geom.setAttribute('uv', new THREE.Float32BufferAttribute(waterUvs, 2));
    geom.setAttribute('color', new THREE.Float32BufferAttribute(waterColors, 3));
    geom.setIndex(waterIndices);
    result.water = geom;
  }

  return result;
}

function getBlockTexture(blockId, face) {
  const textureMap = {
    [BLOCK.GRASS]: { top: 'grass_top', side: 'grass_side', bottom: 'dirt' },
    [BLOCK.DIRT]: { all: 'dirt' },
    [BLOCK.STONE]: { all: 'stone' },
    [BLOCK.SAND]: { all: 'sand' },
    [BLOCK.GRAVEL]: { all: 'gravel' },
    [BLOCK.WATER]: { all: 'water' },
    [BLOCK.OAK_LOG]: { top: 'log_top', side: 'log_side', bottom: 'log_top' },
    [BLOCK.OAK_LEAVES]: { all: 'leaves' },
    [BLOCK.OAK_PLANKS]: { all: 'planks' },
    [BLOCK.COBBLESTONE]: { all: 'cobblestone' },
    [BLOCK.BEDROCK]: { all: 'bedrock' },
    [BLOCK.IRON_ORE]: { all: 'iron_ore' },
    [BLOCK.COAL_ORE]: { all: 'coal_ore' },
    [BLOCK.GOLD_ORE]: { all: 'gold_ore' },
    [BLOCK.DIAMOND_ORE]: { all: 'diamond_ore' },
    [BLOCK.GLASS]: { all: 'glass' },
    [BLOCK.BRICK]: { all: 'brick' },
    [BLOCK.STONE_BRICKS]: { all: 'stone_bricks' },
    [BLOCK.CRAFTING_TABLE]: { top: 'crafting_top', side: 'crafting_side', bottom: 'planks' },
    [BLOCK.FURNACE]: { top: 'furnace_top', side: 'furnace_front', bottom: 'cobblestone' },
    [BLOCK.CHEST]: { all: 'chest' },
    [BLOCK.BIRCH_LOG]: { top: 'birch_log_top', side: 'birch_log_side', bottom: 'birch_log_top' },
    [BLOCK.BIRCH_LEAVES]: { all: 'birch_leaves' },
    [BLOCK.BIRCH_PLANKS]: { all: 'birch_planks' },
    [BLOCK.SANDSTONE]: { top: 'sandstone_top', side: 'sandstone_side', bottom: 'sandstone_bottom' },
    [BLOCK.SNOW_BLOCK]: { all: 'snow_block' },
    [BLOCK.OBSIDIAN]: { all: 'obsidian' },
    [BLOCK.TORCH]: { all: 'torch' },
    [BLOCK.LAVA]: { all: 'lava' },
    [BLOCK.ICE]: { all: 'ice' },
    [BLOCK.CLAY]: { all: 'clay' },
    [BLOCK.COAL_BLOCK]: { all: 'coal_block' },
    [BLOCK.IRON_BLOCK]: { all: 'iron_block' },
    [BLOCK.GOLD_BLOCK]: { all: 'gold_block' },
    [BLOCK.DIAMOND_BLOCK]: { all: 'diamond_block' },
    [BLOCK.REDSTONE_ORE]: { all: 'redstone_ore' },
    [BLOCK.LAPIS_ORE]: { all: 'lapis_ore' },
    [BLOCK.EMERALD_ORE]: { all: 'emerald_ore' },
    [BLOCK.BOOKSHELF]: { top: 'planks', side: 'bookshelf', bottom: 'planks' },
    [BLOCK.TNT]: { all: 'tnt' },
    [BLOCK.MELON]: { top: 'melon_top', side: 'melon_side', bottom: 'melon_top' },
    [BLOCK.PUMPKIN]: { top: 'pumpkin_top', side: 'pumpkin_side', bottom: 'pumpkin_top' },
    [BLOCK.CACTUS]: { all: 'cactus_side' },
    [BLOCK.SNOW]: { all: 'snow' },
    [BLOCK.TALL_GRASS]: { all: 'tall_grass' },
    [BLOCK.RED_FLOWER]: { all: 'red_flower' },
    [BLOCK.YELLOW_FLOWER]: { all: 'yellow_flower' },
    [BLOCK.DEAD_BUSH]: { all: 'dead_bush' },
    [BLOCK.MUSHROOM_RED]: { all: 'mushroom_red' },
    [BLOCK.MUSHROOM_BROWN]: { all: 'mushroom_brown' },
    [BLOCK.SUGAR_CANE]: { all: 'sugar_cane' },
    [BLOCK.NETHERRACK]: { all: 'netherrack' },
    [BLOCK.SOUL_SAND]: { all: 'soul_sand' },
    [BLOCK.GLOWSTONE]: { all: 'glowstone' },
    [BLOCK.NETHER_BRICK]: { all: 'nether_brick' },
    [BLOCK.NETHER_WART]: { all: 'nether_wart' },
    [BLOCK.QUARTZ_BLOCK]: { all: 'quartz_block' },
    [BLOCK.MAGMA]: { all: 'magma' },
    [BLOCK.BLACKSTONE]: { all: 'blackstone' },
    [BLOCK.PORTAL]: { all: 'portal' },
    [BLOCK.PORTAL_STONE]: { all: 'portal_stone' },
    [BLOCK.DIAMOND_PORTAL]: { all: 'diamond_portal' },
    [BLOCK.IRON_GRASS]: { top: 'iron_grass_top', side: 'iron_grass_side', bottom: 'iron_block' },
    [BLOCK.IRON_LOG]: { top: 'iron_log_top', side: 'iron_log_side', bottom: 'iron_log_top' },
    [BLOCK.IRON_LEAVES]: { all: 'iron_leaves' },
    [BLOCK.IRON_PORTAL]: { all: 'iron_portal' },
  };

  const def = textureMap[blockId] || { all: 'stone' };
  if (face === 'top') return def.top || def.all || 'stone';
  if (face === 'bottom') return def.bottom || def.all || 'stone';
  return def.side || def.all || 'stone';
}
