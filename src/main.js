import * as THREE from 'three';
import { CHUNK_SIZE, BLOCK, SEA_LEVEL, BLOCK_HARDNESS, TOOL_MULTIPLIER } from './utils/constants.js';
import { buildTextureAtlas } from './textures/atlas.js';
import { DimensionManager } from './world/dimension-manager.js';
import { Player } from './player/player.js';
import { getBiome } from './generation/terrain.js';
import { Inventory } from './player/inventory.js';
import { HotbarUI } from './ui/hotbar.js';
import { HUD } from './ui/hud.js';
import { InventoryUI } from './ui/inventory-ui.js';
import { MobManager } from './entities/mob-manager.js';
import { SoundManager } from './engine/sound.js';

import { WaterFlowManager } from './world/water-flow.js';

let renderer, scene, camera;
let dimensionManager, player, inventory;
let hotbarUI, hud, inventoryUI;
let mobManager, soundManager, waterFlowManager;
let clock;
let solidMaterial, waterMaterial;
let highlightMesh;
let targetBlock = null;
let fps = 0;
let frameCount = 0;
let lastFpsTime = 0;
let invOpen = false;
let dayTime = 0.3;
const DAY_LENGTH = 600;
let footstepTimer = 0;
let ambientTimer = 0;

function initRenderer() {
  renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x87CEEB);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  document.body.insertBefore(renderer.domElement, document.body.firstChild);

  scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x87CEEB, 0.006);

  camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 100000);
}

function initLighting() {
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
  dirLight.position.set(50, 100, 30);
  scene.add(dirLight);

  const hemiLight = new THREE.HemisphereLight(0x87CEEB, 0x545454, 0.3);
  scene.add(hemiLight);
}

function initMaterials() {
  const { texture } = buildTextureAtlas();

  solidMaterial = new THREE.MeshLambertMaterial({
    map: texture,
    vertexColors: true,
    side: THREE.FrontSide,
    alphaTest: 0.1,
  });

  waterMaterial = new THREE.MeshLambertMaterial({
    map: texture,
    vertexColors: true,
    transparent: true,
    opacity: 0.6,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
}

function initHighlight() {
  const geo = new THREE.BoxGeometry(1.005, 1.005, 1.005);
  const edges = new THREE.EdgesGeometry(geo);
  highlightMesh = new THREE.LineSegments(
    edges,
    new THREE.LineBasicMaterial({ color: 0x000000, linewidth: 2 })
  );
  highlightMesh.visible = false;
  scene.add(highlightMesh);
}

let cloudGroupRef = null;
let skyRef = null;

function initClouds() {
  cloudGroupRef = new THREE.Group();
  const cloudGeo = new THREE.BoxGeometry(1, 1, 1);
  const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 });

  for (let i = 0; i < 200; i++) {
    const cluster = new THREE.Group();
    const count = 3 + Math.floor(Math.random() * 5);
    for (let j = 0; j < count; j++) {
      const block = new THREE.Mesh(cloudGeo, cloudMat);
      block.position.set(
        (Math.random() - 0.5) * 6,
        (Math.random() - 0.5) * 1.5,
        (Math.random() - 0.5) * 4
      );
      block.scale.set(
        2 + Math.random() * 4,
        0.5 + Math.random() * 0.5,
        2 + Math.random() * 3
      );
      cluster.add(block);
    }
    cluster.position.set(
      (Math.random() - 0.5) * 600,
      120 + Math.random() * 20,
      (Math.random() - 0.5) * 600
    );
    cloudGroupRef.add(cluster);
  }

  scene.add(cloudGroupRef);
}

let portalParticles = null;
const PORTAL_PARTICLE_COUNT = 60;

function initPortalParticles() {
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(PORTAL_PARTICLE_COUNT * 3);
  const colors = new Float32Array(PORTAL_PARTICLE_COUNT * 3);
  const sizes = new Float32Array(PORTAL_PARTICLE_COUNT);
  const velocities = new Float32Array(PORTAL_PARTICLE_COUNT * 3);

  for (let i = 0; i < PORTAL_PARTICLE_COUNT; i++) {
    positions[i * 3] = 0;
    positions[i * 3 + 1] = -999;
    positions[i * 3 + 2] = 0;
    colors[i * 3] = 0.5 + Math.random() * 0.3;
    colors[i * 3 + 1] = 0.1 + Math.random() * 0.2;
    colors[i * 3 + 2] = 0.8 + Math.random() * 0.2;
    sizes[i] = 0.15 + Math.random() * 0.15;
    velocities[i * 3] = (Math.random() - 0.5) * 0.3;
    velocities[i * 3 + 1] = 0.5 + Math.random() * 0.5;
    velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.3;
  }

  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

  const mat = new THREE.PointsMaterial({
    size: 0.2,
    vertexColors: true,
    transparent: true,
    opacity: 0.7,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });

  portalParticles = new THREE.Points(geo, mat);
  portalParticles.visible = false;
  scene.add(portalParticles);
  portalParticles.userData = { velocities };
}

