import { supabase } from './supabase';

export type CoreCodeProgressRow = {
  program_name: string;
  language: string;
  code: string;
  run_count: number;
  last_output: string | null;
  had_error: boolean;
  updated_at: string;
};

export type CoreCodeProgressData = {
  saved: CoreCodeProgressRow[];
};

export async function loadCoreCodeProgress(userId: string): Promise<CoreCodeProgressData> {
  const { data, error } = await supabase
    .from('corecode_progress')
    .select('program_name, language, code, run_count, last_output, had_error, updated_at')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false });

  if (error) throw error;
  return { saved: (data as CoreCodeProgressRow[]) ?? [] };
}

export async function saveCoreCodeProgram(
  userId: string,
  programName: string,
  language: string,
  code: string,
  runCount: number,
  lastOutput: string | null,
  hadError: boolean
): Promise<void> {
  const { error } = await supabase
    .from('corecode_progress')
    .upsert(
      {
        user_id: userId,
        program_name: programName,
        language,
        code,
        run_count: runCount,
        last_output: lastOutput,
        had_error: hadError,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,program_name' }
    );
  if (error) throw error;
}

export async function deleteCoreCodeProgram(
  userId: string,
  programName: string
): Promise<void> {
  const { error } = await supabase
    .from('corecode_progress')
    .delete()
    .eq('user_id', userId)
    .eq('program_name', programName);
  if (error) throw error;
}
