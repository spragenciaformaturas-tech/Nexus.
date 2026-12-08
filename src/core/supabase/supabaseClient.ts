import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Obtenção graciosa das variáveis de ambiente Vite para o Supabase
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Verifica se as credenciais do Supabase são válidas (não vazias e não placeholders)
export const isSupabaseConfigured = (): boolean => {
  return (
    Boolean(supabaseUrl) &&
    Boolean(supabaseAnonKey) &&
    !supabaseUrl.includes('your-project') &&
    !supabaseAnonKey.includes('your-anon-key')
  );
};

let client: SupabaseClient | null = null;

if (isSupabaseConfigured()) {
  try {
    client = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
    console.info('[Supabase] Conectado com sucesso ao Supabase Cloud Beta.');
  } catch (err) {
    console.warn('[Supabase] Erro ao inicializar o cliente Supabase:', err);
  }
} else {
  console.info('[Supabase] Modo Híbrido ativado: operando com banco local resiliente.');
}

export const supabase = client;
