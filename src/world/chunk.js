import { CHUNK_SIZE } from '../utils/constants.js';
import { localIndex } from '../utils/math-utils.js';

export class Chunk {
  constructor(cx, cy, cz) {
    this.cx = cx;
    this.cy = cy;
    this.cz = cz;
    this.blocks = new Uint8Array(CHUNK_SIZE * CHUNK_SIZE * CHUNK_SIZE);
    this.mesh = null;
    this.waterMesh = null;
    this.generated = false;
  }

  getBlock(lx, ly, lz) {
    if (lx < 0 || lx >= CHUNK_SIZE || ly < 0 || ly >= CHUNK_SIZE || lz < 0 || lz >= CHUNK_SIZE) {
      return -1;
    }
    return this.blocks[localIndex(lx, ly, lz)];
  }

  setBlock(lx, ly, lz, blockId) {
    if (lx < 0 || lx >= CHUNK_SIZE || ly < 0 || ly >= CHUNK_SIZE || lz < 0 || lz >= CHUNK_SIZE) {
      return false;
    }
    const idx = localIndex(lx, ly, lz);
    if (this.blocks[idx] === blockId) return false;
    this.blocks[idx] = blockId;
    return true;
  }

  getBlockIndex(lx, ly, lz) {
    return this.blocks[localIndex(lx, ly, lz)];
  }
}
