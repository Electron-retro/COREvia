/*
# Learning progress tables (lesson + quiz + roadmap stages)

## What this does
Adds three owner-scoped tables that track a student's learning progress:
- lesson_progress: which lessons a student has marked complete.
- quiz_attempts: each quiz attempt with score and question count.
- roadmap_progress: which roadmap stages a student has marked complete.

All three are scoped to the authenticated student. Switching careers does
NOT delete progress — rows carry an explicit career_key so a student who
switches from Embedded to VLSI and back keeps their Embedded progress.

## 1. New Tables
- `lesson_progress`
  - id (uuid, pk)
  - user_id (uuid, fk -> auth.users, defaults to auth.uid())
  - career_key (text) — which career the lesson belongs to
  - stage_id (text) — the learning stage id
  - lesson_id (text) — the lesson id
  - completed_at (timestamptz)
  - created_at (timestamptz)
  - unique (user_id, lesson_id) so a lesson is completed at most once.

- `quiz_attempts`
  - id (uuid, pk)
  - user_id (uuid, fk -> auth.users, defaults to auth.uid())
  - career_key (text)
  - stage_id (text)
  - lesson_id (text)
  - quiz_id (text) — which quiz within the lesson
  - score (int) — number of correct answers
  - total (int) — total questions in the quiz
  - passed (bool) — true if score == total
  - created_at (timestamptz)

- `roadmap_progress`
  - id (uuid, pk)
  - user_id (uuid, fk -> auth.users, defaults to auth.uid())
  - career_key (text)
  - stage_id (text) — the roadmap stage id
  - completed_at (timestamptz)
  - created_at (timestamptz)
  - unique (user_id, stage_id) so a stage is completed at most once.

## 2. Security
- RLS enabled on all three tables.
- Grants limited to `authenticated` only (app requires sign-in).
- Four owner-scoped policies per table (SELECT/INSERT/UPDATE/DELETE),
  each checking auth.uid() = user_id.
- No `anon` access.
*/

CREATE TABLE IF NOT EXISTS lesson_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  career_key text NOT NULL,
  stage_id text NOT NULL,
  lesson_id text NOT NULL,
  completed_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, lesson_id)
);

ALTER TABLE lesson_progress ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON lesson_progress TO authenticated;

DROP POLICY IF EXISTS "select_own_lesson_progress" ON lesson_progress;
CREATE POLICY "select_own_lesson_progress"
ON lesson_progress FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_lesson_progress" ON lesson_progress;
CREATE POLICY "insert_own_lesson_progress"
ON lesson_progress FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_lesson_progress" ON lesson_progress;
CREATE POLICY "update_own_lesson_progress"
ON lesson_progress FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_lesson_progress" ON lesson_progress;
CREATE POLICY "delete_own_lesson_progress"
ON lesson_progress FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_lesson_progress_user ON lesson_progress(user_id);

-- -----------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS quiz_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  career_key text NOT NULL,
  stage_id text NOT NULL,
  lesson_id text NOT NULL,
  quiz_id text NOT NULL,
  score int NOT NULL,
  total int NOT NULL,
  passed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE quiz_attempts ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON quiz_attempts TO authenticated;

DROP POLICY IF EXISTS "select_own_quiz_attempts" ON quiz_attempts;
CREATE POLICY "select_own_quiz_attempts"
ON quiz_attempts FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_quiz_attempts" ON quiz_attempts;
CREATE POLICY "insert_own_quiz_attempts"
ON quiz_attempts FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_quiz_attempts" ON quiz_attempts;
CREATE POLICY "update_own_quiz_attempts"
ON quiz_attempts FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_quiz_attempts" ON quiz_attempts;
CREATE POLICY "delete_own_quiz_attempts"
ON quiz_attempts FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_quiz_attempts_user_lesson ON quiz_attempts(user_id, lesson_id);

-- -----------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS roadmap_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  career_key text NOT NULL,
  stage_id text NOT NULL,
  completed_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, stage_id)
);

ALTER TABLE roadmap_progress ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON roadmap_progress TO authenticated;

DROP POLICY IF EXISTS "select_own_roadmap_progress" ON roadmap_progress;
CREATE POLICY "select_own_roadmap_progress"
ON roadmap_progress FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_roadmap_progress" ON roadmap_progress;
CREATE POLICY "insert_own_roadmap_progress"
ON roadmap_progress FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_roadmap_progress" ON roadmap_progress;
CREATE POLICY "update_own_roadmap_progress"
ON roadmap_progress FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_roadmap_progress" ON roadmap_progress;
CREATE POLICY "delete_own_roadmap_progress"
ON roadmap_progress FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_roadmap_progress_user_career ON roadmap_progress(user_id, career_key);
