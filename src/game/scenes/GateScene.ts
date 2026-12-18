import { applyStoredMute } from '@/game/state/mute';
import { type AudioManager, audioEngine } from '@/systems/Audio';
import Phaser from 'phaser';

const FONT = 'ui-monospace, "Courier New", monospace';

export class GateScene extends Phaser.Scene {
  private audio!: AudioManager;
  private keyM!: Phaser.Input.Keyboard.Key;

  constructor() {
    super('GateScene');
  }

  preload(): void {
    // D-04: a sound that isn't there costs one console line and nothing else —
    // boot continues and every later play() for that key no-ops.
    this.load.on('loaderror', (file: Phaser.Loader.File) => {
      console.warn(`audio: missing ${file.url}`);
    });

    this.load.audio('house_drone', [
      '/darkfolio/assets/audio/ambient/house_drone.ogg',
      '/darkfolio/assets/audio/ambient/house_drone.mp3',
    ]);
    this.load.audio('wind', [
      '/darkfolio/assets/audio/ambient/wind.ogg',
      '/darkfolio/assets/audio/ambient/wind.mp3',
    ]);
    this.load.audio('footstep_hard', [
      '/darkfolio/assets/audio/sfx/footstep_hard.ogg',
      '/darkfolio/assets/audio/sfx/footstep_hard.mp3',
    ]);
    this.load.audio('footstep_soft', [
      '/darkfolio/assets/audio/sfx/footstep_soft.ogg',
      '/darkfolio/assets/audio/sfx/footstep_soft.mp3',
    ]);
    this.load.audio('door_creak', [
      '/darkfolio/assets/audio/sfx/door_creak.ogg',
      '/darkfolio/assets/audio/sfx/door_creak.mp3',
    ]);
    this.load.audio('computer_boot', [
      '/darkfolio/assets/audio/sfx/computer_boot.ogg',
      '/darkfolio/assets/audio/sfx/computer_boot.mp3',
    ]);
    this.load.audio('lamp_clack', [
      '/darkfolio/assets/audio/sfx/lamp_clack.ogg',
      '/darkfolio/assets/audio/sfx/lamp_clack.mp3',
    ]);
    this.load.audio('phone_ring', [
      '/darkfolio/assets/audio/sfx/phone_ring.ogg',
      '/darkfolio/assets/audio/sfx/phone_ring.mp3',
    ]);
    this.load.audio('tv_static', [
      '/darkfolio/assets/audio/sfx/tv_static.ogg',
      '/darkfolio/assets/audio/sfx/tv_static.mp3',
    ]);
    this.load.audio('type_blip', [
      '/darkfolio/assets/audio/sfx/type_blip.ogg',
      '/darkfolio/assets/audio/sfx/type_blip.mp3',
    ]);
    this.load.audio('creak_1', [
      '/darkfolio/assets/audio/sfx/creak_1.ogg',
      '/darkfolio/assets/audio/sfx/creak_1.mp3',
    ]);
    this.load.audio('creak_2', [
      '/darkfolio/assets/audio/sfx/creak_2.ogg',
      '/darkfolio/assets/audio/sfx/creak_2.mp3',
    ]);
  }

  create(): void {
    this.audio = audioEngine(this.sound, globalThis.localStorage);
    // The reload comes in through this door, so the stored choice has to be in
    // memory before the first keypress starts the bed — startAmbient applies it
    // to the loops, and LivingRoomScene is too late to be the first read.
    applyStoredMute(globalThis.localStorage);

    const kb = this.input.keyboard as Phaser.Input.Keyboard.KeyboardPlugin;
    this.keyM = kb.addKey('M');

    this.add
      .text(320, 224, 'PRESS ANY KEY', {
        fontFamily: FONT,
        fontSize: '32px',
        fontStyle: 'bold',
        color: '#FFA500',
      })
      .setOrigin(0.5);

    this.add
      .text(320, 256, 'the house is listening', {
        fontFamily: FONT,
        fontSize: '12px',
        color: '#8B6F5E',
      })
      .setOrigin(0.5);

    // D-09: this press is the user gesture the autoplay policy needs, so the
    // bed starts here and nowhere else. The loops ride the global SoundManager
    // into the next scene.
    this.input.keyboard?.once('keydown', () => {
      this.audio.startAmbient();
      this.scene.start('LivingRoomScene');
    });
  }

  update(_time: number, delta: number): void {
    if (Phaser.Input.Keyboard.JustDown(this.keyM)) this.audio.toggleMute();
    this.audio.update(delta);
  }
}
