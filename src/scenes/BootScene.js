import Phaser from 'phaser';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  create() {
    this.createPixelTexture();
    this.scene.start('MenuScene');
  }

  createPixelTexture() {
    const texture = this.textures.createCanvas('pixel', 1, 1);
    texture.context.fillStyle = '#ffffff';
    texture.context.fillRect(0, 0, 1, 1);
    texture.refresh();
  }
}
