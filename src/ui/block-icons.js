import { BLOCK } from '../utils/constants.js';

function hexToRgb(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return { r, g, b };
}

function darken(hex, amt) {
  const c = hexToRgb(hex);
  const f = 1 - amt;
  return `rgb(${Math.floor(c.r * f)},${Math.floor(c.g * f)},${Math.floor(c.b * f)})`;
}

function lighten(hex, amt) {
  const c = hexToRgb(hex);
  return `rgb(${Math.min(255, Math.floor(c.r + (255 - c.r) * amt))},${Math.min(255, Math.floor(c.g + (255 - c.g) * amt))},${Math.min(255, Math.floor(c.b + (255 - c.b) * amt))})`;
}

const blockDefs = {
  [BLOCK.GRASS]:            { top: '#5a9e4f', front: '#8B6914', side: '#7a5a1a' },
  [BLOCK.DIRT]:             { top: '#8B6914', front: '#7a5a1a', side: '#6d4f17' },
  [BLOCK.STONE]:            { top: '#999', front: '#888', side: '#777' },
  [BLOCK.COBBLESTONE]:      { top: '#999', front: '#888', side: '#777', cobble: true },
  [BLOCK.OAK_PLANKS]:       { top: '#c49040', front: '#b08030', side: '#a07028', plank: true },
  [BLOCK.BIRCH_PLANKS]:     { top: '#dbb060', front: '#c8a050', side: '#b89040', plank: true },
  [BLOCK.OAK_LOG]:          { top: '#7a5838', front: '#5a4020', side: '#4a3518', log: true },
  [BLOCK.BIRCH_LOG]:        { top: '#f0e0d0', front: '#ddd0c0', side: '#ccc0b0', log: true },
  [BLOCK.OAK_LEAVES]:       { top: '#3a8a2a', front: '#2a7a1a', side: '#206a10', leafy: true },
  [BLOCK.BIRCH_LEAVES]:     { top: '#4a9a3a', front: '#3a8a2a', side: '#307a20', leafy: true },
  [BLOCK.SAND]:             { top: '#f0e0a0', front: '#e0d090', side: '#d0c080' },
  [BLOCK.GRAVEL]:           { top: '#9a9288', front: '#8a8278', side: '#7a7268', cobble: true },
  [BLOCK.CLAY]:             { top: '#b0b0c0', front: '#a0a0b0', side: '#9090a0' },
  [BLOCK.GLASS]:            { top: '#d0f0ff', front: '#b8e0f0', side: '#a0d0e0', glass: true },
  [BLOCK.BRICK]:            { top: '#c08878', front: '#b07868', side: '#a06858', brick: true },
  [BLOCK.OBSIDIAN]:         { top: '#201030', front: '#180828', side: '#100420' },
  [BLOCK.CRAFTING_TABLE]:   { top: '#d09848', front: '#b08038', side: '#a07030', craftTable: true },
  [BLOCK.FURNACE]:          { top: '#999', front: '#666', side: '#777', furnace: true },
  [BLOCK.CHEST]:            { top: '#d0a060', front: '#b08040', side: '#c09050', chest: true },
  [BLOCK.BOOKSHELF]:        { top: '#c09040', front: '#642810', side: '#a07030', bookshelf: true },
  [BLOCK.SANDSTONE]:        { top: '#f0e0a0', front: '#d0c080', side: '#e0d090', layers: true },
  [BLOCK.COAL_ORE]:         { top: '#999', front: '#888', side: '#777', ore: '#222' },
  [BLOCK.IRON_ORE]:         { top: '#999', front: '#888', side: '#777', ore: '#d8b898' },
  [BLOCK.GOLD_ORE]:         { top: '#999', front: '#888', side: '#777', ore: '#ffd040' },
  [BLOCK.DIAMOND_ORE]:      { top: '#999', front: '#888', side: '#777', ore: '#40e8d0' },
  [BLOCK.EMERALD_ORE]:      { top: '#999', front: '#888', side: '#777', ore: '#30e050' },
  [BLOCK.LAPIS_ORE]:        { top: '#999', front: '#888', side: '#777', ore: '#3040c0' },
  [BLOCK.REDSTONE_ORE]:     { top: '#999', front: '#888', side: '#777', ore: '#e03030' },
  [BLOCK.COAL_BLOCK]:       { top: '#333', front: '#222', side: '#1a1a1a' },
  [BLOCK.IRON_BLOCK]:       { top: '#f0f0f0', front: '#e0e0e0', side: '#d0d0d0' },
  [BLOCK.GOLD_BLOCK]:       { top: '#ffe848', front: '#f0d030', side: '#e0b820' },
  [BLOCK.DIAMOND_BLOCK]:    { top: '#60f8e8', front: '#50e0d0', side: '#40c8b8' },
  [BLOCK.TNT]:              { top: '#e04040', front: '#d03030', side: '#c02020', tnt: true },
  [BLOCK.NETHERRACK]:       { top: '#904040', front: '#803030', side: '#702020', noisy: true },
  [BLOCK.SOUL_SAND]:        { top: '#6a5a4a', front: '#5a4a3a', side: '#4a3a2a', noisy: true },
  [BLOCK.GLOWSTONE]:        { top: '#f8b050', front: '#f0a040', side: '#e09030', noisy: true, glow: true },
  [BLOCK.NETHER_BRICK]:     { top: '#5a3030', front: '#4a2020', side: '#3a1818', brick: true },
  [BLOCK.QUARTZ_BLOCK]:     { top: '#f8f8f8', front: '#f0f0f0', side: '#e0e0e0' },
  [BLOCK.MAGMA]:            { top: '#f88030', front: '#f07020', side: '#e06010', noisy: true, glow: true },
  [BLOCK.BLACKSTONE]:       { top: '#3a3a3a', front: '#2a2a2a', side: '#202020', cobble: true },
  [BLOCK.ICE]:              { top: '#c0e8ff', front: '#a8d8f8', side: '#90c8e8', glass: true },
  [BLOCK.SNOW_BLOCK]:       { top: '#fcfcff', front: '#f0f0f8', side: '#e0e0f0' },
  [BLOCK.CACTUS]:           { top: '#308830', front: '#207820', side: '#186818' },
  [BLOCK.PUMPKIN]:          { top: '#d08030', front: '#e88828', side: '#d88020' },
  [BLOCK.MELON]:            { top: '#308030', front: '#40a838', side: '#389830' },
  [BLOCK.STONE_BRICKS]:     { top: '#888', front: '#777', side: '#666', brick: true },
  [BLOCK.WATER]:            { top: '#5090d0', front: '#4080c0', side: '#3070b0', glass: true },
  [BLOCK.LAVA]:             { top: '#ff9020', front: '#f08010', side: '#e07000', noisy: true, glow: true },
  [BLOCK.PORTAL]:           { top: '#9040e0', front: '#8030d0', side: '#7020c0', glow: true },
  [BLOCK.PORTAL_STONE]:     { top: '#401878', front: '#351470', side: '#2a1060', noisy: true, glow: true },
  [BLOCK.DIAMOND_PORTAL]:   { top: '#14b4dc', front: '#10a0c8', side: '#0c8cb4', glow: true },
  [BLOCK.IRON_GRASS]:       { top: '#b8b8bc', front: '#a8a8ac', side: '#98989c' },
  [BLOCK.IRON_LOG]:         { top: '#c0c0c4', front: '#a8a8ac', side: '#98989c', log: true },
  [BLOCK.IRON_LEAVES]:      { top: '#b0b4b8', front: '#a0a4a8', side: '#909498', leafy: true },
  [BLOCK.IRON_PORTAL]:      { top: '#c8ccd0', front: '#b8bcc0', side: '#a8acb0', glow: true },
  [BLOCK.BEDROCK]:          { top: '#444', front: '#333', side: '#282828', cobble: true },
  [BLOCK.RED_FLOWER]:       { icon: 'flower_red' },
  [BLOCK.YELLOW_FLOWER]:    { icon: 'flower_yellow' },
  [BLOCK.TALL_GRASS]:       { icon: 'grass' },
  [BLOCK.DEAD_BUSH]:        { icon: 'bush' },
  [BLOCK.MUSHROOM_RED]:     { icon: 'mushroom_red' },
  [BLOCK.MUSHROOM_BROWN]:   { icon: 'mushroom_brown' },
  [BLOCK.WHEAT]:            { icon: 'wheat' },
  [BLOCK.TORCH]:            { icon: 'torch' },
};

