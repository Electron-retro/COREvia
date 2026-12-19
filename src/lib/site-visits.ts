import { supabase } from './supabase';

export async function recordSiteVisit(path: string): Promise<void> {
  await supabase.rpc('record_site_visit', { p_path: path });
}
