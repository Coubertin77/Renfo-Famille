import { SUPABASE_URL, SUPABASE_ANON_KEY, isCloudConfigured } from './supabase-config.js?v=13';

let client = null;
let createClientFn = null;

async function loadSupabase() {
  if (createClientFn) return createClientFn;
  const mod = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.57.4/+esm');
  createClientFn = mod.createClient;
  return createClientFn;
}

export async function getSupabase() {
  if (!isCloudConfigured()) return null;
  if (!client) {
    const createClient = await loadSupabase();
    client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
  return client;
}

export async function fetchCloudData() {
  const supabase = await getSupabase();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from('renfo_data')
    .select('payload')
    .eq('id', 'main')
    .maybeSingle();

  if (error) throw error;
  return data?.payload || null;
}

export async function pushCloudData(payload) {
  const supabase = await getSupabase();
  if (!supabase) return { ok: false, reason: 'not_configured' };

  const { error } = await supabase
    .from('renfo_data')
    .upsert({
      id: 'main',
      payload,
      updated_at: new Date().toISOString(),
    });

  if (error) throw error;
  return { ok: true };
}

export async function uploadMedia(file, folder) {
  const supabase = await getSupabase();
  if (!supabase) return null;

  const ext = (file.name.split('.').pop() || 'bin').toLowerCase();
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from('renfo-media').upload(path, file, {
    cacheControl: '3600',
    upsert: false,
    contentType: file.type || undefined,
  });
  if (error) throw error;

  const { data } = supabase.storage.from('renfo-media').getPublicUrl(path);
  return data?.publicUrl || null;
}
