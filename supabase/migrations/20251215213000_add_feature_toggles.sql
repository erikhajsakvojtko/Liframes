-- Add enabled_features column to profiles
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS enabled_features JSONB DEFAULT '["analytics", "finance", "people", "vault", "habits", "nutrition", "workout", "sleep"]'::jsonb;

-- No need for new policies as profiles RLS should already cover updates by owner
