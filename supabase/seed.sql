-- ============================================================
-- KU8+ Journal Portal — Seed Data for Testing
-- ============================================================
-- This version is safe to run even when some auth users already
-- exist. It skips auth.users inserts for existing emails, then
-- upserts profiles using whatever UUID is in auth.users.
-- ============================================================

-- ────────────────────────────────────────────────────────────
-- STEP 1: Insert auth.users only for emails that don't exist yet
-- ────────────────────────────────────────────────────────────
DO $$
DECLARE
  seed_users JSONB := '[
    {"id":"00000000-0000-0000-0000-000000000001","email":"rauf.ia@unilorin.edu.ng",                    "full_name":"Prof. Raufu Ibrahim Adisa"},
    {"id":"00000000-0000-0000-0000-000000000002","email":"atoyebi.olumoyewa@lmu.edu.ng",               "full_name":"Dr. Olumoyewa Atoyebi"},
    {"id":"00000000-0000-0000-0000-000000000003","email":"valentineowan@unical.edu.ng",                 "full_name":"Dr. Valentine Joseph Owan"},
    {"id":"00000000-0000-0000-0000-000000000004","email":"amoloye.ma@unilorin.edu.ng",                  "full_name":"Dr. Mubarak Adewale Amoloye"},
    {"id":"00000000-0000-0000-0000-000000000005","email":"olugbemi.olaniyan@kwasu.edu.ng",              "full_name":"Dr. Olugbemi Tope Olaniyan"},
    {"id":"00000000-0000-0000-0000-000000000006","email":"eniafe.ayetiran@tau.edu.ng",                  "full_name":"Dr. Eniafe Festus Ayetiran"},
    {"id":"00000000-0000-0000-0000-000000000007","email":"habdurraheem@alhikmah.edu.ng",                "full_name":"Dr. Hamzah Abdurraheem"},
    {"id":"00000000-0000-0000-0000-000000000008","email":"ahmed.adeniran@summituniversity.edu.ng",      "full_name":"Dr. Ahmed Adeniran"},
    {"id":"00000000-0000-0000-0000-000000000009","email":"rafiat.shittu@kwasu.edu.ng",                  "full_name":"Dr. Rafiat Morolayo Shittu"},
    {"id":"00000000-0000-0000-0000-000000000010","email":"wahab.kw@unilorin.edu.ng",                   "full_name":"Prof. Kolawole Wasiu Wahab"},
    {"id":"00000000-0000-0000-0000-000000000011","email":"olaniran.abiola@lmu.edu.ng",                 "full_name":"Dr. Abiola Olaniran"},
    {"id":"00000000-0000-0000-0000-000000000012","email":"madugba.joseph@lmu.edu.ng",                  "full_name":"Dr. Joseph Ugochukwu Madugba"},
    {"id":"00000000-0000-0000-0000-000000000013","email":"adetoladipo2@gmail.com",                      "full_name":"Dr. Adetola Christianah Oladipo"},
    {"id":"00000000-0000-0000-0000-000000000014","email":"olumide.olaoye@tau.edu.ng",                  "full_name":"Dr. Olumide Olusegun Olaoye"},
    {"id":"00000000-0000-0000-0000-000000000015","email":"james.eze@unizik.edu.ng",                    "full_name":"Prof. James Chukwuebuka Eze"},
    {"id":"00000000-0000-0000-0000-000000000016","email":"ngozi.okafor@unn.edu.ng",                    "full_name":"Dr. Ngozi Adaeze Okafor"},
    {"id":"00000000-0000-0000-0000-000000000017","email":"s.gaya@buk.edu.ng",                          "full_name":"Dr. Suleiman Abdullahi Gaya"},
    {"id":"00000000-0000-0000-0000-000000000018","email":"c.obi@unn.edu.ng",                           "full_name":"Dr. Chukwuemeka Ifeanyi Obi"},
    {"id":"00000000-0000-0000-0000-000000000019","email":"fatimah.bello@udusok.edu.ng",                "full_name":"Dr. Fatimah Abubakar Bello"},
    {"id":"00000000-0000-0000-0000-000000000020","email":"oluwaseun.adeyemi@lmu.edu.ng",               "full_name":"Mr. Oluwaseun David Adeyemi"},
    {"id":"00000000-0000-0000-0000-000000000021","email":"aisha.mohammed@abti.edu.ng",                 "full_name":"Dr. Aisha Garba Mohammed"},
    {"id":"00000000-0000-0000-0000-000000000022","email":"admin@ku8.org.ng",                           "full_name":"System Administrator"}
  ]';
  u JSONB;