function initSky() {
  const skyGeo = new THREE.SphereGeometry(95000, 32, 15);
  const skyMat = new THREE.ShaderMaterial({
    uniforms: {
      topColor: { value: new THREE.Color(0x0077ff) },
      bottomColor: { value: new THREE.Color(0x87CEEB) },
      offset: { value: 20 },
      exponent: { value: 0.4 },
    },
    vertexShader: `
      varying vec3 vLocalPosition;
      void main() {
        vLocalPosition = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 bottomColor;
      uniform float offset;
      uniform float exponent;
      varying vec3 vLocalPosition;
      void main() {
        float h = normalize(vLocalPosition + offset).y;
        gl_FragColor = vec4(mix(bottomColor, topColor, max(pow(max(h, 0.0), exponent), 0.0)), 1.0);
      }
    `,
    side: THREE.BackSide,
  });
  const sky = new THREE.Mesh(skyGeo, skyMat);
  skyRef = sky;
  scene.add(sky);
}

// Register pointer lock on the blocker directly
const blockerEl = document.getElementById('blocker');
if (blockerEl) {
  blockerEl.addEventListener('click', () => {
    if (invOpen) return;
    renderer.domElement.requestPointerLock();
    if (soundManager) soundManager.ensureContext();
  });
}

// Also try pointer lock when clicking the canvas (after blocker is hidden)
document.addEventListener('click', (e) => {
  if (invOpen) return;
  if (e.target.tagName === 'CANVAS' && !document.pointerLockElement) {
    e.target.requestPointerLock();
    if (soundManager) soundManager.ensureContext();
  }
});

async function init() {
  try {
    initRenderer();
    initMaterials();
    initLighting();
    initHighlight();
    initClouds();
    initSky();
    initPortalParticles();

    dimensionManager = new DimensionManager(scene, solidMaterial, waterMaterial);

    dimensionManager.init();
    waterFlowManager = new WaterFlowManager(dimensionManager);

    inventory = new Inventory();
    player = new Player(camera);
    player.initEvents(renderer.domElement);
    player.onJump = () => soundManager.playJump();

    mobManager = new MobManager(scene);
    soundManager = new SoundManager();

    player.position.set(0, 150, 0);

    // Generate spawn chunks SYNCHRONOUSLY before game starts
    document.getElementById('blocker-msg').textContent = 'Generating world...';
    document.getElementById('loading-bar').style.opacity = '1';
    await new Promise(r => setTimeout(r, 50));

    const spawnCX = Math.floor(player.position.x / CHUNK_SIZE);
    const spawnCZ = Math.floor(player.position.z / CHUNK_SIZE);
    dimensionManager.generateSpawnChunks(spawnCX, spawnCZ, 8);

    document.getElementById('blocker-msg').textContent = 'Building terrain...';
    await new Promise(r => setTimeout(r, 50)); // let UI update

    // Find actual surface height and place player on it
    let surfaceY = -1;
    for (let y = 200; y >= 0; y--) {
      const block = dimensionManager.getBlock(0, y, 0);
      if (block !== BLOCK.AIR && block !== BLOCK.WATER && block !== BLOCK.LAVA) {
        surfaceY = y + 1;
        break;
      }
    }
    if (surfaceY < 0) surfaceY = 80;

    // Scan up past water to find dry air
    while (surfaceY < 200) {
      const block = dimensionManager.getBlock(0, surfaceY, 0);
      if (block === BLOCK.AIR) break;
      surfaceY++;
    }

    player.position.set(0.5, surfaceY + 1, 0.5);
    player.velocity.set(0, 0, 0);

    console.log('Spawn surface at y=' + surfaceY + ', player at y=' + (surfaceY + 1));
    console.log('Chunks loaded: ' + dimensionManager.activeChunks.size);

    // Set camera to correct position before first render
    camera.position.set(player.position.x, player.position.y + player.eyeHeight, player.position.z);

    hotbarUI = new HotbarUI(inventory);
    hud = new HUD(player);
    inventoryUI = new InventoryUI(inventory, hotbarUI);

    clock = new THREE.Clock();

    setupControls();
    setupInput();

    window.addEventListener('resize', onResize);


    document.getElementById('blocker-msg').textContent = 'Click to play';
    document.getElementById('loading-bar').style.opacity = '0';
    document.getElementById('blocker').classList.remove('loading');
    requestAnimationFrame(gameLoop);
  } catch(e) {
    console.error('Init failed:', e);
    document.getElementById('blocker').innerHTML =
      '<h1 style="color:red">Error</h1><p>' + e.message + '</p>';
  }
}

