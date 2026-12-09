// Uso: node scripts/import.mjs caminho/do/arquivo.csv
import fs from 'node:fs';
import { createClient } from '@supabase/supabase-js';
const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);
const lines = new TextDecoder('latin1').decode(fs.readFileSync(process.argv[2])).split(/\r?\n/).filter(Boolean);
const H = lines.shift().split(';'), ix = n => H.indexOf(n), M = new Map();
const clean = s => s.replace(/\u00a0/g, ' ').trim().toUpperCase();
for (const l of lines) {
  const c = l.split(';'), cidade = clean(c[ix('DSC_CIDADE')]), bairro = clean(c[ix('DSC_BAIRRO')]), k = cidade + '|' + bairro;
  const o = M.get(k) || { cidade, bairro, hps: 0, tech: new Set(), ceps: new Set() };
  o.hps += +c[ix('HP_CADASTRADO')];
  o.tech.add(c[ix('DSC_TIPO_REDE_FISICA_HP')]);
  o.ceps.add(c[ix('NUM_CEP')].padStart(8, '0'));
  M.set(k, o);
}
const rows = [...M.values()].map(o => ({ ...o, tech: [...o.tech], ceps: [...o.ceps] }));
for (let i = 0; i < rows.length; i += 500) {
  const { error } = await sb.from('bairros').upsert(rows.slice(i, i + 500), { onConflict: 'cidade,bairro' });
  if (error) throw error;
  console.log(`${Math.min(i + 500, rows.length)}/${rows.length}`);
}
