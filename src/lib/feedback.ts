import { supabase } from './supabase';

export const FEEDBACK_CATEGORIES = [
  { value: 'general', label: 'General' },
  { value: 'career_guidance', label: 'Career Guidance' },
  { value: 'corecode', label: 'CoreCode' },
  { value: 'corelab', label: 'CoreLab' },
  { value: 'corepreneur', label: 'COREpreneur' },
  { value: 'opportunity_finder', label: 'Opportunity Finder' },
] as const;

export type FeedbackCategory = (typeof FEEDBACK_CATEGORIES)[number]['value'];

export async function submitFeedback(input: { category: FeedbackCategory; rating: number; message: string }): Promise<void> {
  const { error } = await supabase.from('feedback').insert({
    category: input.category,
    rating: input.rating,
    message: input.message.trim(),
  });
  if (error) throw new Error(error.message);
}
