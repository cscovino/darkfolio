import {
  BEDROOM_LAYOUT,
  BEDROOM_ORIGIN,
  LIVING_LAYOUT,
  LIVING_ORIGIN,
  OFFICE_LAYOUT,
  OFFICE_ORIGIN,
  type RoomLayout,
} from '../data/rooms';
import type { Rect, Vec } from './currentRoom';

export type Surface = 'soft' | 'hard';

type DecorTuple = [number, number, number, number, number];

// Rug identity is the FULL centre-anchored decor tuple: colour alone is
// ambiguous (0x8b6f5e repeats across rooms.ts) and a hard-coded index would
// silently re-point a rug on a decor reorder. Conversion per the registry
// convention: top-left = origin + (x, y) - (w, h)/2.
function rugRect(layout: RoomLayout, origin: Vec, tuple: DecorTuple): Rect {
  const found = layout.decor.find((d) => d.every((v, i) => v === tuple[i]));
  if (!found) throw new Error(`surfaces: rug ${tuple.join(',')} not in decor`);
  const [cx, cy, w, h] = found;
  return { x: origin.x + cx - w / 2, y: origin.y + cy - h / 2, w, h };
}

export const SURFACE_RECTS: Rect[] = [
  rugRect(LIVING_LAYOUT, LIVING_ORIGIN, [88, 8, 48, 16, 0x8b6f5e]),
  rugRect(OFFICE_LAYOUT, OFFICE_ORIGIN, [200, 140, 96, 64, 0x46534a]),
  rugRect(BEDROOM_LAYOUT, BEDROOM_ORIGIN, [56, 68, 48, 56, 0x31261c]),
];

/** First-match point-in-rect (roomAt shape): soft inside a rug, hard elsewhere. */
export function surfaceAt(x: number, y: number): Surface {
  for (const rect of SURFACE_RECTS) {
    if (
      x >= rect.x &&
      x < rect.x + rect.w &&
      y >= rect.y &&
      y < rect.y + rect.h
    ) {
      return 'soft';
    }
  }
  return 'hard';
}
