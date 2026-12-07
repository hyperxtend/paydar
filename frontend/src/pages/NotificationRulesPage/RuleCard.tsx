import { useAuth } from '../../context/AuthContext'
import { CHANNEL_LABELS } from '../../types/notification'
import type { NotificationRule } from '../../types/notification'
import { offsetLabel } from './offsetLabel'

export default function RuleCard({
  rule,
  onEdit,
  onDelete,
}: {
  rule: NotificationRule
  onEdit: () => void
  onDelete: () => void
}) {
  const { canEdit } = useAuth()

  return (
    <div className={`bg-white rounded-xl border p-4 ${rule.active ? 'border-gray-200' : 'border-gray-100 opacity-60'}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-gray-900 truncate">{rule.name}</h3>
            {!rule.active && (
              <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">Inactive</span>
            )}
          </div>
          <p className="text-xs text-brand-600 font-medium mt-1">{offsetLabel(rule.triggerDaysOffset)}</p>
          <div className="flex flex-wrap gap-1.5 mt-2">
            {rule.channels.map((ch) => (
              <span key={ch} className="text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full font-medium">
                {CHANNEL_LABELS[ch]}
              </span>
            ))}
          </div>
        </div>

        {canEdit && (
          <div className="flex items-center gap-1 flex-shrink-0">
            <button
              onClick={onEdit}
              className="p-1.5 text-navy-500 hover:text-navy-700 rounded-lg hover:bg-navy-50 transition-colors"
              title="Edit"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
            <button
              onClick={onDelete}
              className="p-1.5 text-red-500 hover:text-red-700 rounded-lg hover:bg-red-50 transition-colors"
              title="Delete"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
