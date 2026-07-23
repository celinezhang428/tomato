import { BLOCK_NAMES, BLOCK } from '../utils/constants.js';
import { drawBlockIcon } from './block-icons.js';

export class InventoryUI {
  constructor(inventory, hotbarUI) {
    this.inventory = inventory;
    this.hotbarUI = hotbarUI;
    this.isOpen = false;
    this.screen = document.getElementById('inventory-screen');
    this.mainGrid = document.getElementById('inv-main');
    this.hotbarGrid = document.getElementById('inv-hotbar');
    this.craftingGrid = document.getElementById('inv-crafting-grid');
    this.craftingOutput = document.getElementById('inv-crafting-output');
    this.selectedSlot = null;
    this.draggingItem = null;
  }

  open() {
    this.isOpen = true;
    this.screen.classList.add('open');
    this.render();
  }

  close() {
    this.isOpen = false;
    this.screen.classList.remove('open');
  }

  toggle() {
    if (this.isOpen) this.close();
    else this.open();
  }

  render() {
    this.renderGrid(this.mainGrid, this.inventory.main, 27);
    this.renderGrid(this.hotbarGrid, this.inventory.hotbar, 9);
    this.renderCraftingGrid();
    this.renderCraftingOutput();
  }

  renderGrid(container, items, count) {
    container.innerHTML = '';
    for (let i = 0; i < count; i++) {
      const slot = document.createElement('div');
      slot.className = 'inv-slot';
      slot.dataset.index = i;

      if (items[i]) {
        const icon = document.createElement('canvas');
        icon.className = 'item-icon';
        icon.width = 32;
        icon.height = 32;
        drawBlockIcon(icon.getContext('2d'), items[i].id, 32);
        slot.appendChild(icon);

        if (items[i].count > 1) {
          const countEl = document.createElement('span');
          countEl.className = 'count';
          countEl.textContent = items[i].count;
          slot.appendChild(countEl);
        }
      }

      slot.addEventListener('click', () => this.onSlotClick(i, items));
      container.appendChild(slot);
    }
  }

  renderCraftingGrid() {
    this.renderGrid(this.craftingGrid, this.inventory.craftingGrid, 4);
    this.inventory.checkCrafting();
    this.renderCraftingOutput();
  }

  renderCraftingOutput() {
    this.craftingOutput.innerHTML = '';
    const slot = document.createElement('div');
    slot.className = 'inv-slot';
    if (this.inventory.craftingOutput) {
      const icon = document.createElement('canvas');
      icon.className = 'item-icon';
      icon.width = 32;
      icon.height = 32;
      drawBlockIcon(icon.getContext('2d'), this.inventory.craftingOutput.id, 32);
      slot.appendChild(icon);

      if (this.inventory.craftingOutput.count > 1) {
        const countEl = document.createElement('span');
        countEl.className = 'count';
        countEl.textContent = this.inventory.craftingOutput.count;
        slot.appendChild(countEl);
      }
    }
    slot.addEventListener('click', () => {
      this.inventory.craft();
      this.render();
      if (this.hotbarUI) this.hotbarUI.update();
    });
    this.craftingOutput.appendChild(slot);
  }

  onSlotClick(index, items) {
    if (this.draggingItem) {
      if (items[index]) {
        if (items[index].id === this.draggingItem.id) {
          items[index].count += this.draggingItem.count;
          this.draggingItem = null;
        } else {
          const temp = items[index];
          items[index] = this.draggingItem;
          this.draggingItem = temp;
        }
      } else {
        items[index] = this.draggingItem;
        this.draggingItem = null;
      }
    } else {
      if (items[index]) {
        this.draggingItem = items[index];
        items[index] = null;
      }
    }
    this.inventory.checkCrafting();
    this.render();
    if (this.hotbarUI) this.hotbarUI.update();
  }
}
