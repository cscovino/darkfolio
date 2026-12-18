import type { InteractableDef } from '../data/interactables';
import type { Rect, RoomId } from './currentRoom';

export const REACH = 32;

// Full audio level within one tile of the object; zero at the reach edge.
export const FULL_DIST = 16;

function axisGaps(a: Rect, b: Rect): { x: number; y: number } {
  return {
    x: Math.max(0, Math.max(a.x - (b.x + b.w), b.x - (a.x + a.w))),
    y: Math.max(0, Math.max(a.y - (b.y + b.h), b.y - (a.y + a.h))),
  };
}

/**
 * The badge's own rect-gap distance, shared by the E-badge gate and the
 * proximity audio (D-21/D-22: the audible promise matches the visible
 * affordance because both read this one arithmetic path).
 */
export function gapDistance(objRect: Rect, playerRect: Rect): number {
  const gap = axisGaps(playerRect, objRect);
  return Math.hypot(gap.x, gap.y);
}

/** Linear ramp: 1 inside fullDist, 0 at REACH, clamped between. */
export function proximityVolumeAt(dist: number, fullDist: number): number {
  if (dist <= fullDist) return 1;
  if (dist >= REACH) return 0;
  return 1 - (dist - fullDist) / (REACH - fullDist);
}

export function nearestInRange(
  objects: InteractableDef[],
  playerRect: Rect,
  room: RoomId,
): InteractableDef | null {
  let best: InteractableDef | null = null;
  let bestDist = Number.POSITIVE_INFINITY;
  for (const obj of objects) {
    if (obj.room !== room) continue;
    const gap = axisGaps(playerRect, obj.rect);
    if (gap.x > REACH || gap.y > REACH) continue;
    // Strict < keeps the first declaration on equal-distance ties.
    const dist = gapDistance(obj.rect, playerRect);
    if (dist < bestDist) {
      best = obj;
      bestDist = dist;
    }
  }
  return best;
}
