-- Add slug column to vehicles
ALTER TABLE vehicles ADD COLUMN slug TEXT;

-- Create a unique index for slug per user
CREATE UNIQUE INDEX idx_vehicles_user_slug ON vehicles(user_id, slug);

-- Function to slugify text
CREATE OR REPLACE FUNCTION slugify(value TEXT)
RETURNS TEXT AS $$
BEGIN
  RETURN lower(regexp_replace(value, '[^a-zA-Z0-9]+', '-', 'g'));
END;
$$ LANGUAGE plpgsql;

-- Backfill existing slugs (if any)
UPDATE vehicles 
SET slug = slugify(name) || '-' || substr(md5(random()::text), 1, 4)
WHERE slug IS NULL;

-- Make slug required
ALTER TABLE vehicles ALTER COLUMN slug SET NOT NULL;
