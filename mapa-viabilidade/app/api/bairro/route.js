import { sb } from '@/lib/sb';
export async function GET(req) {
  const id = new URL(req.url).searchParams.get('id');
  const { data } = await sb.from('bairros').select('geojson').eq('id', id).single();
  return Response.json(data?.geojson || null);
}
