export default class CollisionSystem {
  constructor(scene) {
    this.scene = scene;
    this.group = scene.physics.add.staticGroup();
  }

  addObstacle({ x, y, width, height }) {
    const collider = this.group.create(x, y, 'pixel');
    collider.setDisplaySize(width, height);
    collider.setAlpha(0);
    collider.refreshBody();
    return collider;
  }
}
