-- Renfo Famille — schéma Supabase
-- Projet SÉPARÉ de GymWord. Région conseillée : EU (Frankfurt)
-- Relancer tout ce fichier si l'application affiche "Hors ligne"

CREATE TABLE IF NOT EXISTS renfo_data (
  id TEXT PRIMARY KEY DEFAULT 'main',
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO renfo_data (id, payload)
VALUES ('main', '{}'::jsonb)
ON CONFLICT (id) DO NOTHING;

ALTER TABLE renfo_data ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "renfo_public_read" ON renfo_data;
DROP POLICY IF EXISTS "renfo_public_write" ON renfo_data;

CREATE POLICY "renfo_public_read"
  ON renfo_data FOR SELECT
  USING (true);

CREATE POLICY "renfo_public_write"
  ON renfo_data FOR ALL
  USING (true)
  WITH CHECK (true);

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.renfo_data TO anon, authenticated;

INSERT INTO storage.buckets (id, name, public)
VALUES ('renfo-media', 'renfo-media', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "renfo_media_read" ON storage.objects;
DROP POLICY IF EXISTS "renfo_media_write" ON storage.objects;
DROP POLICY IF EXISTS "renfo_media_update" ON storage.objects;
DROP POLICY IF EXISTS "renfo_media_delete" ON storage.objects;

CREATE POLICY "renfo_media_read"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'renfo-media');

CREATE POLICY "renfo_media_write"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'renfo-media');

CREATE POLICY "renfo_media_update"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'renfo-media')
  WITH CHECK (bucket_id = 'renfo-media');

CREATE POLICY "renfo_media_delete"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'renfo-media');
