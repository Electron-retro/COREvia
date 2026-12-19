import { supabase } from './supabase';

// ── Owner helpers ──

export async function checkIsOwner(): Promise<boolean> {
  const { data, error } = await supabase.rpc('is_admin');
  if (error) return false;
  return Boolean(data);
}

export type OwnerOverview = {
  total_accounts: number;
  active_7d: number;
  active_30d: number;
  new_7d: number;
  online_now: number;
  total_visits: number;
  visits_7d: number;
  completed_profiles: number;
  career_counts: {
    embedded_software_engineer: number;
    vlsi_design_engineer: number;
    pcb_design_engineer: number;
    none: number;
  };
  corecode: { students: number; programs: number; runs: number; runs_with_errors: number };
  corelab: { students: number; projects: number };
  corepreneur: { students: number; activities: number };
  opportunity_finder: { students: number; saved: number; applied: number; completed: number };
  feedback: { total: number; average_rating: number | null };
};

export async function getOwnerOverview(): Promise<OwnerOverview> {
  const { data, error } = await supabase.rpc('get_owner_overview');
  if (error) throw new Error(error.message);
  if (!data || typeof data !== 'object') throw new Error('Unexpected overview response');
  return data as OwnerOverview;
}

export type OwnerStudentProgress = {
  user_id: string;
  email: string;
  full_name: string | null;
  preferred_career: string | null;
  joined_at: string;
  last_active_at: string | null;
  account_status: 'active' | 'unverified' | 'suspended';
  career_stages: number;
  lessons_completed: number;
  quizzes_passed: number;
  corecode_programs: number;
  corelab_projects: number;
  corepreneur_activities: number;
  opportunities_tracked: number;
};

export async function getOwnerStudentProgress(): Promise<OwnerStudentProgress[]> {
  const { data, error } = await supabase.rpc('get_owner_student_progress');
  if (error) throw new Error(error.message);
  return (data as OwnerStudentProgress[]) ?? [];
}

export type OwnerFeedback = {
  id: string;
  email: string | null;
  category: string;
  rating: number;
  message: string;
  created_at: string;
};

export async function getOwnerFeedback(): Promise<OwnerFeedback[]> {
  const { data, error } = await supabase.rpc('get_owner_feedback');
  if (error) throw new Error(error.message);
  return (data as OwnerFeedback[]) ?? [];
}

export type OwnerDailyActivity = {
  day: string;
  visits: number;
  signups: number;
};

export async function getOwnerDailyActivity(days = 30): Promise<OwnerDailyActivity[]> {
  const { data, error } = await supabase.rpc('get_admin_daily_activity', { p_days: days });
  if (error) throw new Error(error.message);
  return (data as OwnerDailyActivity[]) ?? [];
}

// ── Corepreneur progress helpers ──

export type CorepreneurProgressRow = {
  module: string;
  activity: string;
};

export async function loadCorepreneurProgress(userId: string): Promise<CorepreneurProgressRow[]> {
  const { data, error } = await supabase
    .from('corepreneur_progress')
    .select('module, activity')
    .eq('user_id', userId);
  if (error) return [];
  return (data as CorepreneurProgressRow[]) ?? [];
}

export async function markCorepreneurActivity(
  userId: string,
  module: string,
  activity: string
): Promise<void> {
  const { error } = await supabase
    .from('corepreneur_progress')
    .upsert(
      { user_id: userId, module, activity },
      { onConflict: 'user_id,module,activity' }
    );
  if (error) throw error;
}

// ── Opportunity activity helpers ──

export type OpportunityActivityRow = {
  opportunity_id: string;
  status: 'saved' | 'applied' | 'completed';
};

export async function loadOpportunityActivities(userId: string): Promise<OpportunityActivityRow[]> {
  const { data, error } = await supabase
    .from('opportunity_activities')
    .select('opportunity_id, status')
    .eq('user_id', userId);
  if (error) return [];
  return (data as OpportunityActivityRow[]) ?? [];
}

export async function setOpportunityStatus(
  userId: string,
  opportunityId: string,
  status: 'saved' | 'applied' | 'completed'
): Promise<void> {
  const { error } = await supabase
    .from('opportunity_activities')
    .upsert(
      { user_id: userId, opportunity_id: opportunityId, status },
      { onConflict: 'user_id,opportunity_id,status' }
    );
  if (error) throw error;
}

export async function removeOpportunityStatus(
  userId: string,
  opportunityId: string,
  status: 'saved' | 'applied' | 'completed'
): Promise<void> {
  const { error } = await supabase
    .from('opportunity_activities')
    .delete()
    .eq('user_id', userId)
    .eq('opportunity_id', opportunityId)
    .eq('status', status);
  if (error) throw error;
}

// ── Portfolio settings helpers ──

export type PortfolioSettings = {
  user_id: string;
  is_public: boolean;
  share_token: string;
  show_name: boolean;
  show_career: boolean;
  show_skills: boolean;
  show_corecode: boolean;
  show_corelab: boolean;
  show_corepreneur: boolean;
  show_opportunities: boolean;
  show_overall_progress: boolean;
  updated_at: string;
};

export async function loadPortfolioSettings(userId: string): Promise<PortfolioSettings | null> {
  const { data, error } = await supabase
    .from('portfolio_settings')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) return null;
  return data as PortfolioSettings | null;
}

export async function savePortfolioSettings(
  userId: string,
  settings: Partial<Omit<PortfolioSettings, 'user_id' | 'share_token' | 'updated_at'>>
): Promise<PortfolioSettings | null> {
  const { data, error } = await supabase
    .from('portfolio_settings')
    .upsert(
      { user_id: userId, ...settings, updated_at: new Date().toISOString() },
      { onConflict: 'user_id' }
    )
    .select('*')
    .maybeSingle();
  if (error) return null;
  return data as PortfolioSettings | null;
}
