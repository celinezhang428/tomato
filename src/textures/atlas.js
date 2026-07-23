import * as THREE from 'three';

const TILE_SIZE = 16;
const TILES_PER_ROW = 16;

function createCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function noise(ctx, x, y, w, h, r, g, b, variance) {
  for (let py = y; py < y + h; py++) {
    for (let px = x; px < x + w; px++) {
      const v = (Math.random() - 0.5) * variance;
      ctx.fillStyle = `rgb(${clamp(r + v)},${clamp(g + v)},${clamp(b + v)})`;
      ctx.fillRect(px, py, 1, 1);
    }
  }
}

function clamp(v) {
  return Math.max(0, Math.min(255, Math.round(v)));
}

function fillTile(ctx, tileCol, tileRow, color) {
  const x = tileCol * TILE_SIZE;
  const y = tileRow * TILE_SIZE;
  ctx.fillStyle = color;
  ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
}

function noiseTile(ctx, tileCol, tileRow, r, g, b, variance) {
  const x = tileCol * TILE_SIZE;
  const y = tileRow * TILE_SIZE;
  noise(ctx, x, y, TILE_SIZE, TILE_SIZE, r, g, b, variance);
}

function drawPixel(ctx, tileCol, tileRow, px, py, r, g, b) {
  ctx.fillStyle = `rgb(${r},${g},${b})`;
  ctx.fillRect(tileCol * TILE_SIZE + px, tileRow * TILE_SIZE + py, 1, 1);
}

function generateGrassTop(ctx, col, row) {
  noiseTile(ctx, col, row, 100, 170, 50, 25);
  for (let i = 0; i < 30; i++) {
    const px = Math.floor(Math.random() * TILE_SIZE);
    const py = Math.floor(Math.random() * TILE_SIZE);
    drawPixel(ctx, col, row, px, py, 80, 145, 40);
  }
}

function generateGrassSide(ctx, col, row) {
  noiseTile(ctx, col, row, 134, 96, 67, 15);
  for (let px = 0; px < TILE_SIZE; px++) {
    const h = 2 + Math.floor(Math.random() * 3);
    for (let py = 0; py < h; py++) {
      const g = 130 + Math.floor(Math.random() * 40);
      drawPixel(ctx, col, row, px, py, 80 + Math.floor(Math.random() * 20), g, 40);
    }
  }
}

function generateDirt(ctx, col, row) {
  noiseTile(ctx, col, row, 134, 96, 67, 15);
  for (let i = 0; i < 20; i++) {
    const px = Math.floor(Math.random() * TILE_SIZE);
    const py = Math.floor(Math.random() * TILE_SIZE);
    drawPixel(ctx, col, row, px, py, 120, 85, 55);
  }
}

function generateStone(ctx, col, row) {
  noiseTile(ctx, col, row, 125, 125, 125, 20);
  for (let i = 0; i < 30; i++) {
    const px = Math.floor(Math.random() * TILE_SIZE);
    const py = Math.floor(Math.random() * TILE_SIZE);
    drawPixel(ctx, col, row, px, py, 110, 110, 110);
  }
  for (let i = 0; i < 5; i++) {
    const px = Math.floor(Math.random() * 14) + 1;
    const py = Math.floor(Math.random() * 14) + 1;
    drawPixel(ctx, col, row, px, py, 100, 100, 100);
    drawPixel(ctx, col, row, px + 1, py, 100, 100, 100);
  }
}

function generateSand(ctx, col, row) {
  noiseTile(ctx, col, row, 220, 210, 160, 15);
  for (let i = 0; i < 15; i++) {
    const px = Math.floor(Math.random() * TILE_SIZE);
    const py = Math.floor(Math.random() * TILE_SIZE);
    drawPixel(ctx, col, row, px, py, 210, 200, 150);
  }
}

function generateGravel(ctx, col, row) {
  noiseTile(ctx, col, row, 140, 130, 125, 25);
  for (let i = 0; i < 25; i++) {
    const px = Math.floor(Math.random() * TILE_SIZE);
    const py = Math.floor(Math.random() * TILE_SIZE);
    drawPixel(ctx, col, row, px, py, 120, 115, 110);
  }
}

function generateWater(ctx, col, row) {
  noiseTile(ctx, col, row, 40, 80, 200, 20);
  for (let i = 0; i < 10; i++) {
    const px = Math.floor(Math.random() * TILE_SIZE);
    const py = Math.floor(Math.random() * TILE_SIZE);
    drawPixel(ctx, col, row, px, py, 50, 90, 220);
  }
}

function generateLava(ctx, col, row) {
  noiseTile(ctx, col, row, 200, 80, 10, 30);
  for (let i = 0; i < 20; i++) {
    const px = Math.floor(Math.random() * TILE_SIZE);
    const py = Math.floor(Math.random() * TILE_SIZE);
    drawPixel(ctx, col, row, px, py, 240, 140, 20);
  }
  for (let i = 0; i < 8; i++) {
    const px = Math.floor(Math.random() * TILE_SIZE);
    const py = Math.floor(Math.random() * TILE_SIZE);
    drawPixel(ctx, col, row, px, py, 255, 200, 50);
  }
}

function generateLogSide(ctx, col, row, r, g, b) {
  noiseTile(ctx, col, row, r, g, b, 10);
  for (let py = 0; py < TILE_SIZE; py++) {
    for (let px = 0; px < TILE_SIZE; px++) {
      if ((py + Math.floor(Math.random() * 2)) % 4 === 0) {
        drawPixel(ctx, col, row, px, py, r - 20, g - 20, b - 20);
      }
    }
  }
}