BEGIN
  FOR u IN SELECT * FROM jsonb_array_elements(seed_users)
  LOOP
    -- Only insert if this email does not already exist in auth.users
    IF NOT EXISTS (
      SELECT 1 FROM auth.users WHERE email = (u->>'email')
    ) THEN
      INSERT INTO auth.users (
        id, instance_id, email, encrypted_password,
        email_confirmed_at, created_at, updated_at,
        raw_app_meta_data, raw_user_meta_data,
        is_super_admin, role, aud
      ) VALUES (
        (u->>'id')::uuid,
        '00000000-0000-0000-0000-000000000000',
        u->>'email',
        crypt('KU8Journal#2025', gen_salt('bf', 10)),
        NOW(), NOW(), NOW(),
        '{"provider":"email","providers":["email"]}',
        jsonb_build_object('full_name', u->>'full_name'),
        FALSE, 'authenticated', 'authenticated'
      );
    END IF;
  END LOOP;
END $$;


-- ────────────────────────────────────────────────────────────
-- STEP 2: Upsert profiles using the UUID that is actually in
--         auth.users (handles the case where the user already
--         existed under a different UUID).
-- ────────────────────────────────────────────────────────────
DO $$
DECLARE
  seed_profiles JSONB := '[
    {"seed_id":"00000000-0000-0000-0000-000000000001","email":"rauf.ia@unilorin.edu.ng",               "full_name":"Prof. Raufu Ibrahim Adisa",        "role":"editor_in_chief",        "institution":"University of Ilorin",              "scopus":12,"scholar":21},
    {"seed_id":"00000000-0000-0000-0000-000000000002","email":"atoyebi.olumoyewa@lmu.edu.ng",           "full_name":"Dr. Olumoyewa Atoyebi",            "role":"deputy_editor_in_chief", "institution":"Landmark University",               "scopus":17,"scholar":20},
    {"seed_id":"00000000-0000-0000-0000-000000000003","email":"valentineowan@unical.edu.ng",            "full_name":"Dr. Valentine Joseph Owan",        "role":"section_editor",         "institution":"University of Calabar",             "scopus":12,"scholar":31},
    {"seed_id":"00000000-0000-0000-0000-000000000004","email":"amoloye.ma@unilorin.edu.ng",             "full_name":"Dr. Mubarak Adewale Amoloye",      "role":"section_editor",         "institution":"University of Ilorin",              "scopus":11,"scholar":12},
    {"seed_id":"00000000-0000-0000-0000-000000000005","email":"olugbemi.olaniyan@kwasu.edu.ng",         "full_name":"Dr. Olugbemi Tope Olaniyan",       "role":"section_editor",         "institution":"Kwara State University",            "scopus":27,"scholar":27},
    {"seed_id":"00000000-0000-0000-0000-000000000006","email":"eniafe.ayetiran@tau.edu.ng",             "full_name":"Dr. Eniafe Festus Ayetiran",       "role":"section_editor",         "institution":"Thomas Adewumi University",         "scopus":7, "scholar":10},
    {"seed_id":"00000000-0000-0000-0000-000000000007","email":"habdurraheem@alhikmah.edu.ng",           "full_name":"Dr. Hamzah Abdurraheem",           "role":"associate_editor",       "institution":"Al-Hikmah University",              "scopus":0, "scholar":2},
    {"seed_id":"00000000-0000-0000-0000-000000000008","email":"ahmed.adeniran@summituniversity.edu.ng", "full_name":"Dr. Ahmed Adeniran",              "role":"associate_editor",       "institution":"Summit University",                 "scopus":6, "scholar":7},
    {"seed_id":"00000000-0000-0000-0000-000000000009","email":"rafiat.shittu@kwasu.edu.ng",             "full_name":"Dr. Rafiat Morolayo Shittu",       "role":"associate_editor",       "institution":"Kwara State University",            "scopus":8, "scholar":11},
    {"seed_id":"00000000-0000-0000-0000-000000000010","email":"wahab.kw@unilorin.edu.ng",               "full_name":"Prof. Kolawole Wasiu Wahab",       "role":"associate_editor",       "institution":"University of Ilorin",              "scopus":31,"scholar":38},
    {"seed_id":"00000000-0000-0000-0000-000000000011","email":"olaniran.abiola@lmu.edu.ng",             "full_name":"Dr. Abiola Olaniran",              "role":"section_editor",         "institution":"Landmark University",               "scopus":17,"scholar":20},
    {"seed_id":"00000000-0000-0000-0000-000000000012","email":"madugba.joseph@lmu.edu.ng",              "full_name":"Dr. Joseph Ugochukwu Madugba",     "role":"section_editor",         "institution":"Landmark University",               "scopus":5, "scholar":11},
    {"seed_id":"00000000-0000-0000-0000-000000000013","email":"adetoladipo2@gmail.com",                 "full_name":"Dr. Adetola Christianah Oladipo",  "role":"section_editor",         "institution":"Afe Babalola University",           "scopus":8, "scholar":10},
    {"seed_id":"00000000-0000-0000-0000-000000000014","email":"olumide.olaoye@tau.edu.ng",              "full_name":"Dr. Olumide Olusegun Olaoye",      "role":"section_editor",         "institution":"Thomas Adewumi University",         "scopus":11,"scholar":16},
    {"seed_id":"00000000-0000-0000-0000-000000000015","email":"james.eze@unizik.edu.ng",                "full_name":"Prof. James Chukwuebuka Eze",      "role":"reviewer",               "institution":"Nnamdi Azikiwe University",          "scopus":8, "scholar":14},
    {"seed_id":"00000000-0000-0000-0000-000000000016","email":"ngozi.okafor@unn.edu.ng",                "full_name":"Dr. Ngozi Adaeze Okafor",          "role":"reviewer",               "institution":"University of Nigeria, Nsukka",     "scopus":5, "scholar":9},
    {"seed_id":"00000000-0000-0000-0000-000000000017","email":"s.gaya@buk.edu.ng",                      "full_name":"Dr. Suleiman Abdullahi Gaya",      "role":"reviewer",               "institution":"Bayero University Kano",            "scopus":6, "scholar":11},
    {"seed_id":"00000000-0000-0000-0000-000000000018","email":"c.obi@unn.edu.ng",                       "full_name":"Dr. Chukwuemeka Ifeanyi Obi",      "role":"author",                 "institution":"University of Nigeria, Nsukka",     "scopus":3, "scholar":7},
    {"seed_id":"00000000-0000-0000-0000-000000000019","email":"fatimah.bello@udusok.edu.ng",            "full_name":"Dr. Fatimah Abubakar Bello",       "role":"author",                 "institution":"Usmanu Danfodiyo University",       "scopus":2, "scholar":5},
    {"seed_id":"00000000-0000-0000-0000-000000000020","email":"oluwaseun.adeyemi@lmu.edu.ng",           "full_name":"Mr. Oluwaseun David Adeyemi",      "role":"author",                 "institution":"Landmark University",               "scopus":1, "scholar":3},
    {"seed_id":"00000000-0000-0000-0000-000000000021","email":"aisha.mohammed@abti.edu.ng",             "full_name":"Dr. Aisha Garba Mohammed",         "role":"author",                 "institution":"American University of Nigeria",    "scopus":4, "scholar":8},
    {"seed_id":"00000000-0000-0000-0000-000000000022","email":"admin@ku8.org.ng",                       "full_name":"System Administrator",             "role":"system_admin",           "institution":"KU8+ Secretariat",                  "scopus":0, "scholar":0}
  ]';
  p         JSONB;
  actual_id UUID;
