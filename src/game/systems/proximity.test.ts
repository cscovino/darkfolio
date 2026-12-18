import { describe, expect, it } from 'vitest';
import { INTERACTABLES, type InteractableDef } from '../data/interactables';
import type { Rect, RoomId } from './currentRoom';
import {
  FULL_DIST,
  REACH,
  gapDistance,
  nearestInRange,
  proximityVolumeAt,
} from './proximity';

function def(id: string, room: RoomId, rect: Rect): InteractableDef {
  return {
    id,
    room,
    rect,
    verb: 'POKE',
    speakerTag: '[X]',
    dialogPool: ['Hi.'],
  };
}

const body = (x: number, y: number): Rect => ({ x, y, w: 32, h: 32 });

describe('nearestInRange', () => {
  it('finds the computer at the closest standing spot at the desk', () => {
    const hit = nearestInRange(INTERACTABLES, body(504, 52), 'office');
    expect(hit?.id).toBe('computer');
  });

  it('counts an exact 32px gap as in range', () => {
    const hit = nearestInRange(INTERACTABLES, body(504, 69), 'office');
    expect(hit?.id).toBe('computer');
  });

  it('rejects a 33px gap', () => {
    expect(nearestInRange(INTERACTABLES, body(504, 70), 'office')).toBeNull();
  });

  it('rejects an office object from another room', () => {
    expect(nearestInRange(INTERACTABLES, body(504, 52), 'living')).toBeNull();
    expect(nearestInRange(INTERACTABLES, body(504, 52), 'bedroom')).toBeNull();
  });

  it('returns the nearer of two in-range objects', () => {
    const near: InteractableDef = def('near', 'office', {
      x: 508,
      y: 60,
      w: 4,
      h: 4,
    });
    const hit = nearestInRange(
      [INTERACTABLES[0], near],
      body(504, 52),
      'office',
    );
    expect(hit?.id).toBe('near');
  });

  it('breaks equal-gap ties by declaration order', () => {
    const a = def('a', 'office', { x: 400, y: 100, w: 20, h: 14 });
    const b = def('b', 'office', { x: 400, y: 100, w: 20, h: 14 });
    expect(nearestInRange([a, b], body(394, 121), 'office')?.id).toBe('a');
    expect(nearestInRange([b, a], body(394, 121), 'office')?.id).toBe('b');
  });

  it('returns null when nothing is declared', () => {
    expect(nearestInRange([], body(504, 52), 'office')).toBeNull();
  });
});

describe('bedroom phone vs bedroom lamp selection', () => {
  it('selects the phone below the nightstand', () => {
    expect(nearestInRange(INTERACTABLES, body(80, 286), 'bedroom')?.id).toBe(
      'phone',
    );
  });

  it('keeps the bedroom lamp selectable below its bulb', () => {
    expect(nearestInRange(INTERACTABLES, body(112, 286), 'bedroom')?.id).toBe(
      'bedroom-lamp',
    );
  });
});

describe('INTERACTABLES registry', () => {
  it('pins the computer entry to the office desk', () => {
    const computer = INTERACTABLES.find((o) => o.id === 'computer');
    expect(computer?.room).toBe('office');
    expect(computer?.rect).toEqual({ x: 510, y: 23, w: 20, h: 14 });
    expect(computer?.verb).toBe('BOOT UP');
    expect(computer?.overlay).toBe('/projects');
    expect(computer?.dialogPool).toHaveLength(3);
    expect(computer?.statusPool).toHaveLength(3);
  });
});

describe('gapDistance', () => {
  const obj: Rect = { x: 100, y: 100, w: 10, h: 10 };

  it('is zero for touching rects', () => {
    expect(gapDistance(obj, { x: 110, y: 100, w: 32, h: 32 })).toBe(0);
  });

  it('is the clear gap for a rect 32 px to the right', () => {
    expect(gapDistance(obj, { x: 142, y: 100, w: 32, h: 32 })).toBe(32);
  });

  it('takes the hypot of both axis gaps at a corner', () => {
    expect(gapDistance(obj, { x: 120, y: 120, w: 32, h: 32 })).toBeCloseTo(
      Math.hypot(10, 10),
      12,
    );
  });

  it('reproduces the badge gate distance at the exact reach edge', () => {
    const computer = INTERACTABLES.find((o) => o.id === 'computer');
    // body(504, 69) is the "exact 32 px gap counts as in range" fixture above.
    expect(gapDistance(computer?.rect as Rect, body(504, 69))).toBe(32);
  });
});

describe('proximity ramp constants', () => {
  it('pins the shared reach gate and the one-tile full level', () => {
    expect(REACH).toBe(32);
    expect(FULL_DIST).toBe(16);
  });
});

describe('proximityVolumeAt', () => {
  it('is full inside one tile, linear to zero, and clamped both ends', () => {
    expect(proximityVolumeAt(0, FULL_DIST)).toBe(1);
    expect(proximityVolumeAt(FULL_DIST, FULL_DIST)).toBe(1);
    expect(proximityVolumeAt(24, FULL_DIST)).toBe(0.5);
    expect(proximityVolumeAt(REACH, FULL_DIST)).toBe(0);
    expect(proximityVolumeAt(40, FULL_DIST)).toBe(0);
  });
});
