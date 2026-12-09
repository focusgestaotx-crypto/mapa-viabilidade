import { sb } from '@/lib/sb';
export const dynamic = 'force-dynamic';
export async function GET() {
  const { data } = await sb.from('bairros').select('id,cidade,bairro').eq('geo_status', 'pendente').order('hps', { ascending: false }).limit(20);
  const { count } = await sb.from('bairros').select('id', { count: 'exact', head: true }).eq('geo_status', 'pendente');
  return Response.json({ itens: data || [], restantes: count ?? 0 });
}
