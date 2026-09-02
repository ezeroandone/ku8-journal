-- ============================================================
-- Migration 004 — PART B
-- Run this AFTER 004_schema_updates.sql (Part A) has succeeded.
-- ============================================================

-- 1. Fix missing photo_url column on editorial_board
ALTER TABLE editorial_board ADD COLUMN IF NOT EXISTS photo_url TEXT;

-- 2. Migrate existing editorial_assistant rows to deputy_editor_in_chief
UPDATE profiles
SET role = 'deputy_editor_in_chief'
WHERE role = 'editorial_assistant';

-- 3. Update RLS policies across all tables

-- site_config
DROP POLICY IF EXISTS "Editors can update site_config" ON site_config;
CREATE POLICY "Editors can update site_config" ON site_config FOR ALL
  USING (get_my_role() IN ('editor_in_chief', 'deputy_editor_in_chief', 'system_admin'));

-- disciplines
DROP POLICY IF EXISTS "Editors can manage disciplines" ON disciplines;
CREATE POLICY "Editors can manage disciplines" ON disciplines FOR ALL
  USING (get_my_role() IN ('editor_in_chief', 'deputy_editor_in_chief', 'system_admin'));

-- editorial_board
DROP POLICY IF EXISTS "Editors can manage editorial_board" ON editorial_board;
CREATE POLICY "Editors can manage editorial_board" ON editorial_board FOR ALL
  USING (get_my_role() IN ('editor_in_chief', 'deputy_editor_in_chief', 'system_admin'));

-- profiles
DROP POLICY IF EXISTS "Editors can view all profiles" ON profiles;
CREATE POLICY "Editors can view all profiles" ON profiles
  FOR SELECT USING (
    get_my_role() IN (
      'editor_in_chief', 'associate_editor', 'section_editor',
      'deputy_editor_in_chief', 'system_admin'
    )
  );

-- manuscripts
DROP POLICY IF EXISTS "Editors see all manuscripts" ON manuscripts;
CREATE POLICY "Editors see all manuscripts" ON manuscripts
  FOR SELECT USING (
    get_my_role() IN (
      'editor_in_chief', 'associate_editor', 'section_editor',
      'deputy_editor_in_chief', 'system_admin'
    )
  );

DROP POLICY IF EXISTS "Editors can update manuscripts" ON manuscripts;
CREATE POLICY "Editors can update manuscripts" ON manuscripts
  FOR UPDATE USING (
    get_my_role() IN (
      'editor_in_chief', 'associate_editor', 'section_editor',
      'deputy_editor_in_chief', 'system_admin'
    )
  );

-- reviews
DROP POLICY IF EXISTS "Editors manage reviews" ON reviews;
CREATE POLICY "Editors manage reviews" ON reviews
  FOR ALL USING (
    get_my_role() IN (
      'editor_in_chief', 'associate_editor', 'section_editor',
      'deputy_editor_in_chief', 'system_admin'
    )
  );

-- payments
DROP POLICY IF EXISTS "Editors see all payments" ON payments;
CREATE POLICY "Editors see all payments" ON payments
  FOR SELECT USING (
    get_my_role() IN ('editor_in_chief', 'deputy_editor_in_chief', 'system_admin')
  );

-- publications
DROP POLICY IF EXISTS "Editors can manage publications" ON publications;
CREATE POLICY "Editors can manage publications" ON publications
  FOR ALL USING (
    get_my_role() IN ('editor_in_chief', 'deputy_editor_in_chief', 'system_admin')
  );

-- 4. Add parent/child case study columns to manuscripts
ALTER TABLE manuscripts
  ADD COLUMN IF NOT EXISTS parent_manuscript_id UUID
    REFERENCES manuscripts(id) ON DELETE SET NULL;

ALTER TABLE manuscripts
  ADD COLUMN IF NOT EXISTS case_study_type TEXT
    CHECK (case_study_type IN ('parent', 'child') OR case_study_type IS NULL);

-- 5. Payment feature flags
INSERT INTO site_config (key, value) VALUES
  ('payment_gateway_enabled', 'false'),
  ('payment_manual_enabled',  'true'),
  ('payment_ngn_amount',      '50000'),
  ('payment_usd_amount',      '50')
ON CONFLICT (key) DO NOTHING;

-- 6. Manual payment receipt columns
ALTER TABLE payments ADD COLUMN IF NOT EXISTS receipt_url       TEXT;
ALTER TABLE payments ADD COLUMN IF NOT EXISTS payment_method    TEXT DEFAULT 'online'
  CHECK (payment_method IN ('online', 'bank_transfer'));
ALTER TABLE payments ADD COLUMN IF NOT EXISTS confirmed_by      UUID REFERENCES profiles(id);
ALTER TABLE payments ADD COLUMN IF NOT EXISTS confirmed_at      TIMESTAMPTZ;
ALTER TABLE payments ADD COLUMN IF NOT EXISTS rejection_reason  TEXT;

-- Policies for payment updates
DROP POLICY IF EXISTS "Authors can update own payments" ON payments;
CREATE POLICY "Authors can update own payments" ON payments
  FOR UPDATE USING (author_id = auth.uid() AND status = 'pending');

DROP POLICY IF EXISTS "Editors can update payments" ON payments;
CREATE POLICY "Editors can update payments" ON payments
  FOR UPDATE USING (
    get_my_role() IN ('editor_in_chief', 'deputy_editor_in_chief', 'system_admin')
  );

-- 7. User invitations table
CREATE TABLE IF NOT EXISTS user_invitations (
  id          UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  email       TEXT        NOT NULL,
  role        user_role   NOT NULL DEFAULT 'author',
  token       TEXT        NOT NULL UNIQUE,
  invited_by  UUID        NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  accepted_at TIMESTAMPTZ,
  expires_at  TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '7 days'),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE user_invitations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins manage invitations" ON user_invitations;
CREATE POLICY "Admins manage invitations" ON user_invitations FOR ALL
  USING (get_my_role() IN ('editor_in_chief', 'deputy_editor_in_chief', 'system_admin'));

DROP POLICY IF EXISTS "Anyone can read own invitation by token" ON user_invitations;
CREATE POLICY "Anyone can read own invitation by token" ON user_invitations
  FOR SELECT USING (true);

-- 8. Reviewer reassignment tracking columns
ALTER TABLE reviews ADD COLUMN IF NOT EXISTS assigned_by          UUID REFERENCES profiles(id);
ALTER TABLE reviews ADD COLUMN IF NOT EXISTS reassigned_at        TIMESTAMPTZ;
ALTER TABLE reviews ADD COLUMN IF NOT EXISTS reassignment_reason  TEXT;
