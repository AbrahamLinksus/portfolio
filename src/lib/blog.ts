// Everything the blog pages need, built from the Markdown files in src/content/blog/.
import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'blog'>;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const COLORS = ['pink', 'teal', 'yellow', 'orange', 'lime'] as const;

/** "24 Nov 2026". Dates are read as UTC so the day never shifts with the build machine's time zone. */
export const formatDate = (d: Date) => `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;

/** Whole minutes to read, at about 200 words a minute, never less than 1. */
export const readMinutes = (body = '') => Math.max(1, Math.round(body.split(/\s+/).filter(Boolean).length / 200));

export type BlogItem = {
  post: Post;
  /** 1 for the oldest post, counting up. Stays put when newer posts are added. */
  number: number;
  color: (typeof COLORS)[number];
  minutes: number;
};

/**
 * Published posts, newest first. Left out: drafts, and posts dated after today (UTC).
 * A future-dated post appears on the first site rebuild on or after its date.
 */
export async function getPosts(): Promise<BlogItem[]> {
  const today = new Date();
  const all = (await getCollection('blog'))
    .filter((p) => !p.data.draft && p.data.date.getTime() <= today.getTime())
    .sort((a, b) => a.data.date.getTime() - b.data.date.getTime() || a.id.localeCompare(b.id));
  return all
    .map((post, i) => ({ post, number: i + 1, color: COLORS[i % COLORS.length], minutes: readMinutes(post.body) }))
    .reverse();
}

export const tagSlug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Every tag with how many posts use it, most used first. */
export function tagCounts(items: BlogItem[]) {
  const counts = new Map<string, number>();
  for (const { post } of items) for (const t of post.data.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}
