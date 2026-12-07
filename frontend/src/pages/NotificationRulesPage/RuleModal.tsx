import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { notificationsApi } from '../../api/notifications'
import FormField from '../../components/ui/FormField'
import { notificationRuleSchema, type NotificationRuleFormData } from '../../schemas/notificationRule'
import type { NotificationChannel, NotificationRule } from '../../types/notification'
import ChannelPicker from './ChannelPicker'
import { offsetLabel } from './offsetLabel'

export default function RuleModal({
  rule,
  onClose,
}: {
  rule?: NotificationRule
  onClose: () => void
}) {
  const queryClient = useQueryClient()

  const { register, control, handleSubmit, watch, formState: { errors } } = useForm<NotificationRuleFormData>({
    resolver: zodResolver(notificationRuleSchema),
    defaultValues: {
      name: rule?.name ?? '',
      triggerDaysOffset: rule?.triggerDaysOffset ?? 0,
      channels: rule?.channels ?? ['EMAIL'],
      active: rule?.active ?? true,
    },
  })

  const offsetValue = watch('triggerDaysOffset')

  const { mutate, isPending } = useMutation({
    mutationFn: (data: NotificationRuleFormData) => {
      const payload = {
        name: data.name,
        triggerDaysOffset: data.triggerDaysOffset,
        channels: data.channels as NotificationChannel[],
        active: data.active,
      }
      return rule ? notificationsApi.updateRule(rule.id, payload) : notificationsApi.createRule(payload)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notification-rules'] })
      onClose()
    },
  })

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40">
      {/* Bottom sheet on phones, centred dialog from sm up */}
      <div className="bg-white rounded-t-2xl sm:rounded-2xl shadow-xl w-full sm:max-w-md sm:mx-4 max-h-[90dvh] overflow-y-auto">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900">
            {rule ? 'Edit Rule' : 'New Notification Rule'}
          </h2>
        </div>

        <form onSubmit={handleSubmit((d) => mutate(d))} className="px-6 py-5 space-y-5">
          <FormField label="Rule name" htmlFor="ruleName" error={errors.name?.message}>
            <input
              {...register('name')}
              id="ruleName"
              placeholder="e.g. 3-day overdue reminder"
              className="w-full field px-3 py-2 text-sm"
            />
          </FormField>

          <FormField label="Trigger timing" htmlFor="triggerDaysOffset" error={errors.triggerDaysOffset?.message}>
            <input
              {...register('triggerDaysOffset')}
              id="triggerDaysOffset"
              type="number"
              className="w-full field px-3 py-2 text-sm"
            />
            <p className="mt-1.5 text-xs text-brand-600 font-medium">
              → {offsetLabel(Number(offsetValue))}
            </p>
            <p className="mt-0.5 text-xs text-gray-400">
              Negative = before due date · 0 = on due date · Positive = overdue reminder
            </p>
          </FormField>

          <fieldset>
            <legend className="block text-sm font-medium text-gray-700 mb-2">Channels</legend>
            <Controller
              name="channels"
              control={control}
              render={({ field }) => <ChannelPicker value={field.value} onChange={field.onChange} />}
            />
            {errors.channels && <p className="mt-1 text-xs text-red-600">{errors.channels.message}</p>}
          </fieldset>

          {/* Active toggle */}
          <div className="flex items-center gap-3">
            <Controller
              name="active"
              control={control}
              render={({ field }) => (
                <button
                  type="button"
                  onClick={() => field.onChange(!field.value)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    field.value ? 'bg-brand-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                      field.value ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              )}
            />
            <span className="text-sm text-gray-700">Rule is active</span>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="px-5 py-2 bg-brand-600 text-white text-sm font-medium rounded-lg hover:bg-brand-700 disabled:opacity-50 transition-colors"
            >
              {isPending ? 'Saving…' : rule ? 'Save changes' : 'Create rule'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
