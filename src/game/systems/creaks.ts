import { hash32 } from './lightFlicker';

export const CREAK_MIN_MS = 30000;
export const CREAK_MAX_MS = 50000;
export const CREAK_FILES = ['creak_1', 'creak_2'];

// Event index → inter-creak delay in the 30–50 s band via the flicker
// avalanche mix: pure function of (seed, index), zero randomness and zero
// wall-clock, so the house settles the same way every load (D-11).
export function creakDelayMs(seed: number, index: number): number {
  return CREAK_MIN_MS + (hash32(seed, index) % (CREAK_MAX_MS - CREAK_MIN_MS));
}
