// Lamp on/off is in-memory ONLY (D-16): no browser-storage surface, no import of
// one. Reload returns all-on because absent keys read on — the default needs no
// init loop. Shape mirrors variants.ts (module-level map + resettable).
let lampOn: Record<string, boolean> = {};

export function isLampOn(id: string): boolean {
  return lampOn[id] !== false;
}

export function toggleLamp(id: string): boolean {
  const next = !isLampOn(id);
  lampOn[id] = next;
  return next;
}

export function resetLamps(): void {
  lampOn = {};
}
