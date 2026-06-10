import { createClient } from '@supabase/supabase-js';

// Cliente de Supabase — usa variables de entorno definidas en .env (prefijo VITE_)
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  // Aviso en consola para desarrollo: faltan las credenciales en el .env
  console.warn(
    'Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY. ' +
      'Crea un archivo .env con esas variables para habilitar la autenticación.'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
