import { isMuted } from '@/game/state/mute';
import type { InteractionUI } from '@/objects/InteractionUI';
import Phaser from 'phaser';

const FONT = 'ui-monospace, "Courier New", monospace';
const PLATE = 0x2a2a2a;
const FRAME = 0x4a3729;
const AMBER = 0xffa500;
// The un-muted ink is paper, not InteractionUI's PAPER (0x8b6f5e): that is the
// dim dialog ink, which here is the muted speaker body.
const PAPER_INK = 0xe8dcc8;
const DIM = 0x8b6f5e;

// Speaker/wave geometry blocks, already offset from the plate top-left.
const SPEAKER: [number, number, number, number][] = [
  [26, 12, 4, 4],
  [30, 10, 2, 8],
  [32, 8, 2, 12],
  [34, 6, 2, 16],
];
const WAVES: [number, number, number, number][] = [
  [40, 10, 2, 2],
  [42, 12, 2, 4],
  [40, 16, 2, 2],
  [46, 8, 2, 2],
  [48, 10, 2, 8],
  [46, 18, 2, 2],
];
const CROSS: [number, number][] = [
  [40, 8],
  [42, 10],
  [44, 12],
  [46, 14],
  [48, 16],
  [40, 18],
  [42, 16],
  [44, 14],
  [46, 12],
  [48, 10],
];

export class MuteIcon {
  private readonly glyph: Phaser.GameObjects.Graphics;
  private readonly container: Phaser.GameObjects.Container;

  constructor(scene: Phaser.Scene, ui: InteractionUI, onClick: () => void) {
    const chrome = scene.add.graphics();
    chrome.fillStyle(FRAME, 1);
    chrome.fillRect(0, 0, 60, 28);
    chrome.fillStyle(PLATE, 1);
    chrome.fillRect(2, 2, 56, 24);
    chrome.fillStyle(AMBER, 1);
    chrome.fillRect(6, 6, 16, 16);

    const letter = scene.add.text(14, 14, 'M', {
      fontFamily: FONT,
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#2a2a2a',
    });
    letter.setOrigin(0.5);

    this.glyph = scene.add.graphics();
    this.container = scene.add.container(572, 8, [chrome, this.glyph, letter]);

    // The zoom-1 UI camera renders only InteractionUI's layer and the world
    // camera ignores it, so the icon has to be adopted rather than left a loose
    // child — anything built after that layer exists would otherwise double-render.
    ui.addLayerChild(this.container);

    this.container.setInteractive({
      hitArea: new Phaser.Geom.Rectangle(0, 0, 60, 28),
      hitAreaCallback: Phaser.Geom.Rectangle.Contains,
      cursor: 'pointer',
    });
    this.container.on('pointerdown', onClick);

    this.repaint();
  }

  repaint(): void {
    const muted = isMuted();
    this.glyph.clear();
    this.glyph.fillStyle(muted ? DIM : PAPER_INK, 1);
    for (const [x, y, w, h] of SPEAKER) {
      this.glyph.fillRect(x, y, w, h);
    }
    if (muted) {
      this.glyph.fillStyle(AMBER, 1);
      for (const [x, y] of CROSS) {
        this.glyph.fillRect(x, y, 2, 2);
      }
    } else {
      for (const [x, y, w, h] of WAVES) {
        this.glyph.fillRect(x, y, w, h);
      }
    }
  }
}
