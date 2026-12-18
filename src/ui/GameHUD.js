import Phaser from 'phaser';
import MapGenerator from '../world/MapGenerator.js';

const GOLD = 0xe8c77a;
const CREAM = '#f2ead5';

export default class GameHUD {
  constructor(scene, map) {
    this.scene = scene;
    this.map = map;
    this.touch = { up: false, down: false, left: false, right: false };
    this.releaseHandlers = [];
    this.root = scene.add.container(0, 0).setScrollFactor(0).setDepth(10000);
    this.createStatusPanel();
    this.createMinimap();
    this.createHotbar();
    this.createTouchPad();
    this.layout();
  }

  createStatusPanel() {
    this.statusPanel = this.scene.add.container(0, 0);
    const plate = this.scene.add.rectangle(0, 0, 245, 100, 0x17241d, 0.94).setStrokeStyle(2, 0x817149, 0.9);
    const name = this.scene.add.text(-104, -38, 'Adventurer', {
      fontFamily: 'Georgia, serif', fontSize: '17px', fontStyle: 'bold', color: CREAM,
    });
    const level = this.scene.add.text(104, -38, 'LVL 1', {
      fontFamily: 'Arial, sans-serif', fontSize: '11px', fontStyle: 'bold', color: '#d8bc75',
    }).setOrigin(1, 0);
    this.hpText = this.scene.add.text(-104, -11, '100 / 100', { fontSize: '10px', color: CREAM });
    this.hpBar = this.makeBar(-104, 5, 208, 9, 0x8d3f37, 1);
    this.manaText = this.scene.add.text(-104, 21, '50 / 50', { fontSize: '10px', color: CREAM });
    this.manaBar = this.makeBar(-104, 37, 208, 7, 0x426c9a, 0.58);
    this.statusPanel.add([plate, name, level, this.hpText, this.hpBar.back, this.hpBar.fill,
      this.manaText, this.manaBar.back, this.manaBar.fill]);
    this.root.add(this.statusPanel);
  }

  makeBar(x, y, width, height, color, ratio) {
    const back = this.scene.add.rectangle(x, y, width, height, 0x101611).setOrigin(0, 0.5)
      .setStrokeStyle(1, 0x6e705b);
    const fill = this.scene.add.rectangle(x + 2, y, (width - 4) * ratio, height - 4, color).setOrigin(0, 0.5);
    return { back, fill };
  }

  createMinimap() {
    this.minimap = this.scene.add.container(0, 0);
    this.mapWidth = 142;
    this.mapHeight = 104;
    this.mapX = -this.mapWidth / 2 + 5;
    this.mapY = -this.mapHeight / 2 + 5;
    const panel = this.scene.add.rectangle(0, 0, this.mapWidth, this.mapHeight, 0x17241d, 0.95)
      .setStrokeStyle(2, 0x817149);
    const interior = this.scene.add.rectangle(this.mapX + 2, this.mapY + 2,
      this.mapWidth - 14, this.mapHeight - 22, 0x557c4a).setOrigin(0);
    const graphics = this.scene.add.graphics();
    const cellW = (this.mapWidth - 14) / MapGenerator.WIDTH;
    const cellH = (this.mapHeight - 22) / MapGenerator.HEIGHT;
    for (let y = 0; y < MapGenerator.HEIGHT; y += 1) {
      for (let x = 0; x < MapGenerator.WIDTH; x += 1) {
        const cell = this.map.cells[y][x];
        const color = cell === 'water' ? 0x397e91 : cell === 'path' ? 0xa18456 : null;
        if (color !== null) {
          graphics.fillStyle(color, 1);
          graphics.fillRect(this.mapX + 2 + x * cellW, this.mapY + 2 + y * cellH, cellW + 0.5, cellH + 0.5);
        }
      }
    }
    graphics.fillStyle(0x604633, 1);
    graphics.fillRect(this.mapX + 2 + 22 * cellW, this.mapY + 2 + 25 * cellH, 18 * cellW, 16 * cellH);
    this.playerMarker = this.scene.add.circle(0, 0, 3.5, GOLD).setStrokeStyle(1, 0x30271b);
    const label = this.scene.add.text(0, this.mapHeight / 2 - 12, 'N', {
      fontFamily: 'Arial, sans-serif', fontSize: '9px', color: '#d9cfb0',
    }).setOrigin(0.5);
    this.minimap.add([panel, interior, graphics, this.playerMarker, label]);
    this.root.add(this.minimap);
  }

