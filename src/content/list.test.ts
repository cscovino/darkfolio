import { describe, expect, it } from 'vitest';
import { sortEntries } from './list';

describe('sortEntries', () => {
  it('sorts ascending by order without mutating the input', () => {
    const items = [
      { data: { title: 'Third', description: 'c', order: 3 } },
      { data: { title: 'First', description: 'a', order: 1 } },
      { data: { title: 'Second', description: 'b', order: 2 } },
    ];
    const snapshot = items.map((item) => item.data.title);

    const result = sortEntries(items);

    expect(result.map((entry) => entry.title)).toEqual([
      'First',
      'Second',
      'Third',
    ]);
    expect(items.map((item) => item.data.title)).toEqual(snapshot);
  });

  it('breaks equal-order ties by title', () => {
    const items = [
      { data: { title: 'Zebra', description: 'z', order: 1 } },
      { data: { title: 'Alpha', description: 'a', order: 1 } },
    ];

    const result = sortEntries(items);

    expect(result.map((entry) => entry.title)).toEqual(['Alpha', 'Zebra']);
  });

  it('maps entries to the Entry shape and drops order', () => {
    const result = sortEntries([
      {
        data: {
          title: 'Darkfolio',
          description: 'This house.',
          href: 'https://example.com',
          order: 1,
        },
      },
    ]);

    expect(result).toEqual([
      {
        title: 'Darkfolio',
        description: 'This house.',
        href: 'https://example.com',
      },
    ]);
    expect('order' in result[0]).toBe(false);
  });

  it('keeps href undefined for href-less entries', () => {
    const result = sortEntries([
      { data: { title: 'Skills', description: 'no link', order: 1 } },
    ]);

    expect(result[0].href).toBeUndefined();
  });

  it('returns an empty array for empty input', () => {
    expect(sortEntries([])).toEqual([]);
  });
});
