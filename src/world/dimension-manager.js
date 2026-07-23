import * as THREE from 'three';
import { CHUNK_SIZE, RENDER_DISTANCE, BLOCK } from '../utils/constants.js';
import { chunkKey, worldToChunk } from '../utils/math-utils.js';
import { Chunk } from '../world/chunk.js';
import { buildChunkMesh } from '../world/chunk-mesher.js';
import { initTerrain, generateChunkTerrain } from '../generation/terrain.js';
import { generateNetherChunk, initNether } from '../generation/nether.js';
import { generateDiamondWorldChunk, initDiamondWorld } from '../generation/diamond-world.js';
import { generateIronWorldChunk, initIronWorld } from '../generation/iron-world.js';

export class DimensionManager {
  constructor(scene, solidMaterial, waterMaterial) {
    this.scene = scene;
    this.solidMaterial = solidMaterial;
    this.waterMaterial = waterMaterial;
    this.currentDimension = 'overworld';
    this.chunks = { overworld: new Map(), nether: new Map(), diamond: new Map() };
    this.chunkMeshes = { overworld: new Map(), nether: new Map(), diamond: new Map() };
    this.biomeMaps = { overworld: new Map(), nether: new Map(), diamond: new Map() };
    this.generationQueue = [];
    this.meshQueue = [];
    this.lastPlayerChunk = { cx: 0, cy: 0, cz: 0 };
    this.chunksPerFrame = 4;
    this.meshesPerFrame = 4;
    this.seed = Math.floor(Math.random() * 2147483647);
    this.totalChunks = 0;
    this.totalMeshes = 0;
    initTerrain(this.seed);
  }

  get activeChunks() { return this.chunks[this.currentDimension]; }
  get activeMeshes() { return this.chunkMeshes[this.currentDimension]; }
  get activeBiomes() { return this.biomeMaps[this.currentDimension]; }

  init() {
    initNether(this.seed);
    initDiamondWorld(this.seed);
    initIronWorld(this.seed);
  }

  getChunk(cx, cy, cz) {
    return this.activeChunks.get(chunkKey(cx, cy, cz));
  }

