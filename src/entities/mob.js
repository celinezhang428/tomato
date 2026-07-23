import * as THREE from 'three';
import { BLOCK, GRAVITY } from '../utils/constants.js';

export class Mob {
  constructor(type, x, y, z) {
    this.type = type;
    this.position = new THREE.Vector3(x, y, z);
    this.velocity = new THREE.Vector3(0, 0, 0);
    this.health = this.getMaxHealth();
    this.maxHealth = this.getMaxHealth();
    this.alive = true;
    this.onGround = false;
    this.width = this.getWidth();
    this.height = this.getHeight();
    this.damage = this.getAttackDamage();
    this.targetX = x;
    this.targetZ = z;
    this.targetY = y;
    this.wanderTimer = 0;
    this.attackTimer = 0;
    this.hurtTimer = 0;
    this.mesh = null;
    this.model = null;
    this.id = Math.random();
    this.swimDir = Math.random() * Math.PI * 2;

    if (type === 'fish') {
      this.fishScale = 0.7 + Math.random() * 0.6;
      this.width *= this.fishScale;
      this.height *= this.fishScale;
      const colors = [0x4488cc, 0x55aadd, 0x3377aa, 0xddaa33, 0xcc6633, 0x88aa44];
      this.fishColor = colors[Math.floor(Math.random() * colors.length)];
    }
  }

  getMaxHealth() {
    switch (this.type) {
      case 'zombie': return 20;
      case 'skeleton': return 20;
      case 'creeper': return 20;
      case 'pig': return 10;
      case 'cow': return 10;
      case 'sheep': return 8;
      case 'ghast': return 10;
      case 'zombie_pigman': return 20;
      case 'fish': return 2;
      default: return 10;
    }
  }

  getWidth() {
    switch (this.type) {
      case 'zombie': return 0.6;
      case 'skeleton': return 0.6;
      case 'creeper': return 0.6;
      case 'pig': return 0.8;
      case 'cow': return 0.9;
      case 'sheep': return 0.8;
      case 'ghast': return 1.5;
      case 'zombie_pigman': return 0.6;
      case 'fish': return 0.3;
      default: return 0.6;
    }
  }

  getHeight() {
    switch (this.type) {
      case 'zombie': return 1.9;
      case 'skeleton': return 1.9;
      case 'creeper': return 1.7;
      case 'pig': return 0.8;
      case 'cow': return 1.4;
      case 'sheep': return 1.2;
      case 'ghast': return 2.0;
      case 'zombie_pigman': return 1.9;
      case 'fish': return 0.25;
      default: return 1.0;
    }
  }

  getAttackDamage() {
    switch (this.type) {
      case 'zombie': return 3;
      case 'skeleton': return 3;
      case 'creeper': return 0;
      case 'ghast': return 5;
      case 'zombie_pigman': return 4;
      case 'fish': return 0;
      default: return 0;
    }
  }

  getColor() {
    switch (this.type) {
      case 'zombie': return 0x2d5a27;
      case 'skeleton': return 0xc8c8c8;
      case 'creeper': return 0x3cb371;
      case 'pig': return 0xf0a0a0;
      case 'cow': return 0x4a3728;
      case 'sheep': return 0xe8e8e8;
      case 'ghast': return 0xe8e8e8;
      case 'zombie_pigman': return 0x7a8a30;
      case 'fish': return this.fishColor || 0x4488cc;
      default: return 0xff0000;
    }
  }

  getHeadColor() {
    switch (this.type) {
      case 'zombie': return 0x3d7a37;
      case 'skeleton': return 0xd8d8d8;
      case 'creeper': return 0x2ca361;
      case 'pig': return 0xf5b0b0;
      case 'cow': return 0x5a4738;
      case 'sheep': return 0xf0f0f0;
      case 'ghast': return 0xf0f0f0;
      case 'zombie_pigman': return 0x8a9a40;
      case 'fish': return this.fishColor || 0x4488cc;
      default: return 0xff0000;
    }
  }

