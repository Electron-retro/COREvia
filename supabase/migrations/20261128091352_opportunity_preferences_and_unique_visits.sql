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