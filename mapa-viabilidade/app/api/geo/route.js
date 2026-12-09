import { sb } from '@/lib/sb';
export async function POST(req) {
  const { id, ...campos } = await req.json();
  const upd = {};
  for (const k of ['lat', 'lng', 'geojson', 'geo_status']) if (campos[k] !== undefined) upd[k] = campos[k];
  const { error } = await sb.from('bairros').update(upd).eq('id', id);
  return error ? Response.json({ error: error.message }, { status: 400 }) : Response.json({ ok: true });
}