BEGIN
  FOR p IN SELECT * FROM jsonb_array_elements(seed_profiles)
  LOOP
    -- Look up the real UUID for this email in auth.users
    SELECT id INTO actual_id
    FROM auth.users
    WHERE email = (p->>'email')
    LIMIT 1;

    IF actual_id IS NULL THEN
      RAISE NOTICE 'Skipping profile — no auth user found for %', (p->>'email');
      CONTINUE;
    END IF;

    INSERT INTO profiles (id, full_name, email, role, institution, h_index_scopus, h_index_google_scholar)
    VALUES (
      actual_id,
      p->>'full_name',
      p->>'email',
      (p->>'role')::user_role,
      p->>'institution',
      (p->>'scopus')::int,
      (p->>'scholar')::int
    )
    ON CONFLICT (id) DO UPDATE SET
      full_name              = EXCLUDED.full_name,
      role                   = EXCLUDED.role,
      institution            = EXCLUDED.institution,
      h_index_scopus         = EXCLUDED.h_index_scopus,
      h_index_google_scholar = EXCLUDED.h_index_google_scholar;

  END LOOP;
END $$;


-- ────────────────────────────────────────────────────────────
-- STEP 3: Manuscripts
-- (author_id values reference the seed emails — resolved below)
-- ────────────────────────────────────────────────────────────

-- Helper: temp view that maps seed email → actual auth UUID
CREATE TEMP VIEW seed_uid AS
SELECT email, id AS uid FROM auth.users
WHERE email IN (
  'c.obi@unn.edu.ng',
  'fatimah.bello@udusok.edu.ng',
  'oluwaseun.adeyemi@lmu.edu.ng',
  'aisha.mohammed@abti.edu.ng',
  'olugbemi.olaniyan@kwasu.edu.ng',
  'amoloye.ma@unilorin.edu.ng',
  'atoyebi.olumoyewa@lmu.edu.ng',
  'rauf.ia@unilorin.edu.ng',
  'james.eze@unizik.edu.ng',
  'ngozi.okafor@unn.edu.ng',
  's.gaya@buk.edu.ng'
);

INSERT INTO manuscripts
  (id, title, abstract, keywords, discipline_section, article_type,
   author_id, status, similarity_index, created_at, updated_at)
SELECT
  '10000000-0000-0000-0000-000000000001',
  'Machine Learning Approaches for Early Detection of Malaria in Rural Nigeria',
  'This study investigates the application of supervised machine learning algorithms—specifically Random Forest, Support Vector Machine, and Gradient Boosting—for early-stage malaria detection using clinical symptom datasets collected from rural health centres in Kwara State, Nigeria. The models were trained on 3,200 anonymised patient records. Random Forest achieved 94.2% accuracy, outperforming benchmark methods.',
  ARRAY['malaria detection','machine learning','rural health','Nigeria','Random Forest','diagnostic AI'],
  'Computer Science & Information Technology', 'Original Research',
  uid, 'FIRST_ONLINE', 6.2,
  NOW() - INTERVAL '120 days', NOW() - INTERVAL '10 days'
