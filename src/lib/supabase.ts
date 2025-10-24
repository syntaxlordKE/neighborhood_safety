import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Incident {
  id: string;
  title: string;
  description: string;
  category: string;
  severity: string;
  location_name: string;
  latitude: number | null;
  longitude: number | null;
  reporter_name: string;
  reporter_contact: string;
  status: string;
  created_at: string;
  incident_date: string;
}
