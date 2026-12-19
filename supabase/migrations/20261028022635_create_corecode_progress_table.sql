/*
# Create corecode_progress table for COREcode workspace

1. New Tables
- `corecode_progress`
  - `id` (uuid, primary key)
  - `user_id` (uuid, not null, defaults to auth.uid(), references auth.users with cascade delete)
  - `language` (text, not null) — either 'c' or 'embedded_c'
  - `program_name` (text, not null) — user-defined name or sample name
  - `code` (text, not null) — the full source code the student wrote
  - `run_count` (integer, default 0) — how many times the program was run
  - `last_output` (text, nullable) — output from the most recent run
  - `had_error` (boolean, default false) — whether the last run produced a compilation/runtime error
  - `created_at` (timestamptz, default now())
  - `updated_at` (timestamptz, default now())
  - Unique constraint on (user_id, program_name) so each student has one saved copy per program name

2. Security
- Enable RLS on corecode_progress.
- Grant CRUD to authenticated only (COREcode requires sign-in).
- Owner-scoped CRUD: each authenticated user can only access their own rows.
- user_id defaults to auth.uid() so inserts that omit user_id succeed.
*/

CREATE TABLE IF NOT EXISTS corecode_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  language text NOT NULL DEFAULT 'c',
  program_name text NOT NULL,
  code text NOT NULL,
  run_count integer NOT NULL DEFAULT 0,
  last_output text,
  had_error boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, program_name)
);

ALTER TABLE corecode_progress ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON corecode_progress TO authenticated;

DROP POLICY IF EXISTS "select_own_corecode" ON corecode_progress;
CREATE POLICY "select_own_corecode" ON corecode_progress FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_corecode" ON corecode_progress;
CREATE POLICY "insert_own_corecode" ON corecode_progress FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_corecode" ON corecode_progress;
CREATE POLICY "update_own_corecode" ON corecode_progress FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_corecode" ON corecode_progress;
CREATE POLICY "delete_own_corecode" ON corecode_progress FOR DELETE
  TO authenticated USING (auth.uid() = user_id);
