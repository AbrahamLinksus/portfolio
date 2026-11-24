// Share image for the blog list page.
import type { APIRoute } from 'astro';
import { ogCard, pngResponse } from '../../lib/og-card';

export const GET: APIRoute = async () => pngResponse(await ogCard({ title: 'Blog: a collection of my ideas', kicker: 'jakeroberts.vercel.app', tags: ['Ideas', 'Projects', 'Notes'], color: 'teal' }));
