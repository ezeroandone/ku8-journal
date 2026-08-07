import { ManuscriptStatus, STATUS_COLORS, STATUS_LABELS } from '@/types'

interface StatusBadgeProps {
  status: ManuscriptStatus
  className?: string
}

export default function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  return (
    <span
      className={`badge ${STATUS_COLORS[status]} ${className}`}
    >
      {STATUS_LABELS[status]}
    </span>
  )
}
