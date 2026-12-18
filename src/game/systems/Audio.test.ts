import { describe, expect, it } from 'vitest';
import { MUTE_FADE_MS, fadeNext } from './Audio';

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
