# COMEÇAR AQUI (sem terminal)

1. Crie uma conta em github.com, clique em "New repository" e depois em "uploading an existing file". Arraste todo o conteúdo da pasta do projeto (já descompactada) e confirme em "Commit changes".
2. Em app.netlify.com, clique em "Add new project", depois "Import an existing project" e escolha o repositório do GitHub.
3. Antes de publicar, abra "Environment variables" e cadastre três variáveis:
   - SUPABASE_URL = https://kfhsoyegfwgkckthdocn.supabase.co
   - SUPABASE_SERVICE_KEY = a chave secreta (no Supabase: Project Settings > API Keys > service_role)
   - APP_PASSWORD = uma senha que você escolher
4. Clique em Deploy. Ao abrir o endereço do site, digite qualquer usuário e a senha escolhida.
5. Abra o endereço do site seguido de /admin, envie o CSV (passo 1) e depois inicie a busca de localizações (passo 2).
6. Volte para o endereço principal do site: o mapa já mostra os bairros.

---
(Opcional, para quem usa terminal: os scripts da pasta scripts/ fazem o mesmo que a página /admin.)

# Mapa de viabilidade – etapa 1 (dados no Supabase)

1. Crie um projeto no Supabase e rode `supabase/schema.sql` no SQL Editor.
2. Crie a pasta, rode `npm install` e defina as variáveis (a chave service_role nunca vai para o navegador):
   `export SUPABASE_URL=...` e `export SUPABASE_SERVICE_KEY=...`
3. Importe o CSV: `npm run import -- caminho/BS_ARRUAMENTO_HIBRIDO_RMG_ok.csv`
4. Troque `SEU_EMAIL_AQUI` em `scripts/geocode.mjs` e rode `npm run geocode`.
   São cerca de 3.500 bairros a 1 por segundo (uma hora ou mais). Os maiores em HPs vêm primeiro.
5. No Supabase, confira `geo_status`: `ok`, `revisar` (cidade diferente do esperado) e `nao_encontrado`.

# Etapa 2 – site com mapa (Next.js na Vercel)

1. Teste local: `npm install`, defina `SUPABASE_URL`, `SUPABASE_SERVICE_KEY` e `APP_PASSWORD`, rode `npm run dev` e abra http://localhost:3000.
2. Publique: suba a pasta para um repositório no GitHub e importe na Vercel.
3. Em Settings > Environment Variables da Vercel, cadastre as mesmas três variáveis.
4. O site pede uma senha (a de `APP_PASSWORD`, com qualquer usuário). Não publique sem ela, pois o servidor usa a chave service_role.
