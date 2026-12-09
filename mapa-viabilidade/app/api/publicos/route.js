import { sb } from '@/lib/sb';
export const dynamic = 'force-dynamic';
export async function GET() {
  const { data } = await sb.from('publicos').select('*').order('criado_em');
  return Response.json(data || []);
}
export async function POST(req) {
  const { nome } = await req.json();
  const { data, error } = await sb.from('publicos').insert({ nome }).select().single();
  return error ? Response.json({ error: error.message }, { status: 400 }) : Response.json(data);
}
