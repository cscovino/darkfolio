import { describe, expect, it } from 'vitest';
import { STEP_PX, advanceStep, resetFootsteps } from './footsteps';

describe('advanceStep', () => {
  it('pins the ~48 px stride band', () => {
    expect(STEP_PX).toBe(48);
  });

  it('steps exactly once the carry reaches STEP_PX', () => {
    resetFootsteps();
    expect(advanceStep(47)).toBe(false);
    expect(advanceStep(1)).toBe(true);
  });

  it('is silent with a clean carry', () => {
    resetFootsteps();
    expect(advanceStep(0)).toBe(false);
  });

  it('emits at most one step per call — a 96 px frame lands one now, one next', () => {
    resetFootsteps();
    expect(advanceStep(96)).toBe(true);
    expect(advanceStep(0)).toBe(true);
    expect(advanceStep(0)).toBe(false);
  });

  it('resetFootsteps clears a pending interval', () => {
    advanceStep(47);
    resetFootsteps();
    expect(advanceStep(0)).toBe(false);
  });
});
