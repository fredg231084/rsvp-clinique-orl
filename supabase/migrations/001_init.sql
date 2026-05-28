-- Run this in your Supabase project: SQL Editor > New Query > paste & run

CREATE TABLE IF NOT EXISTS guests (
  id          uuid        DEFAULT gen_random_uuid() PRIMARY KEY,
  name        text        NOT NULL,
  status      text        NOT NULL DEFAULT 'pending', -- 'yes' | 'no' | 'pending'
  seeded      boolean     DEFAULT false,
  added_by_form boolean   DEFAULT false,
  created_at  timestamptz DEFAULT now(),
  updated_at  timestamptz DEFAULT now()
);

-- Prevent duplicate names (case-insensitive)
CREATE UNIQUE INDEX IF NOT EXISTS guests_name_lower ON guests (lower(name));

-- Auto-update updated_at on row change
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER guests_updated_at
  BEFORE UPDATE ON guests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- SEED DATA — Confirmed attendees (26 doctors)
-- ============================================================
INSERT INTO guests (name, status, seeded) VALUES
  ('Dr. Badr Ibrahim',             'yes', true),
  ('Dr. Joe Saliba',               'yes', true),
  ('Dr. Ilyes Berania',            'yes', true),
  ('Dr. Sami Moubayed',            'yes', true),
  ('Dr. Cinzia Marchica',          'yes', true),
  ('Dr. Béatrice Voizard',         'yes', true),
  ('Dr. Michel Dorion',            'yes', true),
  ('Dr. Lina Bénamira',            'yes', true),
  ('Dr. Marie France Stephenson',  'yes', true),
  ('Dr. Nadim Korban',             'yes', true),
  ('Dr. Tamara Mijovic',           'yes', true),
  ('Dr. Jean-Pierre Souaid ORL',   'yes', true),
  ('Dr. Eric Bissada ORL',         'yes', true),
  ('Dr. Paul Tabet ORL',           'yes', true),
  ('Dr. Lamiae Himdi ORL',         'yes', true),
  ('Dr. Olivier Abboud ORL',       'yes', true),
  ('Dr. Jade Cousineau',           'yes', true),
  ('Dr. Nadia Hageminama',         'yes', true),
  ('Dr. Smayli Hussain',           'yes', true),
  ('Dr. Tareck Ayad',              'yes', true),
  ('Dr. François Lavigne',         'yes', true),
  ('Dr. David Chan',               'yes', true),
  ('Dr. Nathalie Gabra',           'yes', true),
  ('Dr. Erik Brown',               'yes', true),
  ('Dr. Sarah Bouhabel',           'yes', true),
  ('Dr. Jean Claude Tabet',        'yes', true)
ON CONFLICT DO NOTHING;
