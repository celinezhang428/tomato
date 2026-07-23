import { BLOCK } from '../utils/constants.js';

export class Inventory {
  constructor() {
    this.hotbar = new Array(9).fill(null);
    this.main = new Array(27).fill(null);
    this.craftingGrid = new Array(4).fill(null);
    this.craftingOutput = null;
    this.selectedSlot = 0;
    this.hotbar[0] = { id: BLOCK.OAK_PLANKS, count: 64 };
    this.hotbar[1] = { id: BLOCK.COBBLESTONE, count: 64 };
    this.hotbar[2] = { id: BLOCK.STONE, count: 64 };
    this.hotbar[3] = { id: BLOCK.OAK_LOG, count: 32 };
    this.hotbar[4] = { id: BLOCK.DIAMOND_BLOCK, count: 32 };
    this.hotbar[5] = { id: BLOCK.IRON_BLOCK, count: 32 };
    this.hotbar[6] = { id: BLOCK.OBSIDIAN, count: 64 };
    this.hotbar[7] = { id: BLOCK.TORCH, count: 64 };
    this.hotbar[8] = { id: BLOCK.GLOWSTONE, count: 32 };

    this.main[0] = { id: BLOCK.GRASS, count: 64 };
    this.main[1] = { id: BLOCK.DIRT, count: 64 };
    this.main[2] = { id: BLOCK.SAND, count: 64 };
    this.main[3] = { id: BLOCK.GRAVEL, count: 64 };
    this.main[4] = { id: BLOCK.CLAY, count: 64 };
    this.main[5] = { id: BLOCK.GLASS, count: 32 };
    this.main[6] = { id: BLOCK.BRICK, count: 32 };
    this.main[7] = { id: BLOCK.STONE_BRICKS, count: 32 };
    this.main[8] = { id: BLOCK.SANDSTONE, count: 32 };
    this.main[9] = { id: BLOCK.OAK_PLANKS, count: 64 };
    this.main[10] = { id: BLOCK.BIRCH_PLANKS, count: 32 };
    this.main[11] = { id: BLOCK.BIRCH_LOG, count: 32 };
    this.main[12] = { id: BLOCK.OAK_LEAVES, count: 32 };
    this.main[13] = { id: BLOCK.BIRCH_LEAVES, count: 32 };
    this.main[14] = { id: BLOCK.CRAFTING_TABLE, count: 16 };
    this.main[15] = { id: BLOCK.FURNACE, count: 16 };
    this.main[16] = { id: BLOCK.CHEST, count: 16 };
    this.main[17] = { id: BLOCK.BOOKSHELF, count: 16 };
    this.main[18] = { id: BLOCK.TNT, count: 16 };
    this.main[19] = { id: BLOCK.COAL_ORE, count: 32 };
    this.main[20] = { id: BLOCK.IRON_ORE, count: 32 };
    this.main[21] = { id: BLOCK.GOLD_ORE, count: 32 };
    this.main[22] = { id: BLOCK.DIAMOND_ORE, count: 16 };
    this.main[23] = { id: BLOCK.LAPIS_ORE, count: 16 };
    this.main[24] = { id: BLOCK.REDSTONE_ORE, count: 16 };
    this.main[25] = { id: BLOCK.EMERALD_ORE, count: 8 };
    this.main[26] = { id: BLOCK.COAL_BLOCK, count: 16 };
    this.main[27] = { id: BLOCK.IRON_BLOCK, count: 8 };
    this.main[28] = { id: BLOCK.GOLD_BLOCK, count: 8 };
    this.main[29] = { id: BLOCK.DIAMOND_BLOCK, count: 4 };
    this.main[30] = { id: BLOCK.NETHERRACK, count: 64 };
    this.main[31] = { id: BLOCK.SOUL_SAND, count: 32 };
    this.main[32] = { id: BLOCK.NETHER_BRICK, count: 32 };
    this.main[33] = { id: BLOCK.QUARTZ_BLOCK, count: 32 };
    this.main[34] = { id: BLOCK.BLACKSTONE, count: 32 };
    this.main[35] = { id: BLOCK.MAGMA, count: 16 };
    this.main[36] = { id: BLOCK.ICE, count: 32 };
    this.main[37] = { id: BLOCK.SNOW_BLOCK, count: 32 };
    this.main[38] = { id: BLOCK.CACTUS, count: 16 };
    this.main[39] = { id: BLOCK.PUMPKIN, count: 16 };
    this.main[40] = { id: BLOCK.MELON, count: 16 };
    this.main[41] = { id: BLOCK.PORTAL_STONE, count: 64 };
    this.main[42] = { id: BLOCK.DIAMOND_PORTAL, count: 64 };
    this.main[43] = { id: BLOCK.IRON_GRASS, count: 64 };
    this.main[44] = { id: BLOCK.IRON_LOG, count: 64 };
    this.main[45] = { id: BLOCK.IRON_LEAVES, count: 64 };
    this.main[46] = { id: BLOCK.IRON_PORTAL, count: 64 };

    this.recipes = this.initRecipes();
  }

