// RSS feed of published posts, newest first. Drafts and future-dated posts are left out.
import type { APIRoute } from 'astro';
import { getPosts } from '../lib/blog';
import { site } from '../site';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const GET: APIRoute = async ({ site: origin }) => {
  const items = await getPosts();
  const base = origin!.href.replace(/\/$/, '');
  const entries = items
    .map(({ post }) => {
      const d = post.data;
      const link = `${base}/blog/${post.id}`;
      return [
        '    <item>',
        `      <title>${esc(d.title)}</title>`,
        `      <link>${link}</link>`,
        `      <guid isPermaLink="true">${link}</guid>`,
        `      <pubDate>${d.date.toUTCString()}</pubDate>`,
        `      <description>${esc(d.summary)}</description>`,
        ...d.tags.map((t) => `      <category>${esc(t)}</category>`),
        '    </item>',
      ].join('\n');
    })
    .join('\n');
  const latest = items[0]?.post.data.date ?? new Date();
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(site.name)} · Blog</title>
    <link>${base}/blog</link>
    <description>A running collection of ideas: half-formed, half-built, and a few shipped.</description>
    <language>en</language>
    <lastBuildDate>${latest.toUTCString()}</lastBuildDate>
    <atom:link href="${base}/rss.xml" rel="self" type="application/rss+xml" />
${entries}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
