/** Accounts that can open /admin. Keep in sync with public.es_admin_catalogo() (supabase/catalogo.sql). */
export const ADMIN_EMAILS = ["vibrancyaccesorios@gmail.com", "admin@vibrancyaccesorios.com"];

export const esAdmin = (email?: string | null) => !!email && ADMIN_EMAILS.includes(email.toLowerCase());
