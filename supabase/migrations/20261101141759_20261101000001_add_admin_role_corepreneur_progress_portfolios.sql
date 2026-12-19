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
