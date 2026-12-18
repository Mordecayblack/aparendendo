import Phaser from 'phaser';
import Player from '../entities/Player.js';
import MapGenerator from '../world/MapGenerator.js';
import CollisionSystem from '../systems/CollisionSystem.js';
import GameHUD from '../ui/GameHUD.js';

export default class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  create() {
    this.physics.world.setBounds(0, 0, MapGenerator.WIDTH * MapGenerator.TILE_SIZE,
      MapGenerator.HEIGHT * MapGenerator.TILE_SIZE);
    const map = new MapGenerator(this).create();
    this.collisions = new CollisionSystem(this);
    map.obstacles.forEach((obstacle) => this.collisions.addObstacle(obstacle));

    this.player = new Player(this, map.spawn.x, map.spawn.y);
    this.physics.add.collider(this.player.sprite, this.collisions.group);
    this.cameras.main.setBounds(0, 0, MapGenerator.WIDTH * MapGenerator.TILE_SIZE,
      MapGenerator.HEIGHT * MapGenerator.TILE_SIZE);
    this.cameras.main.startFollow(this.player.sprite, true, 0.09, 0.09);
    this.cameras.main.setDeadzone(24, 16);

    this.hud = new GameHUD(this, map);
    this.scale.on(Phaser.Scale.Events.RESIZE, this.handleResize, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.handleResize, this);
      this.hud.destroy();
      this.player.destroy();
    });
    this.instruction = this.add.text(0, 0, 'WASD / SETAS  •  EXPLORE', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '11px',
      color: '#e8e2ca',
      backgroundColor: '#17251d',
      padding: { x: 8, y: 5 },
    }).setScrollFactor(0).setDepth(10001).setPosition(14, 128);
    this.hud.instruction = this.instruction;
  }

  update(time, delta) {
    this.player.update(time, delta, this.hud.getTouchVector());
    this.hud.update(this.player.sprite.x, this.player.sprite.y);
  }

  handleResize() {
    this.cameras.main.setSize(this.scale.width, this.scale.height);
    this.hud.layout();
  }
}
