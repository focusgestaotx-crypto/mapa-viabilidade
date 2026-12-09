import { sb } from '@/lib/sb';
export async function POST(req) {
  const rows = await req.json();
  const { error } = await sb.from('bairros').upsert(rows, { onConflict: 'cidade,bairro' });
  return error ? Response.json({ error: error.message }, { status: 400 }) : Response.json({ ok: rows.length });
}
