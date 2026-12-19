import { supabase } from './supabase';
import { loadProgress, type ProgressData } from './progress';
import { loadCoreCodeProgress } from './corecode-progress';
import { loadCoreLabProjects } from './corelab-progress';
import {
  loadCorepreneurProgress,
  loadOpportunityActivities,
  type CorepreneurProgressRow,
  type OpportunityActivityRow,
} from './admin-portfolio';
import { roadmaps, learningTracks } from './curriculum';
import { guidedProjects } from './guided-projects';
import { samplePrograms } from './corecode-samples';

export type SectionProgress = {
  career: {
    selectedCareer: string | null;
    completedStages: number;
    totalStages: number;
    completedSkills: number;
    totalSkills: number;
    percentage: number;
  };
  corecode: {
    programsWritten: number;
    programsExecuted: number;
    challengesCompleted: number;
    percentage: number;
  };
  corelab: {
    projectsCompleted: number;
    totalProjects: number;
    circuitsConnected: number;
    projectsTested: number;
    percentage: number;
  };
  corepreneur: {
    modulesCompleted: number;
    totalModules: number;
    activitiesCompleted: number;
    percentage: number;
  };
  opportunities: {
    saved: number;
    applied: number;
    completed: number;
    percentage: number;
  };
  overall: number;
};

const COREPRENEUR_MODULES = ['ideas', 'roadmap', 'cost', 'competitions', 'earn', 'startup'];

export async function loadSectionProgress(
  userId: string,
  preferredCareer: string | null
): Promise<SectionProgress> {
  const [progress, corecodeData, corelabData, corepreneurRows, oppRows] = await Promise.all([
    loadProgress(userId),
    loadCoreCodeProgress(userId),
    loadCoreLabProjects(userId),
    loadCorepreneurProgress(userId),
    loadOpportunityActivities(userId),
  ]);

  // ── Career ──
  const careerKey = preferredCareer ?? '';
  const totalStages = roadmaps[careerKey]?.stages.length ?? 0;
  const completedStages = progress.roadmap.filter((r) => r.career_key === careerKey).length;

  const track = learningTracks[careerKey];
  let totalSkills = 0;
  let completedSkills = 0;
  if (track) {
    for (const stage of track.stages) {
      if (stage.status !== 'available') continue;
      totalSkills += stage.lessons.length;
      for (const lesson of stage.lessons) {
        if (progress.lessons.some((l) => l.lesson_id === lesson.id && l.career_key === careerKey)) {
          completedSkills++;
        }
      }
    }
  }
  const careerPct = totalStages + totalSkills > 0
    ? Math.round(((completedStages + completedSkills) / (totalStages + totalSkills)) * 100)
    : 0;

  // ── CoreCode ──
  const programsWritten = corecodeData.saved.length;
  const programsExecuted = corecodeData.saved.filter((p) => p.run_count > 0 && !p.had_error).length;
  const challengesCompleted = corecodeData.saved.filter((p) => p.run_count > 0 && !p.had_error).length;
  const corecodePct = samplePrograms.length > 0
    ? Math.round((challengesCompleted / samplePrograms.length) * 100)
    : 0;

  // ── CoreLab ──
  const totalProjects = guidedProjects.length;
  const projectsCompleted = corelabData.saved.filter((p) => p.last_simulation).length;
  const circuitsConnected = corelabData.saved.length;
  const projectsTested = corelabData.saved.filter((p) => p.last_simulation && p.last_simulation.trim() !== '').length;
  const corelabPct = totalProjects > 0
    ? Math.round((projectsCompleted / totalProjects) * 100)
    : 0;

  // ── Corepreneur ──
  const moduleSet = new Set(corepreneurRows.map((r) => r.module));
  const modulesCompleted = COREPRENEUR_MODULES.filter((m) => moduleSet.has(m)).length;
  const activitiesCompleted = corepreneurRows.length;
  const corepreneurPct = Math.round((modulesCompleted / COREPRENEUR_MODULES.length) * 100);

  // ── Opportunities ──
  const saved = oppRows.filter((r) => r.status === 'saved').length;
  const applied = oppRows.filter((r) => r.status === 'applied').length;
  const completed = oppRows.filter((r) => r.status === 'completed').length;
  const oppPct = saved + applied + completed > 0
    ? Math.min(100, Math.round(((applied + completed) / Math.max(saved + applied + completed, 1)) * 100))
    : 0;

  // ── Overall ──
  const sections = [careerPct, corecodePct, corelabPct, corepreneurPct, oppPct];
  const overall = Math.round(sections.reduce((s, v) => s + v, 0) / sections.length);

  return {
    career: {
      selectedCareer: preferredCareer,
      completedStages,
      totalStages,
      completedSkills,
      totalSkills,
      percentage: careerPct,
    },
    corecode: {
      programsWritten,
      programsExecuted,
      challengesCompleted,
      percentage: corecodePct,
    },
    corelab: {
      projectsCompleted,
      totalProjects,
      circuitsConnected,
      projectsTested,
      percentage: corelabPct,
    },
    corepreneur: {
      modulesCompleted,
      totalModules: COREPRENEUR_MODULES.length,
      activitiesCompleted,
      percentage: corepreneurPct,
    },
    opportunities: {
      saved,
      applied,
      completed,
      percentage: oppPct,
    },
    overall,
  };
}

// ── Portfolio public data loader ──

export type PortfolioPublicData = {
  user_id: string;
  is_public: boolean;
  show_name: boolean;
  show_career: boolean;
  show_skills: boolean;
  show_corecode: boolean;
  show_corelab: boolean;
  show_corepreneur: boolean;
  show_opportunities: boolean;
  show_overall_progress: boolean;
  full_name: string | null;
  preferred_career: string | null;
  existing_skills: string | null;
  education_level: string | null;
  branch: string | null;
  current_year: string | null;
};

export async function loadPortfolioByToken(token: string): Promise<PortfolioPublicData | null> {
  const { data, error } = await supabase.rpc('get_portfolio_by_token', { p_token: token });
  if (error || !data || data.length === 0) return null;
  return data[0] as PortfolioPublicData;
}