function generateLogTop(ctx, col, row, r, g, b) {
  const cx = col * TILE_SIZE + 8;
  const cy = row * TILE_SIZE + 8;
  const ctxOff = col * TILE_SIZE;
  const ctxOffY = row * TILE_SIZE;
  noiseTile(ctx, col, row, r + 40, g + 40, b + 40, 10);
  for (let py = 0; py < TILE_SIZE; py++) {
    for (let px = 0; px < TILE_SIZE; px++) {
      const dist = Math.sqrt((px - 7.5) * (px - 7.5) + (py - 7.5) * (py - 7.5));
      if (dist < 5) {
        if (dist < 4.5) {
          const ring = Math.floor(dist * 2) % 2 === 0;
          const cr = ring ? r + 20 : r - 10;
          const cg = ring ? g + 20 : g - 10;
          const cb = ring ? b + 20 : b - 10;
          drawPixel(ctx, col, row, px, py, cr, cg, cb);
        } else {
          drawPixel(ctx, col, row, px, py, r - 40, g - 40, b - 40);
        }
      }
    }
  }
}

function generateLeaves(ctx, col, row, r, g, b) {
  fillTile(ctx, col, row, `rgb(${r},${g},${b})`);
  for (let py = 0; py < TILE_SIZE; py++) {
    for (let px = 0; px < TILE_SIZE; px++) {
      if (Math.random() < 0.3) {
        drawPixel(ctx, col, row, px, py, r - 30, g - 30, b - 20);
      } else if (Math.random() < 0.15) {
        drawPixel(ctx, col, row, px, py, r + 20, g + 20, b + 10);
      }
    }
  }
}

function generatePlanks(ctx, col, row, r, g, b) {
  noiseTile(ctx, col, row, r, g, b, 10);
  for (let py = 0; py < TILE_SIZE; py++) {
    if (py % 4 === 0) {
      for (let px = 0; px < TILE_SIZE; px++) {
        drawPixel(ctx, col, row, px, py, r - 30, g - 30, b - 30);
      }
    }
  }
  for (let i = 0; i < 3; i++) {
    const px = Math.floor(Math.random() * TILE_SIZE);
    const py = Math.floor(Math.random() * TILE_SIZE);
    drawPixel(ctx, col, row, px, py, r - 15, g - 15, b - 15);
  }
}

function generateCobblestone(ctx, col, row) {
  noiseTile(ctx, col, row, 120, 120, 120, 15);
  for (let i = 0; i < 8; i++) {
    const sx = Math.floor(Math.random() * 12);
    const sy = Math.floor(Math.random() * 12);
    const sw = 3 + Math.floor(Math.random() * 4);
    const sh = 2 + Math.floor(Math.random() * 4);
    const shade = 100 + Math.floor(Math.random() * 40);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(col * TILE_SIZE + sx, row * TILE_SIZE + sy, sw, sh);
    ctx.strokeStyle = `rgb(${shade - 30},${shade - 30},${shade - 30})`;
    ctx.strokeRect(col * TILE_SIZE + sx, row * TILE_SIZE + sy, sw, sh);
  }
}

function generateBedrock(ctx, col, row) {
  noiseTile(ctx, col, row, 60, 60, 60, 25);
  for (let i = 0; i < 20; i++) {
    const px = Math.floor(Math.random() * TILE_SIZE);
    const py = Math.floor(Math.random() * TILE_SIZE);
    drawPixel(ctx, col, row, px, py, 40 + Math.floor(Math.random() * 40), 40 + Math.floor(Math.random() * 40), 40 + Math.floor(Math.random() * 40));
  }
}

function generateOre(ctx, col, row, oreR, oreG, oreB) {
  generateStone(ctx, col, row);
  for (let i = 0; i < 8; i++) {
    const px = 2 + Math.floor(Math.random() * 12);
    const py = 2 + Math.floor(Math.random() * 12);
    drawPixel(ctx, col, row, px, py, oreR, oreG, oreB);
    drawPixel(ctx, col, row, px + 1, py, oreR - 20, oreG - 20, oreB - 20);
    drawPixel(ctx, col, row, px, py + 1, oreR + 10, oreG + 10, oreB + 10);
  }
}

function generateGlass(ctx, col, row) {
  fillTile(ctx, col, row, 'rgba(200,220,240,0.3)');
  for (let i = 0; i < TILE_SIZE; i++) {
    drawPixel(ctx, col, row, i, 0, 180, 200, 220);
    drawPixel(ctx, col, row, i, TILE_SIZE - 1, 180, 200, 220);
    drawPixel(ctx, col, row, 0, i, 180, 200, 220);
    drawPixel(ctx, col, row, TILE_SIZE - 1, i, 180, 200, 220);
  }
  drawPixel(ctx, col, row, 7, 7, 255, 255, 255);
  drawPixel(ctx, col, row, 8, 7, 255, 255, 255);
  drawPixel(ctx, col, row, 7, 8, 255, 255, 255);
}

function generateBrick(ctx, col, row) {
  fillTile(ctx, col, row, '#bbb');
  for (let by = 0; by < 4; by++) {
    const offset = by % 2 === 0 ? 0 : 4;
    for (let bx = 0; bx < 2; bx++) {
      const px = offset + bx * 8;
      const py = by * 4;
      noise(ctx, col * TILE_SIZE + px, row * TILE_SIZE + py, 7, 3, 160, 60, 50, 20);
      ctx.fillStyle = '#888';
      ctx.fillRect(col * TILE_SIZE + px, row * TILE_SIZE + py + 3, 7, 1);
    }
  }
  ctx.fillStyle = '#888';
  for (let py = 0; py < TILE_SIZE; py += 4) {
    ctx.fillRect(col * TILE_SIZE, row * TILE_SIZE + py, TILE_SIZE, 1);
  }
}