const itemDefs = {
  [BLOCK.DIAMOND]:          { color: '#50e8d8', shape: 'gem' },
  [BLOCK.IRON_INGOT]:       { color: '#d0d0d0', shape: 'ingot' },
  [BLOCK.GOLD_INGOT]:       { color: '#ffe040', shape: 'ingot' },
  [BLOCK.COAL]:             { color: '#2a2a2a', shape: 'coal' },
  [BLOCK.STICK]:            { color: '#a07030', shape: 'stick' },
  [BLOCK.BREAD]:            { color: '#d4a050', shape: 'food' },
  [BLOCK.COOKED_PORK]:      { color: '#c06030', shape: 'food' },
  [BLOCK.COOKED_BEEF]:      { color: '#8a4020', shape: 'food' },
  [BLOCK.APPLE]:            { color: '#d02020', shape: 'fruit' },
  [BLOCK.ARROW]:            { color: '#aaa', shape: 'arrow' },
  [BLOCK.BOW]:              { color: '#a07030', shape: 'bow' },
  [BLOCK.LAPIS]:            { color: '#3040c0', shape: 'gem' },
  [BLOCK.REDSTONE]:         { color: '#e03030', shape: 'dust' },
  [BLOCK.EMERALD]:          { color: '#30e050', shape: 'gem' },
  [BLOCK.NETHER_STAR]:      { color: '#ffffff', shape: 'star' },
  [BLOCK.BLAZE_ROD]:        { color: '#f0a030', shape: 'rod' },
  [BLOCK.ENDER_PEARL]:      { color: '#204020', shape: 'pearl' },
  [BLOCK.PORK]:             { color: '#f08888', shape: 'food' },
  [BLOCK.BEEF]:             { color: '#a03030', shape: 'food' },
  [BLOCK.FEATHER]:          { color: '#f0f0f0', shape: 'feather' },
};