function setupControls() {
  const blocker = document.getElementById('blocker');

  document.addEventListener('pointerlockchange', () => {
    if (document.pointerLockElement) {
      blocker.classList.add('hidden');
      if (!musicStarted) {
        musicStarted = true;
        soundManager.ensureContext();
        if (dimensionManager.currentDimension === 'overworld') {
          soundManager.playAmbient();
        }
      }
    } else {
      if (!invOpen) blocker.classList.remove('hidden');
    }
  });
}

function setupInput() {
  document.addEventListener('keydown', (e) => {
    const num = parseInt(e.key);
    if (num >= 1 && num <= 9) {
      hotbarUI.selectSlot(num - 1);
      hotbarUI.update();
    }

    if (e.code === 'KeyE') {
      invOpen = !invOpen;
      if (invOpen) {
        inventoryUI.open();
        document.exitPointerLock();
      } else {
        inventoryUI.close();
      }
    }

    if (e.code === 'Escape' && invOpen) {
      invOpen = false;
      inventoryUI.close();
    }

    if (e.code === 'KeyB') {
      placeMode = !placeMode;
      const indicator = document.getElementById('place-mode-indicator');
      if (indicator) indicator.style.display = placeMode ? 'block' : 'none';
    }

    if (e.code === 'KeyF') {
      player.flying = !player.flying;
      player.velocity.y = 0;
    }

    if (e.code === 'KeyM') {
      toggleMusic();
    }
  });

  document.addEventListener('wheel', (e) => {
    if (invOpen) return;
    const dir = e.deltaY > 0 ? 1 : -1;
    let newSlot = inventory.selectedSlot + dir;
    if (newSlot < 0) newSlot = 8;
    if (newSlot > 8) newSlot = 0;
    hotbarUI.selectSlot(newSlot);
    hotbarUI.update();
  });

  renderer.domElement.addEventListener('mousedown', (e) => {
    if (!document.pointerLockElement || invOpen) return;

    if (e.button === 0) {
      leftMouseDown = true;
      if (placeMode) {
        handleBlockPlace();
      } else {
        handleAttack();
      }
    } else if (e.button === 2) {
      handleBlockPlace();
    }
  });

  renderer.domElement.addEventListener('mouseup', (e) => {
    if (e.button === 0) {
      leftMouseDown = false;
      breakProgress = 0;
      breakTarget = null;
    }
  });

  renderer.domElement.addEventListener('contextmenu', (e) => {
    e.preventDefault();
  });

  document.getElementById('respawn-btn').addEventListener('click', () => {
    document.getElementById('death-screen').classList.remove('open');
    player.respawn(new THREE.Vector3(0, 150, 0));
    document.getElementById('crosshair').style.display = '';
  });

  document.getElementById('title-btn').addEventListener('click', () => {
    document.getElementById('death-screen').classList.remove('open');
    player.respawn(new THREE.Vector3(0, 150, 0));
    document.getElementById('crosshair').style.display = '';
    document.getElementById('blocker').classList.remove('hidden');
  });

  document.getElementById('music-toggle').addEventListener('click', (e) => {
    e.stopPropagation();
    toggleMusic();
  });
}

function handleAttack(dt) {
  const hitMob = mobManager.getMobInReach(player.camera, 6);

  if (hitMob) {
    hitMob.takeDamage(5);
    soundManager.playMobHurt();
    if (!hitMob.alive) {
      soundManager.playMobDeath();
      const drops = hitMob.getDrops();
      for (const drop of drops) {
        inventory.addItem(drop.id, drop.count);
      }
      hotbarUI.update();
    }
    const dir = new THREE.Vector3().subVectors(hitMob.position, player.position).normalize();
    hitMob.velocity.x += dir.x * 5;
    hitMob.velocity.z += dir.z * 5;
    hitMob.velocity.y += 3;
    return;
  }

  handleBlockBreak(dt);
}