function generateStoneBricks(ctx, col, row) {
  noiseTile(ctx, col, row, 120, 120, 120, 12);
  ctx.strokeStyle = '#666';
  ctx.lineWidth = 1;
  for (let by = 0; by < 4; by++) {
    const y = row * TILE_SIZE + by * 4;
    ctx.beginPath();
    ctx.moveTo(col * TILE_SIZE, y);
    ctx.lineTo(col * TILE_SIZE + TILE_SIZE, y);
    ctx.stroke();
    const offset = by % 2 === 0 ? 0 : 8;
    for (let bx = 0; bx < 2; bx++) {
      const x = col * TILE_SIZE + offset + bx * 8;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 4);
      ctx.stroke();
    }
  }
}

function generateCraftingTable(ctx, col, row) {
  generatePlanks(ctx, col, row, 160, 120, 70);
  ctx.fillStyle = '#8B6914';
  ctx.fillRect(col * TILE_SIZE + 2, row * TILE_SIZE + 2, 12, 12);
  ctx.fillStyle = '#A07828';
  ctx.fillRect(col * TILE_SIZE + 3, row * TILE_SIZE + 3, 10, 10);
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      drawPixel(ctx, col, row, 4 + i * 3, 4 + j * 3, 60, 40, 20);
    }
  }
}

function generateCraftingSide(ctx, col, row) {
  generatePlanks(ctx, col, row, 160, 120, 70);
  for (let py = 4; py < 12; py++) {
    for (let px = 2; px < 14; px++) {
      drawPixel(ctx, col, row, px, py, 140, 100, 55);
    }
  }
  for (let i = 0; i < 3; i++) {
    drawPixel(ctx, col, row, 5, 5 + i * 3, 100, 70, 40);
    drawPixel(ctx, col, row, 9, 5 + i * 3, 100, 70, 40);
    drawPixel(ctx, col, row, 5, 6 + i * 3, 100, 70, 40);
    drawPixel(ctx, col, row, 9, 6 + i * 3, 100, 70, 40);
  }
}

function generateFurnaceTop(ctx, col, row) {
  noiseTile(ctx, col, row, 100, 100, 100, 10);
}

function generateFurnaceFront(ctx, col, row) {
  noiseTile(ctx, col, row, 100, 100, 100, 10);
  ctx.fillStyle = '#333';
  ctx.fillRect(col * TILE_SIZE + 4, row * TILE_SIZE + 6, 8, 8);
  ctx.fillStyle = '#555';
  ctx.fillRect(col * TILE_SIZE + 5, row * TILE_SIZE + 7, 6, 6);
  ctx.fillStyle = '#444';
  ctx.fillRect(col * TILE_SIZE + 7, row * TILE_SIZE + 10, 2, 2);
}

function generateSnow(ctx, col, row) {
  noiseTile(ctx, col, row, 240, 245, 255, 5);
}

function generateSnowBlock(ctx, col, row) {
  noiseTile(ctx, col, row, 240, 245, 255, 5);
  for (let i = 0; i < 10; i++) {
    const px = Math.floor(Math.random() * TILE_SIZE);
    const py = Math.floor(Math.random() * TILE_SIZE);
    drawPixel(ctx, col, row, px, py, 230, 235, 245);
  }
}

function generateBookshelf(ctx, col, row) {
  generatePlanks(ctx, col, row, 160, 120, 70);
  for (let by = 0; by < 2; by++) {
    const y = 1 + by * 8;
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(col * TILE_SIZE, row * TILE_SIZE + y, TILE_SIZE, 6);
    const bookColors = [[140,30,30],[30,80,140],[30,120,30],[140,100,30],[120,30,120]];
    for (let bx = 0; bx < 5; bx++) {
      const bc = bookColors[bx % bookColors.length];
      ctx.fillStyle = `rgb(${bc[0]},${bc[1]},${bc[2]})`;
      ctx.fillRect(col * TILE_SIZE + 1 + bx * 3, row * TILE_SIZE + y + 1, 2, 4);
    }
  }
}

function generateTNT(ctx, col, row) {
  ctx.fillStyle = '#ddd';
  ctx.fillRect(col * TILE_SIZE, row * TILE_SIZE, TILE_SIZE, TILE_SIZE);
  ctx.fillStyle = '#cc3333';
  ctx.fillRect(col * TILE_SIZE, row * TILE_SIZE, TILE_SIZE, 5);
  ctx.fillStyle = '#cc3333';
  ctx.fillRect(col * TILE_SIZE, row * TILE_SIZE + 11, TILE_SIZE, 5);
  ctx.fillStyle = '#fff';
  ctx.fillRect(col * TILE_SIZE + 3, row * TILE_SIZE + 5, 10, 6);
  ctx.fillStyle = '#333';
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 2; j++) {
      drawPixel(ctx, col, row, 4 + i * 3 + j, 6 + j, 50, 50, 50);
    }
  }
}

function generateObsidian(ctx, col, row) {
  noiseTile(ctx, col, row, 20, 10, 30, 10);
  for (let i = 0; i < 15; i++) {
    const px = Math.floor(Math.random() * TILE_SIZE);
    const py = Math.floor(Math.random() * TILE_SIZE);
    drawPixel(ctx, col, row, px, py, 15, 5, 25);
  }
  for (let i = 0; i < 10; i++) {
    const px = Math.floor(Math.random() * TILE_SIZE);
    const py = Math.floor(Math.random() * TILE_SIZE);
    drawPixel(ctx, col, row, px, py, 30, 15, 45);
  }
}

