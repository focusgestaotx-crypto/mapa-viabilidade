'use client';
import { useRef, useState } from 'react';
const api = (u, o) => fetch(u, o).then(r => r.json());
const sleep = ms => new Promise(r => setTimeout(r, ms));
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
export default function Admin() {
  const [log, setLog] = useState([]), [busy, setBusy] = useState(false), [left, setLeft] = useState(null), stop = useRef(false);
  const say = t => setLog(l => [t, ...l].slice(0, 10));
  async function importar(e) {
    const f = e.target.files[0]; if (!f) return; setBusy(true);
    const lines = new TextDecoder('latin1').decode(await f.arrayBuffer()).split(/\r?\n/).filter(Boolean);
    const H = lines.shift().split(';'), ix = n => H.indexOf(n), M = new Map(), clean = s => s.replace(/\u00a0/g, ' ').trim().toUpperCase();
    for (const l of lines) {
      const c = l.split(';'), cidade = clean(c[ix('DSC_CIDADE')]), bairro = clean(c[ix('DSC_BAIRRO')]), k = cidade + '|' + bairro;
      const o = M.get(k) || { cidade, bairro, hps: 0, tech: new Set(), ceps: new Set() };
      o.hps += +c[ix('HP_CADASTRADO')]; o.tech.add(c[ix('DSC_TIPO_REDE_FISICA_HP')]); o.ceps.add(c[ix('NUM_CEP')].padStart(8, '0')); M.set(k, o);
    }
    const rows = [...M.values()].map(o => ({ ...o, tech: [...o.tech], ceps: [...o.ceps] }));
    for (let i = 0; i < rows.length; i += 300) {
      const r = await api('/api/importar', { method: 'POST', body: JSON.stringify(rows.slice(i, i + 300)) });
      if (r.error) { say('Erro: ' + r.error); setBusy(false); return; }
      say(`Importados ${Math.min(i + 300, rows.length)} de ${rows.length}`);
    }
    say('Importação concluída.'); setBusy(false);
  }
  async function buscar() {
    stop.current = false; setBusy(true);
    while (!stop.current) {
      const p = await api('/api/pendentes'); setLeft(p.restantes);
      if (!p.itens?.length) { say('Todos os bairros foram processados.'); break; }
      for (const b of p.itens) {
        if (stop.current) break;
        let x = null, ok = false;
        try {
          const r = await fetch('https://nominatim.openstreetmap.org/search?' + new URLSearchParams({ q: `${b.bairro}, ${b.cidade}, Minas Gerais, Brasil`, format: 'jsonv2', limit: '1', polygon_geojson: '1', countrycodes: 'br' }));
          if (r.status === 429) { say('Limite do serviço de mapas, aguardando 30 s…'); await sleep(30000); continue; }
          ok = r.ok; x = ok ? (await r.json())[0] : null;
        } catch { ok = false; }
        if (!ok) { await sleep(5000); continue; }
        const body = x ? { id: b.id, lat: +x.lat, lng: +x.lon, geojson: ['Polygon', 'MultiPolygon'].includes(x.geojson?.type) ? x.geojson : null, geo_status: norm(x.display_name).includes(norm(b.cidade)) ? 'ok' : 'revisar' } : { id: b.id, geo_status: 'nao_encontrado' };
        await api('/api/geo', { method: 'POST', body: JSON.stringify(body) });
        say(`${b.bairro} – ${b.cidade}: ${body.geo_status}`); setLeft(n => (n ?? 1) - 1); await sleep(1100);
      }
    }
    setBusy(false);
  }
  return <main style={{ maxWidth: 640, margin: '30px auto', padding: 16 }}>
    <h2>Preparar os dados</h2>
    <h3>1. Importar o arquivo CSV</h3>
    <input type="file" accept=".csv" onChange={importar} disabled={busy} />
    <h3>2. Buscar a localização dos bairros</h3>
    <p style={{ color: '#64727f' }}>Deixe esta aba aberta. Leva mais de uma hora e pode ser parado e retomado quando quiser.</p>
    <button className="pri" onClick={buscar} disabled={busy}>Iniciar busca</button>{' '}
    <button onClick={() => { stop.current = true; }}>Parar</button>
    {left !== null && <p>Faltam {left.toLocaleString('pt-BR')} bairros.</p>}
    <div style={{ font: '12px monospace', marginTop: 12 }}>{log.map((t, i) => <div key={i}>{t}</div>)}</div>
    <p><a href="/">Ir para o mapa</a></p>
  </main>;
}
