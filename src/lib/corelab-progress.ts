import { supabase } from './supabase';

export type CoreLabProjectRow = {
  project_name: string;
  components: string[];
  code: string;
  wiring_notes: string | null;
  last_simulation: string | null;
  updated_at: string;
};

export type CoreLabProjectData = {
  saved: CoreLabProjectRow[];
};

export async function loadCoreLabProjects(userId: string): Promise<CoreLabProjectData> {
  const { data, error } = await supabase
    .from('corelab_projects')
    .select('project_name, components, code, wiring_notes, last_simulation, updated_at')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false });

  if (error) throw error;
  return { saved: (data as CoreLabProjectRow[]) ?? [] };
}

export async function saveCoreLabProject(
  userId: string,
  projectName: string,
  components: string[],
  code: string,
  wiringNotes: string | null,
  lastSimulation: string | null
): Promise<void> {
  const { error } = await supabase
    .from('corelab_projects')
    .upsert(
      {
        user_id: userId,
        project_name: projectName,
        components,
        code,
        wiring_notes: wiringNotes,
        last_simulation: lastSimulation,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,project_name' }
    );
  if (error) throw error;
}

export async function deleteCoreLabProject(
  userId: string,
  projectName: string
): Promise<void> {
  const { error } = await supabase
    .from('corelab_projects')
    .delete()
    .eq('user_id', userId)
    .eq('project_name', projectName);
  if (error) throw error;
}