FROM seed_uid WHERE email = 'c.obi@unn.edu.ng'
ON CONFLICT (id) DO NOTHING;

INSERT INTO manuscripts
  (id, title, abstract, keywords, discipline_section, article_type,
   author_id, status, similarity_index, created_at, updated_at)
SELECT
  '10000000-0000-0000-0000-000000000002',
  'Impact of Entrepreneurship Education on Graduate Employment in Kwara State Universities',
  'This paper examines the relationship between entrepreneurship education curricula and the employment outcomes of graduates from KU8+ consortium universities between 2018 and 2023. Using a mixed-methods approach combining graduate surveys (n=480) and semi-structured interviews with employers (n=22), findings reveal that graduates exposed to practical entrepreneurship modules were 37% more likely to be self-employed within two years of graduation.',
  ARRAY['entrepreneurship education','graduate employment','Kwara State','higher education','employability'],
  'Economic & Management Sciences', 'Original Research',
  uid, 'ACCEPTED_PENDING_PAYMENT', 8.1,
  NOW() - INTERVAL '90 days', NOW() - INTERVAL '5 days'
FROM seed_uid WHERE email = 'fatimah.bello@udusok.edu.ng'
ON CONFLICT (id) DO NOTHING;

INSERT INTO manuscripts
  (id, title, abstract, keywords, discipline_section, article_type,
   author_id, status, similarity_index, created_at, updated_at)
SELECT
  '10000000-0000-0000-0000-000000000003',
  'Phytochemical Screening and Antimicrobial Activity of Moringa oleifera Leaf Extracts Against Multi-Drug Resistant Pathogens',
  'Moringa oleifera is widely used in West African traditional medicine. This study conducted qualitative and quantitative phytochemical screening of aqueous and ethanol leaf extracts and evaluated antimicrobial activity against ten clinically isolated multi-drug resistant bacterial strains. Ethanol extracts demonstrated significant inhibition of Staphylococcus aureus (MIC 12.5 mg/mL) and Escherichia coli (MIC 25 mg/mL).',
  ARRAY['Moringa oleifera','phytochemistry','antimicrobial','MDR pathogens','traditional medicine'],
  'Biological & Health Sciences', 'Original Research',
  uid, 'UNDER_PEER_REVIEW', 11.3,
  NOW() - INTERVAL '60 days', NOW() - INTERVAL '2 days'
FROM seed_uid WHERE email = 'oluwaseun.adeyemi@lmu.edu.ng'
ON CONFLICT (id) DO NOTHING;

INSERT INTO manuscripts
  (id, title, abstract, keywords, discipline_section, article_type,
   author_id, status, similarity_index, created_at, updated_at)
SELECT
  '10000000-0000-0000-0000-000000000004',
  'Flood Risk Mapping Using GIS and Remote Sensing in the Kwara State Floodplain',
  'This study utilised GIS and multitemporal Landsat-8 imagery to delineate flood-prone zones along the Niger-Benue confluence in Kwara State. High-risk zones accounting for approximately 18% of the study area were identified, correlating with documented flood events between 2012 and 2022.',
  ARRAY['flood mapping','GIS','remote sensing','Kwara State','hazard assessment','Landsat'],
  'Physical & Mathematical Sciences', 'Original Research',
  uid, 'UNDER_INITIAL_REVIEW', NULL,
  NOW() - INTERVAL '10 days', NOW() - INTERVAL '10 days'
FROM seed_uid WHERE email = 'aisha.mohammed@abti.edu.ng'
ON CONFLICT (id) DO NOTHING;

INSERT INTO manuscripts
  (id, title, abstract, keywords, discipline_section, article_type,
   author_id, status, similarity_index, created_at, updated_at)
SELECT
  '10000000-0000-0000-0000-000000000005',
  'Digital Transformation Strategies in Nigerian Commercial Banks: A Case Study',
  'This exploratory case study examines digital transformation initiatives in three first-generation Nigerian commercial banks (2019–2024), focusing on core banking system upgrades, mobile banking adoption, and AI-driven fraud detection deployment.',
  ARRAY['digital transformation','Nigerian banks','fintech','mobile banking','case study'],
  'Economic & Management Sciences', 'Case Study',
  uid, 'SUBMITTED', NULL,
  NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days'
FROM seed_uid WHERE email = 'c.obi@unn.edu.ng'
ON CONFLICT (id) DO NOTHING;

INSERT INTO manuscripts
  (id, title, abstract, keywords, discipline_section, article_type,
   author_id, status, similarity_index, created_at, updated_at)
