-- ========================================================
-- KU8+ International Journal Portal — Initial Schema
-- ========================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- --------------------------------------------------------
-- ENUMS
-- --------------------------------------------------------
CREATE TYPE user_role AS ENUM (
  'author',
  'reviewer',
  'section_editor',
  'associate_editor',
  'editor_in_chief',
  'editorial_assistant'
);

CREATE TYPE manuscript_status AS ENUM (
  'SUBMITTED',
  'UNDER_INITIAL_REVIEW',
  'UNDER_PEER_REVIEW',
  'REVISION_REQUIRED',
  'ACCEPTED_PENDING_PAYMENT',
  'PAYMENT_VERIFIED',
  'FIRST_ONLINE',
  'REJECTED',
  'REJECTED_PLAGIARISM',
  'WITHDRAWN'
);

CREATE TYPE article_type AS ENUM (
  'Original Research',
  'Review',
  'Short Communication',
  'Case Study'
);

CREATE TYPE review_status AS ENUM (
  'pending',
  'accepted',
  'completed',
  'declined'
);

CREATE TYPE review_recommendation AS ENUM (
  'accept',
  'minor_revision',
  'major_revision',
  'reject'
);

CREATE TYPE payment_status AS ENUM (
  'pending',
  'successful',
  'failed'
);

CREATE TYPE payment_currency AS ENUM (
  'NGN',
  'USD'
);

-- --------------------------------------------------------
-- PROFILES TABLE
-- --------------------------------------------------------
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  role user_role NOT NULL DEFAULT 'author',
  institution TEXT,
  h_index_scopus INTEGER DEFAULT 0,
  h_index_google_scholar INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, full_name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    NEW.email,
    'author'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- --------------------------------------------------------
-- MANUSCRIPTS TABLE
-- --------------------------------------------------------
CREATE TABLE manuscripts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  abstract TEXT NOT NULL,
  keywords TEXT[] NOT NULL DEFAULT '{}',
  discipline_section TEXT NOT NULL,
  article_type article_type NOT NULL DEFAULT 'Original Research',
  file_url TEXT,
  author_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status manuscript_status NOT NULL DEFAULT 'SUBMITTED',
  similarity_index NUMERIC(5,2),
  similarity_report_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER manuscripts_updated_at
  BEFORE UPDATE ON manuscripts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- --------------------------------------------------------
-- REVIEWS TABLE
-- --------------------------------------------------------
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  manuscript_id UUID NOT NULL REFERENCES manuscripts(id) ON DELETE CASCADE,
  reviewer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status review_status NOT NULL DEFAULT 'pending',
  comments_for_author TEXT,
  comments_for_editor TEXT,
  recommendation review_recommendation,
  due_date TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- --------------------------------------------------------
-- PAYMENTS TABLE
-- --------------------------------------------------------
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  manuscript_id UUID NOT NULL REFERENCES manuscripts(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  amount NUMERIC(12,2) NOT NULL,
  currency payment_currency NOT NULL DEFAULT 'NGN',
  payment_reference TEXT UNIQUE NOT NULL,
  seerbit_transaction_id TEXT,
  status payment_status NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  paid_at TIMESTAMPTZ
);

-- --------------------------------------------------------
-- PUBLICATIONS TABLE
-- --------------------------------------------------------
CREATE TABLE publications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  manuscript_id UUID NOT NULL UNIQUE REFERENCES manuscripts(id) ON DELETE CASCADE,
  doi TEXT UNIQUE NOT NULL,
  volume INTEGER NOT NULL,
  issue INTEGER NOT NULL,
  year INTEGER NOT NULL,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  is_first_online BOOLEAN NOT NULL DEFAULT FALSE,
  pdf_final_url TEXT
);

-- --------------------------------------------------------
-- ROW LEVEL SECURITY
-- --------------------------------------------------------

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE manuscripts ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE publications ENABLE ROW LEVEL SECURITY;

-- Helper: get current user's role
CREATE OR REPLACE FUNCTION get_my_role()
RETURNS user_role AS $$
  SELECT role FROM profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- PROFILES policies
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (id = auth.uid());

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (id = auth.uid());

CREATE POLICY "Editors can view all profiles" ON profiles
  FOR SELECT USING (
    get_my_role() IN ('editor_in_chief', 'associate_editor', 'section_editor', 'editorial_assistant')
  );

-- MANUSCRIPTS policies
CREATE POLICY "Authors see own manuscripts" ON manuscripts
  FOR SELECT USING (author_id = auth.uid());

CREATE POLICY "Authors can insert manuscripts" ON manuscripts
  FOR INSERT WITH CHECK (author_id = auth.uid());

CREATE POLICY "Authors can update own draft manuscripts" ON manuscripts
  FOR UPDATE USING (
    author_id = auth.uid() AND status IN ('SUBMITTED', 'REVISION_REQUIRED')
  );

CREATE POLICY "Editors see all manuscripts" ON manuscripts
  FOR SELECT USING (
    get_my_role() IN ('editor_in_chief', 'associate_editor', 'section_editor', 'editorial_assistant')
  );

CREATE POLICY "Editors can update manuscripts" ON manuscripts
  FOR UPDATE USING (
    get_my_role() IN ('editor_in_chief', 'associate_editor', 'section_editor', 'editorial_assistant')
  );

CREATE POLICY "Reviewers see assigned manuscripts" ON manuscripts
  FOR SELECT USING (
    get_my_role() = 'reviewer' AND
    EXISTS (
      SELECT 1 FROM reviews
      WHERE manuscript_id = manuscripts.id AND reviewer_id = auth.uid()
    )
  );

-- Published manuscripts are public
CREATE POLICY "Public can see published manuscripts" ON manuscripts
  FOR SELECT USING (status = 'FIRST_ONLINE');

-- REVIEWS policies
CREATE POLICY "Reviewers see own reviews" ON reviews
  FOR SELECT USING (reviewer_id = auth.uid());

CREATE POLICY "Reviewers can update own reviews" ON reviews
  FOR UPDATE USING (reviewer_id = auth.uid());

CREATE POLICY "Editors manage reviews" ON reviews
  FOR ALL USING (
    get_my_role() IN ('editor_in_chief', 'associate_editor', 'section_editor', 'editorial_assistant')
  );

-- PAYMENTS policies
CREATE POLICY "Authors see own payments" ON payments
  FOR SELECT USING (author_id = auth.uid());

CREATE POLICY "Authors can insert payments" ON payments
  FOR INSERT WITH CHECK (author_id = auth.uid());

CREATE POLICY "Editors see all payments" ON payments
  FOR SELECT USING (
    get_my_role() IN ('editor_in_chief', 'editorial_assistant')
  );

-- PUBLICATIONS policies
CREATE POLICY "Public can read publications" ON publications
  FOR SELECT USING (true);

CREATE POLICY "Editors can manage publications" ON publications
  FOR ALL USING (
    get_my_role() IN ('editor_in_chief', 'editorial_assistant')
  );

-- --------------------------------------------------------
-- STORAGE BUCKETS (run via Supabase dashboard or CLI)
-- --------------------------------------------------------
-- INSERT INTO storage.buckets (id, name, public) VALUES ('manuscripts', 'manuscripts', false);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('publications', 'publications', true);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('similarity-reports', 'similarity-reports', false);