function generateTorch(ctx, col, row) {
  ctx.fillStyle = 'rgba(0,0,0,0)';
  ctx.fillRect(col * TILE_SIZE, row * TILE_SIZE, TILE_SIZE, TILE_SIZE);
  ctx.fillStyle = '#8B7355';
  ctx.fillRect(col * TILE_SIZE + 7, row * TILE_SIZE + 4, 2, 12);
  ctx.fillStyle = '#FF8C00';
  drawPixel(ctx, col, row, 6, 3, 255, 200, 50);
  drawPixel(ctx, col, row, 7, 3, 255, 160, 20);
  drawPixel(ctx, col, row, 8, 3, 255, 200, 50);
  drawPixel(ctx, col, row, 7, 2, 255, 240, 100);
  drawPixel(ctx, col, row, 7, 1, 255, 255, 200);
}

function generateCactus(ctx, col, row) {
  noiseTile(ctx, col, row, 50, 140, 50, 15);
  for (let py = 0; py < TILE_SIZE; py++) {
    drawPixel(ctx, col, row, 0, py, 40, 120, 40);
    drawPixel(ctx, col, row, TILE_SIZE - 1, py, 40, 120, 40);
  }
  for (let i = 0; i < 8; i++) {
    const px = 2 + Math.floor(Math.random() * 12);
    const py = Math.floor(Math.random() * TILE_SIZE);
    drawPixel(ctx, col, row, px, py, 35, 110, 35);
  }
}

function generateFlower(ctx, col, row, r, g, b) {
  ctx.fillStyle = 'rgba(0,0,0,0)';
  ctx.clearRect(col * TILE_SIZE, row * TILE_SIZE, TILE_SIZE, TILE_SIZE);
  ctx.fillStyle = '#2a7a2a';
  ctx.fillRect(col * TILE_SIZE + 7, row * TILE_SIZE + 8, 2, 8);
  ctx.fillStyle = `rgb(${r},${g},${b})`;
  drawPixel(ctx, col, row, 7, 5, r, g, b);
  drawPixel(ctx, col, row, 6, 6, r, g, b);
  drawPixel(ctx, col, row, 8, 6, r, g, b);
  drawPixel(ctx, col, row, 7, 7, r, g, b);
  drawPixel(ctx, col, row, 5, 5, r - 30, g - 30, b - 30);
  drawPixel(ctx, col, row, 9, 5, r - 30, g - 30, b - 30);
}

function generateTallGrass(ctx, col, row) {
  ctx.clearRect(col * TILE_SIZE, row * TILE_SIZE, TILE_SIZE, TILE_SIZE);
  for (let i = 0; i < 6; i++) {
    const x = 2 + Math.floor(Math.random() * 12);
    ctx.fillStyle = `rgb(${60 + Math.floor(Math.random() * 40)},${130 + Math.floor(Math.random() * 40)},40)`;
    ctx.fillRect(col * TILE_SIZE + x, row * TILE_SIZE + 4, 1, 12);
  }
}

function generateDeadBush(ctx, col, row) {
  ctx.clearRect(col * TILE_SIZE, row * TILE_SIZE, TILE_SIZE, TILE_SIZE);
  ctx.fillStyle = '#8B6914';
  ctx.fillRect(col * TILE_SIZE + 7, row * TILE_SIZE + 8, 2, 8);
  ctx.fillStyle = '#A07828';
  ctx.fillRect(col * TILE_SIZE + 5, row * TILE_SIZE + 4, 1, 6);
  ctx.fillRect(col * TILE_SIZE + 10, row * TILE_SIZE + 5, 1, 5);
  ctx.fillRect(col * TILE_SIZE + 9, row * TILE_SIZE + 3, 1, 4);
}

function generateSandstoneTextures(ctx) {
  noiseTile(ctx, 0, 24, 220, 210, 160, 10);
  noiseTile(ctx, 1, 24, 210, 200, 150, 10);
  for (let px = 0; px < TILE_SIZE; px++) {
    drawPixel(ctx, 1, 24, px, 0, 200, 190, 140);
  }
  noiseTile(ctx, 2, 24, 200, 190, 140, 8);
}

function generateCoalBlock(ctx, col, row) {
  noiseTile(ctx, col, row, 30, 30, 30, 15);
}

function generateIronBlock(ctx, col, row) {
  noiseTile(ctx, col, row, 200, 200, 200, 10);
}

function generateGoldBlock(ctx, col, row) {
  noiseTile(ctx, col, row, 240, 210, 50, 15);
}

function generateDiamondBlock(ctx, col, row) {
  noiseTile(ctx, col, row, 80, 220, 230, 15);
}

function generateMelon(ctx, col, row) {
  noiseTile(ctx, col, row, 80, 140, 30, 10);
}

function generateMelonSide(ctx, col, row) {
  noiseTile(ctx, col, row, 130, 170, 50, 10);
  for (let py = 0; py < TILE_SIZE; py += 4) {
    for (let px = 0; px < TILE_SIZE; px++) {
      drawPixel(ctx, col, row, px, py, 100, 140, 35);
    }
  }
}

function generatePumpkin(ctx, col, row) {
  noiseTile(ctx, col, row, 200, 130, 30, 15);
  for (let py = 0; py < TILE_SIZE; py++) {
    if (py % 4 < 1) {
      for (let px = 0; px < TILE_SIZE; px++) {
        drawPixel(ctx, col, row, px, py, 180, 110, 25);
      }
    }
  }
}

function generateClay(ctx, col, row) {
  noiseTile(ctx, col, row, 160, 155, 170, 10);
}

function generateIce(ctx, col, row) {
  noiseTile(ctx, col, row, 150, 190, 240, 15);
  for (let i = 0; i < 10; i++) {
    const px = Math.floor(Math.random() * TILE_SIZE);
    const py = Math.floor(Math.random() * TILE_SIZE);
    drawPixel(ctx, col, row, px, py, 170, 210, 255);
  }
}