const toolDefs = {
  [BLOCK.IRON_PICKAXE]:    { head: '#d0d0d0', handle: '#a07030', shape: 'pickaxe' },
  [BLOCK.IRON_SWORD]:      { head: '#d0d0d0', handle: '#a07030', shape: 'sword' },
  [BLOCK.IRON_AXE]:        { head: '#d0d0d0', handle: '#a07030', shape: 'axe' },
  [BLOCK.IRON_SHOVEL]:     { head: '#d0d0d0', handle: '#a07030', shape: 'shovel' },
  [BLOCK.STONE_PICKAXE]:   { head: '#888', handle: '#a07030', shape: 'pickaxe' },
  [BLOCK.STONE_SWORD]:     { head: '#888', handle: '#a07030', shape: 'sword' },
  [BLOCK.STONE_AXE]:       { head: '#888', handle: '#a07030', shape: 'axe' },
  [BLOCK.STONE_SHOVEL]:    { head: '#888', handle: '#a07030', shape: 'shovel' },
  [BLOCK.WOOD_PICKAXE]:    { head: '#b08030', handle: '#906828', shape: 'pickaxe' },
  [BLOCK.WOOD_SWORD]:      { head: '#b08030', handle: '#906828', shape: 'sword' },
  [BLOCK.WOOD_AXE]:        { head: '#b08030', handle: '#906828', shape: 'axe' },
  [BLOCK.WOOD_SHOVEL]:     { head: '#b08030', handle: '#906828', shape: 'shovel' },
  [BLOCK.DIAMOND_PICKAXE]: { head: '#50e8d8', handle: '#a07030', shape: 'pickaxe' },
  [BLOCK.DIAMOND_SWORD]:   { head: '#50e8d8', handle: '#a07030', shape: 'sword' },
  [BLOCK.DIAMOND_AXE]:     { head: '#50e8d8', handle: '#a07030', shape: 'axe' },
  [BLOCK.DIAMOND_SHOVEL]:  { head: '#50e8d8', handle: '#a07030', shape: 'shovel' },
};