  initRecipes() {
    return [
      { pattern: [[BLOCK.OAK_LOG]], result: { id: BLOCK.OAK_PLANKS, count: 4 } },
      { pattern: [[BLOCK.BIRCH_LOG]], result: { id: BLOCK.BIRCH_PLANKS, count: 4 } },
      { pattern: [[BLOCK.OAK_PLANKS],[BLOCK.OAK_PLANKS]], result: { id: BLOCK.OAK_PLANKS, count: 2 } },
      { pattern: [[BLOCK.COBBLESTONE, BLOCK.COBBLESTONE],[BLOCK.COBBLESTONE, BLOCK.COBBLESTONE]], result: { id: BLOCK.STONE_BRICKS, count: 4 } },
      { pattern: [[BLOCK.STONE, BLOCK.STONE],[BLOCK.STONE, BLOCK.STONE]], result: { id: BLOCK.STONE_BRICKS, count: 4 } },
      { pattern: [[BLOCK.SAND, BLOCK.SAND],[BLOCK.SAND, BLOCK.SAND]], result: { id: BLOCK.SANDSTONE, count: 4 } },
      { pattern: [[BLOCK.CLAY, BLOCK.CLAY],[BLOCK.CLAY, BLOCK.CLAY]], result: { id: BLOCK.BRICK, count: 4 } },
      { pattern: [[BLOCK.OAK_PLANKS, BLOCK.OAK_PLANKS, BLOCK.OAK_PLANKS]], result: { id: BLOCK.BOOKSHELF, count: 1 } },
      { pattern: [[BLOCK.COAL_ORE]], result: { id: BLOCK.COAL, count: 1 } },
      { pattern: [[BLOCK.IRON_ORE]], result: { id: BLOCK.IRON_INGOT, count: 1 } },
      { pattern: [[BLOCK.GOLD_ORE]], result: { id: BLOCK.GOLD_INGOT, count: 1 } },
      { pattern: [[BLOCK.DIAMOND_ORE]], result: { id: BLOCK.DIAMOND, count: 1 } },
      { pattern: [[BLOCK.LAPIS_ORE]], result: { id: BLOCK.LAPIS, count: 4 } },
      { pattern: [[BLOCK.REDSTONE_ORE]], result: { id: BLOCK.REDSTONE, count: 4 } },
      { pattern: [[BLOCK.EMERALD_ORE]], result: { id: BLOCK.EMERALD, count: 1 } },
      { pattern: [[BLOCK.OAK_PLANKS],[BLOCK.OAK_PLANKS]], result: { id: BLOCK.STICK, count: 4 } },
      { pattern: [[BLOCK.COBBLESTONE, BLOCK.COBBLESTONE, BLOCK.COBBLESTONE],[null, BLOCK.STICK, null],[null, BLOCK.STICK, null]], result: { id: BLOCK.STONE_PICKAXE, count: 1 } },
      { pattern: [[BLOCK.OAK_PLANKS, BLOCK.OAK_PLANKS, BLOCK.OAK_PLANKS],[null, BLOCK.STICK, null],[null, BLOCK.STICK, null]], result: { id: BLOCK.WOOD_PICKAXE, count: 1 } },
      { pattern: [[BLOCK.IRON_INGOT, BLOCK.IRON_INGOT, BLOCK.IRON_INGOT],[null, BLOCK.STICK, null],[null, BLOCK.STICK, null]], result: { id: BLOCK.IRON_PICKAXE, count: 1 } },
      { pattern: [[BLOCK.DIAMOND, BLOCK.DIAMOND, BLOCK.DIAMOND],[null, BLOCK.STICK, null],[null, BLOCK.STICK, null]], result: { id: BLOCK.DIAMOND_PICKAXE, count: 1 } },
      { pattern: [[BLOCK.COBBLESTONE, null],[BLOCK.COBBLESTONE, BLOCK.STICK]], result: { id: BLOCK.STONE_AXE, count: 1 } },
      { pattern: [[BLOCK.OAK_PLANKS, null],[BLOCK.OAK_PLANKS, BLOCK.STICK]], result: { id: BLOCK.WOOD_AXE, count: 1 } },
      { pattern: [[BLOCK.IRON_INGOT, null],[BLOCK.IRON_INGOT, BLOCK.STICK]], result: { id: BLOCK.IRON_AXE, count: 1 } },
      { pattern: [[BLOCK.DIAMOND, null],[BLOCK.DIAMOND, BLOCK.STICK]], result: { id: BLOCK.DIAMOND_AXE, count: 1 } },
      { pattern: [[BLOCK.COBBLESTONE, null],[null, BLOCK.STICK]], result: { id: BLOCK.STONE_SHOVEL, count: 1 } },
      { pattern: [[BLOCK.OAK_PLANKS, null],[null, BLOCK.STICK]], result: { id: BLOCK.WOOD_SHOVEL, count: 1 } },
      { pattern: [[BLOCK.IRON_INGOT, null],[null, BLOCK.STICK]], result: { id: BLOCK.IRON_SHOVEL, count: 1 } },
      { pattern: [[BLOCK.DIAMOND, null],[null, BLOCK.STICK]], result: { id: BLOCK.DIAMOND_SHOVEL, count: 1 } },
      { pattern: [[BLOCK.COBBLESTONE, null],[BLOCK.COBBLESTONE, BLOCK.STICK],[null, BLOCK.STICK]], result: { id: BLOCK.STONE_SWORD, count: 1 } },
      { pattern: [[BLOCK.OAK_PLANKS, null],[BLOCK.OAK_PLANKS, BLOCK.STICK],[null, BLOCK.STICK]], result: { id: BLOCK.WOOD_SWORD, count: 1 } },
      { pattern: [[BLOCK.IRON_INGOT, null],[BLOCK.IRON_INGOT, BLOCK.STICK],[null, BLOCK.STICK]], result: { id: BLOCK.IRON_SWORD, count: 1 } },
      { pattern: [[BLOCK.DIAMOND, null],[BLOCK.DIAMOND, BLOCK.STICK],[null, BLOCK.STICK]], result: { id: BLOCK.DIAMOND_SWORD, count: 1 } },
      { pattern: [[BLOCK.OAK_PLANKS, BLOCK.COBBLESTONE, BLOCK.OAK_PLANKS],[null, BLOCK.OAK_PLANKS, null]], result: { id: BLOCK.CRAFTING_TABLE, count: 1 } },
      { pattern: [[BLOCK.COBBLESTONE, BLOCK.COBBLESTONE, BLOCK.COBBLESTONE],[BLOCK.COBBLESTONE, null, BLOCK.COBBLESTONE],[BLOCK.COBBLESTONE, BLOCK.COBBLESTONE, BLOCK.COBBLESTONE]], result: { id: BLOCK.FURNACE, count: 1 } },
      { pattern: [[BLOCK.OAK_PLANKS, BLOCK.OAK_PLANKS, BLOCK.OAK_PLANKS],[BLOCK.OAK_PLANKS, null, BLOCK.OAK_PLANKS],[BLOCK.OAK_PLANKS, BLOCK.OAK_PLANKS, BLOCK.OAK_PLANKS]], result: { id: BLOCK.CHEST, count: 1 } },
      { pattern: [[BLOCK.COBBLESTONE, BLOCK.COBBLESTONE, BLOCK.COBBLESTONE],[BLOCK.GLASS, BLOCK.GLASS, BLOCK.GLASS],[BLOCK.COBBLESTONE, BLOCK.COBBLESTONE, BLOCK.COBBLESTONE]], result: { id: BLOCK.TNT, count: 1 } },
      { pattern: [[BLOCK.COAL, BLOCK.COAL, BLOCK.COAL],[BLOCK.COAL, BLOCK.COAL, BLOCK.COAL],[BLOCK.COAL, BLOCK.COAL, BLOCK.COAL]], result: { id: BLOCK.COAL_BLOCK, count: 1 } },
      { pattern: [[BLOCK.IRON_INGOT, BLOCK.IRON_INGOT, BLOCK.IRON_INGOT],[BLOCK.IRON_INGOT, BLOCK.IRON_INGOT, BLOCK.IRON_INGOT],[BLOCK.IRON_INGOT, BLOCK.IRON_INGOT, BLOCK.IRON_INGOT]], result: { id: BLOCK.IRON_BLOCK, count: 1 } },
      { pattern: [[BLOCK.GOLD_INGOT, BLOCK.GOLD_INGOT, BLOCK.GOLD_INGOT],[BLOCK.GOLD_INGOT, BLOCK.GOLD_INGOT, BLOCK.GOLD_INGOT],[BLOCK.GOLD_INGOT, BLOCK.GOLD_INGOT, BLOCK.GOLD_INGOT]], result: { id: BLOCK.GOLD_BLOCK, count: 1 } },
      { pattern: [[BLOCK.DIAMOND, BLOCK.DIAMOND, BLOCK.DIAMOND],[BLOCK.DIAMOND, BLOCK.DIAMOND, BLOCK.DIAMOND],[BLOCK.DIAMOND, BLOCK.DIAMOND, BLOCK.DIAMOND]], result: { id: BLOCK.DIAMOND_BLOCK, count: 1 } },
      { pattern: [[BLOCK.OAK_PLANKS, BLOCK.OAK_PLANKS],[BLOCK.OAK_PLANKS, BLOCK.OAK_PLANKS],[BLOCK.OAK_PLANKS, BLOCK.OAK_PLANKS]], result: { id: BLOCK.OAK_LOG, count: 1 } },
      { pattern: [[BLOCK.WHEAT, BLOCK.WHEAT, BLOCK.WHEAT]], result: { id: BLOCK.BREAD, count: 1 } },
      { pattern: [[BLOCK.PORK, null],[null, BLOCK.STICK]], result: { id: BLOCK.COOKED_PORK, count: 1 } },
      { pattern: [[BLOCK.BEEF, null],[null, BLOCK.STICK]], result: { id: BLOCK.COOKED_BEEF, count: 1 } },
      { pattern: [[BLOCK.ARROW, BLOCK.ARROW, BLOCK.ARROW],[null, BLOCK.STICK, null],[null, BLOCK.STICK, null]], result: { id: BLOCK.BOW, count: 1 } },
      { pattern: [[BLOCK.STICK, null, BLOCK.STICK],[null, BLOCK.FEATHER, null],[BLOCK.STICK, null, BLOCK.STICK]], result: { id: BLOCK.ARROW, count: 4 } },
      { pattern: [[BLOCK.OAK_LEAVES]], result: { id: BLOCK.STICK, count: 1 } },
      { pattern: [[BLOCK.BIRCH_LEAVES]], result: { id: BLOCK.STICK, count: 1 } },
      { pattern: [[BLOCK.OBSIDIAN, BLOCK.NETHERRACK],[BLOCK.NETHERRACK, BLOCK.OBSIDIAN]], result: { id: BLOCK.PORTAL_STONE, count: 1 } },
      { pattern: [[BLOCK.COAL_BLOCK, BLOCK.COAL_BLOCK],[BLOCK.COAL_BLOCK, BLOCK.COAL_BLOCK]], result: { id: BLOCK.OBSIDIAN, count: 1 } },
    ];
  }