function handleBlockBreak(dt) {
  const target = player.getTargetBlock(dimensionManager);
  if (!target) {
    breakProgress = 0;
    breakTarget = null;
    return;
  }

  const block = dimensionManager.getBlock(target.x, target.y, target.z);
  if (block === BLOCK.BEDROCK || block === BLOCK.PORTAL || block === BLOCK.DIAMOND_PORTAL || block === BLOCK.IRON_PORTAL) return;

  const hardness = BLOCK_HARDNESS[block] ?? 1;
  if (hardness < 0) return;

  if (dt === undefined || dt === null) {
    soundManager.playBlockBreak(block);
    dimensionManager.setBlock(target.x, target.y, target.z, BLOCK.AIR);
    if (waterFlowManager) waterFlowManager.onBlockBroken(target.x, target.y, target.z);
    inventory.addItem(block, 1);
    hotbarUI.update();
    breakProgress = 0;
    breakTarget = null;
    return;
  }

  const key = `${target.x},${target.y},${target.z}`;
  if (breakTarget !== key) {
    breakTarget = key;
    breakProgress = 0;
  }

  const selectedItem = inventory.getSelectedItem();
  const toolMul = selectedItem ? (TOOL_MULTIPLIER[getToolTier(selectedItem.id)] || 1) : 1;

  breakProgress += (1 / Math.max(hardness, 0.05)) * toolMul * dt;

  if (breakProgress >= 1) {
    soundManager.playBlockBreak(block);
    dimensionManager.setBlock(target.x, target.y, target.z, BLOCK.AIR);
    if (waterFlowManager) waterFlowManager.onBlockBroken(target.x, target.y, target.z);
    inventory.addItem(block, 1);
    hotbarUI.update();
    breakProgress = 0;
    breakTarget = null;
  }
}

function getToolTier(itemId) {
  if (itemId === BLOCK.DIAMOND_PICKAXE || itemId === BLOCK.DIAMOND_AXE || itemId === BLOCK.DIAMOND_SHOVEL || itemId === BLOCK.DIAMOND_SWORD) return 'diamond';
  if (itemId === BLOCK.IRON_PICKAXE || itemId === BLOCK.IRON_AXE || itemId === BLOCK.IRON_SHOVEL || itemId === BLOCK.IRON_SWORD) return 'iron';
  if (itemId === BLOCK.STONE_PICKAXE || itemId === BLOCK.STONE_AXE || itemId === BLOCK.STONE_SHOVEL || itemId === BLOCK.STONE_SWORD) return 'stone';
  if (itemId === BLOCK.WOOD_PICKAXE || itemId === BLOCK.WOOD_AXE || itemId === BLOCK.WOOD_SHOVEL || itemId === BLOCK.WOOD_SWORD) return 'wood';
  return 'none';
}

function handleBlockPlace() {
  const target = player.getTargetBlock(dimensionManager);
  if (!target) return;

  const item = inventory.getSelectedItem();
  if (!item) return;

  const px = target.placeX;
  const py = target.placeY;
  const pz = target.placeZ;

  const halfW = 0.3;
  if (px + 1 > player.position.x - halfW && px < player.position.x + halfW &&
      py + 1 > player.position.y && py < player.position.y + 1.8 &&
      pz + 1 > player.position.z - halfW && pz < player.position.z + halfW) {
    return;
  }

  const result = dimensionManager.setBlock(px, py, pz, item.id);
  soundManager.playBlockPlace(item.id);
  if (waterFlowManager) waterFlowManager.onBlockPlaced(px, py, pz);
  inventory.removeSelected(1);
  hotbarUI.update();

  if (item.id === BLOCK.OBSIDIAN || item.id === BLOCK.PORTAL_STONE || item.id === BLOCK.DIAMOND_BLOCK) {
    console.log('[Portal] Block placed at', px, py, pz, '— scanning for frame...');
    tryBuildPortal(px, py, pz);
  }

  if (item.id === BLOCK.TNT) {
    activeTNT.set(`${px},${py},${pz}`, 4.0);
    soundManager.playTNTFuse();
  }
}

function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function toggleMusic() {
  if (soundManager.musicPlaying) {
    soundManager.stopMusic();
    document.getElementById('music-toggle').innerHTML = '<span class="icon">&#9835;</span> Music: Off';
  } else {
    if (dimensionManager.currentDimension === 'overworld') {
      soundManager.playAmbient();
    }
    document.getElementById('music-toggle').innerHTML = '<span class="icon">&#9835;</span> Music: On';
  }
}

function updateHighlight() {
  const target = player.getTargetBlock(dimensionManager);
  if (target) {
    highlightMesh.visible = true;
    highlightMesh.position.set(target.x + 0.5, target.y + 0.5, target.z + 0.5);
    targetBlock = target;
  } else {
    highlightMesh.visible = false;
    targetBlock = null;
  }
}

let sunLightRef = null;
let ambientLightRef = null;
let hemiLightRef = null;

function getLightRefs() {
  if (!sunLightRef) {
    sunLightRef = scene.children.find(c => c instanceof THREE.DirectionalLight);
  }
  if (!ambientLightRef) {
    ambientLightRef = scene.children.find(c => c instanceof THREE.AmbientLight);
  }
  if (!hemiLightRef) {
    hemiLightRef = scene.children.find(c => c instanceof THREE.HemisphereLight);
  }
}

