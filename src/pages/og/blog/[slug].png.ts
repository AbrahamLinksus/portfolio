// One share image per published post, drawn from its title and tags.
import type { APIRoute } from 'astro';
import { getPosts } from '../../../lib/blog';
import { ogCard, pngResponse } from '../../../lib/og-card';

export async function getStaticPaths() {
  return (await getPosts()).map((item) => ({ params: { slug: item.post.id }, props: { item } }));
}

export const GET: APIRoute = async ({ props }) => {
  const { post, color } = props.item;
  const d = post.data;
  return pngResponse(await ogCard({ title: d.title, kicker: 'jakeroberts.vercel.app / blog', tags: d.tags, status: d.status, color }));
};