  getSelectedItem() {
    return this.hotbar[this.selectedSlot];
  }

  selectSlot(index) {
    if (index >= 0 && index < 9) {
      this.selectedSlot = index;
    }
  }

  addItem(blockId, count = 1) {
    for (let i = 0; i < 9; i++) {
      if (this.hotbar[i] && this.hotbar[i].id === blockId && this.hotbar[i].count < 64) {
        const toAdd = Math.min(count, 64 - this.hotbar[i].count);
        this.hotbar[i].count += toAdd;
        count -= toAdd;
        if (count <= 0) return true;
      }
    }
    for (let i = 0; i < 27; i++) {
      if (this.main[i] && this.main[i].id === blockId && this.main[i].count < 64) {
        const toAdd = Math.min(count, 64 - this.main[i].count);
        this.main[i].count += toAdd;
        count -= toAdd;
        if (count <= 0) return true;
      }
    }
    for (let i = 0; i < 9; i++) {
      if (!this.hotbar[i]) {
        this.hotbar[i] = { id: blockId, count: Math.min(count, 64) };
        count -= 64;
        if (count <= 0) return true;
      }
    }
    for (let i = 0; i < 27; i++) {
      if (!this.main[i]) {
        this.main[i] = { id: blockId, count: Math.min(count, 64) };
        count -= 64;
        if (count <= 0) return true;
      }
    }
    return false;
  }

