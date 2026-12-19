-- =====================================================================
-- COREvia: one-shot database setup for a NEW Supabase project.
-- Paste this whole file into Supabase -> SQL Editor -> New query -> Run.
--
-- BEFORE RUNNING: the admin account is the email 'shireeshavangala2@gmail.com'
-- (it appears 3 times below). Replace it with YOUR admin email if different.
-- Then sign up in the app with that email and it becomes admin automatically.
-- =====================================================================

-- ---------- 20261027110535_create_profiles_table.sql ----------
/*
# Create student profiles table

## What this does
Stores each student's profile and chosen career goal, scoped to their auth account.
Only the signed-in owner can read or modify their own profile row.

## 1. New Tables
- `profiles`
  - `id` (uuid, primary key) — matches the student's auth.users id.
  - `email` (text) — denormalized for display convenience.
  - `full_name` (text) — student's name.
  - `education_level` (text) — e.g. High School, Undergraduate, Postgraduate.
  - `branch` (text) — field of study, e.g. ECE, EEE, CSE.
  - `current_year` (text) — academic year.
  - `current_semester` (text) — semester number/name.
  - `existing_skills` (text) — comma-separated free-text skills.
  - `experience_level` (text) — Beginner / Intermediate / Advanced.
  - `interests` (text) — free-text interests.
  - `preferred_career` (text) — one of: embedded_software_engineer,
    vlsi_design_engineer, pcb_design_engineer, or NULL if not yet chosen.
  - `created_at` (timestamptz) — row creation time.
  - `updated_at` (timestamptz) — last modification time.

## 2. Security
- Row Level Security enabled on `profiles`.
- Grants limited to `authenticated` only (the app requires sign-in).
- Four owner-scoped policies (SELECT / INSERT / UPDATE / DELETE),
  each checking `auth.uid() = id`.
- No `anon` access — unsigned visitors cannot read or write profiles.
- `updated_at` auto-refreshes via a trigger on UPDATE.
*/

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text,
  full_name text,
  education_level text,
  branch text,
  current_year text,
  current_semester text,
  existing_skills text,
  experience_level text,
  interests text,
  preferred_career text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON profiles TO authenticated;

DROP POLICY IF EXISTS "select_own_profile" ON profiles;
CREATE POLICY "select_own_profile"
ON profiles FOR SELECT
TO authenticated
USING (auth.uid() = id);

DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile"
ON profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile"
ON profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "delete_own_profile" ON profiles;
CREATE POLICY "delete_own_profile"
ON profiles FOR DELETE
TO authenticated
USING (auth.uid() = id);

-- Auto-update updated_at on row change
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_set_updated_at ON profiles;
CREATE TRIGGER profiles_set_updated_at
BEFORE UPDATE ON profiles
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

-- ---------- 20261027114352_create_learning_progress_tables.sql ----------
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

-- ---------- 20261028022635_create_corecode_progress_table.sql ----------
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

-- ---------- 20261029025720_create_corelab_projects_table.sql ----------
/*
# Create corelab_projects table

1. New Tables
- `corelab_projects`
  - `id` (uuid, primary key)
  - `user_id` (uuid, not null, defaults to auth.uid(), references auth.users cascade)
  - `project_name` (text, not null)
  - `components` (jsonb, not null, default '[]') — array of component IDs the student selected
  - `code` (text, not null, default '') — the Arduino/embedded code the student wrote
  - `wiring_notes` (text, nullable) — free-form notes about connections
  - `last_simulation` (text, nullable) — output from last simulate run
  - `created_at` (timestamptz, default now())
  - `updated_at` (timestamptz, default now())
  - Unique constraint on (user_id, project_name)

2. Security
- Enable RLS on corelab_projects.
- Grant CRUD to authenticated only (CoreLab requires sign-in).
- Owner-scoped CRUD via auth.uid().
- user_id defaults to auth.uid().
*/

CREATE TABLE IF NOT EXISTS corelab_projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  project_name text NOT NULL,
  components jsonb NOT NULL DEFAULT '[]'::jsonb,
  code text NOT NULL DEFAULT '',
  wiring_notes text,
  last_simulation text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, project_name)
);

ALTER TABLE corelab_projects ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON corelab_projects TO authenticated;

