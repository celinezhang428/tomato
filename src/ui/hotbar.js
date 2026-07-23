import { BLOCK_NAMES, BLOCK } from '../utils/constants.js';
import { drawBlockIcon } from './block-icons.js';

export class HotbarUI {
  constructor(inventory) {
    this.inventory = inventory;
    this.container = document.getElementById('hotbar');
    this.slots = [];
    this.render();
  }

  render() {
    this.container.innerHTML = '';
    this.slots = [];
    for (let i = 0; i < 9; i++) {
      const slot = document.createElement('div');
      slot.className = 'hotbar-slot' + (i === this.inventory.selectedSlot ? ' selected' : '');

      const icon = document.createElement('canvas');
      icon.className = 'item-icon';
      icon.width = 32;
      icon.height = 32;
      slot.appendChild(icon);

      const count = document.createElement('span');
      count.className = 'count';
      slot.appendChild(count);

      const tooltip = document.createElement('div');
      tooltip.className = 'tooltip';
      slot.appendChild(tooltip);

      this.container.appendChild(slot);
      this.slots.push({ el: slot, icon, count, tooltip });
    }
    this.update();
  }

  selectSlot(index) {
    this.inventory.selectSlot(index);
    this.slots.forEach((s, i) => {
      s.el.className = 'hotbar-slot' + (i === index ? ' selected' : '');
    });
  }

  update() {
    for (let i = 0; i < 9; i++) {
      const item = this.inventory.hotbar[i];
      const { icon, count, tooltip } = this.slots[i];
      const ctx = icon.getContext('2d');
      ctx.clearRect(0, 0, 32, 32);

      if (item) {
        drawBlockIcon(ctx, item.id, 32);
        count.textContent = item.count > 1 ? item.count : '';
        tooltip.textContent = BLOCK_NAMES[item.id] || '';
      } else {
        count.textContent = '';
        tooltip.textContent = '';
      }
    }
  }
}