  removeSelected(count = 1) {
    const item = this.hotbar[this.selectedSlot];
    if (!item) return false;
    item.count -= count;
    if (item.count <= 0) {
      this.hotbar[this.selectedSlot] = null;
    }
    return true;
  }

  checkCrafting() {
    const grid = this.craftingGrid;
    for (const recipe of this.recipes) {
      if (this.matchesRecipe(grid, recipe.pattern)) {
        this.craftingOutput = { ...recipe.result };
        return this.craftingOutput;
      }
    }
    this.craftingOutput = null;
    return null;
  }

  matchesRecipe(grid, pattern) {
    if (pattern.length === 1 && pattern[0].length === 1) {
      return grid[0] && grid[0].id === pattern[0][0] && grid[0].count >= 1;
    }
    if (pattern.length === 1 && pattern[0].length === 2) {
      return grid[0] && grid[1] && grid[0].id === pattern[0][0] && grid[1].id === pattern[0][1];
    }
    if (pattern.length === 2) {
      if (pattern[0].length === 2) {
        return grid[0] && grid[1] && grid[2] && grid[3] &&
          grid[0].id === pattern[0][0] && grid[1].id === pattern[0][1] &&
          grid[2].id === pattern[1][0] && grid[3].id === pattern[1][1];
      }
    }
    if (pattern.length === 1 && pattern[0].length === 3) {
      return grid[0] && grid[1] && grid[2] &&
        grid[0].id === pattern[0][0] && grid[1].id === pattern[0][1] && grid[2].id === pattern[0][2];
    }
    return false;
  }

  craft() {
    if (!this.craftingOutput) return null;
    const result = { ...this.craftingOutput };

    for (let i = 0; i < this.craftingGrid.length; i++) {
      if (this.craftingGrid[i]) {
        this.craftingGrid[i].count -= 1;
        if (this.craftingGrid[i].count <= 0) {
          this.craftingGrid[i] = null;
        }
      }
    }

    this.craftingOutput = null;
    this.addItem(result.id, result.count);
    return result;
  }
}
