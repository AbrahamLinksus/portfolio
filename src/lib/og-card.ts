// Draws a 1200x630 link-preview card (the image LinkedIn, WhatsApp and Slack show) as a PNG at build time.
// satori turns the layout into SVG and resvg turns that into a PNG. The two fonts are bundled in src/assets/fonts.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';

const COLORS: Record<string, string> = { pink: '#f4507a', teal: '#5cc8c0', yellow: '#f6d23a', orange: '#ff8a1f', lime: '#9bdb6a' };

let fonts: { name: string; data: Buffer; weight: 400 | 500; style: 'normal' }[] | undefined;
const loadFonts = async () =>
  (fonts ??= [
    { name: 'Anton', data: await readFile(join(process.cwd(), 'src/assets/fonts/Anton-Regular.woff')), weight: 400, style: 'normal' },
    { name: 'JetBrains Mono', data: await readFile(join(process.cwd(), 'src/assets/fonts/JetBrainsMono-Medium.woff')), weight: 500, style: 'normal' },
  ]);

type Node = { type: string; props: { style?: Record<string, unknown>; children?: unknown } };
const h = (style: Record<string, unknown>, children?: unknown): Node => ({ type: 'div', props: { style: { display: 'flex', ...style }, children } });

export async function ogCard(opts: { title: string; kicker: string; tags?: string[]; status?: string; color?: string }) {
  const accent = COLORS[opts.color ?? 'teal'] ?? COLORS.teal;
  const title = opts.title.toUpperCase();
  // Longer titles get a smaller size so they stay inside three lines.
  const size = title.length > 70 ? 76 : title.length > 44 ? 96 : 124;
  const chip = (text: string, solid: boolean) =>
    h(
      {
        fontFamily: 'JetBrains Mono',
        fontSize: 26,
        padding: '6px 22px',
        borderRadius: 99,
        ...(solid ? { background: accent, color: '#111112' } : { border: '2px solid #f2ece4', color: '#f2ece4', textTransform: 'uppercase' }),
      },
      text,
    );
  const tree = h({ width: 1200, height: 630, boxSizing: 'border-box', background: '#111112', padding: '56px 72px', flexDirection: 'column', justifyContent: 'space-between' }, [
    h({ justifyContent: 'space-between', alignItems: 'center' }, [
      h({ fontFamily: 'JetBrains Mono', fontSize: 26, letterSpacing: 3, color: '#a7a29b', textTransform: 'uppercase' }, opts.kicker),
      h({ width: 84, height: 48, background: '#f2ece4', borderTopLeftRadius: 10, borderBottomLeftRadius: 10, borderTopRightRadius: 99, borderBottomRightRadius: 99 }),
    ]),
    h({ fontFamily: 'Anton', fontSize: size, lineHeight: 0.96, color: '#f2ece4', maxWidth: 1000 }, title),
    h({ gap: 12, alignItems: 'center' }, [
      ...(opts.status ? [chip(opts.status, false)] : []),
      ...(opts.tags ?? []).slice(0, 4).map((t) => chip(t, true)),
    ]),
  ]);
  const svg = await satori(tree as never, { width: 1200, height: 630, fonts: await loadFonts() });
  return new Resvg(svg).render().asPng();
}

export const pngResponse = (png: Uint8Array) => new Response(png, { headers: { 'Content-Type': 'image/png' } });
