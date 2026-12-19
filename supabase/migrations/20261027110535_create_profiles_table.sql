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
