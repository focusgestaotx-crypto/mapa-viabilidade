// Busca coordenadas e contorno de cada bairro no OpenStreetMap (Nominatim). Pode ser interrompido e retomado.
import { createClient } from '@supabase/supabase-js';
const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
for (;;) {
  const { data } = await sb.from('bairros').select('id,cidade,bairro').eq('geo_status', 'pendente').order('hps', { ascending: false }).limit(50);
  if (!data?.length) break;
  for (const b of data) {
    const q = new URLSearchParams({ q: `${b.bairro}, ${b.cidade}, Minas Gerais, Brasil`, format: 'jsonv2', limit: '1', polygon_geojson: '1', countrycodes: 'br' });
    const r = await fetch('https://nominatim.openstreetmap.org/search?' + q, { headers: { 'User-Agent': 'mapa-viabilidade/1.0 (contato: SEU_EMAIL_AQUI)' } });
    if (r.status === 429) { await sleep(30000); continue; }
    const x = r.ok ? (await r.json())[0] : null;
    const upd = x
      ? { lat: +x.lat, lng: +x.lon, geojson: ['Polygon', 'MultiPolygon'].includes(x.geojson?.type) ? x.geojson : null,
          geo_status: norm(x.display_name).includes(norm(b.cidade)) ? 'ok' : 'revisar' }
      : { geo_status: 'nao_encontrado' };
    await sb.from('bairros').update(upd).eq('id', b.id);
    console.log(b.cidade, '-', b.bairro, '->', upd.geo_status);
    await sleep(1100); // limite do Nominatim: 1 requisição por segundo
  }
}
