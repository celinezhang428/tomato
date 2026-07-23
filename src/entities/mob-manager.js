import * as THREE from 'three';
import { Mob } from './mob.js';
import { BLOCK } from '../utils/constants.js';

export class MobManager {
  constructor(scene) {
    this.scene = scene;
    this.mobs = [];
    this.maxMobs = 40;
    this.spawnRadius = 40;
    this.despawnRadius = 60;
    this.spawnTimer = 0;
    this.spawnInterval = 3;
  }

  update(dt, chunkManager, playerPos, isNight, dimension) {
    this.spawnTimer += dt;

    if (this.spawnTimer >= this.spawnInterval && this.mobs.length < this.maxMobs) {
      this.spawnTimer = 0;
      if (dimension !== 'nether' && Math.random() < 0.4) {
        this.spawnFish(chunkManager, playerPos);
      } else {
        this.spawnMob(chunkManager, playerPos, isNight, dimension);
      }
    }

    for (let i = this.mobs.length - 1; i >= 0; i--) {
      const mob = this.mobs[i];
      mob.update(dt, chunkManager, playerPos);

      if (!mob.alive) {
        const drops = mob.getDrops();
        const result = { attack: false };

        if (mob.model) {
          this.scene.remove(mob.model);
        }
        this.mobs.splice(i, 1);
        continue;
      }

      const dist = mob.position.distanceTo(playerPos);
      if (dist > this.despawnRadius) {
        if (mob.model) this.scene.remove(mob.model);
        this.mobs.splice(i, 1);
        continue;
      }

      if (mob.isHostile() && mob.attackTimer > 0 && mob.attackTimer >= 0.9) {
        if (dist < 2.5) {
          result = { attack: true, damage: mob.damage };
        }
      }
    }
  }

  spawnMob(chunkManager, playerPos, isNight, dimension) {
    const angle = Math.random() * Math.PI * 2;
    const dist = 20 + Math.random() * 20;
    const x = playerPos.x + Math.cos(angle) * dist;
    const z = playerPos.z + Math.sin(angle) * dist;

    let y = -1;
    const maxY = dimension === 'nether' ? 120 : 120;
    for (let ty = maxY; ty >= 0; ty--) {
      const block = chunkManager.getBlock(Math.floor(x), ty, Math.floor(z));
      if (block !== 0 && block !== BLOCK.WATER && block !== BLOCK.LAVA) {
        y = ty + 1;
        break;
      }
    }
    if (y < 0) return;

    const spawnBlock = chunkManager.getBlock(Math.floor(x), Math.floor(y), Math.floor(z));
    if (spawnBlock === BLOCK.WATER || spawnBlock === BLOCK.LAVA) return;

    let type;
    if (dimension === 'nether') {
      const r = Math.random();
      if (r < 0.3) type = 'ghast';
      else if (r < 0.6) type = 'zombie_pigman';
      else if (r < 0.8) type = 'zombie';
      else type = 'skeleton';
    } else if (isNight) {
      const r = Math.random();
      if (r < 0.4) type = 'zombie';
      else if (r < 0.7) type = 'skeleton';
      else if (r < 0.85) type = 'creeper';
      else type = Math.random() < 0.5 ? 'pig' : 'cow';
    } else {
      const r = Math.random();
      if (r < 0.4) type = 'pig';
      else if (r < 0.7) type = 'cow';
      else type = 'sheep';
    }

    const mob = new Mob(type, x, y, z);
    const mesh = mob.createMesh();
    mob.mesh.position.set(x, y, z);
    this.scene.add(mesh);
    this.mobs.push(mob);
  }

  spawnFish(chunkManager, playerPos) {
    const angle = Math.random() * Math.PI * 2;
    const dist = 15 + Math.random() * 25;
    const x = playerPos.x + Math.cos(angle) * dist;
    const z = playerPos.z + Math.sin(angle) * dist;

    let waterY = -1;
    for (let ty = 80; ty >= 40; ty--) {
      const block = chunkManager.getBlock(Math.floor(x), ty, Math.floor(z));
      if (block === BLOCK.WATER) {
        waterY = ty + 0.5;
        break;
      }
    }
    if (waterY < 0) return;

    const fishCount = this.mobs.filter(m => m.type === 'fish').length;
    if (fishCount >= 15) return;

    const mob = new Mob('fish', x, waterY, z);
    const mesh = mob.createMesh();
    mob.mesh.position.set(x, waterY, z);
    this.scene.add(mesh);
    this.mobs.push(mob);
  }

  checkAttack(playerPos, reach) {
    let closest = null;
    let closestDist = reach;

    for (const mob of this.mobs) {
      if (!mob.alive) continue;
      const dist = mob.position.distanceTo(playerPos);
      if (dist < closestDist) {
        closestDist = dist;
        closest = mob;
      }
    }

    if (closest) {
      closest.takeDamage(5);
      const dir = new THREE.Vector3().subVectors(closest.position, playerPos).normalize();
      closest.velocity.x += dir.x * 5;
      closest.velocity.z += dir.z * 5;
      closest.velocity.y += 3;
      return closest;
    }
    return null;
  }

  getMobAt(x, y, z, radius = 1.5) {
    let closest = null;
    let closestDist = radius;

    for (const mob of this.mobs) {
      if (!mob.alive) continue;
      const dx = mob.position.x - x;
      const dy = (mob.position.y + mob.height / 2) - y;
      const dz = mob.position.z - z;
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (dist < closestDist) {
        closestDist = dist;
        closest = mob;
      }
    }
    return closest;
  }

  getMobInReach(camera, reach) {
    const dir = new THREE.Vector3(0, 0, -1);
    dir.applyQuaternion(camera.quaternion);

    let closest = null;
    let closestDist = reach;

    for (const mob of this.mobs) {
      if (!mob.alive) continue;

      const dx = mob.position.x - camera.position.x;
      const dz = mob.position.z - camera.position.z;
      const xzDist = Math.sqrt(dx * dx + dz * dz);
      if (xzDist > reach) continue;

      const mobCenterY = mob.position.y + mob.height / 2;
      const toMob = new THREE.Vector3(
        mob.position.x - camera.position.x,
        mobCenterY - camera.position.y,
        mob.position.z - camera.position.z
      );
      const dot = toMob.dot(dir);
      if (dot < 0 || dot > reach) continue;

      const proj = dir.clone().multiplyScalar(dot);
      const perpDist = toMob.distanceTo(proj);

      if (perpDist < 1.2 && dot < closestDist) {
        closestDist = dot;
        closest = mob;
      }
    }
    return closest;
  }
}