function updateDayNight(dt) {
  dayTime += dt / DAY_LENGTH;
  if (dayTime > 1) dayTime -= 1;

  const sunAngle = dayTime * Math.PI * 2;
  const sunY = Math.sin(sunAngle);
  const sunX = Math.cos(sunAngle);

  const isDaytime = sunY > -0.2;

  const dayColor = new THREE.Color(0x87CEEB);
  const nightColor = new THREE.Color(0x0a0a2a);
  const sunsetColor = new THREE.Color(0xff7744);

  let skyColor;
  if (sunY > 0.1) {
    skyColor = dayColor;
  } else if (sunY > -0.2) {
    const t = (sunY + 0.2) / 0.3;
    skyColor = sunsetColor.clone().lerp(dayColor, t);
  } else {
    const t = Math.max(0, (sunY + 0.6) / 0.4);
    skyColor = nightColor.clone().lerp(sunsetColor, t);
  }

  renderer.setClearColor(skyColor);
  scene.fog.color.copy(skyColor);
  scene.fog.density = isDaytime ? 0.006 : 0.012;

  getLightRefs();
  if (sunLightRef) {
    sunLightRef.position.set(sunX * 100, sunY * 100, 30);
    sunLightRef.intensity = isDaytime ? 0.8 : 0.1;
  }
  if (ambientLightRef) {
    ambientLightRef.intensity = isDaytime ? 0.6 : 0.15;
  }

  return isDaytime;
}

function updateSurvival(dt) {
  if (!player.alive) return;

  if (player.hunger > 0) {
    player.hunger -= dt * 0.05;
    if (player.hunger < 0) player.hunger = 0;
  }

  if (player.hunger <= 0) {
    player.damage(dt * 0.5, 'Starved to death');
    if (!player.alive) {
      onPlayerDeath();
    }
  }

  if (player.hunger > 16 && player.health < player.maxHealth) {
    player.health = Math.min(player.maxHealth, player.health + dt * 0.5);
  }
}

function onPlayerDeath() {
  document.getElementById('death-screen').classList.add('open');
  document.getElementById('crosshair').style.display = 'none';
  document.getElementById('death-msg').textContent = player.lastDamageSource;
  document.exitPointerLock();
  soundManager.playDeath();
}

function updateMobCombat(dt, isNight) {
  for (const mob of mobManager.mobs) {
    if (!mob.alive) continue;
    if (mob.isHostile()) {
      const dist = mob.position.distanceTo(player.position);
      if (dist < 2.5 && mob.attackTimer >= 0.9 && player.alive) {
        player.damage(mob.damage, 'Killed by ' + mob.type);
        soundManager.playDamage();
        if (!player.alive) {
          onPlayerDeath();
        }
      }
    }
  }
}

function checkPortal() {
  const px = Math.floor(player.position.x);
  const pz = Math.floor(player.position.z);
  for (let py = Math.floor(player.position.y); py <= Math.floor(player.position.y + 1.8); py++) {
    const block = dimensionManager.getBlock(px, py, pz);
    if (block === BLOCK.PORTAL || block === BLOCK.DIAMOND_PORTAL || block === BLOCK.IRON_PORTAL) return block;
  }
  return null;
}

function activatePortal(portalBlock) {
  let targetDimension;
  if (portalBlock === BLOCK.DIAMOND_PORTAL) {
    targetDimension = dimensionManager.currentDimension === 'diamond' ? 'overworld' : 'diamond';
  } else if (portalBlock === BLOCK.IRON_PORTAL) {
    targetDimension = dimensionManager.currentDimension === 'iron' ? 'overworld' : 'iron';
  } else {
    targetDimension = dimensionManager.currentDimension === 'nether' ? 'overworld' : 'nether';
  }

  player.switchingDimension = true;
  dimensionManager.switchDimension(targetDimension, player);
  portalTimer = 0;
  portalCooldown = 3.0;

  if (targetDimension === 'diamond') {
    dimensionManager.buildReturnPortal(player, BLOCK.DIAMOND_PORTAL);
  } else if (targetDimension === 'iron') {
    dimensionManager.buildReturnPortal(player, BLOCK.IRON_PORTAL);
  }

  player.position.z += 3;

  if (targetDimension === 'overworld') {
    updateOverworldVisuals();
    soundManager.playAmbient();
    document.getElementById('music-toggle').innerHTML = '<span class="icon">&#9835;</span> Music: On';
  } else if (targetDimension === 'nether') {
    soundManager.stopMusic();
    document.getElementById('music-toggle').innerHTML = '<span class="icon">&#9835;</span> Music: Off';
  } else if (targetDimension === 'diamond') {
    updateDiamondWorldVisuals();
    soundManager.stopMusic();
    document.getElementById('music-toggle').innerHTML = '<span class="icon">&#9835;</span> Music: Off';
  } else if (targetDimension === 'iron') {
    updateIronWorldVisuals();
    soundManager.stopMusic();
    document.getElementById('music-toggle').innerHTML = '<span class="icon">&#9835;</span> Music: Off';
  }

  dimensionManager.clearAreaForPlayer(player);

  const px = Math.floor(player.position.x);
  const pz = Math.floor(player.position.z);
  for (let dy = 0; dy <= 1; dy++) {
    const py = Math.floor(player.position.y) + dy;
    const block = dimensionManager.getBlock(px, py, pz);
      if (block === BLOCK.PORTAL || block === BLOCK.DIAMOND_PORTAL || block === BLOCK.IRON_PORTAL) {
      dimensionManager.setBlock(px, py, pz, BLOCK.AIR);
    }
  }

  player.velocity.set(0, 0, 0);

  if (cloudGroupRef) {
    cloudGroupRef.visible = targetDimension === 'overworld';
  }
  if (skyRef) {
    skyRef.visible = targetDimension === 'overworld';
  }

  setTimeout(() => { player.switchingDimension = false; }, 500);
}

