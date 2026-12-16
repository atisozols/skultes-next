// Ozols Wrapped 2026 — renders one story card as a 1080×1920 PNG.
// Member: /api/wrapped/card?card=visits — the signed-in member's own card, built
//   from GET /api/wrapped on the API (404 outside the Wrapped window).
// Demo:   /api/wrapped/card?card=visits&v=41 — sample data from lib/wrapped/demoData.js.

import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import { auth } from '@clerk/nextjs/server';
import StoryCard from '@/lib/wrapped/StoryCard';
import { findVariant } from '@/lib/wrapped/demoData';
import { buildCard } from '@/lib/wrapped/cards';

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

async function memberCard(card) {
  const { userId, getToken } = await auth();
  if (!userId) return { status: 401 };
  const token = await getToken();
  const res = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/api/wrapped`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  if (!res.ok) return { status: res.status };
  const { data } = await res.json();
  if (!data?.active || !data.eligible) return { status: 404 };
  const props = buildCard(card, data);
  return props ? { props } : { status: 404 };
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const card = searchParams.get('card') || 'visits';
  const demo = searchParams.has('v');

  let props;
  if (demo) {
    props = findVariant(card, searchParams.get('v'));
    if (!props) return new Response('Unknown card', { status: 404 });
  } else {
    const result = await memberCard(card);
    if (!result.props) return new Response('Not available', { status: result.status });
    props = result.props;
  }

  const { fonts, logo } = await loadAssets();
  return new ImageResponse(<StoryCard props={props} logo={logo} />, {
    width: 1080,
    height: 1920,
    fonts,
    headers: { 'Cache-Control': demo ? 'public, max-age=300' : 'private, max-age=300' },
  });
}
