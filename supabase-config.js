 /* CONEXIÓN A SUPABASE (clave pública: es seguro publicarla en GitHub) */
const SUPABASE_URL = "https://ocfzbspdmnmznjecpziv.supabase.co";
const SUPABASE_KEY = "sb_publishable_mKcQW-zZxPtEzV_cRgUWlQ_SX590V3c";
 
const sbClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
});
