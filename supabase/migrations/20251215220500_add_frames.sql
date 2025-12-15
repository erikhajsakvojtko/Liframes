
-- Frames table (formerly custom_trackers, but refined)
CREATE TABLE frames (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  icon TEXT, -- Lucide icon name or emoji
  description TEXT,
  fields JSONB NOT NULL DEFAULT '[]', -- array of {id, name, type, options, required}
  -- field types: 'number', 'text', 'select', 'date', 'checkbox', 'rating'
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, slug)
);

-- Frame data entries
CREATE TABLE frame_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  frame_id UUID REFERENCES frames(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  data JSONB NOT NULL DEFAULT '{}', -- {field_id: value}
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS
ALTER TABLE frames ENABLE ROW LEVEL SECURITY;
ALTER TABLE frame_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own frames" ON frames 
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own frame entries" ON frame_entries 
  FOR ALL USING (auth.uid() = user_id);

-- Add some indexes for performance
CREATE INDEX idx_frames_user_slug ON frames(user_id, slug);
CREATE INDEX idx_frame_entries_frame_date ON frame_entries(frame_id, created_at DESC);
