export const STEP_PX = 48;

// Module-level carry, variants.ts-counters precedent: the scene feeds measured
// per-frame displacement, never a ticker or key state (D-17).
let carry = 0;

// At most ONE step per call: a 96 px frame (burst/teleport) lands one step now
// and leaves the second interval pending, so sounds never machine-gun (AUD-02).
export function advanceStep(movedPx: number): boolean {
  carry += movedPx;
  if (carry < STEP_PX) return false;
  carry -= STEP_PX;
  return true;
}

export function resetFootsteps(): void {
  carry = 0;
}
