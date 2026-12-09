'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';
const COL = ['#e11d48', '#d97706', '#2563eb', '#7c3aed', '#db2777', '#16a34a', '#ea580c', '#0891b2'];
const fmt = n => n.toLocaleString('pt-BR');
const api = (u, o) => fetch(u, o).then(r => r.json());
export default function Page() {
  const [B, setB] = useState([]), [P, setP] = useState([]), [sel, setSel] = useState({}), [ativo, setAtivo] = useState(null);
  const [q, setQ] = useState(''), [msg, setMsg] = useState(''), [ex, setEx] = useState('b'), [nome, setNome] = useState(''), [ready, setReady] = useState(false);
  const el = useRef(), M = useRef({}), L = useRef(), geo = useRef({});
  useEffect(() => { (async () => {
    const [b, p] = await Promise.all([api('/api/bairros'), api('/api/publicos')]);
    setB(b.bairros || []); setSel(Object.fromEntries((b.selecao || []).map(s => [s.bairro_id, s.publico_id]))); setP(p); setAtivo(p[0]?.id || null);
  })(); }, []);
  useEffect(() => { let m; (async () => {
    const Lf = (await import('leaflet')).default; L.current = Lf;
    m = Lf.map(el.current, { preferCanvas: true }).setView([-19.9, -44], 7);
    Lf.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(m);
    M.current = { map: m, pts: Lf.layerGroup().addTo(m), poly: Lf.layerGroup().addTo(m) }; setReady(true);
  })(); return () => m && m.remove(); }, []);
  const cor = pid => COL[Math.max(0, P.findIndex(p => p.id === pid)) % 8];
  const ids = pid => B.filter(b => sel[b.id] === pid).sort((a, b) => b.hps - a.hps);
  const rm = id => setSel(s => { const { [id]: _, ...r } = s; return r; });
  async function toggle(b) {
    if (!ativo) return setMsg('Crie um público primeiro.');
    if (sel[b.id] === ativo) { rm(b.id); return fetch('/api/selecao?bairro_id=' + b.id, { method: 'DELETE' }); }
    if (ids(ativo).length >= 75) return setMsg('Este público já tem 75 bairros.');
    setSel(s => ({ ...s, [b.id]: ativo }));
    const r = await api('/api/selecao', { method: 'POST', body: JSON.stringify({ publico_id: ativo, bairro_id: b.id }) });
    if (r.error) { rm(b.id); setMsg(r.error); }
  }
  useEffect(() => { if (!ready) return; const Lf = L.current, { pts } = M.current; pts.clearLayers();
    B.forEach(b => { if (b.lat == null) return; const s = sel[b.id], c = s ? cor(s) : '#0f766e';
      Lf.circleMarker([b.lat, b.lng], { radius: Math.max(4, Math.min(16, Math.sqrt(b.hps) / 3)), color: s ? '#fff' : c, weight: s ? 2 : 1, fillColor: c, fillOpacity: s ? .95 : .45 })
        .bindTooltip(`${b.bairro} – ${b.cidade}<br>${fmt(b.hps)} HPs`).on('click', () => toggle(b)).addTo(pts); });
  }, [B, sel, P, ready, ativo]);
  useEffect(() => { if (!ready || !ativo) return; const Lf = L.current, { poly } = M.current; poly.clearLayers();
    ids(ativo).forEach(async b => { if (b.geo_status === 'nao_encontrado') return;
      if (!(b.id in geo.current)) geo.current[b.id] = await api('/api/bairro?id=' + b.id);
      const g = geo.current[b.id]; if (g) Lf.geoJSON(g, { style: { color: cor(ativo), weight: 2, fillOpacity: .15 } }).addTo(poly); });
  }, [sel, ativo, ready]);
  const R = useMemo(() => q.length < 2 ? [] : B.filter(b => (b.bairro + ' ' + b.cidade).includes(q.toUpperCase())).slice(0, 8), [q, B]);
  async function novo() { if (!nome.trim()) return; const p = await api('/api/publicos', { method: 'POST', body: JSON.stringify({ nome }) });
    if (p.error) return setMsg(p.error); setP(x => [...x, p]); setAtivo(p.id); setNome(''); }
  const L1 = ativo ? ids(ativo) : [];
  const txt = ex === 'b' ? 'bairro;cidade;hps;qtd_ceps\n' + L1.map(b => [b.bairro, b.cidade, b.hps, b.ceps.length].join(';')).join('\n') : L1.flatMap(b => b.ceps).join('\n');
  const semLoc = B.filter(b => b.lat == null).length;
  return <div className="app">
    <div id="map" ref={el} />
    <aside className="side">
      <h2 style={{ margin: '0 0 8px' }}>Mapa de viabilidade</h2>
      <input placeholder="Buscar bairro ou cidade" value={q} onChange={e => setQ(e.target.value)} style={{ width: '100%' }} />
      {R.map(b => <div className="sr" key={b.id} onClick={() => b.lat != null && M.current.map.flyTo([b.lat, b.lng], 14)}>
        {b.bairro} <span className="mut">{b.cidade} · {fmt(b.hps)} HPs{b.lat == null ? ' · sem localização' : ''}</span></div>)}
      <div className="mut" style={{ margin: '6px 0' }}>{fmt(B.length)} bairros · {fmt(semLoc)} ainda sem localização. Clique em um ponto para incluir no público ativo.</div>
      {P.map(p => { const l = ids(p.id); return <div key={p.id} className={'au' + (p.id === ativo ? ' on' : '')} onClick={() => setAtivo(p.id)}>
        <span className="dot" style={{ background: cor(p.id) }} /><b>{p.nome}</b> <span className="mut">{l.length}/75 · {fmt(l.reduce((s, b) => s + b.hps, 0))} HPs</span></div>; })}
      <div style={{ display: 'flex', gap: 6, margin: '8px 0' }}><input placeholder="Nome do novo público" value={nome} onChange={e => setNome(e.target.value)} style={{ flex: 1 }} /><button className="pri" onClick={novo}>Criar</button></div>
      <div style={{ color: '#e11d48', minHeight: 18 }}>{msg}</div>
      {L1.map(b => <div className="rw" key={b.id}><span>{b.bairro} <span className="mut">{b.cidade}</span></span><span>{fmt(b.hps)} <button onClick={() => toggle(b)}>✕</button></span></div>)}
      {ativo && <><div style={{ display: 'flex', gap: 6, margin: '8px 0' }}><button onClick={() => setEx('b')}>Bairros</button><button onClick={() => setEx('c')}>CEPs</button></div><textarea readOnly value={txt} /></>}
    </aside></div>;
}
