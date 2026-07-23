import { CHUNK_SIZE, BLOCK } from '../utils/constants.js';
import { chunkKey } from '../utils/math-utils.js';

const DB_NAME = 'minecraft-clone-db';
const DB_VERSION = 2;

export class SaveManager {
  constructor() {
    this.db = null;
    this.autoSaveInterval = 60000;
    this.lastAutoSave = 0;
  }

  async init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains('chunks')) {
          db.createObjectStore('chunks', { keyPath: 'key' });
        }
        if (!db.objectStoreNames.contains('player')) {
          db.createObjectStore('player', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('world')) {
          db.createObjectStore('world', { keyPath: 'key' });
        }
      };

      request.onsuccess = (event) => {
        this.db = event.target.result;
        resolve();
      };

      request.onerror = (event) => {
        console.warn('Failed to open IndexedDB:', event);
        resolve();
      };
    });
  }

  async saveChunk(chunk, dimension) {
    if (!this.db) return;
    const dim = dimension || 'overworld';
    const key = `${dim}:${chunkKey(chunk.cx, chunk.cy, chunk.cz)}`;

    const hasBlocks = chunk.blocks.some(b => b !== BLOCK.AIR);
    if (!hasBlocks) {
      if (this._savedChunksRef) this._savedChunksRef.delete(key);
      return;
    }

    const record = { key, blocks: Array.from(chunk.blocks), cx: chunk.cx, cy: chunk.cy, cz: chunk.cz, dimension: dim };

    if (this._savedChunksRef) {
      this._savedChunksRef.set(key, record);
    }

    return new Promise((resolve) => {
      const tx = this.db.transaction(['chunks'], 'readwrite');
      const store = tx.objectStore('chunks');
      store.put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  }

  async loadChunk(cx, cy, cz, dimension) {
    if (!this.db) return null;
    const dim = dimension || 'overworld';
    const key = `${dim}:${chunkKey(cx, cy, cz)}`;

    return new Promise((resolve) => {
      const tx = this.db.transaction(['chunks'], 'readonly');
      const store = tx.objectStore('chunks');
      const request = store.get(key);
      request.onsuccess = () => {
        if (request.result) {
          const data = request.result;
          const blocks = new Uint8Array(data.blocks);
          resolve({ blocks, cx: data.cx, cy: data.cy, cz: data.cz });
        } else {
          resolve(null);
        }
      };
      request.onerror = () => resolve(null);
    });
  }

  async savePlayer(player) {
    if (!this.db) return;
    return new Promise((resolve) => {
      const tx = this.db.transaction(['player'], 'readwrite');
      const store = tx.objectStore('player');
      store.put({
        id: 'player1',
        x: player.position.x,
        y: player.position.y,
        z: player.position.z,
        health: player.health,
        hunger: player.hunger,
        saturation: player.saturation,
        yaw: player.yaw,
        pitch: player.pitch,
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  }

  async loadPlayer() {
    if (!this.db) return null;
    return new Promise((resolve) => {
      const tx = this.db.transaction(['player'], 'readonly');
      const store = tx.objectStore('player');
      const request = store.get('player1');
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => resolve(null);
    });
  }

  async saveWorldMeta(seed) {
    if (!this.db) return;
    return new Promise((resolve) => {
      const tx = this.db.transaction(['world'], 'readwrite');
      const store = tx.objectStore('world');
      store.put({ key: 'meta', seed });
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  }

  async loadWorldMeta() {
    if (!this.db) return null;
    return new Promise((resolve) => {
      const tx = this.db.transaction(['world'], 'readonly');
      const store = tx.objectStore('world');
      const request = store.get('meta');
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => resolve(null);
    });
  }

  async saveAll(chunkManager, player) {
    const promises = [];
    for (const [key, chunk] of chunkManager.chunks) {
      promises.push(this.saveChunk(chunk));
    }
    promises.push(this.savePlayer(player));
    await Promise.all(promises);
  }

  async autoSave(chunkManager, player) {
    const now = Date.now();
    if (now - this.lastAutoSave > this.autoSaveInterval) {
      this.lastAutoSave = now;
      await this.savePlayer(player);
    }
  }

  async clearAll() {
    if (!this.db) return;
    const tx = this.db.transaction(['chunks', 'player', 'world'], 'readwrite');
    tx.objectStore('chunks').clear();
    tx.objectStore('player').clear();
    tx.objectStore('world').clear();
  }
}
