export class HUD {
  constructor(player) {
    this.player = player;
    this.debugEl = document.getElementById('debug-info');
    this.healthBar = document.getElementById('health-bar');
    this.hungerBar = document.getElementById('hunger-bar');
    this.initBars();
  }

  initBars() {
    this.healthBar.innerHTML = '';
    this.hungerBar.innerHTML = '';
    for (let i = 0; i < 10; i++) {
      const heart = document.createElement('span');
      heart.className = 'heart';
      heart.textContent = '❤';
      heart.style.color = '#d33';
      this.healthBar.appendChild(heart);
    }
    for (let i = 0; i < 10; i++) {
      const hunger = document.createElement('span');
      hunger.className = 'hunger';
      hunger.textContent = '🍖';
      hunger.style.fontSize = '10px';
      this.hungerBar.appendChild(hunger);
    }
  }

  update(dt, fps, chunkStats, biome, dimension) {
    const p = this.player;
    const dim = dimension || 'overworld';
    this.debugEl.innerHTML = [
      `FPS: ${fps}`,
      `Dimension: ${dim}`,
      `XYZ: ${p.position.x.toFixed(1)} / ${p.position.y.toFixed(1)} / ${p.position.z.toFixed(1)}`,
      `Biome: ${biome || 'unknown'}`,
      `Chunks: ${chunkStats.chunks} loaded, ${chunkStats.meshes} meshed`,
      `On Ground: ${p.onGround}`,
      `Flying: ${p.flying}`,
    ].join('<br>');

    const hearts = this.healthBar.children;
    for (let i = 0; i < 10; i++) {
      const heartVal = p.health - i * 2;
      if (heartVal >= 2) {
        hearts[i].textContent = '❤';
        hearts[i].style.color = '#d33';
      } else if (heartVal === 1) {
        hearts[i].textContent = '💔';
        hearts[i].style.color = '#d33';
      } else {
        hearts[i].textContent = '🖤';
        hearts[i].style.color = '#333';
      }
    }

    const hungers = this.hungerBar.children;
    for (let i = 0; i < 10; i++) {
      const hungerVal = p.hunger - i * 2;
      hungers[i].style.opacity = hungerVal >= 2 ? '1' : '0.3';
    }
  }
}
