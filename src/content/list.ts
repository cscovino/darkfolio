import type { Entry } from '@/content/entries';

type OrderedEntry = Entry & { order: number };

export function sortEntries(items: { data: OrderedEntry }[]): Entry[] {
  return [...items]
    .sort(
      (a, b) =>
        a.data.order - b.data.order || a.data.title.localeCompare(b.data.title),
    )
    .map(({ data: { title, description, href } }) => ({
      title,
      description,
      href,
    }));
}
