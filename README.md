# KU8+ International Journal Portal

A production-ready academic journal management and publishing platform built with **Next.js 16 (App Router)**, **Tailwind CSS v4**, **Supabase**, **Resend**, and **SeerBit**.

---

## Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, TypeScript) |
| Styling | Tailwind CSS v4 |
| Database | Supabase PostgreSQL (RLS enforced) |
| Auth | Supabase Auth (Email + Google OAuth) |
| Storage | Supabase Storage |
| Email | Resend |
| Payments | SeerBit API |
| Icons | Google Material Symbols Outlined |

---

## Setup

### 1. Clone and install

```bash
cd ku8-portal
npm install
```

### 2. Configure environment

Copy `.env.local` and fill in your keys:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
RESEND_API_KEY=
RESEND_FROM_EMAIL=journal@ku8.edu.ng
NEXT_PUBLIC_SEERBIT_PUBLIC_KEY=
SEERBIT_SECRET_KEY=
NEXT_PUBLIC_APP_URL=https://your-domain.com
EDITORIAL_ASSISTANT_EMAIL=assistant@ku8journal.edu.ng
EDITOR_IN_CHIEF_EMAIL=editor@ku8journal.edu.ng
```

### 3. Run Supabase migration

In your Supabase dashboard → SQL Editor, paste and run:
`supabase/migrations/001_initial_schema.sql`

Then create storage buckets via the dashboard:
- `manuscripts` (private)
- `publications` (public)
- `similarity-reports` (private)

### 4. Configure Google OAuth

In Supabase → Authentication → Providers → Google:
- Add your Google OAuth Client ID and Secret
- Set callback URL: `https://your-domain.com/auth/callback`

### 5. Configure SeerBit Webhook

In your SeerBit merchant dashboard, set webhook URL to:
```
https://your-domain.com/api/webhooks/seerbit
```

### 6. Run dev server

```bash
npm run dev
```

---

## Routes

### Public
| Route | Description |
|---|---|
| `/` | Home — search, stats, disciplines, first-online carousel |
| `/about/aims-and-scope` | 10 disciplinary tracks coverage |
| `/about/editorial-board` | Board hierarchy with h-index metrics |
| `/submissions/guidelines` | APA 7th, formatting specs, APC info |
| `/articles/archive` | Searchable & filterable article archive |
| `/articles/first-online` | Continuous publication articles |
| `/article/[doi]` | Full article reader with citation exporter |

### Auth
| Route | Description |
|---|---|
| `/auth/login` | Email + Google OAuth sign in |
| `/auth/signup` | Author registration with email verification |
| `/auth/callback` | OAuth callback handler |

### Dashboards (protected)
| Route | Role |
|---|---|
| `/dashboard/author` | Manuscript tracker with 6-stage timeline |
| `/dashboard/author/submit` | 3-step manuscript submission form |
| `/dashboard/author/manuscripts/[id]/pay` | APC payment (SeerBit) |
| `/dashboard/reviewer` | Review queue and invitation management |
| `/dashboard/reviewer/reviews/[id]` | Structured review submission form |
| `/dashboard/editor` | Manuscript management table |
| `/dashboard/editor/manuscripts/[id]` | Status transitions, plagiarism, reviewer assignment |
| `/dashboard/editor/publications` | DOI assignment and publication |
| `/dashboard/admin/users` | Role management (Editor-in-Chief only) |

### API Routes
| Route | Description |
|---|---|
| `POST /api/payments/initiate` | Initiate SeerBit payment, returns redirectLink |
| `POST /api/webhooks/seerbit` | SeerBit payment confirmation webhook |
| `POST /api/manuscripts/update-status` | Status transitions with auto-email |
| `POST /api/notifications/submission` | Submission confirmation emails |
| `POST /api/notifications/review-invitation` | Reviewer invitation email |
| `POST /api/notifications/first-online` | Publication notification email |

---

## Workflow State Machine

```
SUBMITTED
  └→ UNDER_INITIAL_REVIEW
       ├→ REJECTED_PLAGIARISM  (similarity > 18%)
       └→ UNDER_PEER_REVIEW
            ├→ REVISION_REQUIRED
            │    └→ UNDER_PEER_REVIEW (loop)
            │    └→ ACCEPTED_PENDING_PAYMENT
            └→ ACCEPTED_PENDING_PAYMENT
                 └→ PAYMENT_VERIFIED  (SeerBit webhook)
                      └→ FIRST_ONLINE  (DOI assigned)
```

Every transition sends an automated email via Resend.

---

## Design System

- Background: `#FFFFFF` / `#F8FAFC` surfaces
- Primary: `#0F5257` (Kwara deep teal)
- Accent: `#D4AF37` (Kwara gold)
- Border: `#E2E8F0` (1px slate-200)
- Icons: Google Material Symbols Outlined only
- Typography: Inter
