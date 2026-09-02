export type UserRole =
  | 'author'
  | 'reviewer'
  | 'section_editor'
  | 'associate_editor'
  | 'editor_in_chief'
  | 'deputy_editor_in_chief'
  | 'editorial_assistant'   // legacy — kept for DB enum compat; new rows use deputy_editor_in_chief
  | 'system_admin'

export type ManuscriptStatus =
  | 'SUBMITTED'
  | 'UNDER_INITIAL_REVIEW'
  | 'UNDER_PEER_REVIEW'
  | 'REVISION_REQUIRED'
  | 'ACCEPTED_PENDING_PAYMENT'
  | 'PAYMENT_VERIFIED'
  | 'FIRST_ONLINE'
  | 'REJECTED'
  | 'REJECTED_PLAGIARISM'
  | 'WITHDRAWN'

export type ArticleType =
  | 'Original Research'
  | 'Review'
  | 'Short Communication'
  | 'Case Study'

export type CaseStudyType = 'parent' | 'child'

export type DisciplineSection =
  | 'Agricultural & Environmental Sciences'
  | 'Biological & Health Sciences'
  | 'Chemical Sciences & Technology'
  | 'Computer Science & Information Technology'
  | 'Economic & Management Sciences'
  | 'Education & Humanities'
  | 'Engineering & Technology'
  | 'Law & Political Sciences'
  | 'Physical & Mathematical Sciences'
  | 'Social Sciences & Development Studies'

export type ReviewStatus = 'pending' | 'accepted' | 'completed' | 'declined'

export type ReviewRecommendation =
  | 'accept'
  | 'minor_revision'
  | 'major_revision'
  | 'reject'

export type PaymentStatus = 'pending' | 'successful' | 'failed'

export type PaymentCurrency = 'NGN' | 'USD'

export interface Profile {
  id: string
  full_name: string
  email: string
  role: UserRole
  institution: string | null
  h_index_scopus: number | null
  h_index_google_scholar: number | null
  avatar_url: string | null
  created_at: string
}

export interface Manuscript {
  id: string
  title: string
  abstract: string
  keywords: string[]
  discipline_section: DisciplineSection
  article_type: ArticleType
  file_url: string | null
  author_id: string
  status: ManuscriptStatus
  similarity_index: number | null
  similarity_report_url: string | null
  parent_manuscript_id: string | null
  case_study_type: CaseStudyType | null
  created_at: string
  updated_at: string
  profiles?: Profile
}

export interface Review {
  id: string
  manuscript_id: string
  reviewer_id: string
  status: ReviewStatus
  comments_for_author: string | null
  comments_for_editor: string | null
  recommendation: ReviewRecommendation | null
  due_date: string | null
  completed_at: string | null
  profiles?: Profile
  manuscripts?: Manuscript
}

export interface Payment {
  id: string
  manuscript_id: string
  author_id: string
  amount: number
  currency: PaymentCurrency
  payment_reference: string
  seerbit_transaction_id: string | null
  status: PaymentStatus
  payment_method: 'online' | 'bank_transfer'
  receipt_url: string | null
  confirmed_by: string | null
  confirmed_at: string | null
  rejection_reason: string | null
  created_at: string
  paid_at: string | null
}

export interface UserInvitation {
  id: string
  email: string
  role: UserRole
  token: string
  invited_by: string
  accepted_at: string | null
  expires_at: string
  created_at: string
}

export interface Publication {
  id: string
  manuscript_id: string
  doi: string
  volume: number
  issue: number
  year: number
  published_at: string
  is_first_online: boolean
  pdf_final_url: string | null
  manuscripts?: Manuscript
}

export const DISCIPLINE_SECTIONS: DisciplineSection[] = [
  'Agricultural & Environmental Sciences',
  'Biological & Health Sciences',
  'Chemical Sciences & Technology',
  'Computer Science & Information Technology',
  'Economic & Management Sciences',
  'Education & Humanities',
  'Engineering & Technology',
  'Law & Political Sciences',
  'Physical & Mathematical Sciences',
  'Social Sciences & Development Studies',
]

export const ARTICLE_TYPES: ArticleType[] = [
  'Original Research',
  'Review',
  'Short Communication',
  'Case Study',
]

export const STATUS_LABELS: Record<ManuscriptStatus, string> = {
  SUBMITTED: 'Submitted',
  UNDER_INITIAL_REVIEW: 'Under Initial Review',
  UNDER_PEER_REVIEW: 'Under Peer Review',
  REVISION_REQUIRED: 'Revision Required',
  ACCEPTED_PENDING_PAYMENT: 'Accepted – Payment Pending',
  PAYMENT_VERIFIED: 'Payment Verified',
  FIRST_ONLINE: 'Published Online',
  REJECTED: 'Rejected',
  REJECTED_PLAGIARISM: 'Rejected (Plagiarism)',
  WITHDRAWN: 'Withdrawn',
}

export const STATUS_COLORS: Record<ManuscriptStatus, string> = {
  SUBMITTED: 'bg-blue-50 text-blue-700 border-blue-200',
  UNDER_INITIAL_REVIEW: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  UNDER_PEER_REVIEW: 'bg-purple-50 text-purple-700 border-purple-200',
  REVISION_REQUIRED: 'bg-orange-50 text-orange-700 border-orange-200',
  ACCEPTED_PENDING_PAYMENT: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  PAYMENT_VERIFIED: 'bg-teal-50 text-teal-700 border-teal-200',
  FIRST_ONLINE: 'bg-green-50 text-green-700 border-green-200',
  REJECTED: 'bg-red-50 text-red-700 border-red-200',
  REJECTED_PLAGIARISM: 'bg-red-50 text-red-800 border-red-300',
  WITHDRAWN: 'bg-slate-50 text-slate-600 border-slate-200',
}

/** Human-readable labels for every user role */
export const ROLE_LABELS: Record<UserRole, string> = {
  author: 'Author',
  reviewer: 'Reviewer',
  section_editor: 'Section Editor',
  associate_editor: 'Associate Editor',
  deputy_editor_in_chief: 'Deputy Editor-in-Chief',
  editorial_assistant: 'Deputy Editor-in-Chief', // legacy alias — same display label
  editor_in_chief: 'Editor-in-Chief',
  system_admin: 'System Administrator',
}

/** Roles that have editorial access (can see all manuscripts, manage reviews etc.) */
export const EDITOR_ROLES: UserRole[] = [
  'editor_in_chief',
  'deputy_editor_in_chief',
  'editorial_assistant', // legacy
  'section_editor',
  'associate_editor',
  'system_admin',
]

/** Roles that can manage users, invitations, and site-wide settings */
export const ADMIN_ROLES: UserRole[] = [
  'editor_in_chief',
  'deputy_editor_in_chief',
  'system_admin',
]
