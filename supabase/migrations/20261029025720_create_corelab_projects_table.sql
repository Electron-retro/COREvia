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
