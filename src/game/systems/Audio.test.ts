import type Phaser from 'phaser';
import { describe, expect, it } from 'vitest';
import { toggleMuteState } from '../state/mute';
import { type LoopHandle, MUTE_FADE_MS, audioEngine, fadeNext } from './Audio';

// Framework-free fake per the movement.test precedent: records add/play/stop
// calls against the shape the engine touches, cast over the manager type at
// the one audioEngine() boundary.
type FakeSound = {
  readonly key: string;
  readonly isPlaying: boolean;
  pendingRemove: boolean;
  playCount: number;
  volume: number;
  play(): boolean;
  stop(): boolean;
  destroy(): void;
  setVolume(value: number): void;
};

const CACHE_KEYS = ['tv_static', 'phone_ring'];

function makeFakeEngine() {
  const sounds: FakeSound[] = [];
  const manager = {
    volume: 1,
    game: {
      cache: { audio: { exists: (key: string) => CACHE_KEYS.includes(key) } },
    },
    add(key: string): FakeSound {
      const sound = {
        key,
        isPlaying: false,
        pendingRemove: false,
        playCount: 0,
        volume: 1,
        play() {
          this.isPlaying = true;
          this.playCount++;
          return true;
        },
        stop() {
          this.isPlaying = false;
          return true;
        },
        destroy() {
          this.isPlaying = false;
          this.pendingRemove = true;
        },
        setVolume(value: number) {
          this.volume = value;
        },
      };
      sounds.push(sound);
      return sound;
    },
  };
  const storage = {
    items: new Map<string, string>(),
    getItem(key: string): string | null {
      return this.items.get(key) ?? null;
    },
    setItem(key: string, value: string): void {
      this.items.set(key, value);
    },
  };
  const engine = audioEngine(
    manager as unknown as Phaser.Sound.BaseSoundManager,
    storage,
  );
  return { engine, sounds, storage };
}

describe('fadeNext', () => {
  it('crosses the whole bus in one fade window', () => {
    expect(fadeNext(1, 0, MUTE_FADE_MS, MUTE_FADE_MS)).toBe(0);
    expect(fadeNext(0, 1, MUTE_FADE_MS, MUTE_FADE_MS)).toBe(1);
  });

  it('moves a fraction of the bus per fraction of the window', () => {
    expect(fadeNext(1, 0, 50, 200)).toBe(0.75);
    expect(fadeNext(0, 1, 50, 200)).toBe(0.25);
    expect(fadeNext(0.4, 1, 50, 200)).toBeCloseTo(0.65, 12);
    expect(fadeNext(0.4, 0, 50, 200)).toBeCloseTo(0.15, 12);
  });

  it('clamps exactly on the target instead of overshooting', () => {
    expect(fadeNext(0.05, 0, 100, 200)).toBe(0);
    expect(fadeNext(0.95, 1, 100, 200)).toBe(1);
    expect(fadeNext(0, 0, 16, 200)).toBe(0);
    expect(fadeNext(1, 1, 16, 200)).toBe(1);
  });

  it('is monotone and lands within one frame of the fade window', () => {
    const seen: number[] = [];
    let v = 1;
    let ms = 0;
    while (v > 0 && ms < 1000) {
      seen.push(v);
      ms += 16;
      v = fadeNext(v, 0, 16, 200);
    }
    expect(v).toBe(0);
    expect(seen).toEqual([...seen].sort((a, b) => b - a));
    expect(ms).toBeGreaterThanOrEqual(MUTE_FADE_MS);
    expect(ms).toBeLessThan(MUTE_FADE_MS + 16);
  });

  it('re-targets from wherever the bus currently sits (latest wins)', () => {
    const half = fadeNext(1, 0, 100, 200);
    expect(half).toBe(0.5);
    expect(fadeNext(half, 1, 100, 200)).toBe(1);
    expect(fadeNext(half, 0, 100, 200)).toBe(0);
  });
});

// The engine is a module singleton, so one fake manager backs every case;
// vitest isolates files, keeping this engine and mute state private to here.
const fake = makeFakeEngine();

describe('proximity loop lifecycle', () => {
  let loop: LoopHandle | null = null;

  it('starts one retained instance and returns it without replaying', () => {
    loop = fake.engine.startLoop('tv_static', 0.7);
    expect(loop).not.toBeNull();
    expect(fake.sounds).toHaveLength(1);
    expect(fake.engine.isLoopPlaying(loop)).toBe(true);

    const again = fake.engine.startLoop('tv_static', 0.7);
    expect(again).toBe(loop);
    expect(fake.sounds).toHaveLength(1);
    expect(fake.sounds[0].playCount).toBe(1);
  });

  it('returns null for a cache-absent key', () => {
    expect(fake.engine.startLoop('no_such_key', 0.7)).toBeNull();
    expect(fake.sounds).toHaveLength(1);
  });

  it('stopLoop drops the instance so the next start is a fresh listen', () => {
    fake.engine.stopLoop(loop);
    expect(loop?.pendingRemove).toBe(true);
    expect(fake.engine.isLoopPlaying(loop)).toBe(false);

    const fresh = fake.engine.startLoop('tv_static', 0.7);
    expect(fresh).not.toBe(loop);
    expect(fake.sounds).toHaveLength(2);
    fake.engine.stopLoop(fresh);
  });

  it('stopLoop tolerates a null handle', () => {
    expect(() => fake.engine.stopLoop(null)).not.toThrow();
  });

  it('starts nothing audible while muted and re-arms after un-mute', () => {
    toggleMuteState(fake.storage);
    const before = fake.sounds.length;
    expect(fake.engine.startLoop('phone_ring', 0.7)).toBeNull();
    expect(fake.sounds).toHaveLength(before);

    toggleMuteState(fake.storage);
    const ring = fake.engine.startLoop('phone_ring', 0.7);
    expect(ring).not.toBeNull();
    expect(fake.sounds).toHaveLength(before + 1);
    fake.engine.stopLoop(ring);
  });
});

describe('one-shot play', () => {
  it('restarts a key instead of stacking instances (latest wins)', () => {
    const before = fake.sounds.length;
    fake.engine.play('phone_ring');
    fake.engine.play('phone_ring');
    expect(fake.sounds).toHaveLength(before + 2);
    const [first, second] = fake.sounds.slice(-2);
    expect(first.isPlaying).toBe(false);
    expect(second.isPlaying).toBe(true);

    fake.engine.stopKey('phone_ring');
    expect(second.isPlaying).toBe(false);
    expect(() => fake.engine.stopKey('no_such_key')).not.toThrow();
  });
});