function drawIsoBlock(ctx, def, s) {
  const cx = s * 0.5;
  const topY = s * 0.08;
  const topH = s * 0.28;
  const sideH = s * 0.48;
  const w = s * 0.44;

  if (def.noisy) {
    const c = hexToRgb(def.top);
    for (let i = 0; i < 150; i++) {
      const x = Math.random() * s;
      const y = Math.random() * s;
      const v = (Math.random() - 0.5) * 50;
      ctx.fillStyle = `rgb(${Math.max(0, Math.min(255, c.r + v))},${Math.max(0, Math.min(255, c.g + v))},${Math.max(0, Math.min(255, c.b + v))})`;
      ctx.fillRect(x, y, 2, 2);
    }
    if (def.glow) {
      ctx.fillStyle = 'rgba(255, 220, 80, 0.12)';
      ctx.fillRect(0, 0, s, s);
    }
    return;
  }

  const topMidY = topY + topH * 0.5;
  const botY = topY + topH + sideH;

  ctx.beginPath();
  ctx.moveTo(cx, topY);
  ctx.lineTo(cx + w, topMidY);
  ctx.lineTo(cx, topY + topH);
  ctx.lineTo(cx - w, topMidY);
  ctx.closePath();
  ctx.fillStyle = def.top;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(cx - w, topMidY);
  ctx.lineTo(cx, topY + topH);
  ctx.lineTo(cx, botY);
  ctx.lineTo(cx - w, topMidY + sideH);
  ctx.closePath();
  ctx.fillStyle = def.front;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(cx, topY + topH);
  ctx.lineTo(cx + w, topMidY);
  ctx.lineTo(cx + w, topMidY + sideH);
  ctx.lineTo(cx, botY);
  ctx.closePath();
  ctx.fillStyle = def.side;
  ctx.fill();

  if (def.cobble) {
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 0.5;
    for (let i = 0; i < 6; i++) {
      const rx = cx - w * 0.8 + Math.random() * w * 1.6;
      const ry = topMidY + sideH * 0.1 + Math.random() * sideH * 0.8;
      ctx.strokeRect(rx, ry, 3 + Math.random() * 4, 3 + Math.random() * 3);
    }
  }

  if (def.plank) {
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 0.5;
    for (let i = 1; i < 3; i++) {
      const y = topMidY + sideH * i * 0.33;
      ctx.beginPath();
      ctx.moveTo(cx - w, y);
      ctx.lineTo(cx, y + topH * 0.5);
      ctx.stroke();
    }
  }

  if (def.log) {
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.arc(cx, topMidY, w * 0.4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = lighten(def.top, 0.1);
    ctx.beginPath();
    ctx.arc(cx, topMidY, w * 0.25, 0, Math.PI * 2);
    ctx.fill();
  }

  if (def.brick) {
    ctx.strokeStyle = 'rgba(0,0,0,0.2)';
    ctx.lineWidth = 0.5;
    const bw = w * 0.45;
    for (let row = 0; row < 5; row++) {
      const y = topMidY + row * (sideH * 0.2);
      const offset = row % 2 === 0 ? 0 : bw * 0.5;
      for (let col = -1; col < 4; col++) {
        ctx.strokeRect(cx - w + offset + col * bw, y, bw - 0.5, sideH * 0.18);
      }
    }
  }

  if (def.bookshelf) {
    ctx.fillStyle = '#5a3818';
    for (let i = 0; i < 3; i++) {
      ctx.fillRect(cx - w * 0.65 + i * w * 0.5, topMidY + sideH * 0.15, w * 0.38, sideH * 0.6);
    }
  }

  if (def.furnace) {
    ctx.fillStyle = '#444';
    ctx.fillRect(cx - w * 0.25, topMidY + sideH * 0.3, w * 0.5, sideH * 0.4);
    ctx.fillStyle = '#222';
    ctx.fillRect(cx - w * 0.15, topMidY + sideH * 0.4, w * 0.3, sideH * 0.15);
  }

  if (def.chest) {
    ctx.strokeStyle = '#605030';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.6, topMidY + sideH * 0.35);
    ctx.lineTo(cx, topMidY + sideH * 0.35 + topH * 0.3);
    ctx.stroke();
    ctx.fillStyle = '#ffe040';
    ctx.fillRect(cx - 1.5, topMidY + sideH * 0.33, 3, 3);
  }

  if (def.ore) {
    const c = hexToRgb(def.ore);
    ctx.fillStyle = def.ore;
    for (let i = 0; i < 6; i++) {
      const ox = cx - w * 0.5 + Math.random() * w;
      const oy = topMidY + sideH * 0.1 + Math.random() * sideH * 0.8;
      ctx.beginPath();
      ctx.arc(ox, oy, 1.2 + Math.random() * 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (def.glass) {
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(200,230,255,0.4)';
    ctx.lineWidth = 0.5;
  }

  if (def.tnt) {
    ctx.fillStyle = '#fff';
    ctx.font = `bold ${s * 0.22}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('TNT', cx - w * 0.25, topMidY + sideH * 0.5);
  }

  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 0.5;

  ctx.beginPath();
  ctx.moveTo(cx, topY);
  ctx.lineTo(cx + w, topMidY);
  ctx.lineTo(cx, topY + topH);
  ctx.lineTo(cx - w, topMidY);
  ctx.closePath();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx - w, topMidY);
  ctx.lineTo(cx, topY + topH);
  ctx.lineTo(cx, botY);
  ctx.lineTo(cx - w, topMidY + sideH);
  ctx.closePath();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx, topY + topH);
  ctx.lineTo(cx + w, topMidY);
  ctx.lineTo(cx + w, topMidY + sideH);
  ctx.lineTo(cx, botY);
  ctx.closePath();
  ctx.stroke();
}

function drawTool(ctx, def, s) {
  const cx = s * 0.5;
  ctx.lineCap = 'round';

  ctx.strokeStyle = def.handle;
  ctx.lineWidth = Math.max(2, s * 0.07);
  ctx.beginPath();
  ctx.moveTo(s * 0.15, s * 0.75);
  ctx.lineTo(s * 0.6, s * 0.2);
  ctx.stroke();

  ctx.fillStyle = def.head;
  ctx.strokeStyle = darken(def.head, 0.2);
  ctx.lineWidth = 1;

  if (def.shape === 'pickaxe') {
    ctx.beginPath();
    ctx.moveTo(s * 0.5, s * 0.18);
    ctx.lineTo(s * 0.85, s * 0.12);
    ctx.lineTo(s * 0.78, s * 0.28);
    ctx.lineTo(s * 0.5, s * 0.32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (def.shape === 'sword') {
    ctx.lineWidth = Math.max(1.5, s * 0.04);
    ctx.beginPath();
    ctx.moveTo(s * 0.55, s * 0.3);
    ctx.lineTo(s * 0.85, s * 0.05);
    ctx.stroke();
    ctx.fillStyle = def.handle;
    ctx.fillRect(s * 0.42, s * 0.25, s * 0.12, s * 0.06);
  } else if (def.shape === 'axe') {
    ctx.beginPath();
    ctx.moveTo(s * 0.55, s * 0.2);
    ctx.lineTo(s * 0.8, s * 0.08);
    ctx.lineTo(s * 0.75, s * 0.32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (def.shape === 'shovel') {
    ctx.beginPath();
    ctx.moveTo(s * 0.55, s * 0.15);
    ctx.lineTo(s * 0.72, s * 0.05);
    ctx.lineTo(s * 0.78, s * 0.12);
    ctx.lineTo(s * 0.62, s * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}

function drawItem(ctx, def, s) {
  const cx = s * 0.5;
  const cy = s * 0.48;

  if (def.shape === 'gem') {
    ctx.fillStyle = def.color;
    ctx.beginPath();
    ctx.moveTo(cx, cy - s * 0.28);
    ctx.lineTo(cx + s * 0.22, cy - s * 0.05);
    ctx.lineTo(cx + s * 0.13, cy + s * 0.22);
    ctx.lineTo(cx - s * 0.13, cy + s * 0.22);
    ctx.lineTo(cx - s * 0.22, cy - s * 0.05);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = lighten(def.color, 0.3);
    ctx.beginPath();
    ctx.moveTo(cx, cy - s * 0.28);
    ctx.lineTo(cx + s * 0.22, cy - s * 0.05);
    ctx.lineTo(cx, cy + s * 0.05);
    ctx.lineTo(cx - s * 0.22, cy - s * 0.05);
    ctx.closePath();
    ctx.fill();
  } else if (def.shape === 'ingot') {
    ctx.fillStyle = def.color;
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.22, cy - s * 0.1);
    ctx.lineTo(cx + s * 0.22, cy - s * 0.1);
    ctx.lineTo(cx + s * 0.17, cy + s * 0.14);
    ctx.lineTo(cx - s * 0.17, cy + s * 0.14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = lighten(def.color, 0.2);
    ctx.fillRect(cx - s * 0.2, cy - s * 0.08, s * 0.4, s * 0.08);
  } else if (def.shape === 'coal') {
    ctx.fillStyle = def.color;
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(80,80,80,0.4)';
    ctx.beginPath();
    ctx.arc(cx + s * 0.04, cy - s * 0.04, s * 0.08, 0, Math.PI * 2);
    ctx.fill();
  } else if (def.shape === 'stick') {
    ctx.strokeStyle = def.color;
    ctx.lineWidth = Math.max(2, s * 0.06);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(s * 0.2, s * 0.8);
    ctx.lineTo(s * 0.8, s * 0.2);
    ctx.stroke();
  } else if (def.shape === 'food') {
    ctx.fillStyle = def.color;
    ctx.beginPath();
    ctx.ellipse(cx, cy, s * 0.24, s * 0.17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.ellipse(cx - s * 0.04, cy - s * 0.04, s * 0.13, s * 0.06, -0.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (def.shape === 'fruit') {
    ctx.fillStyle = def.color;
    ctx.beginPath();
    ctx.arc(cx, cy + s * 0.02, s * 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2a6a1a';
    ctx.fillRect(cx - 1, cy - s * 0.18, 2, s * 0.08);
    ctx.fillStyle = lighten(def.color, 0.25);
    ctx.beginPath();
    ctx.arc(cx - s * 0.05, cy - s * 0.04, s * 0.06, 0, Math.PI * 2);
    ctx.fill();
  } else if (def.shape === 'dust') {
    ctx.fillStyle = def.color;
    for (let i = 0; i < 15; i++) {
      const dx = cx + (Math.random() - 0.5) * s * 0.35;
      const dy = cy + (Math.random() - 0.5) * s * 0.3;
      ctx.fillRect(dx, dy, 1.5, 1.5);
    }
  } else if (def.shape === 'star') {
    ctx.fillStyle = def.color;
    for (let i = 0; i < 5; i++) {
      const angle = (i * Math.PI * 2) / 5 - Math.PI / 2;
      const px = cx + Math.cos(angle) * s * 0.22;
      const py = cy + Math.sin(angle) * s * 0.22;
      ctx.beginPath();
      ctx.arc(px, py, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.08, 0, Math.PI * 2);
    ctx.fill();
  } else if (def.shape === 'rod') {
    ctx.fillStyle = def.color;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.PI * 0.25);
    ctx.fillRect(-s * 0.04, -s * 0.24, s * 0.08, s * 0.48);
    ctx.restore();
  } else if (def.shape === 'pearl') {
    const grad = ctx.createRadialGradient(cx - s * 0.06, cy - s * 0.06, 0, cx, cy, s * 0.22);
    grad.addColorStop(0, '#509050');
    grad.addColorStop(1, '#103010');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (def.shape === 'arrow') {
    ctx.strokeStyle = '#a07030';
    ctx.lineWidth = Math.max(1.5, s * 0.04);
    ctx.beginPath();
    ctx.moveTo(s * 0.15, s * 0.8);
    ctx.lineTo(s * 0.7, s * 0.25);
    ctx.stroke();
    ctx.fillStyle = '#999';
    ctx.beginPath();
    ctx.moveTo(s * 0.7, s * 0.25);
    ctx.lineTo(s * 0.6, s * 0.35);
    ctx.lineTo(s * 0.8, s * 0.3);
    ctx.closePath();
    ctx.fill();
  } else if (def.shape === 'bow') {
    ctx.strokeStyle = def.color;
    ctx.lineWidth = Math.max(1.5, s * 0.05);
    ctx.beginPath();
    ctx.arc(cx - s * 0.05, cy, s * 0.24, -Math.PI * 0.4, Math.PI * 0.4);
    ctx.stroke();
    ctx.strokeStyle = '#ddd';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(cx + s * 0.16, cy - s * 0.17);
    ctx.lineTo(cx + s * 0.16, cy + s * 0.17);
    ctx.stroke();
  } else if (def.shape === 'feather') {
    ctx.fillStyle = def.color;
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.02, cy + s * 0.28);
    ctx.quadraticCurveTo(cx - s * 0.22, cy, cx, cy - s * 0.28);
    ctx.quadraticCurveTo(cx + s * 0.22, cy, cx + s * 0.02, cy + s * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ccc';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy - s * 0.22);
    ctx.lineTo(cx, cy + s * 0.22);
    ctx.stroke();
  }
}

function drawPlantIcon(ctx, icon, s) {
  const cx = s * 0.5;
  const cy = s * 0.5;

  ctx.fillStyle = '#5a4020';
  ctx.fillRect(cx - 1, cy, 2, s * 0.28);

  if (icon === 'torch') {
    ctx.fillStyle = '#7a5830';
    ctx.fillRect(cx - 1.5, s * 0.25, 3, s * 0.45);
    ctx.fillStyle = '#ffe040';
    ctx.beginPath();
    ctx.arc(cx, s * 0.22, s * 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f0a020';
    ctx.beginPath();
    ctx.arc(cx, s * 0.2, s * 0.05, 0, Math.PI * 2);
    ctx.fill();
  } else if (icon === 'flower_red') {
    ctx.fillStyle = '#e03030';
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * s * 0.12, cy - s * 0.1 + Math.sin(a) * s * 0.12, s * 0.07, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffe040';
    ctx.beginPath();
    ctx.arc(cx, cy - s * 0.1, s * 0.045, 0, Math.PI * 2);
    ctx.fill();
  } else if (icon === 'flower_yellow') {
    ctx.fillStyle = '#ffe040';
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * s * 0.12, cy - s * 0.1 + Math.sin(a) * s * 0.12, s * 0.07, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#a06020';
    ctx.beginPath();
    ctx.arc(cx, cy - s * 0.1, s * 0.045, 0, Math.PI * 2);
    ctx.fill();
  } else if (icon === 'grass') {
    ctx.fillStyle = '#3a8a2a';
    for (let i = -3; i <= 3; i++) {
      ctx.fillRect(cx + i * 2.5, cy - s * 0.15 - Math.abs(i) * 2, 2, s * 0.2 + Math.abs(i) * 2);
    }
  } else if (icon === 'bush') {
    ctx.fillStyle = '#8a6030';
    for (let i = -3; i <= 3; i++) {
      ctx.fillRect(cx + i * 2, cy - s * 0.06 - Math.abs(i) * 3, 1.5, s * 0.1 + Math.abs(i) * 3);
    }
  } else if (icon === 'mushroom_red') {
    ctx.fillStyle = '#e03030';
    ctx.beginPath();
    ctx.arc(cx, cy - s * 0.06, s * 0.16, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(cx - s * 0.06, cy - s * 0.12, s * 0.035, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + s * 0.06, cy - s * 0.08, s * 0.03, 0, Math.PI * 2);
    ctx.fill();
  } else if (icon === 'mushroom_brown') {
    ctx.fillStyle = '#8a6030';
    ctx.beginPath();
    ctx.arc(cx, cy - s * 0.06, s * 0.16, Math.PI, 0);
    ctx.fill();
  } else if (icon === 'wheat') {
    ctx.fillStyle = '#da6';
    for (let i = -3; i <= 3; i++) {
      ctx.fillRect(cx + i * 2.5, cy - s * 0.22 - Math.abs(i), 1.5, s * 0.28 + Math.abs(i));
    }
  }
}

export function drawBlockIcon(ctx, blockId, s) {
  if (toolDefs[blockId]) {
    drawTool(ctx, toolDefs[blockId], s);
    return;
  }
  if (itemDefs[blockId]) {
    drawItem(ctx, itemDefs[blockId], s);
    return;
  }
  const def = blockDefs[blockId];
  if (!def) {
    ctx.fillStyle = '#999';
    ctx.fillRect(s * 0.15, s * 0.15, s * 0.7, s * 0.7);
    return;
  }
  if (def.icon) {
    drawPlantIcon(ctx, def.icon, s);
    return;
  }
  drawIsoBlock(ctx, def, s);
}
