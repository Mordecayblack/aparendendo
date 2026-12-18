import Phaser from 'phaser';

const GOLD = '#e8c77a';
const CREAM = '#f2ead5';
const MUTED = '#b2b49d';

export default class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
    this.volume = 0.65;
  }

  create() {
    this.cameras.main.setBackgroundColor('#14221b');
    this.background = this.add.graphics();
    this.elements = [];
    this.createBackdrop();
    this.createMenu();
    this.scale.on(Phaser.Scale.Events.RESIZE, this.layout, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.layout, this);
    });
    this.layout();
  }

  createBackdrop() {
    const g = this.background;
    g.fillStyle(0x14221b, 1);
    g.fillRect(0, 0, 1280, 720);
    g.fillStyle(0x20372a, 1);
    g.fillRect(0, 430, 1280, 290);
    g.fillStyle(0x294532, 1);
    for (let x = 0; x < 1280; x += 64) {
      const hillY = 390 + Math.sin(x * 0.012) * 28;
      g.fillTriangle(x - 30, 470, x + 36, hillY, x + 104, 470);
    }
    g.fillStyle(0x354c34, 1);
    for (let x = 20; x < 1280; x += 130) {
      const y = 410 + Math.sin(x * 0.021) * 20;
      g.fillRect(x, y, 13, 30);
      g.fillTriangle(x - 21, y + 9, x + 6, y - 45, x + 34, y + 9);
      g.fillTriangle(x - 18, y - 12, x + 6, y - 61, x + 30, y - 12);
    }
    g.fillStyle(0xdacb9b, 0.22);
    g.fillRect(0, 0, 1280, 2);
  }

  createMenu() {
    this.title = this.add.text(0, 0, 'ETERNAL REALMS', {
      fontFamily: 'Georgia, serif',
      fontSize: '56px',
      fontStyle: 'bold',
      color: GOLD,
      stroke: '#172019',
      strokeThickness: 8,
      shadow: { color: '#000000', blur: 14, fill: true, offsetY: 5 },
    }).setOrigin(0.5).setDepth(2);
    this.subtitle = this.add.text(0, 0, 'UM NOVO MUNDO AGUARDA', {
      fontFamily: 'Georgia, serif',
      fontSize: '14px',
      letterSpacing: 5,
      color: MUTED,
    }).setOrigin(0.5).setDepth(2);

    this.playButton = this.makeButton('JOGAR', () => this.scene.start('GameScene'), true);
    this.settingsButton = this.makeButton('CONFIGURAÇÕES', () => this.openSettings());
    this.exitButton = this.makeButton('SAIR', () => this.showNotice());
    this.footer = this.add.text(0, 0, 'PROTÓTIPO • ETAPA 1', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '12px',
      color: '#aab29e',
      letterSpacing: 2,
    }).setOrigin(0.5).setDepth(2);
    this.elements.push(this.playButton.container, this.settingsButton.container, this.exitButton.container);
    this.elements.push(this.title, this.subtitle, this.footer);
    this.layout();
  }

  makeButton(label, callback, primary = false) {
    const container = this.add.container(0, 0).setDepth(3);
    const plate = this.add.rectangle(0, 0, 270, 54, primary ? 0x7d6035 : 0x25372b, 0.96)
      .setStrokeStyle(2, primary ? 0xe8c77a : 0x8e8766, 0.95)
      .setInteractive({ useHandCursor: true });
    const text = this.add.text(0, 0, label, {
      fontFamily: 'Georgia, serif',
      fontSize: '19px',
      fontStyle: 'bold',
      color: CREAM,
      letterSpacing: 2,
    }).setOrigin(0.5);
    plate.on('pointerover', () => plate.setFillStyle(primary ? 0x957442 : 0x344c39, 1));
    plate.on('pointerout', () => plate.setFillStyle(primary ? 0x7d6035 : 0x25372b, 0.96));
    plate.on('pointerdown', callback);
    container.add([plate, text]);
    container.plate = plate;
    return container;
  }

  layout() {
    const width = this.scale.width;
    const height = this.scale.height;
    this.background.clear();
    this.background.fillStyle(0x14221b, 1);
    this.background.fillRect(0, 0, width, height);
    this.background.fillStyle(0x20372a, 1);
    this.background.fillRect(0, height * 0.62, width, height * 0.38);
    this.background.fillStyle(0x294532, 1);
    for (let x = -30; x < width + 60; x += 64) {
      const hillY = height * 0.57 + Math.sin(x * 0.012) * 28;
      this.background.fillTriangle(x - 30, height * 0.68, x + 36, hillY, x + 104, height * 0.68);
    }
    this.background.fillStyle(0x354c34, 1);
    const treeStep = Math.max(75, width / 10);
    for (let x = 20; x < width; x += treeStep) {
      const y = height * 0.62 + Math.sin(x * 0.021) * 20;
      this.background.fillRect(x, y, 13, 30);
      this.background.fillTriangle(x - 21, y + 9, x + 6, y - 45, x + 34, y + 9);
      this.background.fillTriangle(x - 18, y - 12, x + 6, y - 61, x + 30, y - 12);
    }
    if (!this.title) return;
    const compact = width < 600;
    this.title.setPosition(width / 2, height * 0.25).setFontSize(compact ? '36px' : '56px');
    this.subtitle.setPosition(width / 2, height * 0.25 + 48).setFontSize(compact ? '10px' : '14px');
    [this.playButton, this.settingsButton, this.exitButton].forEach((button, index) => {
      button.setPosition(width / 2, height * 0.52 + index * 69);
      button.plate.setSize(compact ? Math.min(width - 48, 270) : 270, 54);
    });
    this.footer.setPosition(width / 2, height - 24);
  }

  openSettings() {
    if (this.settingsPanel) return;
    const panel = this.add.container(this.scale.width / 2, this.scale.height / 2).setDepth(10);
    const backdrop = this.add.rectangle(0, 0, this.scale.width, this.scale.height, 0x06100b, 0.76)
      .setInteractive();
    const card = this.add.rectangle(0, 0, 390, 280, 0x1d2d23, 1).setStrokeStyle(2, 0xe8c77a);
    const heading = this.add.text(0, -103, 'CONFIGURAÇÕES', {
      fontFamily: 'Georgia, serif', fontSize: '23px', fontStyle: 'bold', color: GOLD,
    }).setOrigin(0.5);
    const volumeLabel = this.add.text(-145, -45, 'Volume', { fontSize: '16px', color: CREAM });
    const volumeValue = this.add.text(145, -45, `${Math.round(this.volume * 100)}%`, {
      fontSize: '15px', color: MUTED,
    }).setOrigin(1, 0);
    const track = this.add.rectangle(0, -10, 290, 12, 0x101911).setStrokeStyle(1, 0x6d765e)
      .setInteractive({ useHandCursor: true });
    const fill = this.add.rectangle(-145 + this.volume * 290 / 2, -10, this.volume * 290, 8, 0xe8c77a);
    const fullButton = this.makeButton('TELA CHEIA', () => {
      if (this.scale.isFullscreen) this.scale.stopFullscreen();
      else this.scale.startFullscreen();
    });
    fullButton.setPosition(0, 53);
    fullButton.plate.setSize(230, 42);
    const close = this.makeButton('VOLTAR', () => this.closeSettings());
    close.setPosition(0, 109);
    close.plate.setSize(230, 42);
    const setVolume = (pointer) => {
      const bounds = track.getBounds();
      this.volume = Phaser.Math.Clamp((pointer.x - bounds.left) / bounds.width, 0, 1);
      volumeValue.setText(`${Math.round(this.volume * 100)}%`);
      fill.setSize(this.volume * 290, 8).setPosition(-145 + this.volume * 145, -10);
      if (this.sound) this.sound.setVolume(this.volume);
    };
    track.on('pointerdown', setVolume);
    track.on('pointermove', (pointer) => {
      if (pointer.isDown) setVolume(pointer);
    });
    panel.add([backdrop, card, heading, volumeLabel, volumeValue, track, fill, fullButton, close]);
    this.settingsPanel = panel;
    this.settingsPanel.on('destroy', () => { this.settingsPanel = null; });
  }

  closeSettings() {
    if (this.settingsPanel) this.settingsPanel.destroy(true);
  }

  showNotice() {
    const message = this.add.text(this.scale.width / 2, this.scale.height - 70,
      'Você já está no menu inicial. Feche a aba para sair.', {
        fontFamily: 'Arial, sans-serif', fontSize: '15px', color: CREAM,
        backgroundColor: '#18241c', padding: { x: 14, y: 10 },
      }).setOrigin(0.5).setDepth(20);
    this.time.delayedCall(2800, () => message.destroy());
  }
}