DROP POLICY IF EXISTS "select_own_corelab" ON corelab_projects;
CREATE POLICY "select_own_corelab" ON corelab_projects FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_corelab" ON corelab_projects;
CREATE POLICY "insert_own_corelab" ON corelab_projects FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_corelab" ON corelab_projects;
CREATE POLICY "update_own_corelab" ON corelab_projects FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_corelab" ON corelab_projects;
CREATE POLICY "delete_own_corelab" ON corelab_projects FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- ---------- 20261101141759_20261101000001_add_admin_role_corepreneur_progress_portfolios.sql ----------
/*
# Add Admin Role, Corepreneur Progress, Opportunity Activities, and Portfolio Sharing

## Summary

This migration adds database support for:
1. Admin role detection via a separate `admins` table.
2. Corepreneur module progress tracking.
3. Opportunity Finder activity tracking (saved opportunities, application status).
4. Public portfolio sharing with privacy controls.
5. Admin-only SECURITY DEFINER functions for stats and student lists.
6. Public portfolio lookup by share token.

## New Tables
- `admins` — stores admin user IDs.
- `corepreneur_progress` — tracks COREpreneur module/activity completions per user.
- `opportunity_activities` — tracks saved/applied/completed opportunities per user.
- `portfolio_settings` — controls public portfolio visibility and which sections are shown.

## New Functions
- `is_admin()` — returns true if current user is in admins table.
- `get_admin_stats()` — admin-only aggregate stats (total users, active users, completed profiles, career path counts).
- `get_all_students()` — admin-only list of all students with profiles.
- `get_portfolio_by_token(uuid)` — public lookup of a shared portfolio by its share token.

## Security
- RLS enabled on all new tables.
- Admin functions check is_admin() and raise if not admin.
- Portfolio public read restricted to is_public = true rows.
- All progress tables are owner-scoped (auth.uid() = user_id).
*/

-- ============================================================
-- 1. ADMINS TABLE
-- ============================================================

CREATE TABLE IF NOT EXISTS admins (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE admins ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON admins TO authenticated;

DROP POLICY IF EXISTS "admins_read_own" ON admins;
CREATE POLICY "admins_read_own"
ON admins FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- ============================================================
-- 2. IS_ADMIN FUNCTION
-- ============================================================

CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM admins WHERE user_id = auth.uid());
$$;

REVOKE EXECUTE ON FUNCTION is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION is_admin() TO authenticated;

-- ============================================================
-- 3. COREPRENEUR PROGRESS TABLE
-- ============================================================

CREATE TABLE IF NOT EXISTS corepreneur_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  module text NOT NULL,
  activity text NOT NULL,
  completed_at timestamptz DEFAULT now(),
  UNIQUE(user_id, module, activity)
);

ALTER TABLE corepreneur_progress ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON corepreneur_progress TO authenticated;

DROP POLICY IF EXISTS "select_own_corepreneur" ON corepreneur_progress;
CREATE POLICY "select_own_corepreneur"
ON corepreneur_progress FOR SELECT
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_corepreneur" ON corepreneur_progress;
CREATE POLICY "insert_own_corepreneur"
ON corepreneur_progress FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_corepreneur" ON corepreneur_progress;
CREATE POLICY "update_own_corepreneur"
ON corepreneur_progress FOR UPDATE
TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_corepreneur" ON corepreneur_progress;
CREATE POLICY "delete_own_corepreneur"
ON corepreneur_progress FOR DELETE
TO authenticated USING (auth.uid() = user_id);

-- ============================================================
-- 4. OPPORTUNITY ACTIVITIES TABLE
-- ============================================================

CREATE TABLE IF NOT EXISTS opportunity_activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  opportunity_id text NOT NULL,
  status text NOT NULL CHECK (status IN ('saved', 'applied', 'completed')),
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, opportunity_id, status)
);

ALTER TABLE opportunity_activities ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON opportunity_activities TO authenticated;

DROP POLICY IF EXISTS "select_own_opp_activities" ON opportunity_activities;
CREATE POLICY "select_own_opp_activities"
ON opportunity_activities FOR SELECT
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_opp_activities" ON opportunity_activities;
CREATE POLICY "insert_own_opp_activities"
ON opportunity_activities FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_opp_activities" ON opportunity_activities;
CREATE POLICY "update_own_opp_activities"
ON opportunity_activities FOR UPDATE
TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_opp_activities" ON opportunity_activities;
CREATE POLICY "delete_own_opp_activities"
ON opportunity_activities FOR DELETE
TO authenticated USING (auth.uid() = user_id);

-- ============================================================
-- 5. PORTFOLIO SETTINGS TABLE
-- ============================================================