SELECT
  '10000000-0000-0000-0000-000000000006',
  'Community-Based Malaria Intervention in Ilorin West: A Multi-Stakeholder Case Study',
  'This parent case study documents a three-year (2020–2023) community-based malaria intervention programme in Ilorin West LGA, Kwara State, coordinated by a consortium of healthcare providers, local government, and international NGOs. It presents programme design, stakeholder mapping, and outcome metrics including a 41% reduction in under-5 malaria mortality.',
  ARRAY['malaria intervention','community health','Ilorin','stakeholder engagement','case study','Nigeria'],
  'Biological & Health Sciences', 'Case Study',
  uid, 'REVISION_REQUIRED', 9.7,
  NOW() - INTERVAL '45 days', NOW() - INTERVAL '8 days'
FROM seed_uid WHERE email = 'fatimah.bello@udusok.edu.ng'
ON CONFLICT (id) DO NOTHING;

INSERT INTO manuscripts
  (id, title, abstract, keywords, discipline_section, article_type,
   author_id, status, similarity_index, created_at, updated_at)
SELECT
  '10000000-0000-0000-0000-000000000007',
  'Lessons from Ilorin West: Scaling Community Malaria Interventions Across Kwara State',
  'Building on the Ilorin West malaria intervention case study, this child case study examines the challenges encountered when replicating the programme across four additional LGAs in Kwara State between 2023 and 2024.',
  ARRAY['malaria scale-up','programme replication','Kwara State','health systems','case study extension'],
  'Biological & Health Sciences', 'Case Study',
  uid, 'SUBMITTED', NULL,
  NOW() - INTERVAL '1 days', NOW() - INTERVAL '1 days'
FROM seed_uid WHERE email = 'oluwaseun.adeyemi@lmu.edu.ng'
ON CONFLICT (id) DO NOTHING;

INSERT INTO manuscripts
  (id, title, abstract, keywords, discipline_section, article_type,
   author_id, status, similarity_index, created_at, updated_at)
SELECT
  '10000000-0000-0000-0000-000000000008',
  'Assessing the Effectiveness of E-Learning Platforms in Engineering Education During Post-COVID Recovery',
  'This study assessed Moodle, Google Classroom, and Microsoft Teams used by engineering departments at five KU8+ universities (2021–2023). A survey (n=620 students) measured usability, engagement, and academic performance. Moodle demonstrated superior structured content delivery.',
  ARRAY['e-learning','engineering education','COVID-19','Moodle','LMS evaluation','Nigeria'],
  'Engineering & Technology', 'Original Research',
  uid, 'PAYMENT_VERIFIED', 5.8,
  NOW() - INTERVAL '80 days', NOW() - INTERVAL '3 days'
FROM seed_uid WHERE email = 'aisha.mohammed@abti.edu.ng'
ON CONFLICT (id) DO NOTHING;

-- Link parent/child case studies
UPDATE manuscripts SET case_study_type = 'parent'
  WHERE id = '10000000-0000-0000-0000-000000000006';
UPDATE manuscripts SET case_study_type = 'child',
  parent_manuscript_id = '10000000-0000-0000-0000-000000000006'
  WHERE id = '10000000-0000-0000-0000-000000000007';


-- ────────────────────────────────────────────────────────────
-- STEP 4: Reviews  (reviewer_id and assigned_by via seed_uid)
-- ────────────────────────────────────────────────────────────
INSERT INTO reviews
  (id, manuscript_id, reviewer_id, status, recommendation,
   comments_for_author, comments_for_editor,
   due_date, completed_at, assigned_by, created_at)
SELECT
  '20000000-0000-0000-0000-000000000001',
  '10000000-0000-0000-0000-000000000001',
  r.uid, 'completed', 'accept',
  'Well-designed study with rigorous methodology. Minor improvements to the discussion section are recommended.',
  'Strong paper. Accept with very minor revisions.',
  NOW() - INTERVAL '50 days', NOW() - INTERVAL '40 days',
  a.uid, NOW() - INTERVAL '70 days'
FROM seed_uid r, seed_uid a
WHERE r.email = 'james.eze@unizik.edu.ng'
  AND a.email = 'rauf.ia@unilorin.edu.ng'
ON CONFLICT (id) DO NOTHING;

INSERT INTO reviews
  (id, manuscript_id, reviewer_id, status, recommendation,
   comments_for_author, comments_for_editor,
   due_date, completed_at, assigned_by, created_at)
SELECT
  '20000000-0000-0000-0000-000000000002',
  '10000000-0000-0000-0000-000000000001',
  r.uid, 'completed', 'accept',
  'A relevant and timely contribution. Recommend acceptance after minor typographical corrections.',
  'Second reviewer concurs. Paper is ready after minor edits.',
  NOW() - INTERVAL '50 days', NOW() - INTERVAL '38 days',
  a.uid, NOW() - INTERVAL '70 days'
FROM seed_uid r, seed_uid a
WHERE r.email = 'ngozi.okafor@unn.edu.ng'
  AND a.email = 'rauf.ia@unilorin.edu.ng'
ON CONFLICT (id) DO NOTHING;