  createHotbar() {
    this.hotbar = this.scene.add.container(0, 0);
    this.hotbarItems = [];
    for (let i = 0; i < 8; i += 1) {
      const slot = this.scene.add.container(0, 0);
      const plate = this.scene.add.rectangle(0, 0, 48, 48, 0x18251e, 0.96).setStrokeStyle(2, 0x857348);
      const key = this.scene.add.text(0, 0, String(i + 1), {
        fontFamily: 'Arial, sans-serif', fontSize: '11px', color: '#aaa58e',
      }).setOrigin(0.5);
      slot.add([plate, key]);
      this.hotbar.add(slot);
      this.hotbarItems.push(slot);
    }
    this.root.add(this.hotbar);
  }

  createTouchPad() {
    this.touchPad = this.scene.add.container(0, 0).setAlpha(0.82);
    const buttons = [
      { name: 'up', x: 0, y: -27, label: '▲' },
      { name: 'down', x: 0, y: 27, label: '▼' },
      { name: 'left', x: -27, y: 0, label: '◀' },
      { name: 'right', x: 27, y: 0, label: '▶' },
    ];
    buttons.forEach(({ name, x, y, label }) => {
      const plate = this.scene.add.rectangle(x, y, 38, 38, 0x1b2b22, 0.95)
        .setStrokeStyle(2, 0xa38d56).setInteractive();
      const arrow = this.scene.add.text(x, y, label, { fontSize: '15px', color: '#e8d6a5' }).setOrigin(0.5);
      plate.on('pointerdown', (pointer) => {
        this.touch[name] = true;
        if (pointer.event) pointer.event.preventDefault();
      });
      const release = () => { this.touch[name] = false; };
      plate.on('pointerup', release);
      plate.on('pointerout', release);
      this.scene.input.on('pointerup', release);
      this.releaseHandlers.push(release);
      this.touchPad.add([plate, arrow]);
    });
    this.root.add(this.touchPad);
  }

  layout() {
    const width = this.scene.scale.width;
    const height = this.scene.scale.height;
    this.statusPanel.setPosition(137, 65);
    this.minimap.setPosition(width < 500 ? width - 81 : width - 91, width < 500 ? 179 : 69);
    const slotSize = Math.min(width < 460 ? 39 : 48, (width - 32 - 42) / 8);
    this.hotbarItems.forEach((slot, index) => {
      const spacing = slotSize + 6;
      slot.setPosition((index - 3.5) * spacing, 0);
      slot.list[0].setSize(slotSize, slotSize);
    });
    this.hotbar.setPosition(width / 2, height - Math.max(38, slotSize / 2) - 12);
    this.touchPad.setVisible(this.scene.sys.game.device.input.touch);
    this.touchPad.setPosition(width < 580 ? 74 : 92, height - 132);
    if (this.instruction) this.instruction.setPosition(14, 128);
  }

  update(playerX, playerY) {
    const x = Phaser.Math.Clamp(playerX / (MapGenerator.WIDTH * MapGenerator.TILE_SIZE), 0, 1);
    const y = Phaser.Math.Clamp(playerY / (MapGenerator.HEIGHT * MapGenerator.TILE_SIZE), 0, 1);
    this.playerMarker.setPosition(this.mapX + 2 + x * (this.mapWidth - 14), this.mapY + 2 + y * (this.mapHeight - 22));
  }

  getTouchVector() {
    return {
      x: Number(this.touch.right) - Number(this.touch.left),
      y: Number(this.touch.down) - Number(this.touch.up),
    };
  }

  destroy() {
    this.releaseHandlers.forEach((handler) => this.scene.input.off('pointerup', handler));
    this.root.destroy(true);
  }
}
