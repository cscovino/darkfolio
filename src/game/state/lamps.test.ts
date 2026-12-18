import { describe, expect, it } from 'vitest';
import { LIGHTS } from '../data/lights';
import { isLampOn, resetLamps, toggleLamp } from './lamps';

describe('lamp on/off state (in-memory only, D-16)', () => {
  it('defaults every LIGHTS lamp id to on', () => {
    resetLamps();
    const lampIds = LIGHTS.filter((l) => l.kind === 'lamp').map((l) => l.id);
    expect(lampIds).toEqual(['living-lamp', 'office-lamp', 'bedroom-lamp']);
    for (const id of lampIds) expect(isLampOn(id)).toBe(true);
  });

  it('flips off then back on, reporting the new state each press', () => {
    resetLamps();
    expect(toggleLamp('office-lamp')).toBe(false);
    expect(isLampOn('office-lamp')).toBe(false);
    expect(toggleLamp('office-lamp')).toBe(true);
    expect(isLampOn('office-lamp')).toBe(true);
  });

  it('resetLamps restores all-on after several flips', () => {
    toggleLamp('living-lamp');
    toggleLamp('bedroom-lamp');
    toggleLamp('bedroom-lamp');
    resetLamps();
    expect(isLampOn('living-lamp')).toBe(true);
    expect(isLampOn('office-lamp')).toBe(true);
    expect(isLampOn('bedroom-lamp')).toBe(true);
  });

  // Absent keys read on-by-default, so an unknown id is indistinguishable from
  // a freshly-reset known one — the map-shape default that makes all-on free.
  it('reads unknown ids as on-by-default', () => {
    resetLamps();
    expect(isLampOn('no-such-lamp')).toBe(true);
  });
});
