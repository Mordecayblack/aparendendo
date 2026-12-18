import Phaser from 'phaser';

const TILE = 32;
const WIDTH = 60;
const HEIGHT = 60;

function randomGenerator(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

export default class MapGenerator {
  static TILE_SIZE = TILE;
  static WIDTH = WIDTH;
  static HEIGHT = HEIGHT;

  constructor(scene) {
    this.scene = scene;
    this.random = randomGenerator(982451653);
    this.obstacles = [];
    this.cells = Array.from({ length: HEIGHT }, () => Array(WIDTH).fill('grass'));
  }

  create() {
    this.createTextures();
    this.createLand();
    this.createGroundObjects();
    this.createVillage();
    this.createDecorations();
    this.createWaterShimmer();
    return { spawn: { x: 30 * TILE + 16, y: 32 * TILE + 16 }, obstacles: this.obstacles, cells: this.cells };
  }

  createTextures() {
    this.drawTexture('grass', TILE, TILE, (c) => {
      c.fillStyle = '#527b48'; c.fillRect(0, 0, TILE, TILE);
      c.fillStyle = '#5c874f'; c.fillRect(2, 3, 2, 2); c.fillRect(21, 17, 2, 2);
      c.fillStyle = '#456c40'; c.fillRect(13, 8, 2, 2); c.fillRect(6, 25, 2, 2);
    });
    this.drawTexture('path', TILE, TILE, (c) => {
      c.fillStyle = '#9b8054'; c.fillRect(0, 0, TILE, TILE);
      c.fillStyle = '#aa9062'; c.fillRect(3, 5, 6, 2); c.fillRect(19, 20, 7, 2);
      c.fillStyle = '#806844'; c.fillRect(12, 12, 3, 2); c.fillRect(25, 6, 2, 3);
    });
    this.drawTexture('water', TILE, TILE, (c) => {
      c.fillStyle = '#397e91'; c.fillRect(0, 0, TILE, TILE);
      c.fillStyle = '#438ea0'; c.fillRect(3, 6, 10, 2); c.fillRect(17, 21, 11, 2);
      c.fillStyle = '#65a9ae'; c.fillRect(20, 9, 5, 2);
    });
    this.drawTexture('flower', 16, 16, (c) => {
      c.fillStyle = '#4d7545'; c.fillRect(7, 7, 2, 8);
      c.fillStyle = '#f3d16f'; c.fillRect(6, 3, 4, 4);
      c.fillStyle = '#f2eee0'; c.fillRect(4, 4, 2, 2); c.fillRect(10, 4, 2, 2);
      c.fillStyle = '#d1a950'; c.fillRect(7, 5, 2, 2);
    });
    this.drawTexture('bush', 32, 24, (c) => {
      c.fillStyle = '#31563b'; c.fillRect(4, 11, 24, 11);
      c.fillStyle = '#3e6e45'; c.fillRect(2, 8, 9, 11); c.fillRect(12, 3, 11, 16); c.fillRect(21, 8, 9, 11);
      c.fillStyle = '#6e9653'; c.fillRect(7, 9, 4, 3); c.fillRect(15, 5, 4, 3);
    });
    this.drawTexture('rock', 32, 30, (c) => {
      c.fillStyle = '#565d58'; c.fillRect(5, 13, 22, 14); c.fillRect(9, 6, 14, 10);
      c.fillStyle = '#7b8178'; c.fillRect(11, 8, 8, 4); c.fillRect(7, 15, 4, 6);
      c.fillStyle = '#424944'; c.fillRect(5, 24, 22, 3);
    });
    this.drawTexture('tree', 64, 80, (c) => {
      c.fillStyle = '#57402b'; c.fillRect(27, 45, 12, 30); c.fillRect(23, 67, 20, 6);
      c.fillStyle = '#31583b'; c.fillRect(9, 25, 46, 34); c.fillRect(15, 12, 35, 40);
      c.fillStyle = '#3d7047'; c.fillRect(5, 29, 20, 21); c.fillRect(24, 7, 27, 28); c.fillRect(38, 27, 20, 22);
      c.fillStyle = '#5b8850'; c.fillRect(18, 16, 8, 5); c.fillRect(38, 31, 8, 4);
      c.fillStyle = '#274a33'; c.fillRect(12, 51, 40, 8);
    });
    this.drawTexture('house', 128, 112, (c) => {
      c.fillStyle = '#d0b886'; c.fillRect(16, 39, 96, 65);
      c.fillStyle = '#ead3a1'; c.fillRect(23, 45, 82, 54);
      c.fillStyle = '#7a4937'; c.fillRect(8, 32, 112, 22);
      c.fillStyle = '#985a3d'; c.fillRect(16, 14, 96, 30);
      c.fillStyle = '#b8734c'; c.fillRect(25, 9, 76, 15);
      c.fillStyle = '#503c32'; c.fillRect(57, 72, 18, 32);
      c.fillStyle = '#52778a'; c.fillRect(31, 57, 15, 17); c.fillRect(83, 57, 15, 17);
      c.fillStyle = '#e7ca83'; c.fillRect(36, 61, 5, 8); c.fillRect(88, 61, 5, 8);
      c.fillStyle = '#47362b'; c.fillRect(52, 50, 24, 4);
    });
    this.drawTexture('well', 40, 40, (c) => {
      c.fillStyle = '#aaa183'; c.fillRect(5, 13, 30, 22);
      c.fillStyle = '#617e78'; c.fillRect(10, 16, 20, 12);
      c.fillStyle = '#d2c49b'; c.fillRect(3, 10, 34, 5);
      c.fillStyle = '#77694e'; c.fillRect(9, 3, 3, 10); c.fillRect(28, 3, 3, 10);
      c.fillStyle = '#8f7650'; c.fillRect(10, 2, 20, 3);
    });
  }

  drawTexture(key, width, height, draw) {
    if (this.scene.textures.exists(key)) return;
    const texture = this.scene.textures.createCanvas(key, width, height);
    draw(texture.context);
    texture.refresh();
  }

  createLand() {
    const centerX = 29;
    const centerY = 26;
    for (let y = 0; y < HEIGHT; y += 1) {
      for (let x = 0; x < WIDTH; x += 1) {
        const lake = ((x - 46) / 7) ** 2 + ((y - 16) / 5) ** 2 < 1;
        const road = (Math.abs(y - (35 + Math.sin(x / 8) * 2)) < 1.1) ||
          (Math.abs(x - (centerX - 1 + Math.sin(y / 9))) < 1.1 && y > 19 && y < 46);
        const nearVillage = x >= 23 && x <= 37 && y >= 25 && y <= 39;
        const texture = lake ? 'water' : (road || nearVillage) ? 'path' : 'grass';
        this.cells[y][x] = texture;
        this.scene.add.image(x * TILE + TILE / 2, y * TILE + TILE / 2, texture).setDepth(-100);
      }
    }
    this.scene.add.rectangle(WIDTH * TILE / 2, HEIGHT * TILE / 2, WIDTH * TILE, HEIGHT * TILE, 0x000000, 0)
      .setStrokeStyle(2, 0x18251b, 0.45).setDepth(-90);
  }

  createGroundObjects() {
    for (let y = 0; y < HEIGHT; y += 1) {
      for (let x = 0; x < WIDTH; x += 1) {
        if (this.cells[y][x] === 'water') this.addObstacle(x * TILE, y * TILE, TILE, TILE);
      }
    }
  }

  createVillage() {
    const houses = [
      { x: 24, y: 27 }, { x: 33, y: 27 }, { x: 24, y: 36 }, { x: 33, y: 36 },
    ];
    houses.forEach(({ x, y }) => {
      const px = x * TILE + TILE / 2;
      const py = y * TILE + TILE / 2;
      this.scene.add.image(px, py, 'house').setDepth(py + 55);
      this.addObstacle(px, py + 30, 84, 36);
    });
    const wellX = 30 * TILE + 16;
    const wellY = 31 * TILE + 16;
    this.scene.add.image(wellX, wellY, 'well').setDepth(wellY + 10);
    this.addObstacle(wellX, wellY + 6, 32, 20);
    this.createFence(21, 25, 17, 0);
    this.createFence(21, 40, 17, 0);
    this.createFence(21, 25, 0, 15);
    this.createFence(38, 25, 0, 15);
    this.scene.add.text(30 * TILE + 16, 28 * TILE + 4, 'PRAÇA DE PEDRA', {
      fontFamily: 'Georgia, serif', fontSize: '10px', fontStyle: 'bold',
      color: '#5d4c35', stroke: '#e1c98e', strokeThickness: 2,
    }).setOrigin(0.5).setDepth(10);
  }

  createFence(startX, startY, dx, dy) {
    const count = Math.max(Math.abs(dx), Math.abs(dy));
    for (let i = 0; i <= count; i += 1) {
      const x = startX + dx * i;
      const y = startY + dy * i;
      if ((x === 29 || x === 30) && (y === 25 || y === 40)) continue;
      const px = x * TILE + TILE / 2;
      const py = y * TILE + TILE / 2;
      const fence = this.scene.add.graphics().setDepth(py + 3);
      fence.fillStyle(0x795b3b, 1);
      fence.fillRect(px - 15, py - 4, 30, 8);
      fence.fillStyle(0xb3945c, 1);
      fence.fillRect(px - 14, py - 6, 3, 12);
      fence.fillRect(px + 11, py - 6, 3, 12);
      this.addObstacle(px, py, 30, 12);
    }
  }

  createDecorations() {
    const safeVillage = (x, y) => x > 20 && x < 40 && y > 24 && y < 42;
    const lakeNear = (x, y) => ((x - 46) / 9) ** 2 + ((y - 16) / 7) ** 2 < 1;
    for (let i = 0; i < 145; i += 1) {
      const x = Math.floor(this.random() * WIDTH);
      const y = Math.floor(this.random() * HEIGHT);
      if (safeVillage(x, y) || lakeNear(x, y) || this.cells[y][x] === 'water') continue;
      const px = x * TILE + TILE / 2;
      const py = y * TILE + TILE / 2;
      const roll = this.random();
      if (roll < 0.36) {
        this.scene.add.image(px, py + 8, 'tree').setDepth(py + 38);
        this.addObstacle(px, py + 24, 28, 20);
      } else if (roll < 0.57) {
        this.scene.add.image(px, py + 5, 'rock').setDepth(py + 20);
        this.addObstacle(px, py + 8, 22, 16);
      } else if (roll < 0.76) {
        this.scene.add.image(px, py + 4, 'bush').setDepth(py + 14);
        this.addObstacle(px, py + 5, 25, 13);
      } else {
        this.scene.add.image(px, py, 'flower').setDepth(py + 1);
      }
    }
    for (let x = 2; x < WIDTH; x += 1) {
      if (x % 3 !== 0) continue;
      this.scene.add.image(x * TILE + 16, 51 * TILE + 16, 'tree').setDepth(51 * TILE + 54);
      this.addObstacle(x * TILE + 16, 51 * TILE + 40, 28, 20);
    }
  }

  createWaterShimmer() {
    for (let i = 0; i < 6; i += 1) {
      const x = (42 + this.random() * 9) * TILE;
      const y = (13 + this.random() * 7) * TILE;
      const shimmer = this.scene.add.rectangle(x, y, 9, 2, 0x94d2c2, 0.55).setDepth(2);
      this.scene.tweens.add({
        targets: shimmer,
        alpha: { from: 0.1, to: 0.7 },
        scaleX: { from: 0.6, to: 1.5 },
        duration: 900 + this.random() * 900,
        yoyo: true,
        repeat: -1,
        delay: this.random() * 1200,
      });
    }
  }

  addObstacle(x, y, width, height) {
    this.obstacles.push({ x, y, width, height });
  }
}
