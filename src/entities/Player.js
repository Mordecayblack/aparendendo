import Phaser from 'phaser';

const DIRECTIONS = ['down', 'left', 'right', 'up'];

export default class Player {
  constructor(scene, x, y) {
    this.scene = scene;
    this.direction = 'down';
    this.frameTimer = 0;
    this.walkFrame = 0;
    this.createTextures();
    this.sprite = scene.physics.add.sprite(x, y, 'hero-down-idle');
    this.sprite.setDepth(y);
    this.sprite.setCollideWorldBounds(true);
    this.sprite.body.setSize(13, 12);
    this.sprite.body.setOffset(5, 18);
    this.sprite.setMaxVelocity(150, 150);
    this.keys = scene.input.keyboard.addKeys({
      up: 'W', left: 'A', down: 'S', right: 'D',
      arrowUp: 'UP', arrowLeft: 'LEFT', arrowDown: 'DOWN', arrowRight: 'RIGHT',
    });
  }

  createTextures() {
    DIRECTIONS.forEach((direction) => {
      for (let frame = 0; frame < 3; frame += 1) {
        const key = `hero-${direction}-${frame === 0 ? 'idle' : frame}`;
        if (this.scene.textures.exists(key)) continue;
        const texture = this.scene.textures.createCanvas(key, 24, 32);
        const c = texture.context;
        const pixel = (color, x, y, w, h) => {
          c.fillStyle = color;
          c.fillRect(x, y, w, h);
        };
        const step = frame === 1 ? -1 : frame === 2 ? 1 : 0;
        pixel('#342b25', 7, 27 + Math.abs(step), 11, 3);
        pixel('#c5a475', 7, 8, 11, 9);
        pixel('#e8c99a', 8, 3, 9, 8);
        pixel('#765238', 7, 1, 11, 5);
        pixel('#5e422e', 6, 4, 2, 5);
        if (direction === 'down') {
          pixel('#30291f', 9, 7, 2, 2);
          pixel('#30291f', 14, 7, 2, 2);
        } else if (direction === 'left') {
          pixel('#30291f', 7, 7, 2, 2);
        } else if (direction === 'right') {
          pixel('#30291f', 15, 7, 2, 2);
        } else {
          pixel('#61442f', 9, 4, 6, 4);
        }
        pixel('#42674b', 6, 13, 13, 12);
        pixel('#d3b674', 9, 14, 7, 2);
        pixel('#b69467', 5, 15, 2, 8);
        pixel('#b69467', 18, 15, 2, 8);
        pixel('#c5a475', 9 + step, 23, 4, 6);
        pixel('#c5a475', 14 - step, 23, 4, 6);
        if (direction === 'up') {
          pixel('#765238', 7, 1, 11, 7);
        }
        texture.refresh();
      }
    });
  }

  update(time, delta, touchVector) {
    const { up, down, left, right, arrowUp, arrowDown, arrowLeft, arrowRight } = this.keys;
    let x = Number(left.isDown || arrowLeft.isDown) * -1 + Number(right.isDown || arrowRight.isDown);
    let y = Number(up.isDown || arrowUp.isDown) * -1 + Number(down.isDown || arrowDown.isDown);
    if (touchVector) {
      x += touchVector.x;
      y += touchVector.y;
    }
    const vector = new Phaser.Math.Vector2(x, y);
    if (vector.lengthSq() > 0) vector.normalize();
    this.sprite.setVelocity(vector.x * 125, vector.y * 125);

    if (vector.lengthSq() > 0) {
      if (Math.abs(vector.x) > Math.abs(vector.y)) this.direction = vector.x < 0 ? 'left' : 'right';
      else this.direction = vector.y < 0 ? 'up' : 'down';
      this.frameTimer += delta;
      if (this.frameTimer >= 170) {
        this.frameTimer = 0;
        this.walkFrame = this.walkFrame === 1 ? 2 : 1;
      }
      this.sprite.setTexture(`hero-${this.direction}-${this.walkFrame}`);
    } else {
      this.walkFrame = 0;
      this.frameTimer = 0;
      this.sprite.setTexture(`hero-${this.direction}-idle`);
    }
    this.sprite.setDepth(this.sprite.y);
  }

  destroy() {
    this.sprite.destroy();
  }
}
