import { describe, expect, it } from 'vitest';
import {
  MUTE_KEY,
  applyStoredMute,
  isMuted,
  mutedFromStorage,
  toggleMuteState,
  writeMuted,
} from './mute';

function store(initial: Record<string, string> = {}) {
  const data: Record<string, string> = { ...initial };
  return {
    data,
    getItem(key: string): string | null {
      return key in data ? data[key] : null;
    },
    setItem(key: string, value: string): void {
      data[key] = value;
    },
  };
}

describe('MUTE_KEY', () => {
  it('is the contracted storage key', () => {
    expect(MUTE_KEY).toBe('darkfolio:muted');
  });
});

describe('mutedFromStorage', () => {
  it('reads only the exact string "1" as muted', () => {
    expect(mutedFromStorage(store({ 'darkfolio:muted': '1' }))).toBe(true);
  });

  it('reads "0", garbage and a missing key as un-muted', () => {
    for (const value of ['0', 'yes', '{}', '', 'true', '1 ', '01']) {
      expect(mutedFromStorage(store({ 'darkfolio:muted': value }))).toBe(false);
    }
    expect(mutedFromStorage(store())).toBe(false);
  });

  it('reads a storage that throws on get as un-muted', () => {
    const hostile = {
      getItem() {
        throw new Error('SecurityError: private mode');
      },
      setItem() {},
    };
    expect(() => mutedFromStorage(hostile)).not.toThrow();
    expect(mutedFromStorage(hostile)).toBe(false);
  });
});

describe('applyStoredMute', () => {
  it('syncs the in-memory flag from storage and returns it', () => {
    expect(applyStoredMute(store({ 'darkfolio:muted': '1' }))).toBe(true);
    expect(isMuted()).toBe(true);

    expect(applyStoredMute(store())).toBe(false);
    expect(isMuted()).toBe(false);
  });
});

describe('writeMuted', () => {
  it('emits exactly "1" or "0" under the contracted key', () => {
    const s = store();
    writeMuted(s, true);
    expect(s.data[MUTE_KEY]).toBe('1');
    writeMuted(s, false);
    expect(s.data[MUTE_KEY]).toBe('0');
  });
});

describe('toggleMuteState', () => {
  it('flips, persists and returns the new value', () => {
    const s = store();
    applyStoredMute(s);

    expect(toggleMuteState(s)).toBe(true);
    expect(isMuted()).toBe(true);
    expect(s.data[MUTE_KEY]).toBe('1');

    expect(toggleMuteState(s)).toBe(false);
    expect(isMuted()).toBe(false);
    expect(s.data[MUTE_KEY]).toBe('0');
  });

  it('round-trips through a fresh read of the same storage', () => {
    const s = store();
    applyStoredMute(s);
    toggleMuteState(s);

    expect(mutedFromStorage(s)).toBe(true);
    expect(applyStoredMute(s)).toBe(true);
  });

  it('keeps flipping in-memory when storage rejects the write', () => {
    const readOnly = {
      getItem: () => null,
      setItem() {
        throw new Error('QuotaExceededError');
      },
    };
    applyStoredMute(readOnly);
    expect(() => toggleMuteState(readOnly)).not.toThrow();
    expect(isMuted()).toBe(true);
  });
});
