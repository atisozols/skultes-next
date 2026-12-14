// Ozols Wrapped 2026 — renders one story card as a 1080×1920 PNG.
// Demo: /api/wrapped/card?card=visits&v=41 (sample data from lib/wrapped/demoData.js).

import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import StoryCard from '@/lib/wrapped/StoryCard';
import { findVariant } from '@/lib/wrapped/demoData';

export const runtime = 'nodejs';

const ASSETS = path.join(process.cwd(), 'lib/wrapped/assets');

let assetsPromise;
const loadAssets = () => {
  assetsPromise ??= Promise.all([
    ...[300, 500, 600, 700, 900].map((w) => readFile(path.join(ASSETS, `Inter-${w}.ttf`))),
    readFile(path.join(process.cwd(), 'public/fonts/BakbakOne-Regular.ttf')),
    readFile(path.join(process.cwd(), 'public/logo_red.png')),
  ]).then(([i300, i500, i600, i700, i900, bakbak, logo]) => ({
    fonts: [
      { name: 'Inter', data: i300, weight: 300, style: 'normal' },
      { name: 'Inter', data: i500, weight: 500, style: 'normal' },
      { name: 'Inter', data: i600, weight: 600, style: 'normal' },
      { name: 'Inter', data: i700, weight: 700, style: 'normal' },
      { name: 'Inter', data: i900, weight: 900, style: 'normal' },
      { name: 'Bakbak', data: bakbak, weight: 400, style: 'normal' },
    ],
    logo: `data:image/png;base64,${logo.toString('base64')}`,
  }));
  return assetsPromise;
};

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const props = findVariant(searchParams.get('card') || 'visits', searchParams.get('v') || '');
  if (!props) return new Response('Unknown card', { status: 404 });

  const { fonts, logo } = await loadAssets();
  return new ImageResponse(<StoryCard props={props} logo={logo} />, {
    width: 1080,
    height: 1920,
    fonts,
    headers: { 'Cache-Control': 'public, max-age=300' },
  });
}
