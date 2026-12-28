/**
 * Configuration Supabase — projet SÉPARÉ de GymWord.
 * Clé publique (publishable / anon) : utilisable dans l'application.
 * Ne jamais coller la clé secret / service_role ici.
 */
export const SUPABASE_URL = 'https://dvzgutgmjtrwozaqdrgk.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_nqfgmomR2D5em9TnbstXaQ_AxhllhEW';

export function isCloudConfigured() {
  return Boolean(
    SUPABASE_URL
    && SUPABASE_ANON_KEY
    && !SUPABASE_URL.includes('YOUR_PROJECT')
    && SUPABASE_ANON_KEY !== 'YOUR_ANON_KEY'
  );
}
