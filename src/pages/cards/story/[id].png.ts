import type { APIRoute } from 'astro';
import data from '../../../data/cards.json';
import { storyPng } from '../../../story';
// /cards/story/<カードid>.png ＝ ストーリーズ用の縦長画像（新しいカードが出るたびに自動でできる）
export function getStaticPaths() {
  return data.cards.map((card) => ({ params: { id: card.id }, props: { card } }));
}
export const GET: APIRoute = async ({ props }) =>
  new Response(new Uint8Array(await storyPng((props as any).card)), { headers: { 'Content-Type': 'image/png' } });
