import { BLOCK, TRANSPARENT_BLOCKS, LIQUID_BLOCKS, BLOCK_HARDNESS } from '../utils/constants.js';

const blockDefs = {
  [BLOCK.AIR]:            { name: 'Air',            transparent: true,  liquid: false, solid: false, hardness: 0 },
  [BLOCK.GRASS]:          { name: 'Grass Block',    transparent: false, liquid: false, solid: true,  hardness: 0.6, top: 'grass_top', side: 'grass_side', bottom: 'dirt' },
  [BLOCK.DIRT]:           { name: 'Dirt',            transparent: false, liquid: false, solid: true,  hardness: 0.5, all: 'dirt' },
  [BLOCK.STONE]:          { name: 'Stone',           transparent: false, liquid: false, solid: true,  hardness: 1.5, all: 'stone' },
  [BLOCK.SAND]:           { name: 'Sand',            transparent: false, liquid: false, solid: true,  hardness: 0.5, all: 'sand' },
  [BLOCK.GRAVEL]:         { name: 'Gravel',          transparent: false, liquid: false, solid: true,  hardness: 0.6, all: 'gravel' },
  [BLOCK.WATER]:          { name: 'Water',           transparent: true,  liquid: true,  solid: false, hardness: -1, all: 'water' },
  [BLOCK.OAK_LOG]:        { name: 'Oak Log',         transparent: false, liquid: false, solid: true,  hardness: 2.0, top: 'log_top', side: 'log_side', bottom: 'log_top' },
  [BLOCK.OAK_LEAVES]:     { name: 'Oak Leaves',      transparent: true,  liquid: false, solid: true,  hardness: 0.2, all: 'leaves' },
  [BLOCK.OAK_PLANKS]:     { name: 'Oak Planks',      transparent: false, liquid: false, solid: true,  hardness: 2.0, all: 'planks' },
  [BLOCK.COBBLESTONE]:    { name: 'Cobblestone',     transparent: false, liquid: false, solid: true,  hardness: 2.0, all: 'cobblestone' },
  [BLOCK.BEDROCK]:        { name: 'Bedrock',         transparent: false, liquid: false, solid: true,  hardness: -1, all: 'bedrock' },
  [BLOCK.IRON_ORE]:       { name: 'Iron Ore',        transparent: false, liquid: false, solid: true,  hardness: 3.0, all: 'iron_ore' },
  [BLOCK.COAL_ORE]:       { name: 'Coal Ore',        transparent: false, liquid: false, solid: true,  hardness: 3.0, all: 'coal_ore' },
  [BLOCK.GOLD_ORE]:       { name: 'Gold Ore',        transparent: false, liquid: false, solid: true,  hardness: 3.0, all: 'gold_ore' },
  [BLOCK.DIAMOND_ORE]:    { name: 'Diamond Ore',     transparent: false, liquid: false, solid: true,  hardness: 3.0, all: 'diamond_ore' },
  [BLOCK.SNOW]:           { name: 'Snow Layer',      transparent: true,  liquid: false, solid: false, hardness: 0.2, all: 'snow' },
  [BLOCK.GLASS]:          { name: 'Glass',           transparent: true,  liquid: false, solid: true,  hardness: 0.3, all: 'glass' },
  [BLOCK.BRICK]:          { name: 'Brick',           transparent: false, liquid: false, solid: true,  hardness: 2.0, all: 'brick' },
  [BLOCK.STONE_BRICKS]:   { name: 'Stone Bricks',    transparent: false, liquid: false, solid: true,  hardness: 2.0, all: 'stone_bricks' },
  [BLOCK.CRAFTING_TABLE]: { name: 'Crafting Table',  transparent: false, liquid: false, solid: true,  hardness: 2.5, top: 'crafting_top', side: 'crafting_side', bottom: 'planks' },
  [BLOCK.FURNACE]:        { name: 'Furnace',         transparent: false, liquid: false, solid: true,  hardness: 3.5, top: 'furnace_top', side: 'furnace_front', bottom: 'cobblestone' },
  [BLOCK.CHEST]:          { name: 'Chest',           transparent: false, liquid: false, solid: true,  hardness: 2.5, all: 'chest' },
  [BLOCK.BIRCH_LOG]:      { name: 'Birch Log',       transparent: false, liquid: false, solid: true,  hardness: 2.0, top: 'birch_log_top', side: 'birch_log_side', bottom: 'birch_log_top' },
  [BLOCK.BIRCH_LEAVES]:   { name: 'Birch Leaves',    transparent: true,  liquid: false, solid: true,  hardness: 0.2, all: 'birch_leaves' },
  [BLOCK.BIRCH_PLANKS]:   { name: 'Birch Planks',    transparent: false, liquid: false, solid: true,  hardness: 2.0, all: 'birch_planks' },
  [BLOCK.SANDSTONE]:      { name: 'Sandstone',       transparent: false, liquid: false, solid: true,  hardness: 0.8, top: 'sandstone_top', side: 'sandstone_side', bottom: 'sandstone_bottom' },
  [BLOCK.TALL_GRASS]:     { name: 'Tall Grass',      transparent: true,  liquid: false, solid: false, hardness: 0, all: 'tall_grass' },
  [BLOCK.RED_FLOWER]:     { name: 'Poppy',           transparent: true,  liquid: false, solid: false, hardness: 0, all: 'red_flower' },
  [BLOCK.YELLOW_FLOWER]:  { name: 'Dandelion',       transparent: true,  liquid: false, solid: false, hardness: 0, all: 'yellow_flower' },
  [BLOCK.DEAD_BUSH]:      { name: 'Dead Bush',       transparent: true,  liquid: false, solid: false, hardness: 0, all: 'dead_bush' },
  [BLOCK.CACTUS]:         { name: 'Cactus',          transparent: false, liquid: false, solid: true,  hardness: 0.4, all: 'cactus_side' },
  [BLOCK.REDSTONE_ORE]:   { name: 'Redstone Ore',    transparent: false, liquid: false, solid: true,  hardness: 3.0, all: 'redstone_ore' },
  [BLOCK.LAPIS_ORE]:      { name: 'Lapis Ore',       transparent: false, liquid: false, solid: true,  hardness: 3.0, all: 'lapis_ore' },
  [BLOCK.EMERALD_ORE]:    { name: 'Emerald Ore',     transparent: false, liquid: false, solid: true,  hardness: 3.0, all: 'emerald_ore' },
  [BLOCK.BOOKSHELF]:      { name: 'Bookshelf',       transparent: false, liquid: false, solid: true,  hardness: 2.0, top: 'planks', side: 'bookshelf', bottom: 'planks' },
  [BLOCK.TNT]:            { name: 'TNT',             transparent: false, liquid: false, solid: true,  hardness: 0, all: 'tnt' },
  [BLOCK.OBSIDIAN]:       { name: 'Obsidian',        transparent: false, liquid: false, solid: true,  hardness: 50, all: 'obsidian' },
  [BLOCK.TORCH]:          { name: 'Torch',           transparent: true,  liquid: false, solid: false, hardness: 0, all: 'torch' },
  [BLOCK.LAVA]:           { name: 'Lava',            transparent: true,  liquid: true,  solid: false, hardness: -1, all: 'lava' },
  [BLOCK.ICE]:            { name: 'Ice',             transparent: true,  liquid: false, solid: true,  hardness: 0.5, all: 'ice' },
  [BLOCK.CLAY]:           { name: 'Clay',            transparent: false, liquid: false, solid: true,  hardness: 0.6, all: 'clay' },
  [BLOCK.SNOW_BLOCK]:     { name: 'Snow Block',      transparent: false, liquid: false, solid: true,  hardness: 0.2, all: 'snow_block' },
  [BLOCK.MUSHROOM_RED]:   { name: 'Red Mushroom',    transparent: true,  liquid: false, solid: false, hardness: 0, all: 'mushroom_red' },
  [BLOCK.MUSHROOM_BROWN]: { name: 'Brown Mushroom',  transparent: true,  liquid: false, solid: false, hardness: 0, all: 'mushroom_brown' },
  [BLOCK.MELON]:          { name: 'Melon',           transparent: false, liquid: false, solid: true,  hardness: 1.0, top: 'melon_top', side: 'melon_side', bottom: 'melon_top' },
  [BLOCK.PUMPKIN]:        { name: 'Pumpkin',         transparent: false, liquid: false, solid: true,  hardness: 1.0, top: 'pumpkin_top', side: 'pumpkin_side', bottom: 'pumpkin_top' },
  [BLOCK.SUGAR_CANE]:     { name: 'Sugar Cane',      transparent: true,  liquid: false, solid: false, hardness: 0, all: 'sugar_cane' },
  [BLOCK.COAL_BLOCK]:     { name: 'Coal Block',      transparent: false, liquid: false, solid: true,  hardness: 5.0, all: 'coal_block' },
  [BLOCK.IRON_BLOCK]:     { name: 'Iron Block',      transparent: false, liquid: false, solid: true,  hardness: 5.0, all: 'iron_block' },
  [BLOCK.GOLD_BLOCK]:     { name: 'Gold Block',      transparent: false, liquid: false, solid: true,  hardness: 5.0, all: 'gold_block' },
  [BLOCK.DIAMOND_BLOCK]:  { name: 'Diamond Block',   transparent: false, liquid: false, solid: true,  hardness: 5.0, all: 'diamond_block' },
  [BLOCK.NETHERRACK]:     { name: 'Netherrack',      transparent: false, liquid: false, solid: true,  hardness: 0.4, all: 'netherrack' },
  [BLOCK.SOUL_SAND]:      { name: 'Soul Sand',       transparent: false, liquid: false, solid: true,  hardness: 0.5, all: 'soul_sand' },
  [BLOCK.GLOWSTONE]:      { name: 'Glowstone',       transparent: false, liquid: false, solid: true,  hardness: 0.3, all: 'glowstone' },
  [BLOCK.NETHER_BRICK]:   { name: 'Nether Brick',    transparent: false, liquid: false, solid: true,  hardness: 2.0, all: 'nether_brick' },
  [BLOCK.NETHER_WART]:    { name: 'Nether Wart',     transparent: true,  liquid: false, solid: false, hardness: 0, all: 'nether_wart' },
  [BLOCK.QUARTZ_BLOCK]:   { name: 'Quartz Block',    transparent: false, liquid: false, solid: true,  hardness: 0.8, all: 'quartz_block' },
  [BLOCK.MAGMA]:          { name: 'Magma Block',     transparent: false, liquid: false, solid: true,  hardness: 0.5, all: 'magma' },
  [BLOCK.BLACKSTONE]:     { name: 'Blackstone',      transparent: false, liquid: false, solid: true,  hardness: 2.0, all: 'blackstone' },
  [BLOCK.PORTAL]:         { name: 'Portal',          transparent: true,  liquid: false, solid: false, hardness: -1, all: 'portal' },
  [BLOCK.DIAMOND]:        { name: 'Diamond',         transparent: true,  liquid: false, solid: false, hardness: 0, all: 'diamond' },
  [BLOCK.IRON_INGOT]:     { name: 'Iron Ingot',      transparent: true,  liquid: false, solid: false, hardness: 0, all: 'iron_ingot' },
  [BLOCK.GOLD_INGOT]:     { name: 'Gold Ingot',      transparent: true,  liquid: false, solid: false, hardness: 0, all: 'gold_ingot' },
  [BLOCK.COAL]:           { name: 'Coal',            transparent: true,  liquid: false, solid: false, hardness: 0, all: 'coal' },
  [BLOCK.STICK]:          { name: 'Stick',           transparent: true,  liquid: false, solid: false, hardness: 0, all: 'stick' },
  [BLOCK.IRON_PICKAXE]:   { name: 'Iron Pickaxe',    transparent: true,  liquid: false, solid: false, hardness: 0, all: 'iron_pickaxe' },
  [BLOCK.IRON_SWORD]:     { name: 'Iron Sword',      transparent: true,  liquid: false, solid: false, hardness: 0, all: 'iron_sword' },
  [BLOCK.IRON_AXE]:       { name: 'Iron Axe',        transparent: true,  liquid: false, solid: false, hardness: 0, all: 'iron_axe' },
  [BLOCK.IRON_SHOVEL]:    { name: 'Iron Shovel',     transparent: true,  liquid: false, solid: false, hardness: 0, all: 'iron_shovel' },
  [BLOCK.STONE_PICKAXE]:  { name: 'Stone Pickaxe',   transparent: true,  liquid: false, solid: false, hardness: 0, all: 'stone_pickaxe' },
  [BLOCK.STONE_SWORD]:    { name: 'Stone Sword',     transparent: true,  liquid: false, solid: false, hardness: 0, all: 'stone_sword' },
  [BLOCK.STONE_AXE]:      { name: 'Stone Axe',       transparent: true,  liquid: false, solid: false, hardness: 0, all: 'stone_axe' },
  [BLOCK.STONE_SHOVEL]:   { name: 'Stone Shovel',    transparent: true,  liquid: false, solid: false, hardness: 0, all: 'stone_shovel' },
  [BLOCK.WOOD_PICKAXE]:   { name: 'Wood Pickaxe',    transparent: true,  liquid: false, solid: false, hardness: 0, all: 'wood_pickaxe' },
  [BLOCK.WOOD_SWORD]:     { name: 'Wood Sword',      transparent: true,  liquid: false, solid: false, hardness: 0, all: 'wood_sword' },
  [BLOCK.WOOD_AXE]:       { name: 'Wood Axe',        transparent: true,  liquid: false, solid: false, hardness: 0, all: 'wood_axe' },
  [BLOCK.WOOD_SHOVEL]:    { name: 'Wood Shovel',     transparent: true,  liquid: false, solid: false, hardness: 0, all: 'wood_shovel' },
  [BLOCK.DIAMOND_PICKAXE]: { name: 'Diamond Pickaxe', transparent: true,  liquid: false, solid: false, hardness: 0, all: 'diamond_pickaxe' },
  [BLOCK.DIAMOND_SWORD]:  { name: 'Diamond Sword',   transparent: true,  liquid: false, solid: false, hardness: 0, all: 'diamond_sword' },
  [BLOCK.DIAMOND_AXE]:    { name: 'Diamond Axe',     transparent: true,  liquid: false, solid: false, hardness: 0, all: 'diamond_axe' },
  [BLOCK.DIAMOND_SHOVEL]: { name: 'Diamond Shovel',  transparent: true,  liquid: false, solid: false, hardness: 0, all: 'diamond_shovel' },
  [BLOCK.BREAD]:          { name: 'Bread',           transparent: true,  liquid: false, solid: false, hardness: 0, all: 'bread' },
  [BLOCK.COOKED_PORK]:    { name: 'Cooked Porkchop', transparent: true,  liquid: false, solid: false, hardness: 0, all: 'cooked_pork' },
  [BLOCK.COOKED_BEEF]:    { name: 'Steak',           transparent: true,  liquid: false, solid: false, hardness: 0, all: 'cooked_beef' },
  [BLOCK.APPLE]:          { name: 'Apple',           transparent: true,  liquid: false, solid: false, hardness: 0, all: 'apple' },
  [BLOCK.ARROW]:          { name: 'Arrow',           transparent: true,  liquid: false, solid: false, hardness: 0, all: 'arrow' },
  [BLOCK.BOW]:            { name: 'Bow',             transparent: true,  liquid: false, solid: false, hardness: 0, all: 'bow' },
  [BLOCK.LAPIS]:          { name: 'Lapis Lazuli',    transparent: true,  liquid: false, solid: false, hardness: 0, all: 'lapis' },
  [BLOCK.REDSTONE]:       { name: 'Redstone Dust',   transparent: true,  liquid: false, solid: false, hardness: 0, all: 'redstone' },
  [BLOCK.EMERALD]:        { name: 'Emerald',         transparent: true,  liquid: false, solid: false, hardness: 0, all: 'emerald' },
  [BLOCK.NETHER_STAR]:    { name: 'Nether Star',     transparent: true,  liquid: false, solid: false, hardness: 0, all: 'nether_star' },
  [BLOCK.BLAZE_ROD]:      { name: 'Blaze Rod',       transparent: true,  liquid: false, solid: false, hardness: 0, all: 'blaze_rod' },
  [BLOCK.ENDER_PEARL]:    { name: 'Ender Pearl',     transparent: true,  liquid: false, solid: false, hardness: 0, all: 'ender_pearl' },
  [BLOCK.WHEAT]:          { name: 'Wheat',           transparent: true,  liquid: false, solid: false, hardness: 0, all: 'wheat' },
  [BLOCK.PORK]:           { name: 'Raw Porkchop',    transparent: true,  liquid: false, solid: false, hardness: 0, all: 'pork' },
  [BLOCK.BEEF]:           { name: 'Raw Beef',        transparent: true,  liquid: false, solid: false, hardness: 0, all: 'beef' },
  [BLOCK.FEATHER]:        { name: 'Feather',         transparent: true,  liquid: false, solid: false, hardness: 0, all: 'feather' },
  [BLOCK.PORTAL_STONE]:   { name: 'Portal Stone',    transparent: false, liquid: false, solid: true,  hardness: 3.0, all: 'portal_stone' },
  [BLOCK.DIAMOND_PORTAL]:  { name: 'Diamond Portal',  transparent: true,  liquid: false, solid: false, hardness: -1, all: 'diamond_portal' },
  [BLOCK.IRON_GRASS]:      { name: 'Iron Grass',      transparent: false, liquid: false, solid: true,  hardness: 0.6, top: 'iron_grass_top', side: 'iron_grass_side', bottom: 'iron_block' },
  [BLOCK.IRON_LOG]:        { name: 'Iron Log',         transparent: false, liquid: false, solid: true,  hardness: 3.0, top: 'iron_log_top', side: 'iron_log_side', bottom: 'iron_log_top' },
  [BLOCK.IRON_LEAVES]:     { name: 'Iron Leaves',      transparent: true,  liquid: false, solid: true,  hardness: 0.5, all: 'iron_leaves' },
  [BLOCK.IRON_PORTAL]:     { name: 'Iron Portal',      transparent: true,  liquid: false, solid: false, hardness: -1, all: 'iron_portal' },
};

export function getBlockDef(blockId) {
  return blockDefs[blockId] || blockDefs[BLOCK.AIR];
}

export function isTransparent(blockId) {
  return TRANSPARENT_BLOCKS.has(blockId);
}

export function isLiquid(blockId) {
  return LIQUID_BLOCKS.has(blockId);
}

export function isSolid(blockId) {
  const def = getBlockDef(blockId);
  return def.solid;
}

export function getBlockHardness(blockId) {
  return BLOCK_HARDNESS[blockId] ?? 1;
}

export function getBlockTexture(blockId, face) {
  const def = getBlockDef(blockId);
  if (face === 'top') return def.top || def.all || 'stone';
  if (face === 'bottom') return def.bottom || def.all || 'stone';
  return def.side || def.all || 'stone';
}