function generateMushroom(ctx, col, row, capR, capG, capB) {
  ctx.clearRect(col * TILE_SIZE, row * TILE_SIZE, TILE_SIZE, TILE_SIZE);
  ctx.fillStyle = '#ddd';
  ctx.fillRect(col * TILE_SIZE + 7, row * TILE_SIZE + 9, 2, 7);
  ctx.fillStyle = `rgb(${capR},${capG},${capB})`;
  for (let py = 3; py < 9; py++) {
    for (let px = 4; px < 12; px++) {
      const dist = Math.sqrt((px - 8) * (px - 8) + (py - 7) * (py - 7));
      if (dist < 5) {
        drawPixel(ctx, col, row, px, py, capR, capG, capB);
      }
    }
  }
  if (capR > 200) {
    drawPixel(ctx, col, row, 6, 5, 255, 255, 255);
    drawPixel(ctx, col, row, 9, 4, 255, 255, 255);
  }
}

function generateSugarCane(ctx, col, row) {
  ctx.clearRect(col * TILE_SIZE, row * TILE_SIZE, TILE_SIZE, TILE_SIZE);
  ctx.fillStyle = '#6a9a30';
  ctx.fillRect(col * TILE_SIZE + 7, row * TILE_SIZE + 2, 2, 14);
  ctx.fillStyle = '#5a8a20';
  for (let py = 2; py < 16; py += 3) {
    drawPixel(ctx, col, row, 6, py, 90, 150, 50);
    drawPixel(ctx, col, row, 9, py, 90, 150, 50);
  }
}

// Tile layout: row * TILES_PER_ROW + col
const TILES = {};