INSERT INTO reviews
  (id, manuscript_id, reviewer_id, status,
   due_date, assigned_by, created_at)
SELECT
  '20000000-0000-0000-0000-000000000003',
  '10000000-0000-0000-0000-000000000003',
  r.uid, 'accepted',
  NOW() + INTERVAL '14 days', a.uid, NOW() - INTERVAL '15 days'
FROM seed_uid r, seed_uid a
WHERE r.email = 'james.eze@unizik.edu.ng'
  AND a.email = 'olugbemi.olaniyan@kwasu.edu.ng'
ON CONFLICT (id) DO NOTHING;

INSERT INTO reviews
  (id, manuscript_id, reviewer_id, status,
   due_date, assigned_by, created_at)
SELECT
  '20000000-0000-0000-0000-000000000004',
  '10000000-0000-0000-0000-000000000003',
  r.uid, 'pending',
  NOW() + INTERVAL '7 days', a.uid, NOW() - INTERVAL '10 days'
FROM seed_uid r, seed_uid a
WHERE r.email = 's.gaya@buk.edu.ng'
  AND a.email = 'olugbemi.olaniyan@kwasu.edu.ng'
ON CONFLICT (id) DO NOTHING;

INSERT INTO reviews
  (id, manuscript_id, reviewer_id, status, recommendation,
   comments_for_author, comments_for_editor,
   due_date, completed_at, assigned_by, created_at)
SELECT
  '20000000-0000-0000-0000-000000000005',
  '10000000-0000-0000-0000-000000000006',
  r.uid, 'completed', 'major_revision',
  'The case study presents valuable data but the theoretical framework needs strengthening.',
  'Major revision required. The paper needs substantial theoretical grounding.',
  NOW() - INTERVAL '20 days', NOW() - INTERVAL '12 days',
  a.uid, NOW() - INTERVAL '35 days'
FROM seed_uid r, seed_uid a
WHERE r.email = 'ngozi.okafor@unn.edu.ng'
  AND a.email = 'atoyebi.olumoyewa@lmu.edu.ng'
ON CONFLICT (id) DO NOTHING;

INSERT INTO reviews
  (id, manuscript_id, reviewer_id, status,
   comments_for_editor, due_date, assigned_by, created_at)
SELECT
  '20000000-0000-0000-0000-000000000006',
  '10000000-0000-0000-0000-000000000008',
  r.uid, 'declined',
  'Reviewer declared conflict of interest.',
  NOW() - INTERVAL '30 days', a.uid, NOW() - INTERVAL '50 days'
FROM seed_uid r, seed_uid a
WHERE r.email = 's.gaya@buk.edu.ng'
  AND a.email = 'amoloye.ma@unilorin.edu.ng'
ON CONFLICT (id) DO NOTHING;

INSERT INTO reviews
  (id, manuscript_id, reviewer_id, status, recommendation,
   comments_for_author, comments_for_editor,
   due_date, completed_at, assigned_by, created_at)
SELECT
  '20000000-0000-0000-0000-000000000007',
  '10000000-0000-0000-0000-000000000008',
  r.uid, 'completed', 'accept',
  'Excellent work. Recommend acceptance with minor revisions to update two references.',
  'Accept with minor revisions. High-quality paper.',
  NOW() - INTERVAL '10 days', NOW() - INTERVAL '5 days',
  a.uid, NOW() - INTERVAL '28 days'
FROM seed_uid r, seed_uid a
WHERE r.email = 'james.eze@unizik.edu.ng'
  AND a.email = 'atoyebi.olumoyewa@lmu.edu.ng'
ON CONFLICT (id) DO NOTHING;


-- ────────────────────────────────────────────────────────────
-- STEP 5: Publication
-- ────────────────────────────────────────────────────────────
INSERT INTO publications
  (id, manuscript_id, doi, volume, issue, year, published_at, is_first_online)
VALUES
  ('30000000-0000-0000-0000-000000000001',
   '10000000-0000-0000-0000-000000000001',
   '10.58246/ku8plus.v1i1.001',
   1, 1, 2025, NOW() - INTERVAL '10 days', TRUE)
ON CONFLICT (id) DO NOTHING;


-- ────────────────────────────────────────────────────────────
-- STEP 6: Payments
-- ────────────────────────────────────────────────────────────
INSERT INTO payments
  (id, manuscript_id, author_id, amount, currency,
   payment_reference, payment_method, status, paid_at, created_at)
SELECT
  '40000000-0000-0000-0000-000000000001',
  '10000000-0000-0000-0000-000000000008',
  uid, 50000, 'NGN', 'KU8-PAY-10000008-SEED001',
  'online', 'successful',
  NOW() - INTERVAL '5 days', NOW() - INTERVAL '8 days'
FROM seed_uid WHERE email = 'aisha.mohammed@abti.edu.ng'
ON CONFLICT (id) DO NOTHING;

INSERT INTO payments
  (id, manuscript_id, author_id, amount, currency,
   payment_reference, payment_method, status, paid_at, created_at)
