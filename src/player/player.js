import * as THREE from 'three';
import {
  PLAYER_SPEED, PLAYER_SPRINT_SPEED, PLAYER_WIDTH, PLAYER_HEIGHT,
  PLAYER_EYE_HEIGHT, GRAVITY, JUMP_FORCE, CHUNK_SIZE, BLOCK,
  REACH_DISTANCE
} from '../utils/constants.js';
import { clamp } from '../utils/math-utils.js';

export class Player {
  constructor(camera) {
    this.camera = camera;
    this.position = new THREE.Vector3(0, 90, 0);
    this.velocity = new THREE.Vector3(0, 0, 0);
    this.onGround = false;
    this.sprinting = false;
    this.sneaking = false;
    this.width = PLAYER_WIDTH;
    this.height = PLAYER_HEIGHT;
    this.eyeHeight = PLAYER_EYE_HEIGHT;
    this.yaw = 0;
    this.pitch = 0;
    this.health = 20;
    this.maxHealth = 20;
    this.hunger = 20;
    this.maxHunger = 20;
    this.saturation = 5;
    this.experience = 0;
    this.experienceLevel = 0;
    this.alive = true;
    this.fallDistance = 0;
    this.lastY = 0;
    this.lastDamageSource = 'Unknown';
    this.inWater = false;
    this.flying = false;
    this.lastSpaceTime = 0;

    this.keys = {};
    this.metaHeld = false;
    this.mouseMovementX = 0;
    this.mouseMovementY = 0;
    this.sensitivity = 0.002;
    this.switchingDimension = false;
  }

  initEvents(canvas) {
    document.addEventListener('keydown', (e) => {
      if (e.code === 'MetaLeft' || e.code === 'MetaRight') {
        this.keys = {};
        this.metaHeld = true;
        return;
      }
      if (this.metaHeld) return;
      this.keys[e.code] = true;
    });
    document.addEventListener('keyup', (e) => {
      if (e.code === 'MetaLeft' || e.code === 'MetaRight') {
        this.keys = {};
        this.metaHeld = false;
        return;
      }
      this.keys[e.code] = false;
    });
    window.addEventListener('blur', () => {
      if (!document.pointerLockElement && !this.switchingDimension) {
        this.keys = {};
        this.metaHeld = false;
      }
    });
    document.addEventListener('mousemove', (e) => {
      if (document.pointerLockElement === canvas) {
        this.mouseMovementX += e.movementX;
        this.mouseMovementY += e.movementY;
      }
    });
  }

  update(dt, chunkManager) {
    if (!this.alive) return;

    this.processMouseLook();

    const inWater = this.checkInWater(chunkManager);
    this.inWater = inWater;

    const speed = this.sprinting ? PLAYER_SPRINT_SPEED : PLAYER_SPEED;

    const forward = new THREE.Vector3(
      -Math.sin(this.yaw),
      0,
      -Math.cos(this.yaw)
    ).normalize();
    const right = new THREE.Vector3(
      Math.cos(this.yaw),
      0,
      -Math.sin(this.yaw)
    ).normalize();

    const moveDir = new THREE.Vector3(0, 0, 0);
    if (this.keys['KeyW'] || this.keys['ArrowUp']) moveDir.add(forward);
    if (this.keys['KeyS'] || this.keys['ArrowDown']) moveDir.sub(forward);
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) moveDir.sub(right);
    if (this.keys['KeyD'] || this.keys['ArrowRight']) moveDir.add(right);

    if (moveDir.length() > 0) {
      moveDir.normalize();
    }

    this.sprinting = this.keys['ControlLeft'] || this.keys['ControlRight'];

    if (this.flying) {
      const flySpeed = this.sprinting ? PLAYER_SPRINT_SPEED * 1.5 : PLAYER_SPEED * 1.5;
      this.velocity.x = moveDir.x * flySpeed;
      this.velocity.z = moveDir.z * flySpeed;
      this.velocity.y = 0;
      if (this.keys['Space']) this.velocity.y = flySpeed;
      if (this.keys['ShiftLeft'] || this.keys['ShiftRight']) this.velocity.y = -flySpeed;
    } else if (inWater) {
      this.velocity.x = moveDir.x * speed * 0.6;
      this.velocity.z = moveDir.z * speed * 0.6;

      // Check if head is above water
      const headAbove = !this.solidAt(this.position.x, this.position.y + this.height, this.position.z, chunkManager)
        && chunkManager.getBlock(Math.floor(this.position.x), Math.floor(this.position.y + this.height), Math.floor(this.position.z)) !== BLOCK.WATER
        && chunkManager.getBlock(Math.floor(this.position.x), Math.floor(this.position.y + this.height), Math.floor(this.position.z)) !== BLOCK.LAVA;

      if (this.keys['Space']) {
        if (headAbove) {
          this.velocity.y = JUMP_FORCE;
        } else {
          this.velocity.y = Math.min(this.velocity.y + 8 * dt, 4);
        }
      } else {
        this.velocity.y *= 0.85;
        this.velocity.y -= 2 * dt;
      }
    } else {
      this.velocity.x = moveDir.x * speed;
      this.velocity.z = moveDir.z * speed;

      if ((this.keys['Space']) && this.onGround) {
        this.velocity.y = JUMP_FORCE;
        this.onGround = false;
        if (this.onJump) this.onJump();
      }
    }

