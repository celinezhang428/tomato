import * as THREE from 'three';
import { CHUNK_SIZE, RENDER_DISTANCE, BLOCK, TRANSPARENT_BLOCKS } from '../utils/constants.js';
import { chunkKey, worldToChunk } from '../utils/math-utils.js';
import { Chunk } from './chunk.js';
import { buildChunkMesh } from './chunk-mesher.js';
import { generateChunkTerrain } from '../generation/terrain.js';
import { initTerrain } from '../generation/terrain.js';
import { placeTrees, initTrees } from '../generation/trees.js';

export class ChunkManager {
  constructor(scene, solidMaterial, waterMaterial) {
    this.scene = scene;
    this.solidMaterial = solidMaterial;
    this.waterMaterial = waterMaterial;
    this.chunks = new Map();
    this.chunkMeshes = new Map();
    this.generationQueue = [];
    this.meshQueue = [];
    this.lastPlayerChunk = { cx: 0, cy: 0, cz: 0 };
    this.chunksPerFrame = 4;
    this.meshesPerFrame = 4;
    this.seed = Math.floor(Math.random() * 2147483647);
    this.totalChunks = 0;
    this.totalMeshes = 0;
    this.biomeMaps = new Map();
  }

  init() {
    initTerrain(this.seed);
    initTrees(this.seed);
  }

  getChunk(cx, cy, cz) {
    return this.chunks.get(chunkKey(cx, cy, cz));
  }

  getChunkByKey(key) {
    return this.chunks.get(key);
  }

