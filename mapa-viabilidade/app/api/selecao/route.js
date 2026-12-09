import { sb } from '@/lib/sb';
export async function POST(req) {
  const { publico_id, bairro_id } = await req.json();
  await sb.from('publico_bairros').delete().eq('bairro_id', bairro_id); // move de público, se já estava em outro
  const { error } = await sb.from('publico_bairros').insert({ publico_id, bairro_id });
  return error ? Response.json({ error: error.message }, { status: 400 }) : Response.json({ ok: true });
}
export async function DELETE(req) {
  const id = new URL(req.url).searchParams.get('bairro_id');
  await sb.from('publico_bairros').delete().eq('bairro_id', id);
  return Response.json({ ok: true });
}
