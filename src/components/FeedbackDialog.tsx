import { useState } from 'react';
import { CheckCircle2, Loader2, Star, X } from 'lucide-react';
import { FEEDBACK_CATEGORIES, submitFeedback, type FeedbackCategory } from '@/lib/feedback';

const MAX_LENGTH = 2000;

export default function FeedbackDialog({ onClose }: { onClose: () => void }) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [category, setCategory] = useState<FeedbackCategory>('general');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const canSubmit = rating > 0 && message.trim().length > 0 && message.trim().length <= MAX_LENGTH && !submitting;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    setError(null);
    try {
      await submitFeedback({ category, rating, message });
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send feedback. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-900/40 px-5" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="feedback-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-mist-200 bg-white p-6 shadow-card"
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 id="feedback-title" className="font-display text-lg font-bold text-navy-900">Share Feedback</h2>
            <p className="mt-1 text-xs text-navy-500">Tell us how COREvia is working for you.</p>
          </div>
          <button onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-navy-400 hover:bg-mist-100 hover:text-navy-700">
            <X className="h-4 w-4" />
          </button>
        </div>

        {sent ? (
          <div className="flex flex-col items-center py-6 text-center">
            <CheckCircle2 className="mb-3 h-10 w-10 text-teal-500" />
            <p className="font-display text-base font-bold text-navy-900">Thank you for your feedback!</p>
            <button
              onClick={onClose}
              className="mt-5 rounded-xl bg-teal-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-600"
            >
              Close
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <div>
              <p className="mb-2 text-xs font-semibold text-navy-700">Your rating</p>
              <div className="flex items-center gap-1" onMouseLeave={() => setHoverRating(0)}>
                {[1, 2, 3, 4, 5].map((n) => {
                  const active = n <= (hoverRating || rating);
                  return (
                    <button
                      key={n}
                      type="button"
                      aria-label={`${n} star${n > 1 ? 's' : ''}`}
                      onClick={() => setRating(n)}
                      onMouseEnter={() => setHoverRating(n)}
                      className="rounded-md p-1 transition-transform hover:scale-110"
                    >
                      <Star className={`h-6 w-6 ${active ? 'fill-amber-400 text-amber-500' : 'text-navy-200'}`} />
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="feedback-category" className="mb-2 block text-xs font-semibold text-navy-700">Which area is this about?</label>
              <select
                id="feedback-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as FeedbackCategory)}
                className="w-full rounded-lg border border-mist-200 bg-mist-50 px-3 py-2.5 text-sm text-navy-900 outline-none focus:border-teal-500"
              >
                {FEEDBACK_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="feedback-message" className="mb-2 block text-xs font-semibold text-navy-700">Your message</label>
              <textarea
                id="feedback-message"
                rows={4}
                maxLength={MAX_LENGTH}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="What did you like, or what could be better?"
                className="w-full resize-none rounded-lg border border-mist-200 bg-mist-50 px-3 py-2.5 text-sm text-navy-900 outline-none focus:border-teal-500"
              />
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <button
              onClick={handleSubmit}
              disabled={!canSubmit}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-500 px-4 py-2.5 text-sm font-bold text-white hover:bg-teal-600 disabled:opacity-50"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Send Feedback
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