CREATE TABLE IF NOT EXISTS portfolio_settings (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  is_public boolean NOT NULL DEFAULT false,
  share_token uuid NOT NULL DEFAULT gen_random_uuid(),
  show_name boolean NOT NULL DEFAULT true,
  show_career boolean NOT NULL DEFAULT true,
  show_skills boolean NOT NULL DEFAULT true,
  show_corecode boolean NOT NULL DEFAULT true,
  show_corelab boolean NOT NULL DEFAULT true,
  show_corepreneur boolean NOT NULL DEFAULT true,
  show_opportunities boolean NOT NULL DEFAULT false,
  show_overall_progress boolean NOT NULL DEFAULT true,
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE portfolio_settings ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON portfolio_settings TO authenticated, anon;

DROP POLICY IF EXISTS "select_own_portfolio" ON portfolio_settings;
CREATE POLICY "select_own_portfolio"
ON portfolio_settings FOR SELECT
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_portfolio" ON portfolio_settings;
CREATE POLICY "insert_own_portfolio"
ON portfolio_settings FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_portfolio" ON portfolio_settings;
CREATE POLICY "update_own_portfolio"
ON portfolio_settings FOR UPDATE
TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_portfolio" ON portfolio_settings;
CREATE POLICY "delete_own_portfolio"
ON portfolio_settings FOR DELETE
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "public_read_portfolio" ON portfolio_settings;
CREATE POLICY "public_read_portfolio"
ON portfolio_settings FOR SELECT
TO anon, authenticated USING (is_public = true);

-- ============================================================
-- 6. ADMIN STATS FUNCTION (SECURITY DEFINER)
-- ============================================================

CREATE OR REPLACE FUNCTION get_admin_stats()
RETURNS TABLE (
  total_users bigint,
  active_users_30d bigint,
  completed_profiles bigint,
  embedded_count bigint,
  vlsi_count bigint,
  pcb_count bigint,
  no_career_count bigint
)
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Access denied: admin only';
  END IF;

  RETURN QUERY
  SELECT
    (SELECT count(*) FROM auth.users) AS total_users,
    (SELECT count(*) FROM auth.users WHERE last_sign_in_at > now() - interval '30 days') AS active_users_30d,
    (SELECT count(*) FROM profiles WHERE full_name IS NOT NULL AND full_name != '' AND education_level IS NOT NULL AND education_level != '' AND branch IS NOT NULL AND branch != '') AS completed_profiles,
    (SELECT count(*) FROM profiles WHERE preferred_career = 'embedded_software_engineer') AS embedded_count,
    (SELECT count(*) FROM profiles WHERE preferred_career = 'vlsi_design_engineer') AS vlsi_count,
    (SELECT count(*) FROM profiles WHERE preferred_career = 'pcb_design_engineer') AS pcb_count,
    (SELECT count(*) FROM profiles WHERE preferred_career IS NULL OR preferred_career = '') AS no_career_count;
END;
$$;

REVOKE EXECUTE ON FUNCTION get_admin_stats() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION get_admin_stats() TO authenticated;

-- ============================================================
-- 7. GET ALL STUDENTS FUNCTION (SECURITY DEFINER)
-- ============================================================

CREATE OR REPLACE FUNCTION get_all_students()
RETURNS TABLE (
  id uuid,
  email text,
  full_name text,
  preferred_career text,
  created_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Access denied: admin only';
  END IF;

  RETURN QUERY
  SELECT p.id, p.email, p.full_name, p.preferred_career, p.created_at
  FROM profiles p
  ORDER BY p.created_at DESC;
END;
$$;

REVOKE EXECUTE ON FUNCTION get_all_students() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION get_all_students() TO authenticated;

-- ============================================================
-- 8. GET PORTFOLIO BY TOKEN FUNCTION (public)
-- ============================================================

CREATE OR REPLACE FUNCTION get_portfolio_by_token(p_token uuid)
RETURNS TABLE (
  user_id uuid,
  is_public boolean,
  show_name boolean,
  show_career boolean,
  show_skills boolean,
  show_corecode boolean,
  show_corelab boolean,
  show_corepreneur boolean,
  show_opportunities boolean,
  show_overall_progress boolean,
  full_name text,
  preferred_career text,
  existing_skills text,
  education_level text,
  branch text,
  current_year text
)
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT
    ps.user_id,
    ps.is_public,
    ps.show_name,
    ps.show_career,
    ps.show_skills,
    ps.show_corecode,
    ps.show_corelab,
    ps.show_corepreneur,
    ps.show_opportunities,
    ps.show_overall_progress,
    p.full_name,
    p.preferred_career,
    p.existing_skills,
    p.education_level,
    p.branch,
    p.current_year
  FROM portfolio_settings ps
  JOIN profiles p ON p.id = ps.user_id
  WHERE ps.share_token = p_token AND ps.is_public = true;
END;
$$;

REVOKE EXECUTE ON FUNCTION get_portfolio_by_token(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION get_portfolio_by_token(uuid) TO anon, authenticated;

-- ---------- 20261101141823_20261101000002_add_claim_first_admin.sql ----------
/*
# Add claim_first_admin bootstrap function

## Summary
Adds a function that allows the first user to self-provision as admin when the admins table is empty. Once an admin exists, no further self-provisioning is possible. This is a one-time bootstrap mechanism for the website owner to set up admin access without manual SQL.

## New Functions
- `claim_first_admin()` — if admins table is empty, inserts the current authenticated user as admin and returns true. If an admin already exists, returns false. SECURITY DEFINER, callable by authenticated.
*/

CREATE OR REPLACE FUNCTION claim_first_admin()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  admin_count integer;
BEGIN
  SELECT count(*) INTO admin_count FROM admins;

  IF admin_count > 0 THEN
    RETURN false;
  END IF;

  IF auth.uid() IS NULL THEN
    RETURN false;
  END IF;

  INSERT INTO admins (user_id) VALUES (auth.uid());
  RETURN true;
END;
$$;

REVOKE EXECUTE ON FUNCTION claim_first_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION claim_first_admin() TO authenticated;

-- ---------- 20261106172228_owner_dashboard_feedback_and_usage.sql ----------
/*
# Owner Dashboard: feedback table and owner-only analytics functions

## Summary
Adds the data layer for a separate Owner Dashboard. Only the owner (a user listed in the `admins` table) can read aggregate usage, per-student progress, and feedback. Students can submit feedback but cannot read anyone's feedback.

## Removed
- `claim_first_admin()` - students could claim owner access while no admin existed. Owner rights now come only from a row inserted into `admins` by the project owner.
- `get_admin_stats()` and `get_all_students()` - replaced by the owner functions below.

## New Tables
- `feedback` - one row per submitted rating and message. Columns: id, user_id (defaults to the signed-in user), category, rating (1 to 5), message, created_at.

## New Functions (all owner-only, SECURITY DEFINER, check is_admin())
- `get_owner_overview()` - returns JSON with account totals, active users (7 and 30 days), completed profiles, career counts, CoreCode / CoreLab / COREpreneur / Opportunity Finder usage, and feedback average.
- `get_owner_student_progress()` - one row per registered student with progress counts for each section.
- `get_owner_feedback()` - the 200 most recent feedback entries with the sender's email.

## Security
- RLS enabled on `feedback`. Students may INSERT only their own rows (auth.uid() = user_id). There is no SELECT grant for signed-in users, so feedback is readable only through the owner function.
- All owner functions revoke EXECUTE from PUBLIC and anon and grant it to authenticated only. Each one raises an error if the caller is not in `admins`.

## Notes
1. The owner row in `admins` is added separately after the owner signs up.
2. Feedback is never deleted by this migration.
*/

DROP FUNCTION IF EXISTS claim_first_admin();
DROP FUNCTION IF EXISTS get_admin_stats();
DROP FUNCTION IF EXISTS get_all_students();

CREATE TABLE IF NOT EXISTS feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  category text NOT NULL CHECK (category IN ('career_guidance', 'corecode', 'corelab', 'corepreneur', 'opportunity_finder', 'general')),
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  message text NOT NULL CHECK (char_length(trim(message)) BETWEEN 1 AND 2000),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS feedback_user_id_idx ON feedback (user_id);
CREATE INDEX IF NOT EXISTS feedback_created_at_idx ON feedback (created_at DESC);

ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;

GRANT INSERT ON feedback TO authenticated;

DROP POLICY IF EXISTS "insert_own_feedback" ON feedback;
CREATE POLICY "insert_own_feedback"
ON feedback FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION get_owner_overview()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Access denied: owner only';
  END IF;

  RETURN jsonb_build_object(
    'total_accounts', (SELECT count(*) FROM auth.users),
    'active_7d', (SELECT count(*) FROM auth.users WHERE last_sign_in_at > now() - interval '7 days'),
    'active_30d', (SELECT count(*) FROM auth.users WHERE last_sign_in_at > now() - interval '30 days'),
    'completed_profiles', (
      SELECT count(*) FROM profiles
      WHERE full_name IS NOT NULL AND full_name <> ''
        AND education_level IS NOT NULL AND education_level <> ''
        AND branch IS NOT NULL AND branch <> ''
    ),
    'career_counts', jsonb_build_object(
      'embedded_software_engineer', (SELECT count(*) FROM profiles WHERE preferred_career = 'embedded_software_engineer'),
      'vlsi_design_engineer', (SELECT count(*) FROM profiles WHERE preferred_career = 'vlsi_design_engineer'),
      'pcb_design_engineer', (SELECT count(*) FROM profiles WHERE preferred_career = 'pcb_design_engineer'),
      'none', (SELECT count(*) FROM profiles WHERE preferred_career IS NULL OR preferred_career = '')
    ),
    'corecode', jsonb_build_object(
      'students', (SELECT count(DISTINCT user_id) FROM corecode_progress),
      'programs', (SELECT count(*) FROM corecode_progress),
      'runs', (SELECT coalesce(sum(run_count), 0) FROM corecode_progress),
      'runs_with_errors', (SELECT count(*) FROM corecode_progress WHERE had_error)
    ),
    'corelab', jsonb_build_object(
      'students', (SELECT count(DISTINCT user_id) FROM corelab_projects),
      'projects', (SELECT count(*) FROM corelab_projects)
    ),
    'corepreneur', jsonb_build_object(
      'students', (SELECT count(DISTINCT user_id) FROM corepreneur_progress),
      'activities', (SELECT count(*) FROM corepreneur_progress)
    ),
    'opportunity_finder', jsonb_build_object(
      'students', (SELECT count(DISTINCT user_id) FROM opportunity_activities),
      'saved', (SELECT count(*) FROM opportunity_activities WHERE status = 'saved'),
      'applied', (SELECT count(*) FROM opportunity_activities WHERE status = 'applied'),
      'completed', (SELECT count(*) FROM opportunity_activities WHERE status = 'completed')
    ),
    'feedback', jsonb_build_object(
      'total', (SELECT count(*) FROM feedback),
      'average_rating', (SELECT round(avg(rating)::numeric, 2) FROM feedback)
    )
  );
END;
$$;

REVOKE EXECUTE ON FUNCTION get_owner_overview() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION get_owner_overview() TO authenticated;

CREATE OR REPLACE FUNCTION get_owner_student_progress()
RETURNS TABLE (
  user_id uuid,
  email text,
  full_name text,
  preferred_career text,
  joined_at timestamptz,
  last_active_at timestamptz,
  career_stages integer,
  lessons_completed integer,
  quizzes_passed integer,
  corecode_programs integer,
  corelab_projects integer,
  corepreneur_activities integer,
  opportunities_tracked integer
)
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Access denied: owner only';
  END IF;

  RETURN QUERY
  SELECT
    u.id,
    u.email::text,
    p.full_name,
    p.preferred_career,
    u.created_at,
    u.last_sign_in_at,
    (SELECT count(DISTINCT rp.stage_id)::integer FROM roadmap_progress rp WHERE rp.user_id = u.id),
    (SELECT count(*)::integer FROM lesson_progress lp WHERE lp.user_id = u.id),
    (SELECT count(*)::integer FROM quiz_attempts qa WHERE qa.user_id = u.id AND qa.passed),
    (SELECT count(*)::integer FROM corecode_progress cc WHERE cc.user_id = u.id),
    (SELECT count(*)::integer FROM corelab_projects cl WHERE cl.user_id = u.id),
    (SELECT count(*)::integer FROM corepreneur_progress cpr WHERE cpr.user_id = u.id),
    (SELECT count(*)::integer FROM opportunity_activities oa WHERE oa.user_id = u.id)
  FROM auth.users u
  LEFT JOIN profiles p ON p.id = u.id
  ORDER BY u.created_at DESC;
END;
$$;

REVOKE EXECUTE ON FUNCTION get_owner_student_progress() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION get_owner_student_progress() TO authenticated;

CREATE OR REPLACE FUNCTION get_owner_feedback()
RETURNS TABLE (
  id uuid,
  email text,
  category text,
  rating smallint,
  message text,
  created_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Access denied: owner only';
  END IF;

  RETURN QUERY
  SELECT f.id, u.email::text, f.category, f.rating, f.message, f.created_at
  FROM feedback f
  LEFT JOIN auth.users u ON u.id = f.user_id
  ORDER BY f.created_at DESC
  LIMIT 200;
END;
$$;

REVOKE EXECUTE ON FUNCTION get_owner_feedback() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION get_owner_feedback() TO authenticated;

-- ---------- 20261107093519_admin_dashboard_analytics_and_admin_account.sql ----------
/*
# Admin account, visit tracking, and admin analytics

## Summary
Makes the official COREvia admin account a database role and extends the admin dashboard with platform visits, new registrations, currently online users, account status, and daily activity. Every admin read is still gated by is_admin().

## Admin account
- The account with email shireeshavangala2@gmail.com is added to `admins`. If that account already exists it is added now; if it is created later, a trigger on auth.users adds it at sign-up.
- The email is only used inside the database to find the account. It is never sent to or shown in the app.

## New table
- `site_visits` - one row per page view: id, user_id (nullable, the signed-in visitor), path (max 200 chars), visited_at.
- No direct table access is granted. Rows are written only by record_site_visit() and read only by admin functions.

## New functions
- record_site_visit(p_path text) - records a page view for anyone (signed in or anonymous). Callable by anon and authenticated.
- get_admin_daily_activity(p_days int) - per-day visits and new registrations for charts. Admin only.

## Changed functions
- get_owner_overview() - adds visits, visits in the last 7 days, new registrations (7 days), and users online now (sessions refreshed in the last 15 minutes).
- get_owner_student_progress() - adds account_status (suspended, unverified, or active).

## Security
- RLS is enabled on site_visits with no policies, so only SECURITY DEFINER functions can touch it.
- All admin functions raise an error for non-admins, revoke EXECUTE from PUBLIC and anon, and grant EXECUTE to authenticated.

## Notes
1. Re-running this migration is safe: all statements are idempotent.
2. get_owner_student_progress is recreated because its return columns change.
*/

INSERT INTO admins (user_id)
SELECT u.id FROM auth.users u
WHERE lower(u.email) = 'shireeshavangala2@gmail.com'
ON CONFLICT (user_id) DO NOTHING;

CREATE OR REPLACE FUNCTION grant_admin_on_owner_signup()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF lower(NEW.email) = 'shireeshavangala2@gmail.com' THEN
    INSERT INTO admins (user_id) VALUES (NEW.id) ON CONFLICT (user_id) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION grant_admin_on_owner_signup() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS grant_admin_on_owner_signup_trigger ON auth.users;
CREATE TRIGGER grant_admin_on_owner_signup_trigger
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION grant_admin_on_owner_signup();

CREATE TABLE IF NOT EXISTS site_visits (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  path text NOT NULL CHECK (char_length(path) <= 200),
  visited_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS site_visits_visited_at_idx ON site_visits (visited_at);

ALTER TABLE site_visits ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION record_site_visit(p_path text)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  INSERT INTO site_visits (user_id, path)
  VALUES (auth.uid(), left(coalesce(p_path, '/'), 200));
$$;

REVOKE EXECUTE ON FUNCTION record_site_visit(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION record_site_visit(text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION get_owner_overview()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Access denied: owner only';
  END IF;

  RETURN jsonb_build_object(
    'total_accounts', (SELECT count(*) FROM auth.users),
    'active_7d', (SELECT count(*) FROM auth.users WHERE last_sign_in_at > now() - interval '7 days'),
    'active_30d', (SELECT count(*) FROM auth.users WHERE last_sign_in_at > now() - interval '30 days'),
    'new_7d', (SELECT count(*) FROM auth.users WHERE created_at > now() - interval '7 days'),
    'online_now', (SELECT count(DISTINCT user_id) FROM auth.sessions WHERE updated_at > now() - interval '15 minutes'),
    'total_visits', (SELECT count(*) FROM site_visits),
    'visits_7d', (SELECT count(*) FROM site_visits WHERE visited_at > now() - interval '7 days'),
    'completed_profiles', (
      SELECT count(*) FROM profiles
      WHERE full_name IS NOT NULL AND full_name <> ''
        AND education_level IS NOT NULL AND education_level <> ''
        AND branch IS NOT NULL AND branch <> ''
    ),
    'career_counts', jsonb_build_object(
      'embedded_software_engineer', (SELECT count(*) FROM profiles WHERE preferred_career = 'embedded_software_engineer'),
      'vlsi_design_engineer', (SELECT count(*) FROM profiles WHERE preferred_career = 'vlsi_design_engineer'),
      'pcb_design_engineer', (SELECT count(*) FROM profiles WHERE preferred_career = 'pcb_design_engineer'),
      'none', (SELECT count(*) FROM profiles WHERE preferred_career IS NULL OR preferred_career = '')
    ),
    'corecode', jsonb_build_object(
      'students', (SELECT count(DISTINCT user_id) FROM corecode_progress),
      'programs', (SELECT count(*) FROM corecode_progress),
      'runs', (SELECT coalesce(sum(run_count), 0) FROM corecode_progress),
      'runs_with_errors', (SELECT count(*) FROM corecode_progress WHERE had_error)
    ),
    'corelab', jsonb_build_object(
      'students', (SELECT count(DISTINCT user_id) FROM corelab_projects),
      'projects', (SELECT count(*) FROM corelab_projects)
    ),
    'corepreneur', jsonb_build_object(
      'students', (SELECT count(DISTINCT user_id) FROM corepreneur_progress),
      'activities', (SELECT count(*) FROM corepreneur_progress)
    ),
    'opportunity_finder', jsonb_build_object(
      'students', (SELECT count(DISTINCT user_id) FROM opportunity_activities),
      'saved', (SELECT count(*) FROM opportunity_activities WHERE status = 'saved'),
      'applied', (SELECT count(*) FROM opportunity_activities WHERE status = 'applied'),
      'completed', (SELECT count(*) FROM opportunity_activities WHERE status = 'completed')
    ),
    'feedback', jsonb_build_object(
      'total', (SELECT count(*) FROM feedback),
      'average_rating', (SELECT round(avg(rating)::numeric, 2) FROM feedback)
    )
  );
END;
$$;

REVOKE EXECUTE ON FUNCTION get_owner_overview() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION get_owner_overview() TO authenticated;

DROP FUNCTION IF EXISTS get_owner_student_progress();

CREATE FUNCTION get_owner_student_progress()
RETURNS TABLE (
  user_id uuid,
  email text,
  full_name text,
  preferred_career text,
  joined_at timestamptz,
  last_active_at timestamptz,
  account_status text,
  career_stages integer,
  lessons_completed integer,
  quizzes_passed integer,
  corecode_programs integer,
  corelab_projects integer,
  corepreneur_activities integer,
  opportunities_tracked integer
)
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Access denied: owner only';
  END IF;

  RETURN QUERY
  SELECT
    u.id,
    u.email::text,
    p.full_name,
    p.preferred_career,
    u.created_at,
    u.last_sign_in_at,
    CASE
      WHEN u.banned_until IS NOT NULL AND u.banned_until > now() THEN 'suspended'
      WHEN u.email_confirmed_at IS NULL THEN 'unverified'
      ELSE 'active'
    END::text,
    (SELECT count(DISTINCT rp.stage_id)::integer FROM roadmap_progress rp WHERE rp.user_id = u.id),
    (SELECT count(*)::integer FROM lesson_progress lp WHERE lp.user_id = u.id),
    (SELECT count(*)::integer FROM quiz_attempts qa WHERE qa.user_id = u.id AND qa.passed),
    (SELECT count(*)::integer FROM corecode_progress cc WHERE cc.user_id = u.id),
    (SELECT count(*)::integer FROM corelab_projects cl WHERE cl.user_id = u.id),
    (SELECT count(*)::integer FROM corepreneur_progress cpr WHERE cpr.user_id = u.id),
    (SELECT count(*)::integer FROM opportunity_activities oa WHERE oa.user_id = u.id)
  FROM auth.users u
  LEFT JOIN profiles p ON p.id = u.id
  ORDER BY u.created_at DESC;
END;
$$;

REVOKE EXECUTE ON FUNCTION get_owner_student_progress() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION get_owner_student_progress() TO authenticated;

CREATE OR REPLACE FUNCTION get_admin_daily_activity(p_days int DEFAULT 30)
RETURNS TABLE (day date, visits integer, signups integer)
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
DECLARE
  span int := least(greatest(coalesce(p_days, 30), 1), 365);
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Access denied: owner only';
  END IF;

  RETURN QUERY
  SELECT
    d::date,
    (SELECT count(*)::integer FROM site_visits v WHERE v.visited_at::date = d::date),
    (SELECT count(*)::integer FROM auth.users u WHERE u.created_at::date = d::date)
  FROM generate_series(current_date - (span - 1), current_date, interval '1 day') AS d
  ORDER BY d;
END;
$$;

REVOKE EXECUTE ON FUNCTION get_admin_daily_activity(int) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION get_admin_daily_activity(int) TO authenticated;

-- ---------- 20261107093814_lock_down_table_grants_for_admin_tables.sql ----------
/*
# Lock down table grants for admin and feedback tables

## Summary
Supabase grants anon and authenticated full privileges on new public tables by default. Row level security limits row access, but TRUNCATE, REFERENCES, and TRIGGER are not filtered by RLS, so a visitor could empty a table. This migration removes those grants and keeps only what the app needs.

## Changes
1. admins - anon and authenticated lose all privileges. authenticated keeps SELECT, which the existing admins_read_own policy limits to the caller's own row.
2. feedback - anon and authenticated lose all privileges. authenticated keeps INSERT so students can submit feedback. Reading feedback happens only through the admin functions.
3. site_visits - anon and authenticated lose all privileges. Visits are written only by record_site_visit().
4. All other public tables - TRUNCATE, REFERENCES, and TRIGGER are revoked from anon and authenticated. Row access is unchanged.
5. set_updated_at() - EXECUTE is revoked from PUBLIC, anon, and authenticated. It is a trigger function and does not need to be called directly.

## Notes
1. No data is changed or deleted.
2. Re-running this migration is safe.
*/

REVOKE ALL ON admins FROM anon, authenticated;
GRANT SELECT ON admins TO authenticated;

REVOKE ALL ON feedback FROM anon, authenticated;
GRANT INSERT ON feedback TO authenticated;

REVOKE ALL ON site_visits FROM anon, authenticated;

DO $$
DECLARE
  t record;
BEGIN
  FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
    EXECUTE format('REVOKE TRUNCATE, REFERENCES, TRIGGER ON public.%I FROM anon, authenticated', t.tablename);
  END LOOP;
END $$;

REVOKE EXECUTE ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;

-- ---------- 20261128091352_opportunity_preferences_and_unique_visits.sql ----------
/*
# Opportunity preferences + unique student visit tracking

1. Modified Tables
- `profiles`: adds three columns for the Opportunity Finder preferences, saved per student:
  - `opp_preferences` (text array, default empty) — selected categories: Apprenticeships, Internships, Industrial Training, Hackathons & Innovation Challenges.
  - `opp_qualification` (text) — qualification used for eligibility matching.
  - `opp_semester` (text) — current year/semester used for eligibility matching.
  - `opp_location` (text) — preferred location for matching.
2. New Tables
- `unique_student_visits`: persistent, deduplicated record of which authenticated student accounts have visited the platform.
  - `user_id` (uuid, primary key, foreign key to auth.users ON DELETE CASCADE) — database-level uniqueness: each student counted at most once, ever.
  - `first_visited_at` (timestamptz, default now()).
  - `last_visited_at` (timestamptz, default now()).
  - Existing `site_visits` table is KEPT untouched: it continues to record every page open and powers "Total Page Views".
3. Security
- RLS enabled on `unique_student_visits`.
- `authenticated` can read own row and insert own row (id defaults to auth.uid()); no update/delete needed.
- Grants: SELECT/INSERT for `authenticated`; SELECT/INSERT (service role bypasses RLS anyway) for admin RPCs via SECURITY DEFINER functions.
4. Function Changes
- `record_site_visit(p_path text)` now also upserts into `unique_student_visits` (insert-only, ON CONFLICT does nothing but refreshes last_visited_at via separate UPDATE), and skips both when the visitor is an admin (per `admins` table) or has no session (bots/unauthenticated).
- `get_owner_overview()` now returns three separate metrics:
  - `total_accounts` — Total Registered Students (unchanged).
  - `unique_student_visitors` — distinct student accounts that have ever visited, admins excluded, counted once by unique user id.
  - `total_visits` — Total Page Views (every recorded opening, unchanged semantics).
  - `visits_7d` retained for the existing chart.
5. Important Notes
- No existing rows, tables, or progress data are dropped or altered destructively; all changes are additive.
- Idempotent: safe to re-run (IF NOT EXISTS / DROP POLICY IF EXISTS pattern).
*/

-- 1) Profile preference columns
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS opp_preferences text[] NOT NULL DEFAULT '{}';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS opp_qualification text NOT NULL DEFAULT '';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS opp_semester text NOT NULL DEFAULT '';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS opp_location text NOT NULL DEFAULT '';

-- 2) Persistent unique-visit table (database-level uniqueness on user_id)
CREATE TABLE IF NOT EXISTS unique_student_visits (
  user_id uuid PRIMARY KEY DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  first_visited_at timestamptz NOT NULL DEFAULT now(),
  last_visited_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE unique_student_visits ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "read own visit row" ON unique_student_visits;
CREATE POLICY "read own visit row"
ON unique_student_visits FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert own visit row" ON unique_student_visits;
CREATE POLICY "insert own visit row"
ON unique_student_visits FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

GRANT SELECT, INSERT ON unique_student_visits TO authenticated;

-- 3) Visit recording: skip admins and unauthenticated visitors; keep page-view log;
--    add the student to the unique-visitor table exactly once.
CREATE OR REPLACE FUNCTION public.record_site_visit(p_path text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_user uuid := auth.uid();
BEGIN
  IF v_user IS NULL THEN
    RETURN; -- unauthenticated / bot traffic: never counted
  END IF;

  IF EXISTS (SELECT 1 FROM admins WHERE admins.user_id = v_user) THEN
    RETURN; -- admins are excluded from student visit analytics
  END IF;

  -- Total Page Views: every opening is recorded (repeats count here).
  INSERT INTO site_visits (user_id, path)
  VALUES (v_user, left(coalesce(p_path, '/'), 200));

  -- Unique Student Visitors: one row per user id, ever (PK enforces uniqueness).
  INSERT INTO unique_student_visits (user_id)
  VALUES (v_user)
  ON CONFLICT (user_id) DO NOTHING;

  UPDATE unique_student_visits
  SET last_visited_at = now()
  WHERE user_id = v_user;
END;
$function$;

-- 4) Overview: separate Total Registered / Unique Visitors / Total Page Views.
CREATE OR REPLACE FUNCTION public.get_owner_overview()
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
IF NOT is_admin() THEN
RAISE EXCEPTION 'Access denied: owner only';
END IF;

RETURN jsonb_build_object(
'total_accounts', (SELECT count(*) FROM auth.users),
'unique_student_visitors', (SELECT count(*) FROM unique_student_visits),
'active_7d', (SELECT count(*) FROM auth.users WHERE last_sign_in_at > now() - interval '7 days'),
'active_30d', (SELECT count(*) FROM auth.users WHERE last_sign_in_at > now() - interval '30 days'),
'new_7d', (SELECT count(*) FROM auth.users WHERE created_at > now() - interval '7 days'),
'online_now', (SELECT count(DISTINCT user_id) FROM auth.sessions WHERE updated_at > now() - interval '15 minutes'),
'total_visits', (SELECT count(*) FROM site_visits),
'visits_7d', (SELECT count(*) FROM site_visits WHERE visited_at > now() - interval '7 days'),
'completed_profiles', (
SELECT count(*) FROM profiles
WHERE full_name IS NOT NULL AND full_name <> ''
AND education_level IS NOT NULL AND education_level <> ''
AND branch IS NOT NULL AND branch <> ''
),
'career_counts', jsonb_build_object(
'embedded_software_engineer', (SELECT count(*) FROM profiles WHERE preferred_career = 'embedded_software_engineer'),
'vlsi_design_engineer', (SELECT count(*) FROM profiles WHERE preferred_career = 'vlsi_design_engineer'),
'pcb_design_engineer', (SELECT count(*) FROM profiles WHERE preferred_career = 'pcb_design_engineer'),
'none', (SELECT count(*) FROM profiles WHERE preferred_career IS NULL OR preferred_career = '')
),
'corecode', jsonb_build_object(
'students', (SELECT count(DISTINCT user_id) FROM corecode_progress),
'programs', (SELECT count(*) FROM corecode_progress),
'runs', (SELECT coalesce(sum(run_count), 0) FROM corecode_progress),
'runs_with_errors', (SELECT count(*) FROM corecode_progress WHERE had_error)
),
'corelab', jsonb_build_object(
'students', (SELECT count(DISTINCT user_id) FROM corelab_projects),
'projects', (SELECT count(*) FROM corelab_projects)
),
'corepreneur', jsonb_build_object(
'students', (SELECT count(DISTINCT user_id) FROM corepreneur_progress),
'activities', (SELECT count(*) FROM corepreneur_progress)
),
'opportunity_finder', jsonb_build_object(
'students', (SELECT count(DISTINCT user_id) FROM opportunity_activities),
'saved', (SELECT count(*) FROM opportunity_activities WHERE status = 'saved'),
'applied', (SELECT count(*) FROM opportunity_activities WHERE status = 'applied'),
'completed', (SELECT count(*) FROM opportunity_activities WHERE status = 'completed')
),
'feedback', jsonb_build_object(
'total', (SELECT count(*) FROM feedback),
'average_rating', (SELECT round(avg(rating)::numeric, 2) FROM feedback)
)
);
END;
$function$;
-- ---------- remove first-user-becomes-admin loophole ----------
DROP FUNCTION IF EXISTS public.claim_first_admin();
