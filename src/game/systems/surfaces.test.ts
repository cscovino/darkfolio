import { describe, expect, it } from 'vitest';
import {
  BEDROOM_LAYOUT,
  BEDROOM_ORIGIN,
  LIVING_LAYOUT,
  LIVING_ORIGIN,
  OFFICE_LAYOUT,
  OFFICE_ORIGIN,
  type RoomLayout,
} from '../data/rooms';
import { SURFACE_RECTS, surfaceAt } from './surfaces';

type Vec = { x: number; y: number };
const RUGS = [
  {
    layout: LIVING_LAYOUT,
    origin: LIVING_ORIGIN,
    tuple: [88, 8, 48, 16, 0x8b6f5e],
  },
  {
    layout: OFFICE_LAYOUT,
    origin: OFFICE_ORIGIN,
    tuple: [200, 140, 96, 64, 0x46534a],
  },
  {
    layout: BEDROOM_LAYOUT,
    origin: BEDROOM_ORIGIN,
    tuple: [56, 68, 48, 56, 0x31261c],
  },
] as const;

// Mirrors the centre→top-left contract independently of the module under test:
// locate the rug by its FULL decor tuple (colour alone is ambiguous), convert.
function expectedRugRects(): { x: number; y: number; w: number; h: number }[] {
  return RUGS.map(
    ({
      layout,
      origin,
      tuple,
    }: { layout: RoomLayout; origin: Vec; tuple: readonly number[] }) => {
      const found = layout.decor.find((d) => d.every((v, i) => v === tuple[i]));
      if (!found)
        throw new Error(`rug tuple ${tuple.join(',')} missing from decor`);
      const [cx, cy, w, h] = found;
      return { x: origin.x + cx - w / 2, y: origin.y + cy - h / 2, w, h };
    },
  );
}

describe('SURFACE_RECTS', () => {
  it('equals the conversion computed from the live rooms.ts tuples', () => {
    expect(SURFACE_RECTS).toEqual(expectedRugRects());
  });

  it('pins the converted literals so a coordinate flip fails', () => {
    expect(SURFACE_RECTS).toEqual([
      { x: 384, y: 240, w: 48, h: 16 },
      { x: 472, y: 108, w: 96, h: 64 },
      { x: 32, y: 280, w: 48, h: 56 },
    ]);
  });
});

describe('surfaceAt', () => {
  it('reads soft at each rug centre (origin + tuple xy)', () => {
    for (const { origin, tuple } of RUGS) {
      expect(surfaceAt(origin.x + tuple[0], origin.y + tuple[1])).toBe('soft');
    }
  });

  it('reads hard 1 px outside every rug edge', () => {
    for (const rect of SURFACE_RECTS) {
      expect(surfaceAt(rect.x - 1, rect.y)).toBe('hard');
      expect(surfaceAt(rect.x + rect.w, rect.y)).toBe('hard');
      expect(surfaceAt(rect.x, rect.y - 1)).toBe('hard');
      expect(surfaceAt(rect.x, rect.y + rect.h)).toBe('hard');
    }
  });

  it('reads hard in the yard', () => {
    expect(surfaceAt(160, 120)).toBe('hard');
  });
});
