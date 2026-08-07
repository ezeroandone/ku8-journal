import { ManuscriptStatus } from '@/types'
import Icon from '@/components/ui/Icon'

const STAGES: { status: ManuscriptStatus; label: string; icon: string }[] = [
  { status: 'SUBMITTED', label: 'Submitted', icon: 'upload_file' },
  { status: 'UNDER_INITIAL_REVIEW', label: 'Initial Review', icon: 'manage_search' },
  { status: 'UNDER_PEER_REVIEW', label: 'Peer Review', icon: 'rate_review' },
  { status: 'REVISION_REQUIRED', label: 'Revision', icon: 'edit_note' },
  { status: 'ACCEPTED_PENDING_PAYMENT', label: 'Accepted', icon: 'check_circle' },
  { status: 'PAYMENT_VERIFIED', label: 'Payment', icon: 'payments' },
  { status: 'FIRST_ONLINE', label: 'Published', icon: 'public' },
]

const REJECTED_STATUSES = ['REJECTED', 'REJECTED_PLAGIARISM', 'WITHDRAWN']

const STATUS_ORDER: Record<ManuscriptStatus, number> = {
  SUBMITTED: 0,
  UNDER_INITIAL_REVIEW: 1,
  UNDER_PEER_REVIEW: 2,
  REVISION_REQUIRED: 3,
  ACCEPTED_PENDING_PAYMENT: 4,
  PAYMENT_VERIFIED: 5,
  FIRST_ONLINE: 6,
  REJECTED: -1,
  REJECTED_PLAGIARISM: -1,
  WITHDRAWN: -1,
}

export default function ManuscriptTimeline({ status }: { status: ManuscriptStatus }) {
  const currentOrder = STATUS_ORDER[status]
  const isRejected = REJECTED_STATUSES.includes(status)

  if (isRejected) {
    return (
      <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
        <Icon name="cancel" size={18} className="text-red-500" />
        <p className="text-sm font-semibold text-red-700">
          {status === 'REJECTED_PLAGIARISM' ? 'Rejected — Plagiarism Threshold Exceeded' : 'Manuscript Rejected / Withdrawn'}
        </p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto pb-2">
      <div className="flex items-center gap-0 min-w-max">
        {STAGES.map((stage, idx) => {
          const stageOrder = STATUS_ORDER[stage.status]
          const isDone = stageOrder < currentOrder
          const isCurrent = stageOrder === currentOrder
          const isPending = stageOrder > currentOrder

          return (
            <div key={stage.status} className="flex items-center">
              {/* Node */}
              <div className="flex flex-col items-center gap-1.5">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all ${
                    isDone
                      ? 'bg-[#196842] border-[#196842]'
                      : isCurrent
                      ? 'bg-white border-[#196842] ring-4 ring-[#196842]/20'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  {isDone ? (
                    <Icon name="check" size={16} className="text-white" />
                  ) : (
                    <Icon
                      name={stage.icon}
                      size={16}
                      className={isCurrent ? 'text-[#196842]' : 'text-slate-300'}
                    />
                  )}
                </div>
                <span
                  className={`text-[10px] font-semibold whitespace-nowrap ${
                    isDone
                      ? 'text-[#196842]'
                      : isCurrent
                      ? 'text-slate-900'
                      : 'text-slate-400'
                  }`}
                >
                  {stage.label}
                </span>
              </div>

              {/* Connector */}
              {idx < STAGES.length - 1 && (
                <div
                  className={`h-0.5 w-12 mx-1 mb-5 rounded-full transition-all ${
                    stageOrder < currentOrder ? 'bg-[#196842]' : 'bg-slate-200'
                  }`}
                />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
