import { describe, expect, it } from 'vitest';
import {
  CREAK_FILES,
  CREAK_MAX_MS,
  CREAK_MIN_MS,
  creakDelayMs,
} from './creaks';
import { hashSeed } from './lightFlicker';
import { variantFor } from './variants';

describe('creakDelayMs', () => {
  it('pins the 30–50 s band', () => {
    expect(CREAK_MIN_MS).toBe(30000);
    expect(CREAK_MAX_MS).toBe(50000);
  });

  it('stays inside the band for the first 50 events', () => {
    const seed = hashSeed('house-creaks');
    for (let i = 0; i < 50; i++) {
      const delay = creakDelayMs(seed, i);
      expect(delay).toBeGreaterThanOrEqual(CREAK_MIN_MS);
      expect(delay).toBeLessThanOrEqual(CREAK_MAX_MS);
    }
  });

  it('is a pure function of seed and index across fresh seedings', () => {
    expect(creakDelayMs(hashSeed('house-creaks'), 7)).toBe(
      creakDelayMs(hashSeed('house-creaks'), 7),
    );
  });

  it('produces a varied sequence, not a constant spacing', () => {
    const seed = hashSeed('house-creaks');
    const delays = Array.from({ length: 50 }, (_, i) => creakDelayMs(seed, i));
    expect(new Set(delays).size).toBeGreaterThan(1);
  });
});

describe('CREAK_FILES', () => {
  it('cycles creak_1 then creak_2 in declaration order', () => {
    expect(CREAK_FILES).toEqual(['creak_1', 'creak_2']);
    expect(CREAK_FILES[0 % CREAK_FILES.length]).toBe('creak_1');
    expect(CREAK_FILES[1 % CREAK_FILES.length]).toBe('creak_2');
    expect(CREAK_FILES[2 % CREAK_FILES.length]).toBe('creak_1');
  });

  it('matches the variants.ts rotation idiom', () => {
    expect(variantFor(1, CREAK_FILES)).toBe(CREAK_FILES[0]);
    expect(variantFor(2, CREAK_FILES)).toBe(CREAK_FILES[1]);
    expect(variantFor(3, CREAK_FILES)).toBe(CREAK_FILES[0]);
  });
});
