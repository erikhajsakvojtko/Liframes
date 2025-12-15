-- Properties Table
CREATE TABLE properties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  address TEXT,
  purchase_date DATE,
  purchase_price NUMERIC(12, 2),
  current_value NUMERIC(12, 2), -- Estimated
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, slug)
);

-- Property Details / Specs
CREATE TABLE property_details (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID REFERENCES properties(id) ON DELETE CASCADE,
  type TEXT NOT NULL, -- 'insurance', 'mortgage', 'tax', 'utility', 'spec'
  provider TEXT, -- e.g. Insurance Company Name, Bank Name
  account_number TEXT,
  cost NUMERIC(10, 2), -- Monthly/Yearly cost
  billing_cycle TEXT, -- 'monthly', 'yearly'
  start_date DATE,
  end_date DATE, -- e.g. Mortgage payoff date, Policy expiration
  interest_rate NUMERIC(5, 4), -- For mortgage
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Property Tasks (Renovations, Maintenance, To-Do)
CREATE TABLE property_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID REFERENCES properties(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  status TEXT DEFAULT 'todo', -- 'todo', 'in_progress', 'completed', 'planned'
  priority TEXT DEFAULT 'medium', -- 'low', 'medium', 'high'
  estimated_cost NUMERIC(10, 2),
  actual_cost NUMERIC(10, 2),
  due_date DATE,
  completed_at TIMESTAMPTZ,
  category TEXT, -- 'renovation', 'maintenance', 'chore', 'purchase'
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own properties" ON properties FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own property details" ON property_details 
  FOR ALL USING (EXISTS (SELECT 1 FROM properties WHERE id = property_id AND user_id = auth.uid()));
CREATE POLICY "Users can manage own property tasks" ON property_tasks FOR ALL USING (auth.uid() = user_id);

-- Indexes
CREATE INDEX idx_properties_user ON properties(user_id);
CREATE INDEX idx_property_details_prop ON property_details(property_id);
CREATE INDEX idx_property_tasks_prop ON property_tasks(property_id);
CREATE INDEX idx_property_tasks_user ON property_tasks(user_id);
