-- Vehicles Table
CREATE TABLE vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  make TEXT,
  model TEXT,
  year INTEGER,
  license_plate TEXT,
  vin TEXT,
  current_mileage INTEGER DEFAULT 0,
  mileage_unit TEXT DEFAULT 'km', -- km or mi
  image_url TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Vehicle Logs (Service History, Fuel, etc.)
CREATE TABLE vehicle_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id UUID REFERENCES vehicles(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  date DATE DEFAULT CURRENT_DATE,
  type TEXT NOT NULL, -- 'maint', 'repair', 'fuel', 'inspection', 'other'
  title TEXT NOT NULL,
  mileage INTEGER, -- Mileage at time of log
  cost NUMERIC(10, 2),
  notes TEXT,
  location TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Vehicle Reminders (Tasks)
CREATE TABLE vehicle_reminders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id UUID REFERENCES vehicles(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  due_date DATE,
  due_mileage INTEGER,
  is_recurring BOOLEAN DEFAULT FALSE,
  recurrence_type TEXT, -- 'date', 'mileage', 'both'
  recurrence_interval_days INTEGER,
  recurrence_interval_mileage INTEGER,
  completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- RLS Policies
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicle_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicle_reminders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own vehicles" ON vehicles
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own vehicle logs" ON vehicle_logs
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own vehicle reminders" ON vehicle_reminders
  FOR ALL USING (auth.uid() = user_id);

-- Indexes
CREATE INDEX idx_vehicles_user_id ON vehicles(user_id);
CREATE INDEX idx_vehicle_logs_vehicle_id ON vehicle_logs(vehicle_id);
CREATE INDEX idx_vehicle_reminders_vehicle_id ON vehicle_reminders(vehicle_id);