    const wasOnGround = this.onGround;

    this.applyCollision(chunkManager, dt);

    if (!this.flying && !this.inWater) {
      if (this.velocity.y < 0 && !this.onGround) {
        this.fallDistance += Math.abs(this.velocity.y * dt);
      }
      if (this.onGround && !wasOnGround && this.fallDistance > 3) {
        const damage = Math.floor(this.fallDistance - 3);
        this.damage(damage, 'Fall damage');
      }
      if (this.onGround) {
        this.fallDistance = 0;
      }
    } else {
      this.fallDistance = 0;
    }

    this.camera.position.set(
      this.position.x,
      this.position.y + this.eyeHeight,
      this.position.z
    );

    const euler = new THREE.Euler(this.pitch, this.yaw, 0, 'YXZ');
    this.camera.quaternion.setFromEuler(euler);
  }

  processMouseLook() {
    this.yaw -= this.mouseMovementX * this.sensitivity;
    this.pitch -= this.mouseMovementY * this.sensitivity;
    this.pitch = clamp(this.pitch, -Math.PI / 2 + 0.01, Math.PI / 2 - 0.01);
    this.mouseMovementX = 0;
    this.mouseMovementY = 0;
  }

  checkInWater(chunkManager) {
    const bx = Math.floor(this.position.x);
    const by = Math.floor(this.position.y + 0.5);
    const bz = Math.floor(this.position.z);
    return chunkManager.getBlock(bx, by, bz) === BLOCK.WATER;
  }

  applyCollision(chunkManager, dt) {
    const halfW = this.width / 2;

    this.onGround = false;

    if (this.flying) {
      const fx = this.velocity.x * dt;
      if (fx !== 0) {
        const stepsX = Math.max(1, Math.ceil(Math.abs(fx)));
        const stepX = fx / stepsX;
        for (let i = 0; i < stepsX; i++) {
          if (!this.solidInAABB(this.position.x + stepX, this.position.y, this.position.z, chunkManager)) {
            this.position.x += stepX;
          } else { break; }
        }
      }
      const fy = this.velocity.y * dt;
      if (fy !== 0) {
        const stepsY = Math.max(1, Math.ceil(Math.abs(fy)));
        const stepY = fy / stepsY;
        for (let i = 0; i < stepsY; i++) {
          if (!this.solidInAABB(this.position.x, this.position.y + stepY, this.position.z, chunkManager)) {
            this.position.y += stepY;
          } else { break; }
        }
      }
      if (chunkManager.currentDimension === 'overworld' && this.position.y > 79.4) this.position.y = 79.4;
      const fz = this.velocity.z * dt;
      if (fz !== 0) {
        const stepsZ = Math.max(1, Math.ceil(Math.abs(fz)));
        const stepZ = fz / stepsZ;
        for (let i = 0; i < stepsZ; i++) {
          if (!this.solidInAABB(this.position.x, this.position.y, this.position.z + stepZ, chunkManager)) {
            this.position.z += stepZ;
          } else { break; }
        }
      }
      return;
    }

    // Apply gravity
    if (!this.inWater) {
      this.velocity.y += GRAVITY * dt;
      this.velocity.y = Math.max(this.velocity.y, -50);
    } else {
      this.velocity.y *= 0.9;
      if (this.keys['Space']) this.velocity.y = 2;
    }

    // Resolve Y movement with per-block stepping
    const dy = this.velocity.y * dt;
    const steps = Math.max(1, Math.ceil(Math.abs(dy)));
    const stepY = dy / steps;

    for (let i = 0; i < steps; i++) {
      const testY = this.position.y + stepY;

      if (stepY <= 0) {
        // Falling: is there a solid block at or below our feet?
        if (this.solidAt(this.position.x, testY, this.position.z, chunkManager) ||
            this.solidAt(this.position.x, testY + 0.01, this.position.z, chunkManager)) {
          // Snap to top of the block
          this.position.y = Math.floor(testY) + 1;
          this.velocity.y = 0;
          this.onGround = true;
          break;
        } else {
          this.position.y = testY;
        }
      } else {
        // Jumping: is there a solid block at our head?
        if (this.solidAt(this.position.x, testY + this.height, this.position.z, chunkManager)) {
          this.velocity.y = 0;
          break;
        } else {
          this.position.y = testY;
        }
      }
    }

    // Resolve X movement — step block-by-block, check full AABB at each step
    const dx = this.velocity.x * dt;
    if (dx !== 0) {
      const stepsX = Math.max(1, Math.ceil(Math.abs(dx)));
      const stepX = dx / stepsX;
      for (let i = 0; i < stepsX; i++) {
        const testX = this.position.x + stepX;
        if (!this.solidInAABB(testX, this.position.y, this.position.z, chunkManager)) {
          this.position.x = testX;
        } else {
          this.velocity.x = 0;
          break;
        }
      }
    }

    // Resolve Z movement — same block-by-block approach
    const dz = this.velocity.z * dt;
    if (dz !== 0) {
      const stepsZ = Math.max(1, Math.ceil(Math.abs(dz)));
      const stepZ = dz / stepsZ;
      for (let i = 0; i < stepsZ; i++) {
        const testZ = this.position.z + stepZ;
        if (!this.solidInAABB(this.position.x, this.position.y, testZ, chunkManager)) {
          this.position.z = testZ;
        } else {
          this.velocity.z = 0;
          break;
        }
      }
    }

    // Safety: if somehow below the world, teleport back up
    if (this.position.y < -10) {
      this.position.y = 100;
      this.velocity.y = 0;
    }
  }

  solidAt(x, y, z, chunkManager) {
    const bx = Math.floor(x);
    const by = Math.floor(y);
    const bz = Math.floor(z);
    const block = chunkManager.getBlock(bx, by, bz);
    return block !== 0 && block !== BLOCK.WATER && block !== BLOCK.LAVA && block !== BLOCK.PORTAL && block !== BLOCK.DIAMOND_PORTAL && block !== BLOCK.IRON_PORTAL;
  }

  solidInAABB(px, py, pz, chunkManager) {
    const halfW = this.width / 2;
    const minBX = Math.floor(px - halfW);
    const maxBX = Math.floor(px + halfW - 0.001);
    const minBY = Math.floor(py);
    const maxBY = Math.floor(py + this.height - 0.01);
    const minBZ = Math.floor(pz - halfW);
    const maxBZ = Math.floor(pz + halfW - 0.001);

    for (let bx = minBX; bx <= maxBX; bx++) {
      for (let by = minBY; by <= maxBY; by++) {
        for (let bz = minBZ; bz <= maxBZ; bz++) {
          if (this.solidAt(bx, by, bz, chunkManager)) return true;
        }
      }
    }
    return false;
  }

  solidAtAny(x, y, z, halfW, chunkManager) {
    const minX = Math.floor(x - halfW);
    const maxX = Math.floor(x + halfW);
    const minY = Math.floor(y);
    const maxY = Math.floor(y + this.height);
    const minZ = Math.floor(z - halfW);
    const maxZ = Math.floor(z + halfW);

    for (let bx = minX; bx <= maxX; bx++) {
      for (let by = minY; by <= maxY; by++) {
        for (let bz = minZ; bz <= maxZ; bz++) {
          const block = chunkManager.getBlock(bx, by, bz);
          if (block !== 0 && block !== BLOCK.WATER && block !== BLOCK.LAVA) {
            return true;
          }
        }
      }
    }
    return false;
  }

  damage(amount, source) {
    if (!this.alive) return;
    this.health -= amount;
    if (source) this.lastDamageSource = source;
    this.showDamageOverlay();
    if (this.health <= 0) {
      this.health = 0;
      this.alive = false;
    }
  }

  showDamageOverlay() {
    const overlay = document.getElementById('damage-overlay');
    if (overlay) {
      overlay.classList.add('hit');
      setTimeout(() => overlay.classList.remove('hit'), 200);
    }
  }

  respawn(spawnPos) {
    this.position.copy(spawnPos);
    this.velocity.set(0, 0, 0);
    this.health = this.maxHealth;
    this.hunger = this.maxHunger;
    this.saturation = 5;
    this.alive = true;
    this.fallDistance = 0;
  }

  getTargetBlock(chunkManager) {
    const dir = new THREE.Vector3(0, 0, -1);
    dir.applyQuaternion(this.camera.quaternion);

    const pos = this.camera.position.clone();
    const step = 0.05;
    let lastAirPos = null;

    for (let t = 0; t < REACH_DISTANCE; t += step) {
      const x = Math.floor(pos.x + dir.x * t);
      const y = Math.floor(pos.y + dir.y * t);
      const z = Math.floor(pos.z + dir.z * t);

      const block = chunkManager.getBlock(x, y, z);
      if (block !== BLOCK.AIR && block !== BLOCK.WATER && block !== BLOCK.LAVA && block !== BLOCK.PORTAL && block !== BLOCK.DIAMOND_PORTAL && block !== BLOCK.IRON_PORTAL) {
        return {
          block,
          x, y, z,
          placeX: lastAirPos ? lastAirPos.x : x,
          placeY: lastAirPos ? lastAirPos.y : y,
          placeZ: lastAirPos ? lastAirPos.z : z,
        };
      }

      lastAirPos = { x, y, z };
    }
    return null;
  }
}
