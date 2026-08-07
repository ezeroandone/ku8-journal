-- ============================================================
-- Site config table (hero images, site settings)
-- ============================================================
CREATE TABLE IF NOT EXISTS site_config (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed default hero images
INSERT INTO site_config (key, value) VALUES
  ('hero_aims_scope',       '/hero-bg.webp'),
  ('hero_editorial_board',  '/hero-bg.webp'),
  ('hero_guidelines',       '/hero-bg.webp'),
  ('hero_archive',          '/hero-bg.webp'),
  ('hero_policy_default',   '/hero-bg.webp')
ON CONFLICT (key) DO NOTHING;

-- RLS
ALTER TABLE site_config ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can read site_config" ON site_config FOR SELECT USING (true);
CREATE POLICY "Editors can update site_config" ON site_config FOR ALL
  USING (get_my_role() IN ('editor_in_chief', 'editorial_assistant'));

-- ============================================================
-- Disciplines table (replaces hard-coded DISCIPLINE_SECTIONS)
-- ============================================================
CREATE TABLE IF NOT EXISTS disciplines (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        TEXT NOT NULL UNIQUE,
  icon        TEXT NOT NULL DEFAULT 'article',
  color_from  TEXT NOT NULL DEFAULT 'from-slate-50',
  color_to    TEXT NOT NULL DEFAULT 'to-gray-100',
  topics      TEXT[] NOT NULL DEFAULT '{}',
  sort_order  INTEGER NOT NULL DEFAULT 0,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- RLS
ALTER TABLE disciplines ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can read disciplines" ON disciplines FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Editors can manage disciplines" ON disciplines FOR ALL
  USING (get_my_role() IN ('editor_in_chief', 'editorial_assistant'));

-- Seed the 10 default disciplines
INSERT INTO disciplines (name, icon, color_from, color_to, topics, sort_order) VALUES
('Agricultural & Environmental Sciences','eco','from-emerald-50','to-green-100',
 ARRAY['Agronomy and crop science','Soil science and land use','Environmental management and conservation','Climate change adaptation','Aquaculture and fisheries'], 1),
('Biological & Health Sciences','biotech','from-blue-50','to-sky-100',
 ARRAY['Microbiology and immunology','Biochemistry and molecular biology','Public health and epidemiology','Pharmacology and therapeutics','Anatomy and physiology'], 2),
('Chemical Sciences & Technology','science','from-purple-50','to-violet-100',
 ARRAY['Organic and inorganic chemistry','Industrial chemistry and chemical engineering','Petrochemistry and polymers','Analytical methods and instrumentation','Food chemistry'], 3),
('Computer Science & Information Technology','computer','from-cyan-50','to-blue-100',
 ARRAY['Artificial intelligence and machine learning','Cybersecurity and information assurance','Software engineering and systems design','Data science and big data analytics','Internet of Things (IoT)'], 4),
('Economic & Management Sciences','trending_up','from-amber-50','to-yellow-100',
 ARRAY['Macroeconomics and monetary policy','Entrepreneurship and business management','Finance, banking and capital markets','Supply chain and logistics management','Accounting and auditing'], 5),
('Education & Humanities','school','from-rose-50','to-pink-100',
 ARRAY['Curriculum design and pedagogy','Educational technology and e-learning','Linguistics and applied language studies','History, philosophy and cultural studies','Special needs and inclusive education'], 6),
('Engineering & Technology','engineering','from-slate-50','to-gray-100',
 ARRAY['Civil and structural engineering','Electrical and electronics engineering','Mechanical and industrial engineering','Renewable energy and sustainability','Materials science and nanotechnology'], 7),
('Law & Political Sciences','gavel','from-red-50','to-orange-100',
 ARRAY['Constitutional and administrative law','International law and human rights','Political theory and governance','Public policy and administration','Conflict resolution and peace studies'], 8),
('Physical & Mathematical Sciences','calculate','from-indigo-50','to-blue-100',
 ARRAY['Pure and applied mathematics','Physics and astrophysics','Statistics and operations research','Geosciences and meteorology','Remote sensing and GIS'], 9),
('Social Sciences & Development Studies','groups','from-teal-50','to-emerald-100',
 ARRAY['Sociology and anthropology','Gender and development studies','Urban and rural development','Migration, demography and population studies','Psychology and behavioural sciences'], 10)
ON CONFLICT (name) DO NOTHING;

-- ============================================================
-- Add discipline_id FK to profiles for editor assignment
-- ============================================================
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS assigned_discipline_id UUID REFERENCES disciplines(id);

-- ============================================================
-- Editorial board members table (replaces hard-coded BOARD)
-- ============================================================
CREATE TABLE IF NOT EXISTS editorial_board (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id    UUID REFERENCES profiles(id) ON DELETE CASCADE,
  board_role    TEXT NOT NULL,  -- e.g. 'Editor-in-Chief', 'Section Editor'
  discipline_id UUID REFERENCES disciplines(id),
  bio           TEXT,
  sort_order    INTEGER NOT NULL DEFAULT 0,
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE editorial_board ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can read editorial_board" ON editorial_board FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Editors can manage editorial_board" ON editorial_board FOR ALL
  USING (get_my_role() IN ('editor_in_chief', 'editorial_assistant'));
