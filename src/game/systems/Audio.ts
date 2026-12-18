import type Phaser from 'phaser';
import { type StorageLike, isMuted, toggleMuteState } from '../state/mute';

export const AMBIENT_VOL = 0.3;
export const SFX_VOL = 0.7;
export const MUTE_FADE_MS = 200;

export const AMBIENT_KEYS = ['house_drone', 'wind'];

export const SFX_KEYS = [
  'footstep_hard',
  'footstep_soft',
  'door_creak',
  'computer_boot',
  'lamp_clack',
  'phone_ring',
  'tv_static',
  'type_blip',
  'creak_1',
  'creak_2',
];

export type AudioManager = {
  startAmbient(): void;
  play(key: string, extra?: Phaser.Types.Sound.SoundConfig): void;
  stopKey(key: string): void;
  startLoop(key: string, volume: number): LoopHandle | null;
  stopLoop(handle: LoopHandle | null): void;
  isLoopPlaying(handle: LoopHandle | null): boolean;
  toggleMute(): void;
  applyMutedNow(): void;
  update(deltaMs: number): void;
  muted(): boolean;
};

// The concrete sounds (WebAudio, HTML5 and NoAudio alike) all provide these,
// but the shipped .d.ts keeps setVolume off the BaseSound abstraction — the
// engine-scoped cast below is the one place that bridges the gap, so scene
// handle use stays type-clean (same class as plan 01's manager-volume fix).
export type LoopHandle = {
  readonly key: string;
  readonly isPlaying: boolean;
  pendingRemove: boolean;
  play(): boolean;
  stop(): boolean;
  destroy(): void;
  setVolume(value: number): void;
};

// Moves the master bus toward its target inside one fade window of any length:
// a quarter of the window crosses a quarter of the bus, and the last step clamps
// exactly on the target so landing is observable (current === target).
export function fadeNext(
  current: number,
  target: number,
  deltaMs: number,
  fadeMs: number,
): number {
  const step = deltaMs / fadeMs;
  return target > current
    ? Math.min(target, current + step)
    : Math.max(target, current - step);
}

let engine: AudioManager | null = null;

// One manager over the game-global SoundManager: the first call (the boot gate)
// constructs it, every later call (a room scene) gets the same instance, so the
// ambient loops are never re-added by a scene transition.
export function audioEngine(
  sound: Phaser.Sound.BaseSoundManager,
  storage: StorageLike,
): AudioManager {
  if (!engine) engine = createEngine(sound, storage);
  return engine;
}

function createEngine(
  sound: Phaser.Sound.BaseSoundManager,
  storage: StorageLike,
): AudioManager {
  const loops: Phaser.Sound.BaseSound[] = [];
  const proximityLoops = new Map<string, LoopHandle>();
  const oneshots = new Map<string, Phaser.Sound.BaseSound>();
  let target = 1;
  let proofOfLife = false;
  let started = false;

  // D-04: an audio file that never loaded is simply absent from the cache, so
  // every call site below no-ops instead of throwing.
  function loaded(key: string): boolean {
    return sound.game.cache.audio.exists(key);
  }

  function startAmbient(): void {
    if (started) return;
    started = true;
    for (const key of AMBIENT_KEYS) {
      if (!loaded(key)) continue;
      const loop = sound.add(key, { loop: true, volume: AMBIENT_VOL });
      loop.play();
      loops.push(loop);
    }
    applyMutedNow();
  }

  // Latest-wins per key: a file longer than its own trigger interval (a step
  // every ~400 ms, a ring burst every 6 s) stacks instances into mud.
  // BaseSoundManager has no typed get() — same .d.ts gap class as the
  // volume accessor — so the engine tracks each key's live instance itself.
  function play(key: string, extra?: Phaser.Types.Sound.SoundConfig): void {
    if (isMuted() || !loaded(key)) return;
    oneshots.get(key)?.stop();
    const oneShot = sound.add(key, { volume: SFX_VOL, ...extra });
    oneShot.play();
    oneshots.set(key, oneShot);
  }

  function stopKey(key: string): void {
    oneshots.get(key)?.stop();
  }

  // Retained-loop API for the proximity surfaces (D-21/D-22): one instance per
  // key, started exactly once per radius-entry. While one is live, a repeat
  // call returns it without replaying, so a dwelling player never hears a
  // restart; nothing at all starts audibly while muted — the scene's
  // next-frame check re-arms naturally on the first unmuted frame.
  function startLoop(key: string, volume: number): LoopHandle | null {
    if (isMuted() || !loaded(key)) return null;
    const live = proximityLoops.get(key);
    if (live && !live.pendingRemove) return live;
    const loop = sound.add(key, {
      loop: true,
      volume,
    }) as unknown as LoopHandle;
    loop.play();
    proximityLoops.set(key, loop);
    return loop;
  }

  function stopLoop(handle: LoopHandle | null): void {
    if (!handle) return;
    if (proximityLoops.get(handle.key) === handle) {
      proximityLoops.delete(handle.key);
    }
    // destroy() stops the sound and marks the instance for removal from the
    // manager's array — stop-and-drop, never park a silent instance (T-5-09).
    handle.destroy();
  }

  function isLoopPlaying(handle: LoopHandle | null): boolean {
    return handle?.isPlaying ?? false;
  }

  // Fade-free application used at boot and after the ambient start, so a stored
  // mute means silence from the first audible frame.
  function applyMutedNow(): void {
    const muted = isMuted();
    target = muted ? 0 : 1;
    sound.volume = target;
    for (const loop of loops) {
      if (muted && loop.isPlaying) loop.pause();
      else if (!muted && loop.isPaused) loop.resume();
    }
  }

  function toggleMute(): void {
    if (toggleMuteState(storage)) {
      target = 0;
      proofOfLife = false;
      return;
    }
    // Un-mute resumes in place before the fade-up, so the bed returns
    // mid-position instead of restarting (D-27).
    for (const loop of loops) {
      if (loop.isPaused) loop.resume();
    }
    target = 1;
    proofOfLife = true;
  }

  function update(deltaMs: number): void {
    const next = fadeNext(sound.volume, target, deltaMs, MUTE_FADE_MS);
    if (next !== sound.volume) sound.volume = next;
    if (next !== target) return;

    if (target === 0) {
      for (const loop of loops) {
        if (loop.isPlaying) loop.pause();
      }
      return;
    }
    if (proofOfLife) {
      proofOfLife = false;
      play('lamp_clack');
    }
  }

  return {
    startAmbient,
    play,
    stopKey,
    startLoop,
    stopLoop,
    isLoopPlaying,
    toggleMute,
    applyMutedNow,
    update,
    muted: isMuted,
  };
}