function tryBuildPortal(bx, by, bz) {
  if (scanForPortal(bx, by, bz, 'x')) return;
  if (scanForPortal(bx, by, bz, 'z')) return;
}

function scanForPortal(bx, by, bz, axis) {
  for (let w = 4; w <= 23; w++) {
    for (let h = 5; h <= 23; h++) {
      const blockW = axis === 'x' ? bx : bz;

      for (let startW = blockW - w + 1; startW <= blockW; startW++) {
        for (let startY = by - h + 1; startY <= by; startY++) {

          const frameType = isFrameValid(startW, startY, bx, bz, w, h, axis);
          if (frameType) {
            fillPortalInterior(startW, startY, bx, bz, w, h, axis, frameType);
            return true;
          }
        }
      }
    }
  }
  return false;
}

function isFrameValid(startW, startY, bx, bz, w, h, axis) {
  let frameType = null;
  for (let dy = 0; dy < h; dy++) {
    for (let dw = 0; dw < w; dw++) {
      const isBorderDy = (dy === 0 || dy === h - 1);
      const isBorderDw = (dw === 0 || dw === w - 1);
      const y = startY + dy;
      const block = axis === 'x'
        ? dimensionManager.getBlock(startW + dw, y, bz)
        : dimensionManager.getBlock(bx, y, startW + dw);

      if (isBorderDy || isBorderDw) {
        if (block === BLOCK.OBSIDIAN || block === BLOCK.PORTAL_STONE) {
          if (!frameType) frameType = BLOCK.PORTAL;
        } else if (block === BLOCK.DIAMOND_BLOCK) {
          if (!frameType) frameType = BLOCK.DIAMOND_PORTAL;
        } else if (block === BLOCK.IRON_BLOCK) {
          if (!frameType) frameType = BLOCK.IRON_PORTAL;
        } else {
          return null;
        }
      } else {
        if (block !== BLOCK.AIR && block !== BLOCK.PORTAL && block !== BLOCK.DIAMOND_PORTAL && block !== BLOCK.IRON_PORTAL) return null;
      }
    }
  }
  return frameType;
}

function fillPortalInterior(startW, startY, bx, bz, w, h, axis, fillBlock) {
  for (let dy = 1; dy < h - 1; dy++) {
    for (let dw = 1; dw < w - 1; dw++) {
      const y = startY + dy;
      if (axis === 'x') {
        dimensionManager.setBlock(startW + dw, y, bz, fillBlock);
      } else {
        dimensionManager.setBlock(bx, y, startW + dw, fillBlock);
      }
    }
  }
  soundManager.playBlockPlace(fillBlock);
}

function updateNetherVisuals() {
  const netherColor = new THREE.Color(0x200808);
  renderer.setClearColor(netherColor);
  scene.fog.color.copy(netherColor);
  scene.fog.density = 0.012;

  getLightRefs();
  if (sunLightRef) {
    sunLightRef.position.set(50, 80, 30);
    sunLightRef.intensity = 0.3;
    sunLightRef.color.set(0xff8866);
  }
  if (ambientLightRef) {
    ambientLightRef.intensity = 0.7;
    ambientLightRef.color.set(0xff9977);
  }
  if (hemiLightRef) {
    hemiLightRef.intensity = 0.2;
    hemiLightRef.color.set(0xff8866);
    hemiLightRef.groundColor.set(0x331100);
  }
}