  setBlock(wx, wy, wz, blockId) {
    const { cx, cy, cz } = worldToChunk(wx, wy, wz);
    const lx = ((wx % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
    const ly = ((wy % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
    const lz = ((wz % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;

    const chunk = this.getChunk(cx, cy, cz);
    if (!chunk) return false;

    chunk.setBlock(lx, ly, lz, blockId);

    if (lx === 0) this.markDirty(cx - 1, cy, cz);
    if (lx === CHUNK_SIZE - 1) this.markDirty(cx + 1, cy, cz);
    if (ly === 0) this.markDirty(cx, cy - 1, cz);
    if (ly === CHUNK_SIZE - 1) this.markDirty(cx, cy + 1, cz);
    if (lz === 0) this.markDirty(cx, cy, cz - 1);
    if (lz === CHUNK_SIZE - 1) this.markDirty(cx, cy, cz + 1);

    return true;
  }

  getBlock(wx, wy, wz) {
    const { cx, cy, cz } = worldToChunk(wx, wy, wz);
    const chunk = this.getChunk(cx, cy, cz);
    if (!chunk || !chunk.generated) return BLOCK.AIR;
    const lx = ((wx % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
    const ly = ((wy % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
    const lz = ((wz % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
    return chunk.getBlock(lx, ly, lz);
  }

  isChunkGenerated(wx, wy, wz) {
    const { cx, cy, cz } = worldToChunk(wx, wy, wz);
    const chunk = this.getChunk(cx, cy, cz);
    return chunk && chunk.generated;
  }

  markDirty(cx, cy, cz) {
    const chunk = this.getChunk(cx, cy, cz);
    if (chunk) chunk.dirty = true;
  }

  update(playerX, playerY, playerZ) {
    const playerChunk = worldToChunk(playerX, playerY, playerZ);

    if (playerChunk.cx !== this.lastPlayerChunk.cx ||
        playerChunk.cy !== this.lastPlayerChunk.cy ||
        playerChunk.cz !== this.lastPlayerChunk.cz) {
      this.lastPlayerChunk = playerChunk;
      this.loadChunksAround(playerChunk);
    }

    this.processGenerationQueue();
    this.processMeshQueue();
    this.rebuildDirtyChunks();
  }

  loadChunksAround(pc) {
    const needed = new Set();

    for (let dx = -RENDER_DISTANCE; dx <= RENDER_DISTANCE; dx++) {
      for (let dz = -RENDER_DISTANCE; dz <= RENDER_DISTANCE; dz++) {
        if (dx * dx + dz * dz > RENDER_DISTANCE * RENDER_DISTANCE) continue;
        for (let dy = -2; dy <= 8; dy++) {
          const cx = pc.cx + dx;
          const cy = pc.cy + dy;
          const cz = pc.cz + dz;
          const key = chunkKey(cx, cy, cz);
          needed.add(key);

          if (!this.chunks.has(key)) {
            const chunk = new Chunk(cx, cy, cz);
            this.chunks.set(key, chunk);
            this.generationQueue.push(chunk);
          }
        }
      }
    }

    for (const [key, chunk] of this.chunks) {
      if (!needed.has(key)) {
        this.removeChunkMesh(chunk);
        this.chunks.delete(key);
        this.chunkMeshes.delete(key);
        this.biomeMaps.delete(key);
      }
    }
  }

  processGenerationQueue() {
    let count = 0;
    while (this.generationQueue.length > 0 && count < this.chunksPerFrame) {
      const chunk = this.generationQueue.shift();
      if (!this.chunks.has(chunkKey(chunk.cx, chunk.cy, chunk.cz))) continue;
      const biomeMap = generateChunkTerrain(chunk);
      const bKey = chunkKey(chunk.cx, chunk.cy, chunk.cz);
      this.biomeMaps.set(bKey, biomeMap);
      chunk.generated = true;
      count++;
    }
  }

  generateSpawnChunks(cx, cz, radius) {
    for (let dx = -radius; dx <= radius; dx++) {
      for (let dz = -radius; dz <= radius; dz++) {
        if (dx * dx + dz * dz > radius * radius) continue;
        for (let dy = -2; dy <= 8; dy++) {
          const key = chunkKey(cx + dx, dy, cz + dz);
          if (!this.chunks.has(key)) {
            const chunk = new Chunk(cx + dx, dy, cz + dz);
            this.chunks.set(key, chunk);
          }
        }
      }
    }
    const chunksList = [...this.chunks.values()];
    for (const chunk of chunksList) {
      if (!chunk.generated) {
        const biomeMap = generateChunkTerrain(chunk);
        this.biomeMaps.set(chunkKey(chunk.cx, chunk.cy, chunk.cz), biomeMap);
        chunk.generated = true;
      }
    }
    for (const chunk of chunksList) {
      if (chunk.generated) {
        this.rebuildChunkMesh(chunk);
        chunk.dirty = false;
      }
    }
  }

  processMeshQueue() {
    let count = 0;
    for (const [key, chunk] of this.chunks) {
      if (chunk.generated && chunk.dirty && count < this.meshesPerFrame) {
        this.rebuildChunkMesh(chunk);
        chunk.dirty = false;
        count++;
      }
    }
  }

  rebuildDirtyChunks() {
    for (const [key, chunk] of this.chunks) {
      if (chunk.generated && chunk.dirty) {
        this.rebuildChunkMesh(chunk);
        chunk.dirty = false;
      }
    }
  }

  rebuildChunkMesh(chunk) {
    const key = chunkKey(chunk.cx, chunk.cy, chunk.cz);

    this.removeChunkMesh(chunk);

    const biomeMap = this.biomeMaps.get(key);
    const meshData = buildChunkMesh(chunk, (wx, wy, wz) => {
      return this.getBlock(wx, wy, wz);
    }, biomeMap);

    if (meshData.solid) {
      const mesh = new THREE.Mesh(meshData.solid, this.solidMaterial);
      mesh.position.set(chunk.cx * CHUNK_SIZE, chunk.cy * CHUNK_SIZE, chunk.cz * CHUNK_SIZE);
      mesh.frustumCulled = true;
      this.scene.add(mesh);

      const chunkMeshEntry = { solid: mesh, water: null };
      if (meshData.water) {
        const wMesh = new THREE.Mesh(meshData.water, this.waterMaterial);
        wMesh.position.copy(mesh.position);
        this.scene.add(wMesh);
        chunkMeshEntry.water = wMesh;
      }
      this.chunkMeshes.set(key, chunkMeshEntry);
    } else if (meshData.water) {
      const wMesh = new THREE.Mesh(meshData.water, this.waterMaterial);
      wMesh.position.set(chunk.cx * CHUNK_SIZE, chunk.cy * CHUNK_SIZE, chunk.cz * CHUNK_SIZE);
      this.scene.add(wMesh);
      this.chunkMeshes.set(key, { solid: null, water: wMesh });
    }
  }

  removeChunkMesh(chunk) {
    const key = chunkKey(chunk.cx, chunk.cy, chunk.cz);
    const existing = this.chunkMeshes.get(key);
    if (existing) {
      if (existing.solid) {
        this.scene.remove(existing.solid);
        existing.solid.geometry.dispose();
      }
      if (existing.water) {
        this.scene.remove(existing.water);
        existing.water.geometry.dispose();
      }
      this.chunkMeshes.delete(key);
    }
  }

  placeTreeOnSurface(wx, wz) {
    const { cx, cz } = worldToChunk(wx, 0, wz);
    const chunk = this.getChunk(cx, 0, cz);
    if (!chunk || !chunk.generated) return;

    const lx = ((wx % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
    const lz = ((wz % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;

    for (let y = CHUNK_SIZE - 1; y >= 0; y--) {
      const block = chunk.getBlock(lx, y, lz);
      if (block === BLOCK.GRASS || block === BLOCK.DIRT || block === BLOCK.SNOW_BLOCK) {
        const surfaceY = y + 1;
        if (surfaceY + 7 >= CHUNK_SIZE) continue;
        const trunkHeight = 4 + Math.floor(Math.abs(wx * 7 + wz * 13) % 3);
        const isBirch = (wx + wz) % 5 === 0;
        const logBlock = isBirch ? BLOCK.BIRCH_LOG : BLOCK.OAK_LOG;
        const leafBlock = isBirch ? BLOCK.BIRCH_LEAVES : BLOCK.OAK_LEAVES;

        for (let ty = 1; ty <= trunkHeight; ty++) {
          chunk.setBlock(lx, surfaceY + ty, lz, logBlock);
        }

        const leafStart = surfaceY + trunkHeight - 1;
        const leafEnd = surfaceY + trunkHeight + 2;
        for (let ly = leafStart; ly <= leafEnd; ly++) {
          const radius = ly === leafEnd ? 1 : 2;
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

        this.markDirty(cx, 0, cz);
        return;
      }
    }
  }

  getSpawnHeight(wx, wz) {
    for (let y = 120; y >= 0; y--) {
      const block = this.getBlock(wx, y, wz);
      if (block !== BLOCK.AIR && block !== BLOCK.WATER) {
        return y + 1;
      }
    }
    return 80;
  }

  getStats() {
    return {
      chunks: this.chunks.size,
      meshes: this.chunkMeshes.size,
    };
  }
}
