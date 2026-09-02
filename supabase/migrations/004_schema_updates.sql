-- ============================================================
-- Migration 004 — PART A: Add new enum values ONLY
-- ============================================================
-- PostgreSQL requires enum ADD VALUE to be committed in its own
-- transaction before the new values can be used in UPDATE/INSERT.
--
-- STEP 1: Run ONLY the block below first, then click "Run".
-- STEP 2: After it succeeds, run Part B (further down this file).
-- ============================================================

-- Add system_admin to user_role enum
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_enum
    WHERE enumlabel = 'system_admin'
      AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'user_role')
  ) THEN
    ALTER TYPE user_role ADD VALUE 'system_admin';
  END IF;
END $$;

-- Add deputy_editor_in_chief to user_role enum
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_enum
    WHERE enumlabel = 'deputy_editor_in_chief'
      AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'user_role')
  ) THEN
    ALTER TYPE user_role ADD VALUE 'deputy_editor_in_chief';
  END IF;
END $$;

-- ============================================================
-- !! STOP HERE — run the block above first, wait for success,
-- then copy and run Part B below in a NEW query tab.
-- ============================================================
