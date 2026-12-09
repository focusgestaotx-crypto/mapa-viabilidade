create table bairros (
  id bigint generated always as identity primary key,
  cidade text not null,
  bairro text not null,
  hps int not null,
  tech text[] not null default '{}',
  ceps text[] not null default '{}',
  lat double precision,
  lng double precision,
  geojson jsonb,
  geo_status text not null default 'pendente', -- pendente | ok | revisar | nao_encontrado
  unique (cidade, bairro)
);
create table publicos (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  meta_hps int,
  orcamento_diario numeric,
  dias int default 30,
  criado_em timestamptz default now()
);
-- bairro_id como chave primária: cada bairro fica em um público só
create table publico_bairros (
  publico_id uuid not null references publicos on delete cascade,
  bairro_id bigint primary key references bairros on delete cascade
);
create function limita_75() returns trigger language plpgsql as $$
begin
  if (select count(*) from publico_bairros where publico_id = new.publico_id) >= 75 then
    raise exception 'Máximo de 75 bairros por público';
  end if;
  return new;
end $$;
create trigger t_limita_75 before insert on publico_bairros
  for each row execute function limita_75();
-- RLS ligado e sem políticas: só o servidor (service role) acessa por enquanto
alter table bairros enable row level security;
alter table publicos enable row level security;
alter table publico_bairros enable row level security;
