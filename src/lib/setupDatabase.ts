import { supabase } from './supabase';

export async function setupDatabase() {
  const { data, error } = await supabase.rpc('exec_sql', {
    sql: `
      CREATE TABLE IF NOT EXISTS incidents (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        title text NOT NULL,
        description text NOT NULL,
        category text NOT NULL DEFAULT 'other',
        severity text NOT NULL DEFAULT 'medium',
        location_name text NOT NULL,
        latitude numeric(10, 8),
        longitude numeric(11, 8),
        reporter_name text DEFAULT '',
        reporter_contact text DEFAULT '',
        status text NOT NULL DEFAULT 'reported',
        created_at timestamptz DEFAULT now(),
        incident_date timestamptz DEFAULT now()
      );

      ALTER TABLE incidents ENABLE ROW LEVEL SECURITY;

      DROP POLICY IF EXISTS "Anyone can view incidents" ON incidents;
      CREATE POLICY "Anyone can view incidents"
        ON incidents FOR SELECT
        TO anon, authenticated
        USING (true);

      DROP POLICY IF EXISTS "Anyone can report incidents" ON incidents;
      CREATE POLICY "Anyone can report incidents"
        ON incidents FOR INSERT
        TO anon, authenticated
        WITH CHECK (true);

      CREATE INDEX IF NOT EXISTS idx_incidents_created_at ON incidents(created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_incidents_category ON incidents(category);
      CREATE INDEX IF NOT EXISTS idx_incidents_severity ON incidents(severity);
    `
  });

  if (error) {
    console.error('Database setup error:', error);
    return false;
  }

  return true;
}