SELECT
  '40000000-0000-0000-0000-000000000002',
  '10000000-0000-0000-0000-000000000002',
  uid, 50000, 'NGN', 'KU8-BANK-10000002-SEED002',
  'bank_transfer', 'pending',
  NULL, NOW() - INTERVAL '2 days'
FROM seed_uid WHERE email = 'fatimah.bello@udusok.edu.ng'
ON CONFLICT (id) DO NOTHING;


-- ────────────────────────────────────────────────────────────
-- STEP 7: Editorial Board
-- ────────────────────────────────────────────────────────────
DO $$
DECLARE
  uid UUID;
BEGIN
  -- Editor-in-Chief
  SELECT id INTO uid FROM auth.users WHERE email = 'rauf.ia@unilorin.edu.ng';
  IF uid IS NOT NULL THEN
    INSERT INTO editorial_board (profile_id, board_role, bio, sort_order, is_active)
    VALUES (uid, 'Editor-in-Chief',
      'Prof. Ibrahim A. Raufu is a Professor of Veterinary Microbiology at the University of Ilorin. His research spans antimicrobial resistance, zoonotic diseases, and One Health approaches in sub-Saharan Africa.',
      1, TRUE)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Deputy Editor-in-Chief
  SELECT id INTO uid FROM auth.users WHERE email = 'atoyebi.olumoyewa@lmu.edu.ng';
  IF uid IS NOT NULL THEN
    INSERT INTO editorial_board (profile_id, board_role, bio, sort_order, is_active)
    VALUES (uid, 'Deputy Editor-in-Chief',
      'Dr. Atoyebi is a medical doctor and researcher at Landmark University focusing on clinical pharmacology and health systems strengthening.',
      2, TRUE)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Section Editors
  SELECT id INTO uid FROM auth.users WHERE email = 'valentineowan@unical.edu.ng';
  IF uid IS NOT NULL THEN
    INSERT INTO editorial_board (profile_id, board_role, discipline_id, bio, sort_order, is_active)
    VALUES (uid, 'Section Editor', (SELECT id FROM disciplines WHERE name = 'Education & Humanities' LIMIT 1),
      'Dr. Valentine Joseph Owan is renowned in educational measurement and research methodology. He has authored over 60 peer-reviewed articles.',
      10, TRUE)
    ON CONFLICT DO NOTHING;
  END IF;

  SELECT id INTO uid FROM auth.users WHERE email = 'amoloye.ma@unilorin.edu.ng';
  IF uid IS NOT NULL THEN
    INSERT INTO editorial_board (profile_id, board_role, discipline_id, bio, sort_order, is_active)
    VALUES (uid, 'Section Editor', (SELECT id FROM disciplines WHERE name = 'Engineering & Technology' LIMIT 1),
      'Dr. Mubarak Amoloye is a civil and structural engineer with expertise in sustainable infrastructure and construction materials.',
      11, TRUE)
    ON CONFLICT DO NOTHING;
  END IF;

  SELECT id INTO uid FROM auth.users WHERE email = 'olugbemi.olaniyan@kwasu.edu.ng';
  IF uid IS NOT NULL THEN
    INSERT INTO editorial_board (profile_id, board_role, discipline_id, bio, sort_order, is_active)
    VALUES (uid, 'Section Editor', (SELECT id FROM disciplines WHERE name = 'Biological & Health Sciences' LIMIT 1),
      'Dr. Olugbemi Olaniyan is a biomedical scientist focused on reproductive endocrinology and oxidative stress with a Scopus h-index of 27.',
      12, TRUE)
    ON CONFLICT DO NOTHING;
  END IF;

  SELECT id INTO uid FROM auth.users WHERE email = 'eniafe.ayetiran@tau.edu.ng';
  IF uid IS NOT NULL THEN
    INSERT INTO editorial_board (profile_id, board_role, discipline_id, bio, sort_order, is_active)
    VALUES (uid, 'Section Editor', (SELECT id FROM disciplines WHERE name = 'Computer Science & Information Technology' LIMIT 1),
      'Dr. Eniafe Ayetiran is an information scientist specialising in digital libraries, ontology engineering, and information retrieval.',
      13, TRUE)
    ON CONFLICT DO NOTHING;
  END IF;

  SELECT id INTO uid FROM auth.users WHERE email = 'olaniran.abiola@lmu.edu.ng';
  IF uid IS NOT NULL THEN
    INSERT INTO editorial_board (profile_id, board_role, discipline_id, bio, sort_order, is_active)
    VALUES (uid, 'Section Editor', (SELECT id FROM disciplines WHERE name = 'Agricultural & Environmental Sciences' LIMIT 1),
      'Dr. Abiola Olaniran leads food safety and post-harvest technology research at Landmark University.',
      14, TRUE)
    ON CONFLICT DO NOTHING;
  END IF;

  SELECT id INTO uid FROM auth.users WHERE email = 'madugba.joseph@lmu.edu.ng';
  IF uid IS NOT NULL THEN
    INSERT INTO editorial_board (profile_id, board_role, discipline_id, bio, sort_order, is_active)
    VALUES (uid, 'Section Editor', (SELECT id FROM disciplines WHERE name = 'Economic & Management Sciences' LIMIT 1),
      'Dr. Joseph Madugba specialises in accounting, taxation, and corporate governance.',
      15, TRUE)
    ON CONFLICT DO NOTHING;
  END IF;

  SELECT id INTO uid FROM auth.users WHERE email = 'adetoladipo2@gmail.com';
  IF uid IS NOT NULL THEN
    INSERT INTO editorial_board (profile_id, board_role, discipline_id, bio, sort_order, is_active)
    VALUES (uid, 'Section Editor', (SELECT id FROM disciplines WHERE name = 'Physical & Mathematical Sciences' LIMIT 1),
      'Dr. Adetola Oladipo combines computational chemistry with experimental approaches to design novel functional materials.',
      16, TRUE)
    ON CONFLICT DO NOTHING;
  END IF;

  SELECT id INTO uid FROM auth.users WHERE email = 'olumide.olaoye@tau.edu.ng';
  IF uid IS NOT NULL THEN
    INSERT INTO editorial_board (profile_id, board_role, discipline_id, bio, sort_order, is_active)
    VALUES (uid, 'Section Editor', (SELECT id FROM disciplines WHERE name = 'Social Sciences & Development Studies' LIMIT 1),
      'Dr. Olumide Olaoye examines poverty, social capital, and community resilience in West African settings.',
      17, TRUE)
    ON CONFLICT DO NOTHING;
  END IF;

  -- Associate Editors
  SELECT id INTO uid FROM auth.users WHERE email = 'habdurraheem@alhikmah.edu.ng';
  IF uid IS NOT NULL THEN
    INSERT INTO editorial_board (profile_id, board_role, discipline_id, bio, sort_order, is_active)
    VALUES (uid, 'Associate Editor', (SELECT id FROM disciplines WHERE name = 'Education & Humanities' LIMIT 1),
      'Dr. Hamzah Abdurraheem is a linguist specialising in Arabic language studies and applied linguistics.',
      20, TRUE)
    ON CONFLICT DO NOTHING;
  END IF;

  SELECT id INTO uid FROM auth.users WHERE email = 'ahmed.adeniran@summituniversity.edu.ng';
  IF uid IS NOT NULL THEN
    INSERT INTO editorial_board (profile_id, board_role, discipline_id, bio, sort_order, is_active)
    VALUES (uid, 'Associate Editor', (SELECT id FROM disciplines WHERE name = 'Engineering & Technology' LIMIT 1),
      'Dr. Ahmed Adeniran is an electrical engineer with expertise in power systems and renewable energy.',
      21, TRUE)
    ON CONFLICT DO NOTHING;
  END IF;

  SELECT id INTO uid FROM auth.users WHERE email = 'rafiat.shittu@kwasu.edu.ng';
  IF uid IS NOT NULL THEN
    INSERT INTO editorial_board (profile_id, board_role, discipline_id, bio, sort_order, is_active)
    VALUES (uid, 'Associate Editor', (SELECT id FROM disciplines WHERE name = 'Agricultural & Environmental Sciences' LIMIT 1),
      'Dr. Rafiat Shittu is a crop scientist and soil fertility specialist at Kwara State University.',
      22, TRUE)
    ON CONFLICT DO NOTHING;
  END IF;

  SELECT id INTO uid FROM auth.users WHERE email = 'wahab.kw@unilorin.edu.ng';
  IF uid IS NOT NULL THEN
    INSERT INTO editorial_board (profile_id, board_role, discipline_id, bio, sort_order, is_active)
    VALUES (uid, 'Associate Editor', (SELECT id FROM disciplines WHERE name = 'Biological & Health Sciences' LIMIT 1),
      'Prof. Kolawole Wahab is a cardiologist and clinical researcher with a Scopus h-index of 31.',
      23, TRUE)
    ON CONFLICT DO NOTHING;
  END IF;

END $$;


-- ────────────────────────────────────────────────────────────
-- STEP 8: Payment feature flags
-- ────────────────────────────────────────────────────────────
INSERT INTO site_config (key, value) VALUES
  ('payment_gateway_enabled', 'false'),
  ('payment_manual_enabled',  'true'),
  ('payment_ngn_amount',      '50000'),
  ('payment_usd_amount',      '50')
ON CONFLICT (key) DO NOTHING;

-- ============================================================
-- Done! Log in with any of these accounts (password: KU8Journal#2025)
-- If they already existed, use whatever password you set originally.
--
-- EiC:      rauf.ia@unilorin.edu.ng
-- Deputy:   atoyebi.olumoyewa@lmu.edu.ng
-- Author:   c.obi@unn.edu.ng
-- Reviewer: james.eze@unizik.edu.ng
-- Admin:    admin@ku8.org.ng
-- ============================================================