export function buildTextureAtlas() {
  const atlasSize = TILE_SIZE * TILES_PER_ROW;
  const canvas = createCanvas(atlasSize, atlasSize);
  const ctx = canvas.getContext('2d');

  let tileIndex = 0;
  function nextTile() {
    const col = tileIndex % TILES_PER_ROW;
    const row = Math.floor(tileIndex / TILES_PER_ROW);
    tileIndex++;
    return { col, row };
  }

  function reg(name) {
    const { col, row } = nextTile();
    TILES[name] = { col, row, index: row * TILES_PER_ROW + col };
  }

  // Row 0
  reg('grass_top'); generateGrassTop(ctx, TILES['grass_top'].col, TILES['grass_top'].row);
  reg('grass_side'); generateGrassSide(ctx, TILES['grass_side'].col, TILES['grass_side'].row);
  reg('dirt'); generateDirt(ctx, TILES['dirt'].col, TILES['dirt'].row);
  reg('stone'); generateStone(ctx, TILES['stone'].col, TILES['stone'].row);
  reg('sand'); generateSand(ctx, TILES['sand'].col, TILES['sand'].row);
  reg('gravel'); generateGravel(ctx, TILES['gravel'].col, TILES['gravel'].row);
  reg('water'); generateWater(ctx, TILES['water'].col, TILES['water'].row);
  reg('log_top'); generateLogTop(ctx, TILES['log_top'].col, TILES['log_top'].row, 160, 130, 70);
  reg('log_side'); generateLogSide(ctx, TILES['log_side'].col, TILES['log_side'].row, 100, 80, 45);
  reg('leaves'); generateLeaves(ctx, TILES['leaves'].col, TILES['leaves'].row, 50, 120, 30);
  reg('planks'); generatePlanks(ctx, TILES['planks'].col, TILES['planks'].row, 180, 140, 90);
  reg('cobblestone'); generateCobblestone(ctx, TILES['cobblestone'].col, TILES['cobblestone'].row);
  reg('bedrock'); generateBedrock(ctx, TILES['bedrock'].col, TILES['bedrock'].row);
  reg('coal_ore'); generateOre(ctx, TILES['coal_ore'].col, TILES['coal_ore'].row, 40, 40, 40);
  reg('iron_ore'); generateOre(ctx, TILES['iron_ore'].col, TILES['iron_ore'].row, 200, 180, 160);

  // Row 1
  reg('gold_ore'); generateOre(ctx, TILES['gold_ore'].col, TILES['gold_ore'].row, 240, 210, 50);
  reg('diamond_ore'); generateOre(ctx, TILES['diamond_ore'].col, TILES['diamond_ore'].row, 80, 220, 230);
  reg('glass'); generateGlass(ctx, TILES['glass'].col, TILES['glass'].row);
  reg('brick'); generateBrick(ctx, TILES['brick'].col, TILES['brick'].row);
  reg('stone_bricks'); generateStoneBricks(ctx, TILES['stone_bricks'].col, TILES['stone_bricks'].row);
  reg('crafting_top'); generateCraftingTable(ctx, TILES['crafting_top'].col, TILES['crafting_top'].row);
  reg('crafting_side'); generateCraftingSide(ctx, TILES['crafting_side'].col, TILES['crafting_side'].row);
  reg('furnace_top'); generateFurnaceTop(ctx, TILES['furnace_top'].col, TILES['furnace_top'].row);
  reg('furnace_front'); generateFurnaceFront(ctx, TILES['furnace_front'].col, TILES['furnace_front'].row);
  reg('chest'); generatePlanks(ctx, TILES['chest'].col, TILES['chest'].row, 150, 110, 60);
  reg('birch_log_top'); generateLogTop(ctx, TILES['birch_log_top'].col, TILES['birch_log_top'].row, 180, 170, 150);
  reg('birch_log_side'); generateLogSide(ctx, TILES['birch_log_side'].col, TILES['birch_log_side'].row, 200, 190, 175);
  reg('birch_leaves'); generateLeaves(ctx, TILES['birch_leaves'].col, TILES['birch_leaves'].row, 60, 140, 40);
  reg('birch_planks'); generatePlanks(ctx, TILES['birch_planks'].col, TILES['birch_planks'].row, 200, 180, 150);
  reg('sandstone_top');
  noiseTile(ctx, TILES['sandstone_top'].col, TILES['sandstone_top'].row, 220, 210, 160, 10);
  reg('sandstone_side');
  noiseTile(ctx, TILES['sandstone_side'].col, TILES['sandstone_side'].row, 210, 200, 150, 10);
  for (let px = 0; px < TILE_SIZE; px++) {
    drawPixel(ctx, TILES['sandstone_side'].col, TILES['sandstone_side'].row, px, 0, 200, 190, 140);
  }

  // Row 2
  reg('sandstone_bottom');
  noiseTile(ctx, TILES['sandstone_bottom'].col, TILES['sandstone_bottom'].row, 200, 190, 140, 8);
  reg('snow'); generateSnow(ctx, TILES['snow'].col, TILES['snow'].row);
  reg('tall_grass'); generateTallGrass(ctx, TILES['tall_grass'].col, TILES['tall_grass'].row);
  reg('red_flower'); generateFlower(ctx, TILES['red_flower'].col, TILES['red_flower'].row, 220, 40, 40);
  reg('yellow_flower'); generateFlower(ctx, TILES['yellow_flower'].col, TILES['yellow_flower'].row, 240, 220, 40);
  reg('dead_bush'); generateDeadBush(ctx, TILES['dead_bush'].col, TILES['dead_bush'].row);
  reg('cactus_side'); generateCactus(ctx, TILES['cactus_side'].col, TILES['cactus_side'].row);
  reg('redstone_ore'); generateOre(ctx, TILES['redstone_ore'].col, TILES['redstone_ore'].row, 200, 30, 30);
  reg('lapis_ore'); generateOre(ctx, TILES['lapis_ore'].col, TILES['lapis_ore'].row, 40, 60, 180);
  reg('emerald_ore'); generateOre(ctx, TILES['emerald_ore'].col, TILES['emerald_ore'].row, 40, 200, 100);
  reg('bookshelf'); generateBookshelf(ctx, TILES['bookshelf'].col, TILES['bookshelf'].row);
  reg('tnt'); generateTNT(ctx, TILES['tnt'].col, TILES['tnt'].row);
  reg('obsidian'); generateObsidian(ctx, TILES['obsidian'].col, TILES['obsidian'].row);
  reg('torch'); generateTorch(ctx, TILES['torch'].col, TILES['torch'].row);
  reg('lava'); generateLava(ctx, TILES['lava'].col, TILES['lava'].row);
  reg('ice'); generateIce(ctx, TILES['ice'].col, TILES['ice'].row);

  // Row 3
  reg('clay'); generateClay(ctx, TILES['clay'].col, TILES['clay'].row);
  reg('snow_block'); generateSnowBlock(ctx, TILES['snow_block'].col, TILES['snow_block'].row);
  reg('mushroom_red'); generateMushroom(ctx, TILES['mushroom_red'].col, TILES['mushroom_red'].row, 200, 40, 40);
  reg('mushroom_brown'); generateMushroom(ctx, TILES['mushroom_brown'].col, TILES['mushroom_brown'].row, 160, 120, 80);
  reg('melon_top'); generateMelon(ctx, TILES['melon_top'].col, TILES['melon_top'].row);
  reg('melon_side'); generateMelonSide(ctx, TILES['melon_side'].col, TILES['melon_side'].row);
  reg('pumpkin_top'); generatePumpkin(ctx, TILES['pumpkin_top'].col, TILES['pumpkin_top'].row);
  reg('pumpkin_side');
  noiseTile(ctx, TILES['pumpkin_side'].col, TILES['pumpkin_side'].row, 200, 130, 30, 15);
  for (let py = 0; py < TILE_SIZE; py++) {
    if (py % 4 < 1) {
      for (let px = 0; px < TILE_SIZE; px++) {
        drawPixel(ctx, TILES['pumpkin_side'].col, TILES['pumpkin_side'].row, px, py, 180, 110, 25);
      }
    }
  }
  reg('sugar_cane'); generateSugarCane(ctx, TILES['sugar_cane'].col, TILES['sugar_cane'].row);
  reg('coal_block'); generateCoalBlock(ctx, TILES['coal_block'].col, TILES['coal_block'].row);
  reg('iron_block'); generateIronBlock(ctx, TILES['iron_block'].col, TILES['iron_block'].row);
  reg('gold_block'); generateGoldBlock(ctx, TILES['gold_block'].col, TILES['gold_block'].row);
  reg('diamond_block'); generateDiamondBlock(ctx, TILES['diamond_block'].col, TILES['diamond_block'].row);

  reg('netherrack');
  noiseTile(ctx, TILES['netherrack'].col, TILES['netherrack'].row, 100, 40, 40, 25);
  for (let i = 0; i < 40; i++) {
    const px = Math.floor(Math.random() * TILE_SIZE);
    const py = Math.floor(Math.random() * TILE_SIZE);
    drawPixel(ctx, TILES['netherrack'].col, TILES['netherrack'].row, px, py, 80 + Math.floor(Math.random() * 30), 30, 30);
  }
  for (let i = 0; i < 10; i++) {
    const px = Math.floor(Math.random() * TILE_SIZE);
    const py = Math.floor(Math.random() * TILE_SIZE);
    drawPixel(ctx, TILES['netherrack'].col, TILES['netherrack'].row, px, py, 120, 50, 50);
  }

  reg('soul_sand');
  noiseTile(ctx, TILES['soul_sand'].col, TILES['soul_sand'].row, 80, 60, 40, 15);
  for (let i = 0; i < 25; i++) {
    const px = Math.floor(Math.random() * TILE_SIZE);
    const py = Math.floor(Math.random() * TILE_SIZE);
    drawPixel(ctx, TILES['soul_sand'].col, TILES['soul_sand'].row, px, py, 70, 55, 35);
  }
  for (let py = 0; py < TILE_SIZE; py++) {
    for (let px = 0; px < TILE_SIZE; px++) {
      if (Math.random() < 0.08) {
        drawPixel(ctx, TILES['soul_sand'].col, TILES['soul_sand'].row, px, py, 90, 70, 50);
      }
    }
  }

  reg('glowstone');
  noiseTile(ctx, TILES['glowstone'].col, TILES['glowstone'].row, 200, 170, 80, 20);
  for (let i = 0; i < 30; i++) {
    const px = Math.floor(Math.random() * TILE_SIZE);
    const py = Math.floor(Math.random() * TILE_SIZE);
    drawPixel(ctx, TILES['glowstone'].col, TILES['glowstone'].row, px, py, 240, 200, 100);
  }
  for (let i = 0; i < 15; i++) {
    const px = Math.floor(Math.random() * TILE_SIZE);
    const py = Math.floor(Math.random() * TILE_SIZE);
    drawPixel(ctx, TILES['glowstone'].col, TILES['glowstone'].row, px, py, 255, 230, 140);
  }

  reg('nether_brick');
  noiseTile(ctx, TILES['nether_brick'].col, TILES['nether_brick'].row, 50, 20, 25, 10);
  for (let by = 0; by < 4; by++) {
    const offset = by % 2 === 0 ? 0 : 4;
    for (let bx = 0; bx < 2; bx++) {
      const px = offset + bx * 8;
      const py = by * 4;
      noise(ctx, TILES['nether_brick'].col * TILE_SIZE + px, TILES['nether_brick'].row * TILE_SIZE + py, 7, 3, 60, 25, 30, 10);
      ctx.fillStyle = '#331518';
      ctx.fillRect(TILES['nether_brick'].col * TILE_SIZE + px, TILES['nether_brick'].row * TILE_SIZE + py + 3, 7, 1);
    }
  }

  reg('nether_wart');
  noiseTile(ctx, TILES['nether_wart'].col, TILES['nether_wart'].row, 120, 30, 30, 15);
  for (let i = 0; i < 20; i++) {
    const px = 3 + Math.floor(Math.random() * 10);
    const py = 3 + Math.floor(Math.random() * 10);
    drawPixel(ctx, TILES['nether_wart'].col, TILES['nether_wart'].row, px, py, 150, 40, 40);
    drawPixel(ctx, TILES['nether_wart'].col, TILES['nether_wart'].row, px + 1, py, 130, 35, 35);
  }

  reg('quartz_block');
  noiseTile(ctx, TILES['quartz_block'].col, TILES['quartz_block'].row, 230, 225, 220, 8);
  for (let i = 0; i < 10; i++) {
    const px = Math.floor(Math.random() * TILE_SIZE);
    const py = Math.floor(Math.random() * TILE_SIZE);
    drawPixel(ctx, TILES['quartz_block'].col, TILES['quartz_block'].row, px, py, 240, 235, 230);
  }

  reg('magma');
  noiseTile(ctx, TILES['magma'].col, TILES['magma'].row, 80, 30, 10, 20);
  for (let py = 0; py < TILE_SIZE; py++) {
    for (let px = 0; px < TILE_SIZE; px++) {
      if (Math.random() < 0.2) {
        drawPixel(ctx, TILES['magma'].col, TILES['magma'].row, px, py, 200 + Math.floor(Math.random() * 55), 80 + Math.floor(Math.random() * 40), 10);
      }
    }
  }
  for (let i = 0; i < 8; i++) {
    const px = Math.floor(Math.random() * TILE_SIZE);
    const py = Math.floor(Math.random() * TILE_SIZE);
    drawPixel(ctx, TILES['magma'].col, TILES['magma'].row, px, py, 255, 180, 40);
  }

  reg('blackstone');
  noiseTile(ctx, TILES['blackstone'].col, TILES['blackstone'].row, 30, 25, 35, 15);
  for (let i = 0; i < 20; i++) {
    const px = Math.floor(Math.random() * TILE_SIZE);
    const py = Math.floor(Math.random() * TILE_SIZE);
    drawPixel(ctx, TILES['blackstone'].col, TILES['blackstone'].row, px, py, 40, 35, 45);
  }
  for (let i = 0; i < 10; i++) {
    const px = Math.floor(Math.random() * TILE_SIZE);
    const py = Math.floor(Math.random() * TILE_SIZE);
    drawPixel(ctx, TILES['blackstone'].col, TILES['blackstone'].row, px, py, 25, 20, 30);
  }

  reg('portal');
  ctx.clearRect(TILES['portal'].col * TILE_SIZE, TILES['portal'].row * TILE_SIZE, TILE_SIZE, TILE_SIZE);
  for (let py = 0; py < TILE_SIZE; py++) {
    for (let px = 0; px < TILE_SIZE; px++) {
      const wave = Math.sin(px * 1.2 + py * 0.8) * 0.5 + 0.5;
      const r = Math.floor(80 + wave * 100);
      const g = Math.floor(20 + wave * 40);
      const b = Math.floor(150 + wave * 105);
      drawPixel(ctx, TILES['portal'].col, TILES['portal'].row, px, py, r, g, b);
    }
  }

  reg('portal_stone');
  noiseTile(ctx, TILES['portal_stone'].col, TILES['portal_stone'].row, 45, 20, 80, 20);
  for (let py = 0; py < TILE_SIZE; py++) {
    for (let px = 0; px < TILE_SIZE; px++) {
      const wave = Math.sin(px * 0.9 + py * 1.3) * 0.5 + 0.5;
      if (wave > 0.6) {
        drawPixel(ctx, TILES['portal_stone'].col, TILES['portal_stone'].row, px, py,
          70 + Math.floor(wave * 30), 30 + Math.floor(wave * 20), 120 + Math.floor(wave * 40));
      }
    }
  }
  for (let i = 0; i < 20; i++) {
    const px = Math.floor(Math.random() * TILE_SIZE);
    const py = Math.floor(Math.random() * TILE_SIZE);
    drawPixel(ctx, TILES['portal_stone'].col, TILES['portal_stone'].row, px, py, 35, 15, 70);
  }
  for (let i = 0; i < 12; i++) {
    const px = Math.floor(Math.random() * TILE_SIZE);
    const py = Math.floor(Math.random() * TILE_SIZE);
    drawPixel(ctx, TILES['portal_stone'].col, TILES['portal_stone'].row, px, py, 80, 40, 140);
  }

  reg('diamond_portal');
  ctx.clearRect(TILES['diamond_portal'].col * TILE_SIZE, TILES['diamond_portal'].row * TILE_SIZE, TILE_SIZE, TILE_SIZE);
  for (let py = 0; py < TILE_SIZE; py++) {
    for (let px = 0; px < TILE_SIZE; px++) {
      const wave = Math.sin(px * 0.9 + py * 1.4) * 0.5 + 0.5;
      const wave2 = Math.sin(px * 1.6 - py * 0.7) * 0.5 + 0.5;
      const blend = (wave + wave2) * 0.5;
      const r = Math.floor(20 + blend * 40);
      const g = Math.floor(180 + blend * 75);
      const b = Math.floor(220 + blend * 35);
      drawPixel(ctx, TILES['diamond_portal'].col, TILES['diamond_portal'].row, px, py, r, g, b);
    }
  }

  reg('iron_grass_top');
  noiseTile(ctx, TILES['iron_grass_top'].col, TILES['iron_grass_top'].row, 180, 180, 185, 12);
  for (let i = 0; i < 30; i++) {
    const px = Math.floor(Math.random() * TILE_SIZE);
    const py = Math.floor(Math.random() * TILE_SIZE);
    drawPixel(ctx, TILES['iron_grass_top'].col, TILES['iron_grass_top'].row, px, py, 170, 170, 175);
  }
  for (let i = 0; i < 15; i++) {
    const px = Math.floor(Math.random() * TILE_SIZE);
    const py = Math.floor(Math.random() * TILE_SIZE);
    drawPixel(ctx, TILES['iron_grass_top'].col, TILES['iron_grass_top'].row, px, py, 195, 195, 200);
  }

  reg('iron_grass_side');
  noiseTile(ctx, TILES['iron_grass_side'].col, TILES['iron_grass_side'].row, 180, 180, 185, 10);
  for (let px = 0; px < TILE_SIZE; px++) {
    const h = 2 + Math.floor(Math.random() * 3);
    for (let py = 0; py < h; py++) {
      drawPixel(ctx, TILES['iron_grass_side'].col, TILES['iron_grass_side'].row, px, py, 190, 190, 195);
    }
  }
  for (let i = 0; i < 20; i++) {
    const px = Math.floor(Math.random() * TILE_SIZE);
    const py = 5 + Math.floor(Math.random() * 11);
    drawPixel(ctx, TILES['iron_grass_side'].col, TILES['iron_grass_side'].row, px, py, 170, 170, 175);
  }

  reg('iron_log_top');
  generateLogTop(ctx, TILES['iron_log_top'].col, TILES['iron_log_top'].row, 190, 190, 195);

  reg('iron_log_side');
  generateLogSide(ctx, TILES['iron_log_side'].col, TILES['iron_log_side'].row, 170, 170, 175);

  reg('iron_leaves');
  fillTile(ctx, TILES['iron_leaves'].col, TILES['iron_leaves'].row, 'rgb(180,185,190)');
  for (let py = 0; py < TILE_SIZE; py++) {
    for (let px = 0; px < TILE_SIZE; px++) {
      if (Math.random() < 0.3) {
        drawPixel(ctx, TILES['iron_leaves'].col, TILES['iron_leaves'].row, px, py, 165, 170, 175);
      } else if (Math.random() < 0.15) {
        drawPixel(ctx, TILES['iron_leaves'].col, TILES['iron_leaves'].row, px, py, 200, 205, 210);
      }
    }
  }

  reg('iron_portal');
  ctx.clearRect(TILES['iron_portal'].col * TILE_SIZE, TILES['iron_portal'].row * TILE_SIZE, TILE_SIZE, TILE_SIZE);
  for (let py = 0; py < TILE_SIZE; py++) {
    for (let px = 0; px < TILE_SIZE; px++) {
      const wave = Math.sin(px * 1.1 + py * 0.9) * 0.5 + 0.5;
      const wave2 = Math.sin(px * 0.7 - py * 1.3) * 0.5 + 0.5;
      const blend = (wave + wave2) * 0.5;
      const r = Math.floor(180 + blend * 50);
      const g = Math.floor(185 + blend * 45);
      const b = Math.floor(195 + blend * 40);
      drawPixel(ctx, TILES['iron_portal'].col, TILES['iron_portal'].row, px, py, r, g, b);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.colorSpace = THREE.SRGBColorSpace;

  return { texture, tiles: TILES, canvas };
}

export function getTileUV(tileName) {
  const tile = TILES[tileName];
  if (!tile) return { u: 0, v: 0, size: 1 / TILES_PER_ROW };
  const tileSize = 1 / TILES_PER_ROW;
  return {
    u: tile.col * tileSize,
    v: 1 - (tile.row + 1) * tileSize,
    size: tileSize,
  };
}

export { TILES };