  createMesh() {
    if (this.type === 'fish') return this.createFishMesh();

    const group = new THREE.Group();

    const bodyGeo = new THREE.BoxGeometry(this.width * 0.8, this.height * 0.5, this.width * 0.6);
    const bodyMat = new THREE.MeshLambertMaterial({ color: this.getColor() });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = this.height * 0.45;
    group.add(body);

    const headSize = this.width * 0.7;
    const headGeo = new THREE.BoxGeometry(headSize, headSize, headSize);
    const headMat = new THREE.MeshLambertMaterial({ color: this.getHeadColor() });
    const head = new THREE.Mesh(headGeo, headMat);
    head.position.y = this.height * 0.75;
    group.add(head);

    if (this.type !== 'creeper' && !this.isPassive()) {
      const eyeGeo = new THREE.BoxGeometry(0.08, 0.08, 0.01);
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff0000 });
      const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
      leftEye.position.set(-0.12, this.height * 0.78, -headSize / 2 - 0.01);
      group.add(leftEye);
      const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
      rightEye.position.set(0.12, this.height * 0.78, -headSize / 2 - 0.01);
      group.add(rightEye);
    } else if (this.type === 'creeper') {
      const eyeGeo = new THREE.BoxGeometry(0.1, 0.1, 0.01);
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
      const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
      leftEye.position.set(-0.12, this.height * 0.8, -headSize / 2 - 0.01);
      group.add(leftEye);
      const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
      rightEye.position.set(0.12, this.height * 0.8, -headSize / 2 - 0.01);
      group.add(rightEye);
    }

    const legGeo = new THREE.BoxGeometry(this.width * 0.3, this.height * 0.3, this.width * 0.3);
    const legMat = new THREE.MeshLambertMaterial({ color: this.getColor() });

    const fl = new THREE.Mesh(legGeo, legMat);
    fl.position.set(-this.width * 0.25, this.height * 0.15, -this.width * 0.15);
    group.add(fl);

    const fr = new THREE.Mesh(legGeo, legMat);
    fr.position.set(this.width * 0.25, this.height * 0.15, -this.width * 0.15);
    group.add(fr);

    const bl = new THREE.Mesh(legGeo, legMat);
    bl.position.set(-this.width * 0.25, this.height * 0.15, this.width * 0.15);
    group.add(bl);

    const br = new THREE.Mesh(legGeo, legMat);
    br.position.set(this.width * 0.25, this.height * 0.15, this.width * 0.15);
    group.add(br);

    this.model = group;
    this.mesh = group;
    return group;
  }

  createFishMesh() {
    const group = new THREE.Group();
    const s = this.fishScale;
    const color = this.getColor();

    const bodyGeo = new THREE.BoxGeometry(0.25 * s, 0.15 * s, 0.5 * s);
    const bodyMat = new THREE.MeshLambertMaterial({ color });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = 0.12 * s;
    group.add(body);

    const tailGeo = new THREE.BoxGeometry(0.04 * s, 0.18 * s, 0.12 * s);
    const tailMat = new THREE.MeshLambertMaterial({ color });
    const tail = new THREE.Mesh(tailGeo, tailMat);
    tail.position.set(0, 0.12 * s, 0.3 * s);
    group.add(tail);

    const eyeGeo = new THREE.BoxGeometry(0.04 * s, 0.04 * s, 0.01);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.position.set(-0.08 * s, 0.15 * s, -0.2 * s);
    group.add(leftEye);
    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    rightEye.position.set(0.08 * s, 0.15 * s, -0.2 * s);
    group.add(rightEye);

    this.model = group;
    this.mesh = group;
    return group;
  }

  isHostile() {
    return this.type === 'zombie' || this.type === 'skeleton' || this.type === 'creeper' || this.type === 'ghast';
  }

  isPassive() {
    return this.type === 'pig' || this.type === 'cow' || this.type === 'sheep' || this.type === 'zombie_pigman' || this.type === 'fish';
  }

  getDrops() {
    switch (this.type) {
      case 'pig': return [{ id: BLOCK.PUMPKIN, count: 1 }];
      case 'cow': return [{ id: BLOCK.OAK_PLANKS, count: 2 }];
      case 'sheep': return [{ id: BLOCK.OAK_PLANKS, count: 1 }];
      case 'zombie': return [{ id: BLOCK.IRON_ORE, count: 1 }];
      case 'skeleton': return [{ id: BLOCK.COBBLESTONE, count: 2 }];
      case 'creeper': return [];
      case 'ghast': return [{ id: BLOCK.GLOWSTONE, count: 1 }];
      case 'zombie_pigman': return [{ id: BLOCK.GOLD_ORE, count: 1 }];
      default: return [];
    }
  }

  update(dt, chunkManager, playerPos) {
    if (!this.alive) return;

    this.hurtTimer = Math.max(0, this.hurtTimer - dt);
    this.attackTimer = Math.max(0, this.attackTimer - dt);

    if (this.type === 'fish') {
      this.updateFish(dt, chunkManager);
    } else if (this.isHostile()) {
      this.updateHostile(dt, chunkManager, playerPos);
    } else {
      this.updatePassive(dt, chunkManager);
    }

    if (this.type !== 'ghast' && this.type !== 'fish') {
      this.velocity.y += GRAVITY * dt;
      this.velocity.y = Math.max(this.velocity.y, -20);
    } else if (this.type === 'fish') {
      this.velocity.y *= 0.9;
      this.velocity.x *= 0.97;
      this.velocity.z *= 0.97;
      const dy = this.targetY - this.position.y;
      this.position.y += dy * dt * 2;
    } else {
      this.velocity.y *= 0.95;
      const targetY = playerPos.y + 5 + Math.sin(Date.now() * 0.001) * 2;
      if (this.position.y < targetY) this.velocity.y += 2 * dt;
      else this.velocity.y -= 2 * dt;
    }

    this.position.x += this.velocity.x * dt;
    if (this.type !== 'fish') this.position.y += this.velocity.y * dt;
    this.position.z += this.velocity.z * dt;

    this.resolveCollision(chunkManager);

    if (this.mesh) {
      this.mesh.position.copy(this.position);
      if (this.type === 'fish' && (Math.abs(this.velocity.x) > 0.05 || Math.abs(this.velocity.z) > 0.05)) {
        this.mesh.rotation.y = Math.atan2(this.velocity.x, this.velocity.z);
      }
    }
  }

  updateFish(dt, chunkManager) {
    this.wanderTimer -= dt;
    if (this.wanderTimer <= 0) {
      this.swimDir += (Math.random() - 0.5) * 2.5;
      this.targetX = this.position.x + Math.cos(this.swimDir) * 4;
      this.targetZ = this.position.z + Math.sin(this.swimDir) * 4;
      this.targetY = this.position.y + (Math.random() - 0.5) * 1.5;
      this.wanderTimer = 2 + Math.random() * 4;
    }

    const dx = this.targetX - this.position.x;
    const dz = this.targetZ - this.position.z;
    const dist = Math.sqrt(dx * dx + dz * dz);
    if (dist > 0.3) {
      this.velocity.x += (dx / dist) * 1.5 * dt;
      this.velocity.z += (dz / dist) * 1.5 * dt;
    }

    const speed = Math.sqrt(this.velocity.x ** 2 + this.velocity.z ** 2);
    if (speed > 1.2) {
      this.velocity.x *= 1.2 / speed;
      this.velocity.z *= 1.2 / speed;
    }

    const bx = Math.floor(this.position.x);
    const bz = Math.floor(this.position.z);
    const by = Math.floor(this.position.y);
    const inWater = chunkManager.getBlock(bx, by, bz) === BLOCK.WATER ||
                    chunkManager.getBlock(bx, by + 1, bz) === BLOCK.WATER;
    if (!inWater) {
      this.swimDir += Math.PI;
      this.wanderTimer = 0;
    }
  }

  updateHostile(dt, chunkManager, playerPos) {
    const dist = this.position.distanceTo(playerPos);

    if (dist < 16) {
      const dir = new THREE.Vector3().subVectors(playerPos, this.position);
      dir.y = 0;
      dir.normalize();

      const speed = 3.0;
      this.velocity.x = dir.x * speed;
      this.velocity.z = dir.z * speed;

      if (dist < 2.0 && this.attackTimer <= 0) {
        this.attackTimer = 1.0;
        return { attack: true, damage: this.damage };
      }

      if (dist < 8 && this.onGround) {
        const blockAhead = chunkManager.getBlock(
          Math.floor(this.position.x + dir.x),
          Math.floor(this.position.y),
          Math.floor(this.position.z + dir.z)
        );
        if (blockAhead !== 0 && this.type === 'zombie') {
          this.velocity.y = 6;
        }
      }
    } else {
      this.wanderTimer -= dt;
      if (this.wanderTimer <= 0) {
        this.targetX = this.position.x + (Math.random() - 0.5) * 10;
        this.targetZ = this.position.z + (Math.random() - 0.5) * 10;
        this.wanderTimer = 2 + Math.random() * 3;
      }
      const dir = new THREE.Vector3(
        this.targetX - this.position.x,
        0,
        this.targetZ - this.position.z
      );
      if (dir.length() > 0.5) {
        dir.normalize();
        this.velocity.x = dir.x * 1.5;
        this.velocity.z = dir.z * 1.5;
      } else {
        this.velocity.x = 0;
        this.velocity.z = 0;
      }
    }
  }

  updatePassive(dt, chunkManager) {
    this.wanderTimer -= dt;
    if (this.wanderTimer <= 0) {
      if (Math.random() < 0.3) {
        this.targetX = this.position.x + (Math.random() - 0.5) * 6;
        this.targetZ = this.position.z + (Math.random() - 0.5) * 6;
      }
      this.wanderTimer = 3 + Math.random() * 4;
    }

    const dir = new THREE.Vector3(
      this.targetX - this.position.x,
      0,
      this.targetZ - this.position.z
    );
    if (dir.length() > 0.5) {
      dir.normalize();
      this.velocity.x = dir.x * 1.0;
      this.velocity.z = dir.z * 1.0;
    } else {
      this.velocity.x *= 0.9;
      this.velocity.z *= 0.9;
    }
  }

  resolveCollision(chunkManager) {
    const halfW = this.width / 2;
    const minX = Math.floor(this.position.x - halfW);
    const maxX = Math.floor(this.position.x + halfW);
    const minY = Math.floor(this.position.y);
    const maxY = Math.floor(this.position.y + this.height);
    const minZ = Math.floor(this.position.z - halfW);
    const maxZ = Math.floor(this.position.z + halfW);

    this.onGround = false;

    for (let bx = minX; bx <= maxX; bx++) {
      for (let by = minY; by <= maxY; by++) {
        for (let bz = minZ; bz <= maxZ; bz++) {
          const block = chunkManager.getBlock(bx, by, bz);
          if (block !== 0 && block !== 6 && block !== 39) {
            if (this.velocity.y < 0) {
              this.position.y = by + 1;
              this.velocity.y = 0;
              this.onGround = true;
            } else if (this.velocity.y > 0) {
              this.position.y = by - this.height;
              this.velocity.y = 0;
            }
          }
        }
      }
    }

    if (this.position.y < -20) {
      this.kill();
    }
  }

  takeDamage(amount) {
    if (!this.alive) return;
    this.health -= amount;
    this.hurtTimer = 0.3;

    if (this.mesh) {
      this.mesh.children.forEach(c => {
        if (c.material) {
          const origColor = c.material.color.clone();
          c.material.color.set(0xff0000);
          setTimeout(() => { if (c.material) c.material.color.copy(origColor); }, 100);
        }
      });
    }

    if (this.health <= 0) {
      this.kill();
    }
  }

  kill() {
    this.alive = false;
    if (this.mesh) {
      this.mesh.visible = false;
    }
  }

  distanceTo(other) {
    return this.position.distanceTo(other.position || other);
  }
}
