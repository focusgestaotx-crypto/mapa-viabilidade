import { createClient } from '@supabase/supabase-js';
// Usado só no servidor: a chave service_role nunca chega ao navegador.
export const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY, { auth: { persistSession: false } });
