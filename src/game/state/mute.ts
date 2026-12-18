export const MUTE_KEY = 'darkfolio:muted';

export type StorageLike = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

let muted = false;

export function isMuted(): boolean {
  return muted;
}

// Only the exact string "1" counts as muted: a missing key, a null read, garbage or a
// storage that throws (private mode) all read un-muted, so a hostile value can never
// crash boot or lock the UI.
export function mutedFromStorage(store: StorageLike): boolean {
  try {
    return store.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

export function applyStoredMute(store: StorageLike): boolean {
  muted = mutedFromStorage(store);
  return muted;
}

export function writeMuted(store: StorageLike, value: boolean): void {
  try {
    store.setItem(MUTE_KEY, value ? '1' : '0');
  } catch {
    // A rejected write (quota, private mode) leaves the flip in force for this page.
  }
}

export function toggleMuteState(store: StorageLike): boolean {
  muted = !muted;
  writeMuted(store, muted);
  return muted;
}
