/* CONEXIÓN A SUPABASE (clave pública: es seguro publicarla en GitHub) */
const SUPABASE_URL = "https://yhogcuszyueyhigtqefs.supabase.co";
const SUPABASE_KEY = "sb_publishable_jaThNg0X4cf6cecRh34vHw_a-B_znuP";

const sbClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
});
