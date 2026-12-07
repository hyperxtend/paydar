import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { notificationsApi } from '../../api/notifications'
import Spinner from '../../components/ui/Spinner'
import { useAuth } from '../../context/AuthContext'
import type { NotificationRule } from '../../types/notification'
import RuleCard from './RuleCard'
import RuleModal from './RuleModal'

export default function NotificationRulesPage() {
  const { canEdit } = useAuth()
  const queryClient = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<NotificationRule | undefined>()

  const { data: rules = [], isLoading } = useQuery({
    queryKey: ['notification-rules'],
    queryFn: notificationsApi.listRules,
  })

  const { mutate: deleteRule } = useMutation({
    mutationFn: notificationsApi.deleteRule,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notification-rules'] }),
  })

  function openCreate() { setEditing(undefined); setModalOpen(true) }
  function openEdit(rule: NotificationRule) { setEditing(rule); setModalOpen(true) }
  function closeModal() { setModalOpen(false); setEditing(undefined) }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] sm:text-[34px] leading-tight font-bold text-gray-900">Notification Rules</h1>
          <p className="text-sm text-gray-500 mt-1">
            Automate when and how clients receive payment reminders
          </p>
        </div>
        {canEdit && (
          <button
            onClick={openCreate}
            className="flex items-center gap-2 bg-brand-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-brand-700 transition-colors"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            New Rule
          </button>
        )}
      </div>

      {isLoading ? (
        <Spinner className="h-48" />
      ) : rules.length === 0 ? (
        <div className="card flex flex-col items-center justify-center py-20 text-gray-400">
          <svg className="h-12 w-12 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-sm font-medium">No rules yet</p>
          {canEdit && <p className="text-xs mt-1">Create your first rule to start sending automated reminders</p>}
          {canEdit && (
            <button
              onClick={openCreate}
              className="mt-4 text-sm text-brand-600 hover:text-brand-700 font-medium"
            >
              + Create a rule
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {rules.map((rule) => (
            <RuleCard
              key={rule.id}
              rule={rule}
              onEdit={() => openEdit(rule)}
              onDelete={() => deleteRule(rule.id)}
            />
          ))}
        </div>
      )}

      {modalOpen && <RuleModal rule={editing} onClose={closeModal} />}
    </div>
  )
}
