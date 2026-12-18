import { describe, expect, it } from 'vitest';
import { INTERACTABLES } from './interactables';
import { LIGHTS } from './lights';

function row(id: string) {
  const found = INTERACTABLES.find((o) => o.id === id);
  if (!found) throw new Error(`interactable '${id}' row missing`);
  return found;
}

describe('INTERACTABLES route map', () => {
  it('maps host objects to their overlay routes', () => {
    const hostRoutes = Object.fromEntries(
      INTERACTABLES.filter((o) => o.overlay !== undefined).map((o) => [
        o.id,
        o.overlay,
      ]),
    );

    expect(hostRoutes).toEqual({
      computer: '/projects',
      bookshelf: '/skills',
      phone: '/contact',
    });
  });

  it('keeps the TV as the only dialog-only object (no overlay, but a pool)', () => {
    const dialogOnlyIds = INTERACTABLES.filter(
      (o) => o.overlay === undefined && o.dialogPool !== undefined,
    )
      .map((o) => o.id)
      .toSorted();

    expect(dialogOnlyIds).toEqual(['tv']);
  });
});

describe('INTERACTABLES dialog pools', () => {
  it('gives every dialog-bearing object at least one variant', () => {
    const emptyPoolIds = INTERACTABLES.filter(
      (o) => o.dialogPool !== undefined && o.dialogPool.length === 0,
    )
      .map((o) => o.id)
      .toSorted();

    expect(emptyPoolIds).toEqual([]);
  });

  it('keeps speakerTag and dialogPool co-present on every row', () => {
    const mismatched = INTERACTABLES.filter(
      (o) => (o.speakerTag === undefined) !== (o.dialogPool === undefined),
    ).map((o) => o.id);

    expect(mismatched).toEqual([]);
  });
});

describe('lamp toggle rows (D-13/D-14)', () => {
  it('are exactly the three LIGHTS lamp ids with verb TOGGLE and no dialog data', () => {
    const toggleIds = INTERACTABLES.filter((o) => o.verb === 'TOGGLE')
      .map((o) => o.id)
      .toSorted();

    expect(toggleIds).toEqual(['bedroom-lamp', 'living-lamp', 'office-lamp']);
    // id unification: TOGGLE ids == LIGHTS kind-'lamp' ids — no mapping table (D-13).
    expect(toggleIds).toEqual(
      LIGHTS.filter((l) => l.kind === 'lamp')
        .map((l) => l.id)
        .toSorted(),
    );

    for (const id of toggleIds) {
      const o = row(id);
      expect(o.speakerTag).toBeUndefined();
      expect(o.dialogPool).toBeUndefined();
      expect(o.overlay).toBeUndefined();
    }
  });

  it('pins the living rect literal and derives office/bedroom from LIGHTS centres', () => {
    // Living: Phase-3 stored top-left literal; its centre (520,328) sits 4px off
    // the LIGHTS centre (520,324) by design — EXCLUDED from centre equality below.
    expect(row('living-lamp').rect).toEqual({ x: 512, y: 320, w: 16, h: 16 });
    // Office + bedroom: top-left == LIGHTS centre − 8, derived in-test (coordinate contract).
    for (const id of ['office-lamp', 'bedroom-lamp']) {
      const light = LIGHTS.find((l) => l.id === id);
      if (!light) throw new Error(`light '${id}' missing`);
      expect(row(id).rect).toEqual({
        x: light.x - 8,
        y: light.y - 8,
        w: 16,
        h: 16,
      });
    }
  });
});