  setBlock(wx, wy, wz, blockId) {
    const { cx, cy, cz } = worldToChunk(wx, wy, wz);
    const lx = ((wx % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
    const ly = ((wy % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
    const lz = ((wz % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;

    const chunk = this.getChunk(cx, cy, cz);
    if (!chunk) return false;

    chunk.setBlock(lx, ly, lz, blockId);
    this.rebuildChunkMesh(chunk);

    if (lx === 0) this.rebuildNeighbor(cx - 1, cy, cz);
    if (lx === CHUNK_SIZE - 1) this.rebuildNeighbor(cx + 1, cy, cz);
    if (ly === 0) this.rebuildNeighbor(cx, cy - 1, cz);
    if (ly === CHUNK_SIZE - 1) this.rebuildNeighbor(cx, cy + 1, cz);
    if (lz === 0) this.rebuildNeighbor(cx, cy, cz - 1);
    if (lz === CHUNK_SIZE - 1) this.rebuildNeighbor(cx, cy, cz + 1);

    return true;
  }

  setBlockRaw(wx, wy, wz, blockId) {
    const { cx, cy, cz } = worldToChunk(wx, wy, wz);
    const lx = ((wx % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
    const ly = ((wy % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
    const lz = ((wz % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE;
    const chunk = this.getChunk(cx, cy, cz);
    if (!chunk) return false;
    chunk.setBlock(lx, ly, lz, blockId);
    return { cx, cy, cz };
  }

  rebuildChunkAt(cx, cy, cz) {
    const chunk = this.getChunk(cx, cy, cz);
    if (chunk && chunk.generated) {
      this.rebuildChunkMesh(chunk);
    }
  }

  worldToChunk(wx, wy, wz) {
    return worldToChunk(wx, wy, wz);
  }

  rebuildNeighbor(cx, cy, cz) {
    const chunk = this.getChunk(cx, cy, cz);
    if (chunk && chunk.generated) this.rebuildChunkMesh(chunk);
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

  update(playerX, playerY, playerZ) {
    const playerChunk = worldToChunk(playerX, playerY, playerZ);

    if (playerChunk.cx !== this.lastPlayerChunk.cx ||
        playerChunk.cy !== this.lastPlayerChunk.cy ||
        playerChunk.cz !== this.lastPlayerChunk.cz) {
      this.lastPlayerChunk = playerChunk;
      this.loadChunksAround(playerChunk);
    }

    this.processGenerationQueue();
  }

  loadChunksAround(pc) {
    const needed = new Set();
    const active = this.activeChunks;
    const meshes = this.activeMeshes;
    const biomes = this.activeBiomes;

    const renderDist = this.currentDimension === 'nether' ? 6 : RENDER_DISTANCE;
    const isFlat = this.currentDimension === 'nether' || this.currentDimension === 'diamond' || this.currentDimension === 'iron';

    for (let dx = -renderDist; dx <= renderDist; dx++) {
      for (let dz = -renderDist; dz <= renderDist; dz++) {
        if (dx * dx + dz * dz > renderDist * renderDist) continue;
        const yRange = isFlat
          ? [0, 1, 2, 3, 4, 5, 6, 7].map(y => y - pc.cy)
          : [-2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8];
        for (const dy of yRange) {
          const cx = pc.cx + dx;
          const cy = pc.cy + dy;
          const cz = pc.cz + dz;
          const key = chunkKey(cx, cy, cz);
          needed.add(key);

          if (!active.has(key)) {
            const chunk = new Chunk(cx, cy, cz);
            active.set(key, chunk);
            this.generationQueue.push({ chunk, dimension: this.currentDimension });
          }
        }
      }
    }

    for (const [key, chunk] of active) {
      if (!needed.has(key)) {
        this.removeChunkMesh(chunk, meshes);
        active.delete(key);
        meshes.delete(key);
        biomes.delete(key);
      }
    }
  }

  processGenerationQueue() {
    let count = 0;
    while (this.generationQueue.length > 0 && count < this.chunksPerFrame) {
      const { chunk, dimension } = this.generationQueue.shift();
      const active = this.chunks[dimension];
      const biomes = this.biomeMaps[dimension];
      const key = chunkKey(chunk.cx, chunk.cy, chunk.cz);
      if (!active.has(key)) continue;

      if (chunk.generated) {
        count++;
        continue;
      }

      let biomeMap;
      if (dimension === 'nether') {
        generateNetherChunk(chunk);
        biomeMap = null;
      } else if (dimension === 'diamond') {
        generateDiamondWorldChunk(chunk);
        biomeMap = null;
      } else if (dimension === 'iron') {
        generateIronWorldChunk(chunk);
        biomeMap = null;
      } else {
        biomeMap = generateChunkTerrain(chunk);
      }

      const bKey = chunkKey(chunk.cx, chunk.cy, chunk.cz);
      if (biomeMap) biomes.set(bKey, biomeMap);
      chunk.generated = true;

      if (dimension === this.currentDimension) {
        this.rebuildChunkMesh(chunk);
        const dirs = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
        for (const [dx, dy, dz] of dirs) {
          const neighbor = active.get(chunkKey(chunk.cx + dx, chunk.cy + dy, chunk.cz + dz));
          if (neighbor && neighbor.generated) this.rebuildChunkMesh(neighbor);
        }
      }
      count++;
    }
  }

  rebuildChunkMesh(chunk) {
    const key = chunkKey(chunk.cx, chunk.cy, chunk.cz);
    this.removeChunkMesh(chunk, this.activeMeshes);

    const biomeMap = this.activeBiomes.get(key);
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
      this.activeMeshes.set(key, chunkMeshEntry);
    } else if (meshData.water) {
      const wMesh = new THREE.Mesh(meshData.water, this.waterMaterial);
      wMesh.position.set(chunk.cx * CHUNK_SIZE, chunk.cy * CHUNK_SIZE, chunk.cz * CHUNK_SIZE);
      this.scene.add(wMesh);
      this.activeMeshes.set(key, { solid: null, water: wMesh });
    }
  }

  removeChunkMesh(chunk, meshes) {
    const key = chunkKey(chunk.cx, chunk.cy, chunk.cz);
    const existing = meshes.get(key);
    if (existing) {
      if (existing.solid) {
        this.scene.remove(existing.solid);
        existing.solid.geometry.dispose();
      }
      if (existing.water) {
        this.scene.remove(existing.water);
        existing.water.geometry.dispose();
      }
      meshes.delete(key);
    }
  }

  generateSpawnChunks(cx, cz, radius) {
    const active = this.activeChunks;
    const biomes = this.activeBiomes;

    for (let dx = -radius; dx <= radius; dx++) {
      for (let dz = -radius; dz <= radius; dz++) {
        if (dx * dx + dz * dz > radius * radius) continue;
        const yRange = this.currentDimension === 'nether' || this.currentDimension === 'diamond' || this.currentDimension === 'iron' ? [0, 1, 2, 3, 4, 5, 6, 7] : [-2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8];
        for (const dy of yRange) {
          const key = chunkKey(cx + dx, dy, cz + dz);
          if (!active.has(key)) {
            const chunk = new Chunk(cx + dx, dy, cz + dz);
            active.set(key, chunk);
          }
        }
      }
    }

    for (const [key, chunk] of active) {
      if (!chunk.generated) {
        const dim = this.currentDimension;
        if (dim === 'nether') {
          generateNetherChunk(chunk);
          chunk.generated = true;
        } else if (dim === 'diamond') {
          generateDiamondWorldChunk(chunk);
          chunk.generated = true;
        } else if (dim === 'iron') {
          generateIronWorldChunk(chunk);
          chunk.generated = true;
        } else {
          const biomeMap = generateChunkTerrain(chunk);
          biomes.set(key, biomeMap);
          chunk.generated = true;
        }
      }
    }

    for (const [key, chunk] of active) {
      if (chunk.generated) {
        this.rebuildChunkMesh(chunk);
      }
    }
  }

  switchDimension(dimension, player) {
    if (this.currentDimension === dimension) return;

    for (const [key, entry] of this.activeMeshes) {
      if (entry.solid) this.scene.remove(entry.solid);
      if (entry.water) this.scene.remove(entry.water);
    }
    this.activeMeshes.clear();

    this.currentDimension = dimension;

    const cx = Math.floor(player.position.x / CHUNK_SIZE);
    const cz = Math.floor(player.position.z / CHUNK_SIZE);
    this.generateSpawnChunks(cx, cz, 8);

    const spawnY = this.getSpawnHeight(Math.floor(player.position.x), Math.floor(player.position.z));
    player.position.y = spawnY;
    player.position.x = Math.floor(player.position.x) + 0.5;
    player.position.z = Math.floor(player.position.z) + 0.5;
    player.velocity.set(0, 0, 0);

    this.clearAreaForPlayer(player);

    for (const [key, chunk] of this.activeChunks) {
      if (chunk.generated) {
        this.rebuildChunkMesh(chunk);
      }
    }

    this.lastPlayerChunk = worldToChunk(player.position.x, player.position.y, player.position.z);
  }

  buildReturnPortal(player, portalBlock = BLOCK.PORTAL) {
    const px = Math.floor(player.position.x);
    const py = Math.floor(player.position.y) - 1;
    const pz = Math.floor(player.position.z);

    for (let dx = -1; dx <= 2; dx++) {
      for (let dy = 0; dy <= 4; dy++) {
        this.setBlock(px + dx, py + dy, pz, BLOCK.AIR);
      }
    }

    this.setBlock(px - 1, py, pz, BLOCK.OBSIDIAN);
    this.setBlock(px, py, pz, BLOCK.OBSIDIAN);
    this.setBlock(px + 1, py, pz, BLOCK.OBSIDIAN);
    this.setBlock(px + 2, py, pz, BLOCK.OBSIDIAN);

    this.setBlock(px - 1, py + 1, pz, BLOCK.OBSIDIAN);
    this.setBlock(px + 2, py + 1, pz, BLOCK.OBSIDIAN);
    this.setBlock(px - 1, py + 2, pz, BLOCK.OBSIDIAN);
    this.setBlock(px + 2, py + 2, pz, BLOCK.OBSIDIAN);
    this.setBlock(px - 1, py + 3, pz, BLOCK.OBSIDIAN);
    this.setBlock(px + 2, py + 3, pz, BLOCK.OBSIDIAN);

    this.setBlock(px - 1, py + 4, pz, BLOCK.OBSIDIAN);
    this.setBlock(px, py + 4, pz, BLOCK.OBSIDIAN);
    this.setBlock(px + 1, py + 4, pz, BLOCK.OBSIDIAN);
    this.setBlock(px + 2, py + 4, pz, BLOCK.OBSIDIAN);

    this.setBlock(px, py + 1, pz, portalBlock);
    this.setBlock(px + 1, py + 1, pz, portalBlock);
    this.setBlock(px, py + 2, pz, portalBlock);
    this.setBlock(px + 1, py + 2, pz, portalBlock);
    this.setBlock(px, py + 3, pz, portalBlock);
    this.setBlock(px + 1, py + 3, pz, portalBlock);
  }

  clearAreaForPlayer(player) {
    const px = Math.floor(player.position.x);
    const py = Math.floor(player.position.y);
    const pz = Math.floor(player.position.z);
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = 0; dy <= 2; dy++) {
        const block = this.getBlock(px + dx, py + dy, pz);
        if (block !== BLOCK.AIR && block !== BLOCK.WATER && block !== BLOCK.LAVA && block !== BLOCK.PORTAL && block !== BLOCK.DIAMOND_PORTAL && block !== BLOCK.IRON_PORTAL) {
          this.setBlock(px + dx, py + dy, pz, BLOCK.AIR);
        }
      }
    }
  }

  getSpawnHeight(wx, wz) {
    if (this.currentDimension === 'nether' || this.currentDimension === 'diamond' || this.currentDimension === 'iron') {
      for (let y = 100; y >= 32; y--) {
        const below = this.getBlock(wx, y, wz);
        const at = this.getBlock(wx, y + 1, wz);
        const above = this.getBlock(wx, y + 2, wz);
        const isSolid = (b) => b !== BLOCK.AIR && b !== BLOCK.WATER && b !== BLOCK.LAVA && b !== BLOCK.PORTAL;
        if (isSolid(below) && !isSolid(at) && !isSolid(above)) {
          return y + 1;
        }
      }
      return 50;
    }
    for (let y = 120; y >= 0; y--) {
      const block = this.getBlock(wx, y, wz);
      if (block !== BLOCK.AIR && block !== BLOCK.WATER && block !== BLOCK.LAVA && block !== BLOCK.PORTAL && block !== BLOCK.DIAMOND_PORTAL && block !== BLOCK.IRON_PORTAL) {
        return y + 1;
      }
    }
    return 80;
  }

  getStats() {
    return {
      chunks: this.activeChunks.size,
      meshes: this.activeMeshes.size,
    };
  }
}