function updateOverworldVisuals() {
  getLightRefs();
  if (sunLightRef) {
    sunLightRef.intensity = 0.8;
    sunLightRef.color.set(0xffffff);
  }
  if (ambientLightRef) {
    ambientLightRef.intensity = 0.6;
    ambientLightRef.color.set(0xffffff);
  }
  if (hemiLightRef) {
    hemiLightRef.intensity = 0.3;
    hemiLightRef.color.set(0x87CEEB);
    hemiLightRef.groundColor.set(0x545454);
  }
}

function updateDiamondWorldVisuals() {
  const diamondColor = new THREE.Color(0x0a2a3a);
  renderer.setClearColor(diamondColor);
  scene.fog.color.copy(diamondColor);
  scene.fog.density = 0.008;

  getLightRefs();
  if (sunLightRef) {
    sunLightRef.position.set(50, 80, 30);
    sunLightRef.intensity = 0.5;
    sunLightRef.color.set(0x88ddff);
  }
  if (ambientLightRef) {
    ambientLightRef.intensity = 0.8;
    ambientLightRef.color.set(0x88ccee);
  }
  if (hemiLightRef) {
    hemiLightRef.intensity = 0.4;
    hemiLightRef.color.set(0x66ccff);
    hemiLightRef.groundColor.set(0x003344);
  }
}

function updateIronWorldVisuals() {
  const ironColor = new THREE.Color(0x2a2a2e);
  renderer.setClearColor(ironColor);
  scene.fog.color.copy(ironColor);
  scene.fog.density = 0.006;

  getLightRefs();
  if (sunLightRef) {
    sunLightRef.position.set(50, 80, 30);
    sunLightRef.intensity = 0.7;
    sunLightRef.color.set(0xd0d0e0);
  }
  if (ambientLightRef) {
    ambientLightRef.intensity = 0.7;
    ambientLightRef.color.set(0xc0c0d0);
  }
  if (hemiLightRef) {
    hemiLightRef.intensity = 0.5;
    hemiLightRef.color.set(0xb0b0c0);
    hemiLightRef.groundColor.set(0x606070);
  }
}

let placeMode = false;
let portalTimer = 0;
let portalCooldown = 0;
let netherLightRef = null;
let breakProgress = 0;
let breakTarget = null;
let leftMouseDown = false;
let lastDt = 0;
const activeTNT = new Map();
let musicStarted = false;

function updatePortalParticles(dt) {
  if (!portalParticles) return;

  if (portalTimer > 0.1) {
    portalParticles.visible = true;
    const px = Math.floor(player.position.x);
    const py = Math.floor(player.position.y);
    const pz = Math.floor(player.position.z);

    const positions = portalParticles.geometry.attributes.position.array;
    const velocities = portalParticles.userData.velocities;

    for (let i = 0; i < PORTAL_PARTICLE_COUNT; i++) {
      positions[i * 3] += velocities[i * 3] * dt;
      positions[i * 3 + 1] += velocities[i * 3 + 1] * dt;
      positions[i * 3 + 2] += velocities[i * 3 + 2] * dt;

      if (positions[i * 3 + 1] > py + 4 || Math.random() < 0.02) {
        positions[i * 3] = px - 0.5 + Math.random() * 2;
        positions[i * 3 + 1] = py - 0.5 + Math.random() * 3;
        positions[i * 3 + 2] = pz - 0.5 + Math.random();
        velocities[i * 3] = (Math.random() - 0.5) * 0.4;
        velocities[i * 3 + 1] = 0.4 + Math.random() * 0.6;
        velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.4;
      }
    }
    portalParticles.geometry.attributes.position.needsUpdate = true;
  } else {
    portalParticles.visible = false;
  }
}

function updateTNT(dt) {
  for (const [key, fuse] of activeTNT) {
    const newFuse = fuse - dt;
    if (newFuse <= 0) {
      const [x, y, z] = key.split(',').map(Number);
      activeTNT.delete(key);
      startExplosion(x, y, z);
    } else {
      activeTNT.set(key, newFuse);
    }
  }
}

