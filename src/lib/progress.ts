import { supabase } from './supabase';

export type LessonProgressRow = {
  lesson_id: string;
  stage_id: string;
  career_key: string;
};

export type QuizAttemptRow = {
  quiz_id: string;
  lesson_id: string;
  stage_id: string;
  career_key: string;
  score: number;
  total: number;
  passed: boolean;
};

export type RoadmapProgressRow = {
  stage_id: string;
  career_key: string;
};

export type ProgressData = {
  lessons: LessonProgressRow[];
  quizzes: QuizAttemptRow[];
  roadmap: RoadmapProgressRow[];
};

export async function loadProgress(userId: string): Promise<ProgressData> {
  const [lessonsRes, quizzesRes, roadmapRes] = await Promise.all([
    supabase
      .from('lesson_progress')
      .select('lesson_id, stage_id, career_key')
      .eq('user_id', userId),
    supabase
      .from('quiz_attempts')
      .select('quiz_id, lesson_id, stage_id, career_key, score, total, passed')
      .eq('user_id', userId),
    supabase
      .from('roadmap_progress')
      .select('stage_id, career_key')
      .eq('user_id', userId),
  ]);

  return {
    lessons: (lessonsRes.data as LessonProgressRow[]) ?? [],
    quizzes: (quizzesRes.data as QuizAttemptRow[]) ?? [],
    roadmap: (roadmapRes.data as RoadmapProgressRow[]) ?? [],
  };
}

export async function markLessonComplete(
  userId: string,
  careerKey: string,
  stageId: string,
  lessonId: string
): Promise<void> {
  const { error } = await supabase
    .from('lesson_progress')
    .upsert(
      { user_id: userId, career_key: careerKey, stage_id: stageId, lesson_id: lessonId },
      { onConflict: 'user_id,lesson_id' }
    );
  if (error) throw error;
}

export async function recordQuizAttempt(
  userId: string,
  careerKey: string,
  stageId: string,
  lessonId: string,
  quizId: string,
  score: number,
  total: number
): Promise<void> {
  const { error } = await supabase.from('quiz_attempts').insert({
    user_id: userId,
    career_key: careerKey,
    stage_id: stageId,
    lesson_id: lessonId,
    quiz_id: quizId,
    score,
    total,
    passed: score === total,
  });
  if (error) throw error;
}

export async function markRoadmapStageComplete(
  userId: string,
  careerKey: string,
  stageId: string
): Promise<void> {
  const { error } = await supabase
    .from('roadmap_progress')
    .upsert(
      { user_id: userId, career_key: careerKey, stage_id: stageId },
      { onConflict: 'user_id,stage_id' }
    );
  if (error) throw error;
}

export async function unmarkRoadmapStage(
  userId: string,
  stageId: string
): Promise<void> {
  const { error } = await supabase
    .from('roadmap_progress')
    .delete()
    .eq('user_id', userId)
    .eq('stage_id', stageId);
  if (error) throw error;
}
