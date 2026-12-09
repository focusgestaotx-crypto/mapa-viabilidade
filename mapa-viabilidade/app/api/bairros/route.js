import { sb } from '@/lib/sb';
export const dynamic = 'force-dynamic';
export async function GET() {
  const out = [];
  for (let i = 0; ; i += 1000) { // o Supabase devolve no máximo 1000 linhas por consulta
    const { data, error } = await sb.from('bairros').select('id,cidade,bairro,hps,ceps,lat,lng,geo_status').order('id').range(i, i + 999);
    if (error) return Response.json({ error: error.message }, { status: 500 });
    out.push(...data);
    if (data.length < 1000) break;
  }
  const { data: selecao } = await sb.from('publico_bairros').select('publico_id,bairro_id');
  return Response.json({ bairros: out, selecao: selecao || [] });
}
