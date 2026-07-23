import { BLOCK, SEA_LEVEL } from '../utils/constants.js';

const MAX_FLOW = 7;
const MAX_BLOCKS_PER_TICK = 200;

function key(x, y, z) { return `${x},${y},${z}`; }

export class WaterFlowManager {
  constructor(dimensionManager) {
    this.dm = dimensionManager;
    this.flowWater = new Set();
    this.dirty = new Set();
    this.tickTimer = 0;
    this.tickInterval = 0.25;
  }

  onBlockBroken(x, y, z) {
    this.dirty.add(key(x, y, z));
    const dirs = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
    for (const [dx, dy, dz] of dirs) {
      this.dirty.add(key(x + dx, y + dy, z + dz));
    }
  }

  onBlockPlaced(x, y, z) {
    const k = key(x, y, z);
    this.flowWater.delete(k);
    this.dirty.add(k);
    const dirs = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
    for (const [dx, dy, dz] of dirs) {
      this.dirty.add(key(x + dx, y + dy, z + dz));
    }
  }

  update(dt) {
    this.tickTimer += dt;
    if (this.tickTimer < this.tickInterval) return;
    this.tickTimer = 0;
    if (this.dirty.size === 0) return;

    this.recalcDirty();
  }

  recalcDirty() {
    const dirtyKeys = [...this.dirty];
    this.dirty.clear();

    const affected = new Set();
    for (const k of dirtyKeys) {
      const parts = k.split(',');
      const x = parseInt(parts[0]), y = parseInt(parts[1]), z = parseInt(parts[2]);
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          for (let dz = -1; dz <= 1; dz++) {
            affected.add(key(x + dx, y + dy, z + dz));
          }
        }
      }
    }

    const newFlowWater = new Set();
    const visited = new Set();
    let blocksPlaced = 0;

    for (const k of affected) {
      if (blocksPlaced >= MAX_BLOCKS_PER_TICK) break;
      if (visited.has(k)) continue;
      const parts = k.split(',');
      const x = parseInt(parts[0]), y = parseInt(parts[1]), z = parseInt(parts[2]);
      const block = this.getBlock(x, y, z);
      if (block === BLOCK.WATER && !this.flowWater.has(k)) {
        blocksPlaced = this.bfsSource(x, y, z, visited, newFlowWater, blocksPlaced);
      }
    }

    if (blocksPlaced < MAX_BLOCKS_PER_TICK) {
      const toRemove = [];
      for (const fwKey of this.flowWater) {
        if (affected.has(fwKey) && !newFlowWater.has(fwKey)) {
          toRemove.push(fwKey);
        }
      }
      for (const fwKey of toRemove) {
        const parts = fwKey.split(',');
        const fx = parseInt(parts[0]), fy = parseInt(parts[1]), fz = parseInt(parts[2]);
        this.setBlock(fx, fy, fz, BLOCK.AIR);
        this.dirty.add(fwKey);
      }
    }

    this.flowWater = newFlowWater;
  }

  getBlock(x, y, z) {
    try { return this.dm.getBlock(x, y, z); }
    catch { return BLOCK.AIR; }
  }

  setBlock(x, y, z, block) {
    try { return this.dm.setBlock(x, y, z, block); }
    catch { return false; }
  }

  bfsSource(startX, startY, startZ, visited, newFlowWater, blocksPlaced) {
    const queue = [{ x: startX, y: startY, z: startZ, level: 0 }];
    const startK = key(startX, startY, startZ);
    visited.add(startK);
    newFlowWater.add(startK);

    while (queue.length > 0 && blocksPlaced < MAX_BLOCKS_PER_TICK) {
      const { x, y, z, level } = queue.shift();

      const hDirs = [[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]];
      for (const [dx, dy, dz] of hDirs) {
        const nx = x + dx, ny = y, nz = z + dz;
        const nk = key(nx, ny, nz);
        if (visited.has(nk)) continue;

        const block = this.getBlock(nx, ny, nz);
        if (block === BLOCK.AIR && level + 1 <= MAX_FLOW) {
          visited.add(nk);
          this.setBlock(nx, ny, nz, BLOCK.WATER);
          newFlowWater.add(nk);
          blocksPlaced++;
          queue.push({ x: nx, y: ny, z: nz, level: level + 1 });
        } else if (block === BLOCK.WATER && this.flowWater.has(nk)) {
          visited.add(nk);
          newFlowWater.add(nk);
          queue.push({ x: nx, y: ny, z: nz, level: 0 });
        }
      }

      const dnx = x, dny = y - 1, dnz = z;
      const dnk = key(dnx, dny, dnz);
      if (!visited.has(dnk)) {
        const block = this.getBlock(dnx, dny, dnz);
        if (block === BLOCK.AIR) {
          visited.add(dnk);
          this.setBlock(dnx, dny, dnz, BLOCK.WATER);
          newFlowWater.add(dnk);
          blocksPlaced++;
          queue.push({ x: dnx, y: dny, z: dnz, level });
        } else if (block === BLOCK.WATER && this.flowWater.has(dnk)) {
          visited.add(dnk);
          newFlowWater.add(dnk);
          queue.push({ x: dnx, y: dny, z: dnz, level: 0 });
        }
      }
    }

    if (blocksPlaced >= MAX_BLOCKS_PER_TICK) {
      this.dirty.clear();
    }

    return blocksPlaced;
  }
}