function startExplosion(x, y, z) {
  soundManager.playExplosion();

  const radius = 3;
  const chunkSet = new Set();

  for (let dx = -radius; dx <= radius; dx++) {
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dz = -radius; dz <= radius; dz++) {
        if (dx * dx + dy * dy + dz * dz > radius * radius) continue;
        const bx = x + dx, by = y + dy, bz = z + dz;
        const block = dimensionManager.getBlock(bx, by, bz);
        if (block !== BLOCK.AIR && block !== BLOCK.BEDROCK && block !== BLOCK.PORTAL && block !== BLOCK.DIAMOND_PORTAL && block !== BLOCK.IRON_PORTAL) {
          dimensionManager.setBlockRaw(bx, by, bz, BLOCK.AIR);
          const { cx, cy, cz } = dimensionManager.worldToChunk(bx, by, bz);
          chunkSet.add(`${cx},${cy},${cz}`);
        }
      }
    }
  }

  const uniqueChunks = [];
  for (const key of chunkSet) {
    uniqueChunks.push(key.split(',').map(Number));
  }

  function rebuildNext() {
    if (uniqueChunks.length === 0) return;
    const [cx, cy, cz] = uniqueChunks.pop();
    dimensionManager.rebuildChunkAt(cx, cy, cz);
    if (uniqueChunks.length > 0) {
      requestAnimationFrame(rebuildNext);
    }
  }
  requestAnimationFrame(rebuildNext);

  const center = new THREE.Vector3(x + 0.5, y + 0.5, z + 0.5);
  const playerDist = player.position.distanceTo(center);
  if (playerDist < radius * 2 && player.alive) {
    const dmg = Math.floor(20 * (1 - playerDist / (radius * 2)));
    if (dmg > 0) {
      player.damage(dmg, 'Blown up by TNT');
      soundManager.playDamage();
      if (!player.alive) onPlayerDeath();
    }
  }
  for (const mob of mobManager.mobs) {
    if (!mob.alive) continue;
    const mobDist = mob.position.distanceTo(center);
    if (mobDist < radius * 1.5) {
      const dmg = Math.floor(20 * (1 - mobDist / (radius * 1.5)));
      if (dmg > 0) {
        mob.takeDamage(dmg);
        if (!mob.alive) {
          const drops = mob.getDrops();
          for (const drop of drops) inventory.addItem(drop.id, drop.count);
        }
      }
    }
  }
}

function gameLoop(timestamp) {
  requestAnimationFrame(gameLoop);

  const dt = Math.min(clock.getDelta(), 0.05);
  lastDt = dt;

  frameCount++;
  if (timestamp - lastFpsTime >= 1000) {
    fps = frameCount;
    frameCount = 0;
    lastFpsTime = timestamp;
  }

  if (document.pointerLockElement && !invOpen && player.alive) {
    player.update(dt, dimensionManager);
    if (leftMouseDown && !placeMode) {
      handleBlockBreak(dt);
    }
  }

  updateTNT(dt);

  dimensionManager.update(player.position.x, player.position.y, player.position.z);

  if (waterFlowManager && dimensionManager.currentDimension === 'overworld') {
    waterFlowManager.update(dt);
  }

  if (dimensionManager.currentDimension === 'nether') {
    updateNetherVisuals();
  } else if (dimensionManager.currentDimension === 'diamond') {
    updateDiamondWorldVisuals();
  } else if (dimensionManager.currentDimension === 'iron') {
    updateIronWorldVisuals();
  } else {
    const isNight = !updateDayNight(dt);

    if (cloudGroupRef) {
      cloudGroupRef.position.x += dt * 1.5;
      if (cloudGroupRef.position.x > 300) cloudGroupRef.position.x = -300;
    }

    if (skyRef) {
      skyRef.position.set(player.position.x, 0, player.position.z);
    }

    mobManager.update(dt, dimensionManager, player.position, isNight, dimensionManager.currentDimension);
    updateMobCombat(dt, isNight);
  }

  if (portalCooldown > 0) {
    portalCooldown -= dt;
  }

  if (portalCooldown <= 0) {
    const portalBlock = checkPortal();
    if (portalBlock) {
      portalTimer += dt;
      if (portalTimer > 1.5) {
        activatePortal(portalBlock);
      }
    } else {
      portalTimer = Math.max(0, portalTimer - dt * 2);
    }
  }

  updatePortalParticles(dt);

  if (player.alive) {
    updateSurvival(dt);
  }

  updateHighlight();

  if (player.onGround && (player.velocity.x !== 0 || player.velocity.z !== 0)) {
    footstepTimer += dt;
    if (footstepTimer > 0.4) {
      footstepTimer = 0;
      soundManager.playFootstep();
    }
  }

  ambientTimer += dt;
  if (ambientTimer > 60) {
    ambientTimer = 0;
    if (dimensionManager.currentDimension === 'nether') {
      soundManager.playNetherAmbient();
    }
  }

  const biome = dimensionManager.currentDimension === 'nether'
    ? 'nether'
    : getBiome(Math.floor(player.position.x), Math.floor(player.position.z));
  hud.update(dt, fps, dimensionManager.getStats(), biome, dimensionManager.currentDimension);
  renderer.render(scene, camera);
}

init().catch(e => {
  console.error('Fatal init error:', e);
  document.getElementById('blocker').innerHTML =
    '<h1 style="color:red">Error</h1><pre style="font-size:12px;max-width:80vw;overflow:auto">' + e.stack + '</pre>';
});
